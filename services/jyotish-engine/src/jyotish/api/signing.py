"""Signed requests from apps/web (requirements §4 E12, decision D27).

When ENGINE_SIGNING_SECRET is set, every request except GET /v1/health must carry
  x-gv-timestamp: unix seconds, at most 5 minutes from the engine's clock
  x-gv-signature: hex HMAC-SHA256 of f"{timestamp}.{METHOD}.{path}." + raw body
signed with that secret. Anything else gets 401. With no secret set (local development)
requests pass unchecked. Pure ASGI, so the body is read once and handed on unchanged.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import time
from typing import Any, Awaitable, Callable

MAX_SKEW_SECONDS = 300
OPEN_PATHS = {("GET", "/v1/health")}

Scope = dict[str, Any]
Receive = Callable[[], Awaitable[dict[str, Any]]]
Send = Callable[[dict[str, Any]], Awaitable[None]]


def signature(secret: str, timestamp: str, method: str, path: str, body: bytes) -> str:
    msg = f"{timestamp}.{method.upper()}.{path}.".encode() + body
    return hmac.new(secret.encode(), msg, hashlib.sha256).hexdigest()


class SignatureMiddleware:
    def __init__(self, app: Callable[[Scope, Receive, Send], Awaitable[None]]) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        secret = os.environ.get("ENGINE_SIGNING_SECRET", "")
        if scope["type"] != "http" or not secret or (scope["method"], scope["path"]) in OPEN_PATHS:
            await self.app(scope, receive, send)
            return

        chunks: list[bytes] = []
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            chunks.append(message.get("body", b""))
            if not message.get("more_body"):
                break
        body = b"".join(chunks)

        headers = {k.decode().lower(): v.decode() for k, v in scope["headers"]}
        ts = headers.get("x-gv-timestamp", "")
        sig = headers.get("x-gv-signature", "")
        fresh = ts.isdigit() and abs(time.time() - int(ts)) <= MAX_SKEW_SECONDS
        good = fresh and hmac.compare_digest(sig, signature(secret, ts, scope["method"], scope["path"], body))
        if not good:
            payload = json.dumps({"detail": {"error": "unsigned", "message": "Request not signed by the web app."}}).encode()
            await send({"type": "http.response.start", "status": 401,
                        "headers": [(b"content-type", b"application/json"), (b"content-length", str(len(payload)).encode())]})
            await send({"type": "http.response.body", "body": payload})
            return

        sent = False

        async def replay() -> dict[str, Any]:
            nonlocal sent
            if sent:
                return await receive()
            sent = True
            return {"type": "http.request", "body": body, "more_body": False}

        await self.app(scope, replay, send)
