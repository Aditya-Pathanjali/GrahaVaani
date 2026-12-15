"""FastAPI app. Private service: only apps/web may call it (requirements §4 E12).

Skeleton routes only. Module routes (/v1/chart, /v1/career/..., /v1/rectify)
arrive in Phase 3, after the Phase 2 extraction passes parity.
"""

from __future__ import annotations

from importlib.metadata import version

import swisseph as swe
from fastapi import FastAPI

from jyotish import ENGINE_VERSION, snapshot

app = FastAPI(
    title="GrahaVaani jyotish engine",
    version=ENGINE_VERSION,
    docs_url=None,  # private service: no public docs UI
    redoc_url=None,
)


@app.get("/v1/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/v1/version")
def engine_version() -> dict[str, str]:
    return {
        "engine_version": ENGINE_VERSION,
        "vendor_snapshot": snapshot.fingerprint(),
        "swisseph": swe.version,
        "tzdata": version("tzdata"),
        "ayanamsa": "Lahiri (SIDM_LAHIRI)",
        "ephemeris": "Moshier (FLG_MOSEPH), pending gate G1",
    }
