"""Runs an UNMODIFIED vendor skill script as a subprocess (decision D13).

The scripts keep their original CLI flags, so the output is byte-for-byte what
the skill produces. Phase 2 replaces this with the extracted package and must
reproduce the same JSON (requirements §9 T1).
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

TIMEOUT_S = 60


class EngineRunError(RuntimeError):
    """The vendor script failed; the message never contains birth data."""


def run_script(script: Path, argv: list[str], timeout: int = TIMEOUT_S) -> dict:
    env = {**os.environ, "PYTHONIOENCODING": "utf-8"}
    try:
        proc = subprocess.run(
            [sys.executable, str(script), *argv],
            capture_output=True, text=True, encoding="utf-8",
            env=env, timeout=timeout, check=False,
        )
    except subprocess.TimeoutExpired as exc:
        raise EngineRunError("computation timed out") from exc
    if proc.returncode != 0:
        # Exception type only: the traceback can echo the inputs.
        last = (proc.stderr.strip().splitlines() or ["unknown error"])[-1]
        raise EngineRunError(f"computation failed ({last.split(':', 1)[0]})")
    return json.loads(proc.stdout)
