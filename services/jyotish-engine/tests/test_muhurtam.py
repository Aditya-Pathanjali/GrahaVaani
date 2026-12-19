"""Good-days finder groundwork (decision D29, step M1).

The rule blocks here are SYNTHETIC test fixtures, not muhurtam rules: real rules come only
from the shared pages of the Telugu edition of Muhurta Chintamani (docs/muhurtam-plan.md).
Synthetic chart A only.
"""

from __future__ import annotations

import datetime as dt
import importlib.util
import pathlib

import pytest

from jyotish import muhurtam as mu
from jyotish import sky
from jyotish.chart import run_chart
from jyotish.panchang import NAKSHATRAS, RASIS, _Clock, panchang
from jyotish.today import GOOD_CHANDRA, TARAS

VENDOR = pathlib.Path(__file__).parents[1] / "vendor/skills/andhra-jyotisham/scripts/compute_chart.py"
VIJAYAWADA = {"zone": "Asia/Kolkata", "lat": 16.5062, "lon": 80.648}
HYD = (17.385, 78.4867)
IST = _Clock("Asia/Kolkata")

SYNTHETIC = {
    "tithi_good": [2, 3, 5, 7, 10, 11, 13, 17, 18, 20, 22, 25, 26, 28],
    "nakshatra_good": ["Ashwini", "Rohini", "Mrugasira", "Pushyami", "Hasta", "Chitta", "Swati",
                       "Anuradha", "Shravanam", "Dhanishta", "Revati", "Uttara", "Uttarashadha", "Uttarabhadra"],
    "vishti_never": True,
    "exclusions": ["adhika_masa", "guru_moudhyam", "shukra_moudhyam", "eclipse"],
    "lagna_good": ["Vrushabham", "Mithunam", "Simham", "Kanya", "Vruschikam", "Kumbham", "Meenam"],
    "person": {"tarabalam": "good", "chandrabalam": "good", "avoid_8th_lagna": True},
}


@pytest.fixture(scope="module")
def person() -> dict:
    ch = run_chart(date="1999-07-23", time="11:08:00", tz_hours=5.5, lat=16.5062, lon=80.648, today="2026-12-18", node="mean")
    return mu.person_from_chart(ch)


def _jd(y: int, m: int, d: int, h: float = 6.0) -> float:
    return IST.jd(dt.datetime(y, m, d, int(h), int(h % 1 * 60)))


# ---------- sky ----------
def test_combustion_limits_match_the_vendor_engine() -> None:
    spec = importlib.util.spec_from_file_location("vendor_compute_chart", VENDOR)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)  # read-only
    for g in ("Guruvu", "Shukrudu"):
        assert sky.COMBUST[g] == mod.COMBUST[g]
    assert sky.COMBUST_VAKRA["Shukrudu"] == mod.COMBUST_VAKRA["Shukrudu"]


def test_moudhyam_around_known_conjunctions() -> None:
    assert sky.moudhyam(_jd(2026, 7, 29))["Guruvu"]["combust"]        # Jupiter conjunct Sun
    assert not sky.moudhyam(_jd(2026, 12, 18))["Guruvu"]["combust"]
    assert sky.moudhyam(_jd(2026, 1, 6))["Shukrudu"]["combust"]       # superior conjunction
    inferior = sky.moudhyam(_jd(2026, 10, 24))["Shukrudu"]             # inferior conjunction
    assert inferior["combust"] and inferior["vakra"] and inferior["limit"] == 8.0


def test_eclipses_visible_at_the_place() -> None:
    hyd = sky.eclipses(_jd(2026, 1, 1, 0), _jd(2027, 1, 1, 0), *HYD)
    assert [(e["body"], IST.local(e["start"]).date().isoformat()) for e in hyd] == [("lunar", "2026-03-03")]
    end = IST.local(hyd[0]["end"])
    assert (end.hour, end.minute) in ((18, 46), (18, 47), (18, 48))  # seen from moonrise in India
    london = sky.eclipses(_jd(2026, 8, 1, 0), _jd(2026, 9, 1, 0), 51.5, -0.12)
    assert [e["body"] for e in london] == ["solar", "lunar"]           # 12 Aug and 28 Aug 2026


# ---------- span helpers ----------
def test_span_helpers() -> None:
    t = lambda h: dt.datetime(2026, 1, 1, h)  # noqa: E731
    assert mu._intersect([(t(1), t(5))], [(t(0), t(2)), (t(4), t(9))]) == [(t(1), t(2)), (t(4), t(5))]
    assert mu._subtract([(t(1), t(9))], [(t(2), t(3)), (t(5), t(6))]) == [(t(1), t(2)), (t(3), t(5)), (t(6), t(9))]
    assert mu._subtract([(t(1), t(2))], [(t(0), t(3))]) == []


# ---------- one day ----------
def _inside(segs: list[dict], t: dt.datetime) -> dict:
    s = mu._at(segs, t)
    assert s is not None
    return s


def test_windows_meet_every_condition(person: dict) -> None:
    found = mu.find_days(SYNTHETIC, VIJAYAWADA, dt.date(2026, 12, 18), 30, person)
    assert found["suitable"], "the synthetic block should leave some days"
    eighth = RASIS[(person["lagna"] + 7) % 12]
    for day in found["suitable"]:
        pan = panchang(dt.date.fromisoformat(day["date"]), **VIJAYAWADA)
        avoid = pan["avoid_times"]
        bad = [avoid["rahu_kalam"], avoid["yamagandam"], avoid["gulika_kalam"], *avoid["durmuhurtam"], *avoid["varjyam"]]
        for w in day["windows"]:
            a, b = mu._t(w["start"]), mu._t(w["end"])
            assert w["minutes"] >= 24
            for x in bad:
                assert b <= mu._t(x["start"]) or a >= mu._t(x["end"]), (day["date"], w, x)
            for t in (a + (b - a) * k / 4 for k in range(1, 4)):
                assert _inside(pan["tithi"], t)["number"] in SYNTHETIC["tithi_good"]
                nak = _inside(pan["nakshatra"], t)["name"]
                assert nak in SYNTHETIC["nakshatra_good"]
                lagna = _inside(pan["lagna"], t)["name"]
                assert lagna in SYNTHETIC["lagna_good"] and lagna != eighth
                assert not _inside(pan["karana"], t)["is_vishti"]
                assert TARAS[((NAKSHATRAS.index(nak) - person["nakshatra"]) % 27) % 9][1] == "good"
                moon = RASIS.index(_inside(pan["moon_rasi"], t)["name"])
                assert (moon - person["rasi"]) % 12 + 1 in GOOD_CHANDRA


def test_best_days_come_first(person: dict) -> None:
    days = mu.find_days(SYNTHETIC, VIJAYAWADA, dt.date(2026, 12, 18), 30, person)["suitable"]
    assert [d["score"] for d in days] == sorted((d["score"] for d in days), reverse=True)


def test_eclipse_day_is_left_out() -> None:
    block = {"exclusions": ["eclipse"]}
    place = {"zone": "Asia/Kolkata", "lat": HYD[0], "lon": HYD[1]}
    out = mu.find_days(block, place, dt.date(2026, 3, 2), 3)
    assert [e["body"] for e in out["eclipses"]] == ["lunar"]
    assert {"date": "2026-03-03", "failed": ["eclipse"]} in out["not_suitable"]
    assert {d["date"] for d in out["suitable"]} == {"2026-03-02", "2026-03-04"}


def test_moudhyam_days_are_left_out() -> None:
    out = mu.find_days({"exclusions": ["guru_moudhyam"]}, VIJAYAWADA, dt.date(2026, 7, 28), 3)
    assert not out["suitable"] and all(x["failed"] == ["guru_moudhyam"] for x in out["not_suitable"])


def test_weekday_rule_and_independent_reasons() -> None:
    block = {"weekday_good": ["Guruvaaram"], "tithi_good": [99]}  # no tithi 99: every day fails it
    out = mu.find_days(block, VIJAYAWADA, dt.date(2026, 12, 14), 7)
    assert not out["suitable"]
    by_day = {x["date"]: x["failed"] for x in out["not_suitable"]}
    assert by_day["2026-12-17"] == ["tithi"]               # a Thursday: weekday passes
    assert by_day["2026-12-18"] == ["weekday", "tithi"]


def test_without_a_person_only_the_day_is_judged() -> None:
    out = mu.find_days({"tithi_good": list(range(1, 31))}, VIJAYAWADA, dt.date(2026, 12, 18), 2)
    assert len(out["suitable"]) == 2
    assert all(c["code"] not in ("tarabalam", "chandrabalam") for d in out["suitable"] for c in d["checks"])


def test_range_is_capped() -> None:
    with pytest.raises(mu.MuhurtamError):
        mu.find_days({}, VIJAYAWADA, dt.date(2026, 12, 18), mu.MAX_DAYS + 1)
    assert mu.DEFAULT_DAYS == 60 and mu.MAX_DAYS == 180


def test_no_activity_is_offered_without_source_and_review() -> None:
    rules = mu.load_rules()
    activities = {k for k in rules if not k.startswith("_")}
    assert activities == {"vehicle", "gruhapravesam", "house_shift", "business_start",
                          "annaprasana", "aksharabhyasam", "school_start", "property"}
    for name in activities:
        block = rules[name]
        if block.get("source") or len(block) > 2:
            assert block.get("source") and block.get("reviewed_by"), f"{name}: rules need a cited source and a reviewer"
    assert not mu.ready({"source": "x", "reviewed_by": ""}) and mu.ready({"source": "x", "reviewed_by": "y"})



# ---------- /v1/muhurtam ("Good days for you", personal mode) ----------
def _post(**extra):
    from fastapi.testclient import TestClient

    from jyotish.api.app import app

    body = {"birth": {"date": "1999-07-23", "time": "11:08:00", "zone": "Asia/Kolkata", "lat": 16.5062, "lon": 80.648},
            "place": VIJAYAWADA, "start": "2026-12-18", "days": 30, **extra}
    return TestClient(app).post("/v1/muhurtam", json=body)


def test_api_personal_mode_until_rules_are_reviewed() -> None:
    res = _post(activity="gruhapravesam")
    assert res.status_code == 200, res.text
    out = res.json()
    assert out["mode"] == "personal" and out["source"] is None  # no reviewed block yet
    assert (out["birth_star"], out["birth_rasi"]) == ("Anuradha", "Vruschikam")
    assert out["suitable"]
    for day in out["suitable"]:
        codes = {c["code"]: c["ok"] for c in day["checks"]}
        assert codes["tarabalam"] and codes["chandrabalam"] and codes["guru_moudhyam"] and codes["shukra_moudhyam"]
        pan = panchang(dt.date.fromisoformat(day["date"]), **VIJAYAWADA)
        sunset = mu._t(pan["sun"]["sunset"])
        assert all(mu._t(w["end"]) <= sunset and w["minutes"] >= 48 for w in day["windows"])


def test_api_rejects_bad_input() -> None:
    assert _post(days=181).status_code == 422
    assert _post(activity="wedding").status_code == 422
