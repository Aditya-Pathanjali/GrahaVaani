"""Signed requests (decision D27): checked only when ENGINE_SIGNING_SECRET is set."""

import json
import time

import pytest
from fastapi.testclient import TestClient

from jyotish.api.app import app
from jyotish.api.signing import signature

client = TestClient(app)
SECRET = "test-secret-not-real"
BODY = json.dumps({"date": "2026-12-16", "zone": "Asia/Kolkata", "lat": 17.384, "lon": 78.4564}).encode()


def signed(body: bytes, path: str = "/v1/panchang", ts: str | None = None, secret: str = SECRET) -> dict[str, str]:
    ts = ts or str(int(time.time()))
    return {"content-type": "application/json", "x-gv-timestamp": ts,
            "x-gv-signature": signature(secret, ts, "POST", path, body)}


@pytest.fixture
def secret(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ENGINE_SIGNING_SECRET", SECRET)


def test_no_secret_means_no_check(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("ENGINE_SIGNING_SECRET", raising=False)
    assert client.post("/v1/panchang", content=BODY, headers={"content-type": "application/json"}).status_code == 200


@pytest.mark.usefixtures("secret")
def test_health_stays_open() -> None:
    assert client.get("/v1/health").status_code == 200


@pytest.mark.usefixtures("secret")
def test_good_signature_passes() -> None:
    res = client.post("/v1/panchang", content=BODY, headers=signed(BODY))
    assert res.status_code == 200
    assert res.json()["panchang"]["date"] == "2026-12-16"


@pytest.mark.usefixtures("secret")
@pytest.mark.parametrize("headers", [
    {"content-type": "application/json"},                                          # unsigned
    signed(BODY, secret="wrong-secret"),                                           # wrong key
    signed(BODY, ts=str(int(time.time()) - 3600)),                                 # stale
    signed(BODY, path="/v1/chart"),                                                # signed for another route
    signed(BODY + b" "),                                                           # body changed after signing
])
def test_bad_signatures_are_refused(headers: dict[str, str]) -> None:
    res = client.post("/v1/panchang", content=BODY, headers=headers)
    assert res.status_code == 401
    assert res.json()["detail"]["error"] == "unsigned"


@pytest.mark.usefixtures("secret")
def test_version_needs_signature() -> None:
    assert client.get("/v1/version").status_code == 401
