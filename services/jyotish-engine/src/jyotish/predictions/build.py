"""Puts the predictions together: the overview of every area, or one area in detail."""

from __future__ import annotations

import datetime as dt
from concurrent.futures import ThreadPoolExecutor

from jyotish.dasa_phala import dasa_phala
from jyotish.predictions import library as lib
from jyotish.predictions import scripts
from jyotish.predictions.areas import ADULT_ONLY, AREAS, birth_cap, read_area, top
from jyotish.predictions.facts import Facts
from jyotish.chart import run_chart
from jyotish.predictions.periods import age_on, ahead, asked, birthday, blocks, current_period, dated, moves_in, now, then
from jyotish.runner import EngineRunError

AREA_IDS = ("now", *AREAS)
ADULT_AGE = 18


def _polish(o):
    """English names beside the Telugu ones in running text."""
    if isinstance(o, dict):
        return {k: v if k in ("kind", "rule") else _polish(v) for k, v in o.items() if k != "weight"}
    if isinstance(o, list):
        return [_polish(v) for v in o]
    if isinstance(o, str):
        for te, en in (("Guruvu", "Jupiter"), ("Shani", "Saturn"), ("Ravi", "Sun")):
            if te in o and f"{te} ({en})" not in o:
                o = o.replace(te, f"{te} ({en})", 1)
    return o


def is_adult(birth_date: str, today: str) -> bool:
    """Age by the server's clock, so a false future ``today`` cannot unlock adult areas."""
    server = dt.datetime.now(dt.UTC).date() + dt.timedelta(days=1)  # a day ahead for eastern time zones
    return age_on(birth_date, min(dt.date.fromisoformat(today), server)) >= ADULT_AGE


def _load(birth: dict, gender: str | None):
    adult = is_adult(birth["date"], birth["today"])
    natal = scripts.natal(birth, gender, adult)
    return adult, natal, Facts(natal["chart"], natal["career"])


def _one(area: str, f: Facts, natal: dict, gender: str | None, adult: bool) -> dict:
    if area == "now":
        r = current_period(f, dasa_phala(natal["chart"]))
        return {**r, **ahead(f, natal["chart"]["input"]["date"], natal["chart"]["input"]["today"])} if r else {"id": "now", "title": "Current period", "unavailable": True}
    return {**read_area(area, f, natal, gender, adult), **now(area, f, dasa_phala(natal["chart"]), natal["chart"]["input"]["today"])}


def overview(birth: dict, gender: str | None = None) -> dict:
    adult, natal, f = _load(birth, gender)
    areas = []
    for area in AREA_IDS:
        if area in ADULT_ONLY and not adult:
            continue
        try:
            r = _one(area, f, natal, gender, adult)
        except (KeyError, IndexError, ValueError, TypeError):
            title = "Current period" if area == "now" else AREAS[area].title
            r = {"id": area, "title": title, "unavailable": True}
        if "statements" in r and area != "now":
            r = {k: v for k, v in r.items() if k not in ("meters", "facts", "factors", "yogas")} | {"total": len(r["statements"]), "statements": top(r["statements"])}
        if area == "now":
            r = {k: v for k, v in r.items() if k not in ("later", "phases", "past_phases", "moves", "facts")}
        areas.append(r)
    return _polish({"notice": lib.NOTICE, "birth_time_note": birth_cap(natal["chart"])[1], "adult": adult, "areas": areas})


def _earliest(area: str, birth: dict, gender: str | None) -> dt.date:
    """Love, marriage and career dates start at adult age, marriage at the legal age the skill uses."""
    age = 21 if area == "marriage" and gender == "male" else ADULT_AGE if area in (*ADULT_ONLY, "career") else 0
    return birthday(birth["date"], age)


def _at(area: str, birth: dict, gender: str | None, adult: bool, natal: dict, f: Facts, score: int, when: tuple[dt.date, dt.date]) -> dict:
    """What the chart says about one time the person asked about, past or coming."""
    start, end = when
    past = end <= dt.date.fromisoformat(birth["today"])
    out = {"from": start.isoformat(), "to": end.isoformat(), "past": past, "too_young": False, "events": [], "failed": False}
    first_day = _earliest(area, birth, gender)
    dates = area not in ("now", "character")
    if dates and end < first_day:
        return {**out, "too_young": True, "then": []}
    start = max(start, first_day)
    scans = blocks(birth["today"], scripts.scan_years(area), start, end, first_day) if dates else []
    with ThreadPoolExecutor(4) as pool:
        days = sorted({start.isoformat(), (start + (end - start) / 2).isoformat(), end.isoformat()})
        charts = [pool.submit(run_chart, **{**birth, "today": day}) for day in days]
        runs = [(s.isoformat(), pool.submit(scripts.timing, area, birth, gender, s.isoformat(), y)) for s, y in scans]
        out["then"] = then(area, [Facts(c.result(), natal["career"]) for c in charts], days[0], days[-1], birth["today"])
        if area == "now":
            out["then"] += moves_in(f, start, end, past)
        try:
            raws = [(s, r.result()) for s, r in runs]
        except EngineRunError:
            return {**out, "failed": True}
    if raws:
        out["events"] = asked(f, raws, score, days[0], days[-1], past, adult)
    return out


def detail(area: str, birth: dict, gender: str | None = None, when: tuple[dt.date, dt.date] | None = None) -> dict | None:
    """One area in depth; None when it is not shown for this age.

    With ``when`` (a question about one time) the reply has ``asked`` for that time instead of the coming periods.
    """
    adult, natal, f = _load(birth, gender)
    if area in ADULT_ONLY and not adult:
        return None
    r = _one(area, f, natal, gender, adult)
    periods, failed, shift = [], False, 0.0
    at = None
    if when:
        at = _at(area, birth, gender, adult, natal, f, r.get("score", 0), when)
    elif area not in ("now", "character") and not (area == "career" and not adult):
        try:
            raw = scripts.timing(area, birth, gender)
            periods, shift = dated(f, raw, r["score"], birth["today"], adult), raw["shift"]
        except EngineRunError:
            failed = True
    return _polish({"notice": lib.NOTICE, "birth_time_note": birth_cap(natal["chart"])[1], "area": r, "periods": periods,
                    "periods_failed": failed, "shift_days": round(shift * 2), "asked": at})
