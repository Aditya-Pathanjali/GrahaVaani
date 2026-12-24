"""FastAPI app. Private service: only apps/web may call it (requirements §4 E12).

Routes: /v1/health, /v1/version, /v1/chart (decision D13) and
/v1/compatibility (D14), /v1/panchang (D15) and /v1/today (D16). The other
module routes arrive in Phase 3, after the Phase 2 extraction passes parity.
Request bodies are never logged.
"""

from __future__ import annotations

import datetime as dt
from importlib.metadata import version
from typing import Literal

import swisseph as swe
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field, model_validator

from jyotish import ENGINE_VERSION, snapshot
from jyotish.api.signing import SignatureMiddleware
from jyotish.chart import EngineRunError, run_chart
from jyotish.dasa_phala import dasa_phala
from jyotish.compat import NAKSHATRAS, BirthPartner, MoonPartner, Partner, run_match
from jyotish.panchang import PanchangError, panchang
from jyotish.today import day_reading
from jyotish import muhurtam as mu
from jyotish.predictions import build as predictions
from jyotish.timezone import TimeResolutionError, format_offset, resolve_offset

AYANAMSA = "Lahiri (SIDM_LAHIRI)"
EPHEMERIS = "Moshier (FLG_MOSEPH), pending gate G1"
MIN_DATE, MAX_DATE = dt.date(1800, 1, 1), dt.date(2100, 12, 31)

app = FastAPI(
    title="Astromihira jyotish engine",
    version=ENGINE_VERSION,
    docs_url=None,  # private service: no public docs UI
    redoc_url=None,
)
# Only apps/web may call the engine: requests must be signed when ENGINE_SIGNING_SECRET is set.
app.add_middleware(SignatureMiddleware)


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
        "ayanamsa": AYANAMSA,
        "ephemeris": EPHEMERIS,
    }


class ChartRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    date: dt.date = Field(description="Local birth date")
    time: dt.time = Field(description="Local birth time, to the second")
    zone: str = Field(min_length=1, max_length=64, description="IANA zone, e.g. Asia/Kolkata")
    lat: float = Field(ge=-89.9, le=89.9)
    lon: float = Field(ge=-180, le=180)
    today: dt.date = Field(description="Date for dasa 'current' and gochara (explicit, rule X4)")
    fold: Literal[0, 1] | None = Field(default=None, description="Which repeated local time (DST overlap)")
    node: Literal["mean", "true"] = "mean"


def _error(status: int, error: str, message: str, **extra: object) -> HTTPException:
    return HTTPException(status_code=status, detail={"error": error, "message": message, **extra})


def _check_dates(*dates: dt.date) -> None:
    for d in dates:
        if not MIN_DATE <= d <= MAX_DATE:
            raise _error(422, "date_out_of_range", "Dates must be between 1800 and 2100.")


def _local_and_offset(date: dt.date, time: dt.time, zone: str, fold: int | None,
                      **context: object) -> tuple[dt.datetime, dt.timedelta]:
    """E2: naive local wall time + IANA zone -> (local datetime, UTC offset)."""
    if time.tzinfo is not None:
        raise _error(422, "time_has_zone", "Send the local wall time without an offset; use 'zone'.", **context)
    local = dt.datetime.combine(date, time.replace(microsecond=0))
    try:
        return local, resolve_offset(local, zone, fold)
    except TimeResolutionError as exc:
        raise _error(422, exc.error, exc.message, candidates=exc.candidates, **context) from exc


@app.post("/v1/chart")
def chart(req: ChartRequest) -> dict:
    _check_dates(req.date, req.today)
    local, offset = _local_and_offset(req.date, req.time, req.zone, req.fold)

    try:
        result = run_chart(
            date=req.date.isoformat(), time=local.strftime("%H:%M:%S"),
            tz_hours=offset.total_seconds() / 3600.0, lat=req.lat, lon=req.lon,
            today=req.today.isoformat(), node=req.node,
        )
    except EngineRunError as exc:
        raise _error(500, "engine_failed", str(exc)) from exc

    return {
        "engine_version": ENGINE_VERSION,
        "ephemeris": EPHEMERIS,
        "ayanamsa": AYANAMSA,
        "node_type": req.node,
        "computed_for_date": req.today.isoformat(),
        "zone": req.zone,
        "tz_offset_applied": format_offset(offset),
        "chart": result,
        # Pros and cons of the running maha and antar dasa (decision D22); our code, not the vendor's.
        "dasa_phala": dasa_phala(result),
    }


# ---------- marriage matching (decision D14) ----------
class BirthIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    date: dt.date
    time: dt.time
    zone: str = Field(min_length=1, max_length=64)
    lat: float = Field(ge=-89.9, le=89.9)
    lon: float = Field(ge=-180, le=180)
    fold: Literal[0, 1] | None = None


class MoonIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    nakshatra: Literal[NAKSHATRAS]  # type: ignore[valid-type]
    pada: int = Field(ge=1, le=4)


class PartnerIn(BaseModel):
    """Full birth data, or (no birth time) the Moon nakshatra-pada only."""

    model_config = ConfigDict(extra="forbid")

    gender: Literal["male", "female", "other"]
    birth: BirthIn | None = None
    moon: MoonIn | None = None

    @model_validator(mode="after")
    def _one_mode(self) -> "PartnerIn":
        if (self.birth is None) == (self.moon is None):
            raise ValueError("give exactly one of 'birth' or 'moon'")
        return self


class CompatibilityRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    a: PartnerIn
    b: PartnerIn
    today: dt.date
    node: Literal["mean", "true"] = "mean"


def _partner(key: str, p: PartnerIn) -> tuple[Partner, dict[str, str]]:
    if p.moon is not None:
        return MoonPartner(p.gender, p.moon.nakshatra, p.moon.pada), {"mode": "moon"}
    b = p.birth
    assert b is not None
    _check_dates(b.date)
    local, offset = _local_and_offset(b.date, b.time, b.zone, b.fold, partner=key)
    partner = BirthPartner(p.gender, b.date.isoformat(), local.strftime("%H:%M:%S"),
                           offset.total_seconds() / 3600.0, b.lat, b.lon)
    return partner, {"mode": "birth", "zone": b.zone, "tz_offset_applied": format_offset(offset)}


@app.post("/v1/compatibility")
def compatibility(req: CompatibilityRequest) -> dict:
    _check_dates(req.today)
    pa, info_a = _partner("A", req.a)
    pb, info_b = _partner("B", req.b)
    try:
        result = run_match(pa, pb, today=req.today.isoformat(), node=req.node)
    except EngineRunError as exc:
        raise _error(500, "engine_failed", str(exc)) from exc
    if "refused" in result:
        # Age gate in the engine itself (requirements §8): never bypassable via the API.
        raise _error(422, "under_18", "Matching is only for people aged 18 or over.")

    return {
        "engine_version": ENGINE_VERSION,
        "ephemeris": EPHEMERIS,
        "ayanamsa": AYANAMSA,
        "node_type": req.node,
        "computed_for_date": req.today.isoformat(),
        "partners": {"A": info_a, "B": info_b},
        "result": result,
    }


# ---------- daily panchangam (decision D15) ----------
class PanchangRequest(BaseModel):
    """A date and a place: no personal data."""

    model_config = ConfigDict(extra="forbid")

    date: dt.date
    zone: str = Field(min_length=1, max_length=64)
    lat: float = Field(ge=-89.9, le=89.9)
    lon: float = Field(ge=-180, le=180)


@app.post("/v1/panchang")
def panchang_day(req: PanchangRequest) -> dict:
    _check_dates(req.date)
    try:
        result = panchang(req.date, req.zone, req.lat, req.lon)
    except PanchangError as exc:
        raise _error(422, exc.error, exc.message) from exc
    return {
        "engine_version": ENGINE_VERSION,
        "ephemeris": EPHEMERIS,
        "ayanamsa": AYANAMSA,
        "panchang": result,
    }


# ---------- today for you (decision D16) ----------
class PlaceIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    zone: str = Field(min_length=1, max_length=64)
    lat: float = Field(ge=-89.9, le=89.9)
    lon: float = Field(ge=-180, le=180)


class TodayRequest(BaseModel):
    """Birth details plus the day and the city the person is in that day."""

    model_config = ConfigDict(extra="forbid")

    birth: BirthIn
    day: dt.date
    place: PlaceIn
    node: Literal["mean", "true"] = "mean"


@app.post("/v1/today")
def today_for_you(req: TodayRequest) -> dict:
    b = req.birth
    _check_dates(b.date, req.day)
    if req.day < b.date:
        raise _error(422, "day_before_birth", "Choose a day after the birth date.")
    local, offset = _local_and_offset(b.date, b.time, b.zone, b.fold)
    try:
        pan = panchang(req.day, req.place.zone, req.place.lat, req.place.lon)
    except PanchangError as exc:
        raise _error(422, exc.error, exc.message) from exc
    try:
        chart = run_chart(
            date=b.date.isoformat(), time=local.strftime("%H:%M:%S"),
            tz_hours=offset.total_seconds() / 3600.0, lat=b.lat, lon=b.lon,
            today=req.day.isoformat(), node=req.node,
        )
    except EngineRunError as exc:
        raise _error(500, "engine_failed", str(exc)) from exc

    return {
        "engine_version": ENGINE_VERSION,
        "ephemeris": EPHEMERIS,
        "ayanamsa": AYANAMSA,
        "node_type": req.node,
        "tz_offset_applied": format_offset(offset),
        "reading": day_reading(chart, pan),
        "panchang": pan,
    }


# ---------- good days finder (decision D29) ----------
class MuhurtamRequest(BaseModel):
    """Birth details, the place of the event, the first day and how many days to search."""

    model_config = ConfigDict(extra="forbid")

    birth: BirthIn
    place: PlaceIn
    start: dt.date
    days: int = Field(default=mu.DEFAULT_DAYS, ge=1, le=mu.MAX_DAYS)
    activity: Literal[mu.ACTIVITIES] | None = None  # type: ignore[valid-type]
    node: Literal["mean", "true"] = "mean"


@app.post("/v1/muhurtam")
def good_days(req: MuhurtamRequest) -> dict:
    """Personal good days; an activity's own rules apply only once its block is sourced and reviewed."""
    b = req.birth
    _check_dates(b.date, req.start)
    local, offset = _local_and_offset(b.date, b.time, b.zone, b.fold)
    try:
        chart = run_chart(
            date=b.date.isoformat(), time=local.strftime("%H:%M:%S"),
            tz_hours=offset.total_seconds() / 3600.0, lat=b.lat, lon=b.lon,
            today=req.start.isoformat(), node=req.node,
        )
    except EngineRunError as exc:
        raise _error(500, "engine_failed", str(exc)) from exc

    rules = mu.load_rules()
    block = rules.get(req.activity or "", {})
    mode = "activity" if req.activity and mu.ready(block) else "personal"
    use = {**mu.PERSONAL, **{k: v for k, v in block.items() if k not in ("source", "reviewed_by")}} if mode == "activity" else mu.PERSONAL
    try:
        found = mu.find_days(use, {"zone": req.place.zone, "lat": req.place.lat, "lon": req.place.lon},
                             req.start, req.days, mu.person_from_chart(chart))
    except PanchangError as exc:
        raise _error(422, exc.error, exc.message) from exc
    except mu.MuhurtamError as exc:
        raise _error(422, exc.code, str(exc)) from exc

    return {
        "engine_version": ENGINE_VERSION,
        "mode": mode,
        "activity": req.activity,
        "source": block.get("source") if mode == "activity" else None,
        "birth_star": chart["janma"]["nakshatra"],
        "birth_rasi": chart["janma"]["rasi"],
        **found,
    }


class MuhurtamTogetherRequest(BaseModel):
    """Two to four people's birth details, the place of the event, the first day and how many days."""

    model_config = ConfigDict(extra="forbid")

    births: list[BirthIn] = Field(min_length=2, max_length=4)
    place: PlaceIn
    start: dt.date
    days: int = Field(default=mu.DEFAULT_DAYS, ge=1, le=mu.MAX_DAYS)
    node: Literal["mean", "true"] = "mean"


@app.post("/v1/muhurtam/together")
def good_days_together(req: MuhurtamTogetherRequest) -> dict:
    """Good days for several people at once (owner request 2026-12-20): personal mode, strict.

    A window is kept only where every person's Tarabalam and Chandrabalam are good together.
    """
    _check_dates(*(b.date for b in req.births), req.start)
    charts = []
    for b in req.births:
        local, offset = _local_and_offset(b.date, b.time, b.zone, b.fold)
        try:
            charts.append(run_chart(
                date=b.date.isoformat(), time=local.strftime("%H:%M:%S"),
                tz_hours=offset.total_seconds() / 3600.0, lat=b.lat, lon=b.lon,
                today=req.start.isoformat(), node=req.node,
            ))
        except EngineRunError as exc:
            raise _error(500, "engine_failed", str(exc)) from exc
    try:
        found = mu.find_days(mu.PERSONAL, {"zone": req.place.zone, "lat": req.place.lat, "lon": req.place.lon},
                             req.start, req.days, [mu.person_from_chart(c) for c in charts])
    except PanchangError as exc:
        raise _error(422, exc.error, exc.message) from exc
    except mu.MuhurtamError as exc:
        raise _error(422, exc.code, str(exc)) from exc

    return {
        "engine_version": ENGINE_VERSION,
        "mode": "personal",
        "people": [{"birth_star": c["janma"]["nakshatra"], "birth_rasi": c["janma"]["rasi"]} for c in charts],
        **found,
    }


class PredictionRequest(ChartRequest):
    """A chart request plus gender, which only the marriage area uses (it picks the traditional significator)."""

    gender: Literal["male", "female", "other"] | None = None


def _prediction_birth(req: PredictionRequest) -> dict:
    _check_dates(req.date, req.today)
    local, offset = _local_and_offset(req.date, req.time, req.zone, req.fold)
    return {"date": req.date.isoformat(), "time": local.strftime("%H:%M:%S"), "tz_hours": offset.total_seconds() / 3600.0,
            "lat": req.lat, "lon": req.lon, "today": req.today.isoformat(), "node": req.node}


class PredictionQuestion(PredictionRequest):
    """One area, and optionally one time to look at (a past event or a coming year)."""

    when_from: dt.date | None = None
    when_to: dt.date | None = None

    def when(self) -> tuple[dt.date, dt.date] | None:
        if self.when_from is None and self.when_to is None:
            return None
        start, end = self.when_from or self.when_to, self.when_to or self.when_from
        if end < start or end < self.date:
            raise _error(400, "before_birth", "That time is before the birth date.")
        if (end - start).days > 366 * 6:
            raise _error(400, "range_too_long", "Please ask about six years or less at a time.")
        if end.year - self.date.year > 100 or end.year > 2100:
            raise _error(400, "too_far", "That time is too far ahead.")
        return max(start, self.date), end


@app.post("/v1/predictions")
def predictions_overview(req: PredictionRequest) -> dict:
    """Every life area, worked out from the person's own chart (decision D31)."""
    try:
        return {"engine_version": ENGINE_VERSION, **predictions.overview(_prediction_birth(req), req.gender)}
    except EngineRunError as exc:
        raise _error(500, "engine_failed", str(exc)) from exc


@app.post("/v1/predictions/{area}")
def predictions_detail(area: Literal[predictions.AREA_IDS], req: PredictionQuestion) -> dict:  # type: ignore[valid-type]
    """One life area in depth, with dated periods."""
    try:
        found = predictions.detail(area, _prediction_birth(req), req.gender, req.when())
    except EngineRunError as exc:
        raise _error(500, "engine_failed", str(exc)) from exc
    if found is None:
        raise _error(403, "adults_only", "This area is shown from age 18.")
    return {"engine_version": ENGINE_VERSION, **found}
