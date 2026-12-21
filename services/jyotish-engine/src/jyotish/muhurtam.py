"""Good-days finder: a muhurtam shortlist (decision D29, step M1). New code, not vendored.

Walks a date range day by day with ``panchang()`` and keeps the hours in which every
condition of an activity's rule block holds at the same time: tithi, nakshatra, yoga,
karana and lagnam (each changes during the day), the person's Tarabalam and Chandrabalam,
and none of Rahu kalam, Yamagandam, Gulika kalam, Durmuhurtam or Varjyam. Day-wide
conditions (weekday, masa, adhika masa, Guru / Shukra moudhyam, eclipses) are checked once.

The rules themselves come from Muhurta Chintamani (a Telugu edition), one block per
activity in ``muhurtam_rules.json``, each with its source and reviewer (docs/muhurtam-plan.md).
This module only applies a block; it holds no rules of its own. An activity whose block has
no ``source`` and ``reviewed_by`` is not offered (``ready()``).

Rule block keys (all optional; a missing key means "no condition"):
  tithi_good / tithi_never        tithi numbers 1-30 (1-15 Shukla, 16-30 Krishna; 15 Pournami, 30 Amavasya)
  nakshatra_good / nakshatra_never  names as in panchang.NAKSHATRAS
  weekday_good / weekday_never    names as in panchang.VARAS
  yoga_never                      names as in panchang.YOGAS
  vishti_never                    true to skip Vishti (Bhadra) karana
  masa_never                      amanta masa names as in panchang.MASAS
  exclusions                      any of: adhika_masa, guru_moudhyam, shukra_moudhyam, eclipse
  lagna_good                      rasi names
  person.tarabalam                "good" (Sampat, Kshema, Sadhana, Mitra, Parama Mitra only)
                                  or "not_bad" (also Janma); omitted: not checked
  person.chandrabalam             "good" (houses 1, 3, 6, 7, 10, 11) or "not_8th"; omitted: not checked
  person.avoid_8th_lagna          true: skip the lagnam 8th from the person's birth lagnam
  daytime_only                    true: sunrise to sunset only
  min_minutes                     shortest window worth listing (default 24, half a muhurtam)

Several people (owner request 2026-12-20, "good days together"): ``person`` may be a list.
The person rules then apply to each of them strictly: a window is kept only where every
person's Tarabalam and Chandrabalam hold at the same time. Checks carry a ``person`` index.
"""

from __future__ import annotations

import datetime as dt
import functools
import json
import pathlib

from jyotish import sky
from jyotish.panchang import NAKSHATRAS, RASIS, _Clock, panchang
from jyotish.today import GOOD_CHANDRA, TARAS

RULES_FILE = pathlib.Path(__file__).with_name("muhurtam_rules.json")
MAX_DAYS = 180
DEFAULT_DAYS = 60
AVOID = ("rahu_kalam", "yamagandam", "gulika_kalam", "durmuhurtam", "varjyam")

Span = tuple[dt.datetime, dt.datetime]

# "Good days for you" (owner decision 2026-12-18, D29): the personal part only, usable before any
# activity block is ready. No activity rules: the day must be favourable for the person (Tarabalam,
# Chandrabalam) and free of Guru / Shukra moudhyam and eclipses; Rahu kalam, Yamagandam, Gulika
# kalam, Durmuhurtam and Varjyam are cut out as for every block. Daytime only, as these events
# are held in daylight. Results always say to confirm the exact muhurtam with a purohit.
PERSONAL = {
    "exclusions": ["guru_moudhyam", "shukra_moudhyam", "eclipse"],
    "person": {"tarabalam": "good", "chandrabalam": "good"},
    "daytime_only": True,
    "min_minutes": 48,
}
ACTIVITIES = ("vehicle", "property", "gruhapravesam", "house_shift", "business_start",
              "annaprasana", "aksharabhyasam", "school_start")


class MuhurtamError(ValueError):
    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


def load_rules(path: pathlib.Path = RULES_FILE) -> dict:
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def ready(block: dict) -> bool:
    """An activity is offered only with a cited source and a reviewer's sign-off."""
    return bool(block.get("source")) and bool(block.get("reviewed_by"))


# ---------- time-span helpers ----------
def _t(iso: str) -> dt.datetime:
    return dt.datetime.fromisoformat(iso)


def _intersect(spans: list[Span], keep: list[Span]) -> list[Span]:
    out = []
    for a, b in spans:
        for c, d in keep:
            s, e = max(a, c), min(b, d)
            if s < e:
                out.append((s, e))
    return out


def _subtract(spans: list[Span], cut: list[Span]) -> list[Span]:
    for c, d in cut:
        nxt = []
        for a, b in spans:
            if d <= a or c >= b:
                nxt.append((a, b))
                continue
            if a < c:
                nxt.append((a, c))
            if d < b:
                nxt.append((d, b))
        spans = nxt
    return sorted(spans)


def _where(segs: list[dict], ok) -> list[Span]:
    return [(_t(s["start"]), _t(s["end"])) for s in segs if ok(s)]


def _at(segs: list[dict], t: dt.datetime) -> dict | None:
    return next((s for s in segs if _t(s["start"]) <= t < _t(s["end"])), None)


# ---------- the person ----------
def person_from_chart(chart: dict) -> dict:
    """What the finder needs from a compute_chart.py result: birth star, Moon sign and lagnam."""
    return {
        "nakshatra": NAKSHATRAS.index(chart["janma"]["nakshatra"]),
        "rasi": RASIS.index(chart["janma"]["rasi"]),
        "lagna": RASIS.index(chart["lagna"]["rasi"]) if "lagna" in chart else None,
    }


def _tara_ok(rule: str, birth_nak: int, nak: int) -> bool:
    quality = TARAS[((nak - birth_nak) % 27) % 9][1]
    return quality == "good" or (rule == "not_bad" and quality == "neutral")


def _chandra_ok(rule: str, birth_rasi: int, rasi: int) -> bool:
    house = (rasi - birth_rasi) % 12 + 1
    return house in GOOD_CHANDRA if rule == "good" else house != 8


# ---------- one day ----------
@functools.lru_cache(maxsize=1024)
def _panchang(date: dt.date, zone: str, lat: float, lon: float) -> dict:
    return panchang(date, zone, lat, lon)


def _people(person: dict | list[dict] | None) -> list[dict]:
    return [] if person is None else list(person) if isinstance(person, list) else [person]


def tara_name(birth_nak: int, nak: int) -> str:
    return TARAS[((nak - birth_nak) % 27) % 9][0]


def judge_day(block: dict, pan: dict, person: dict | list[dict] | None, eclipses: list[Span]) -> dict:
    """Checks and good windows of one panchangam day for one rule block (one person or several)."""
    people = _people(person)
    many = len(people) > 1
    checks: list[dict] = []

    def check(code: str, ok: bool, **detail) -> bool:
        checks.append({"code": code, "ok": ok, **detail})
        return ok

    sunrise, sunset, nxt = (_t(pan["sun"][k]) for k in ("sunrise", "sunset", "next_sunrise"))
    day_ok = True

    # Day-wide conditions.
    vara = pan["vara"]["name"]
    if "weekday_good" in block or "weekday_never" in block:
        day_ok &= check("weekday", vara in block.get("weekday_good", [vara]) and vara not in block.get("weekday_never", []), value=vara)
    masa, adhika = pan["calendars"]["amanta"]["masa"], pan["calendars"]["amanta"]["adhika"]
    if "masa_never" in block:
        day_ok &= check("masa", masa not in block["masa_never"], value=masa)
    ex = set(block.get("exclusions", []))
    if "adhika_masa" in ex:
        day_ok &= check("adhika_masa", not adhika, value=masa)
    if ex & {"guru_moudhyam", "shukra_moudhyam"}:
        c = _Clock(pan["place"]["zone"])
        m = sky.moudhyam(c.jd(sunrise.replace(tzinfo=None)))
        for name, key in (("Guruvu", "guru_moudhyam"), ("Shukrudu", "shukra_moudhyam")):
            if key in ex:
                day_ok &= check(key, not m[name]["combust"], separation=m[name]["separation"], limit=m[name]["limit"])
    if "eclipse" in ex:
        hit = [e for e in eclipses if e[0] < nxt and e[1] > sunrise]
        day_ok &= check("eclipse", not hit)

    # Conditions that change during the day: keep only the spans where all of them hold.
    base: list[Span] = [(sunrise, sunset if block.get("daytime_only") else nxt)]
    spans = base

    def keep(code: str, segs: list[dict], ok, who: int | None = None) -> None:
        # Each condition is reported on its own (does it hold at any time of the day?),
        # and the good windows are where all of them hold together.
        nonlocal spans
        own = _intersect(base, _where(segs, ok))
        checks.append({"code": code, "ok": bool(own), **({"person": who} if who is not None else {})})
        spans = _intersect(spans, own)

    if "tithi_good" in block or "tithi_never" in block:
        good, never = set(block.get("tithi_good", range(1, 31))), set(block.get("tithi_never", []))
        keep("tithi", pan["tithi"], lambda s: s["number"] in good and s["number"] not in never)
    if "nakshatra_good" in block or "nakshatra_never" in block:
        good, never = set(block.get("nakshatra_good", NAKSHATRAS)), set(block.get("nakshatra_never", []))
        keep("nakshatra", pan["nakshatra"], lambda s: s["name"] in good and s["name"] not in never)
    if "yoga_never" in block:
        keep("yoga", pan["yoga"], lambda s: s["name"] not in block["yoga_never"])
    if block.get("vishti_never"):
        keep("karana", pan["karana"], lambda s: not s["is_vishti"])
    lagnas = set(block.get("lagna_good", RASIS))
    p_rules = block.get("person", {})
    for pp in people:
        if p_rules.get("avoid_8th_lagna") and pp.get("lagna") is not None:
            lagnas.discard(RASIS[(pp["lagna"] + 7) % 12])
    if lagnas != set(RASIS) and pan.get("lagna"):
        keep("lagna", pan["lagna"], lambda s: s["name"] in lagnas)
    for i, pp in enumerate(people):
        who = i if many else None
        if p_rules.get("tarabalam"):
            keep("tarabalam", pan["nakshatra"], lambda s, n=pp["nakshatra"]: _tara_ok(p_rules["tarabalam"], n, NAKSHATRAS.index(s["name"])), who)
        if p_rules.get("chandrabalam"):
            keep("chandrabalam", pan["moon_rasi"], lambda s, r=pp["rasi"]: _chandra_ok(p_rules["chandrabalam"], r, RASIS.index(s["name"])), who)

    # Bad periods are cut out of whatever is left.
    av = pan["avoid_times"]
    cut = [(_t(x["start"]), _t(x["end"])) for k in AVOID for x in (av[k] if isinstance(av[k], list) else [av[k]])]
    spans = _subtract(spans, cut)
    spans = _subtract(spans, [e for e in eclipses])
    min_len = dt.timedelta(minutes=block.get("min_minutes", 24))
    spans = [s for s in spans if s[1] - s[0] >= min_len]

    good_times = [(_t(x["start"]), _t(x["end"])) for x in pan["good_times"]["amrita_kalam"]]
    if pan["good_times"]["abhijit"]:
        good_times.append((_t(pan["good_times"]["abhijit"]["start"]), _t(pan["good_times"]["abhijit"]["end"])))

    windows = []
    for a, b in spans:
        mid = a + (b - a) / 2
        nak = (_at(pan["nakshatra"], mid) or {}).get("name")
        windows.append({
            "start": a.isoformat(), "end": b.isoformat(), "minutes": round((b - a).total_seconds() / 60),
            "tithi": (_at(pan["tithi"], mid) or {}).get("name"),
            "nakshatra": (_at(pan["nakshatra"], mid) or {}).get("name"),
            "lagna": (_at(pan.get("lagna") or [], mid) or {}).get("name"),
            "good_time_overlap": any(c < b and d > a for c, d in good_times),
            **({"taras": [tara_name(pp["nakshatra"], NAKSHATRAS.index(nak)) for pp in people]} if many and nak else {}),
        })

    if day_ok and not windows and all(x["ok"] for x in checks):
        checks.append({"code": "no_common_window", "ok": False})
    suitable = day_ok and bool(windows)
    score = sum(w["minutes"] for w in windows) + 60 * sum(w["good_time_overlap"] for w in windows)
    return {"date": pan["date"], "suitable": suitable, "score": score if suitable else 0,
            "checks": checks, "windows": windows if day_ok else []}


# ---------- a date range ----------
def find_days(block: dict, place: dict, start: dt.date, days: int = DEFAULT_DAYS, person: dict | list[dict] | None = None) -> dict:
    """Suitable days in [start, start + days) at ``place`` ({zone, lat, lon}), best first."""
    if not 1 <= days <= MAX_DAYS:
        raise MuhurtamError("bad_range", f"The range must be 1 to {MAX_DAYS} days.")
    zone, lat, lon = place["zone"], float(place["lat"]), float(place["lon"])
    c = _Clock(zone)
    first = c.jd(dt.datetime.combine(start, dt.time()))
    ecl = sky.eclipses(first, first + days + 1.5, lat, lon) if "eclipse" in set(block.get("exclusions", [])) else []
    ecl_spans = [(c.local(e["start"]), c.local(e["end"])) for e in ecl]

    results = [judge_day(block, _panchang(start + dt.timedelta(days=i), zone, lat, lon), person, ecl_spans) for i in range(days)]
    suitable = sorted((r for r in results if r["suitable"]), key=lambda r: (-r["score"], r["date"]))
    return {
        "from": start.isoformat(), "days": days,
        "suitable": suitable,
        "not_suitable": [_not_suitable(r) for r in results if not r["suitable"]],
        "eclipses": [{"body": e["body"], "type": e["type"], "start": c.iso(e["start"]), "end": c.iso(e["end"])} for e in ecl],
    }


def _not_suitable(r: dict) -> dict:
    failed = [x for x in r["checks"] if not x["ok"]]
    out = {"date": r["date"], "failed": list(dict.fromkeys(x["code"] for x in failed))}
    who: dict[str, list[int]] = {}
    for x in failed:
        if "person" in x:
            who.setdefault(x["code"], []).append(x["person"])
    if who:
        out["people"] = who
    return out


__all__ = ["ACTIVITIES", "DEFAULT_DAYS", "PERSONAL", "MAX_DAYS", "MuhurtamError", "find_days", "judge_day", "load_rules", "person_from_chart", "ready", "tara_name"]
