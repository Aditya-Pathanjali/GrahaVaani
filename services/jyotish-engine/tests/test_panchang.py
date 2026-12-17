"""Daily panchangam (decision D15) against a published reference.

Reference: Drik Panchang day pages for Hyderabad (GeoNames 1269843,
17.38405 N 78.45636 E, Asia/Kolkata), 15-22 Dec 2026, read 2026-12-16.
They print whole minutes, so times must agree within 90 seconds. Sunrise and
sunset agree; moonrise is not compared (rising conventions differ by minutes).
A place and a date only: no personal data.
"""

from __future__ import annotations

import datetime as dt

import pytest
from fastapi.testclient import TestClient

from jyotish.api.app import app
from jyotish.panchang import panchang

HYD = {"zone": "Asia/Kolkata", "lat": 17.38405, "lon": 78.45636}
TOL = dt.timedelta(seconds=90)
client = TestClient(app)


def at(day: int, hhmm: str) -> dt.datetime:
    """'HH:MM' in IST on ``day`` December 2026."""
    h, m = map(int, hhmm.split(":"))
    return dt.datetime(2026, 12, day, h, m, tzinfo=dt.timezone(dt.timedelta(hours=5, minutes=30)))


def close(iso: str, ref: dt.datetime) -> bool:
    return abs(dt.datetime.fromisoformat(iso) - ref) <= TOL


# date: sunrise, sunset, first tithi end, first nakshatra end, first yoga end,
#       rahu, yamagandam, gulika, abhijit start (None on Wednesday),
#       durmuhurtam starts, varjyam starts, amrita starts   ((day, "HH:MM") pairs)
REFERENCE = {
    15: ("06:38", "17:44", "21:19", "11:52", "13:38", "14:58", "09:25", "12:11", "11:49",
         [(15, "08:51"), (15, "22:54")], [(15, "19:43")], [(16, "06:11")]),
    16: ("06:39", "17:45", "22:45", "14:02", "13:46", "12:12", "08:02", "10:49", None,
         [(16, "11:50")], [(16, "20:50")], []),
    17: ("06:39", "17:45", "23:25", "15:30", "13:22", "13:35", "06:39", "09:26", "11:50",
         [(17, "10:21"), (17, "14:48")], [(18, "01:22")], [(17, "07:01")]),
    18: ("06:40", "17:46", "23:14", "16:10", "12:19", "10:50", "14:59", "08:03", "11:51",
         [(18, "08:53"), (18, "12:35")], [(19, "04:04")], [(18, "11:14")]),
    19: ("06:40", "17:46", "22:09", "15:58", "10:35", "09:27", "13:36", "06:40", "11:51",
         [(19, "06:40"), (19, "07:25")], [], [(19, "13:35")]),
    20: ("06:41", "17:47", "20:14", "14:55", "08:10", "16:23", "12:14", "15:00", "11:52",
         [(20, "16:18")], [(20, "11:06"), (20, "23:48")], [(20, "08:02")]),
    21: ("06:41", "17:47", "17:36", "13:08", "01:32", "08:05", "10:51", "13:37", "11:52",
         [(21, "12:36"), (21, "14:50")], [(21, "23:57")], [(21, "08:42")]),
    22: ("06:42", "17:48", "14:23", "10:45", "21:32", "15:01", "09:28", "12:15", "11:53",
         [(22, "08:55"), (22, "22:57")], [(23, "00:52")], [(22, "08:35"), (23, "05:07")]),
}
# The yoga of 21 Dec ends after midnight (01:32 on the 22nd).
YOGA_NEXT_DAY = {21}

NAMES = {  # date: (tithi, paksha, nakshatra, yoga, karanas in order)
    15: ("Shashti", "Shukla", "Dhanishta", "Harshana", ["Kaulava", "Taitila", "Garaja"]),
    16: ("Saptami", "Shukla", "Satabhisham", "Vajra", ["Garaja", "Vanija", "Vishti"]),
    20: ("Ekadashi", "Shukla", "Ashwini", "Parigha", ["Vanija", "Vishti", "Bava"]),
    21: ("Dwadashi", "Shukla", "Bharani", "Siddha", ["Bava", "Balava", "Kaulava", "Taitila"]),
}


@pytest.mark.parametrize("day", sorted(REFERENCE))
def test_times_match_reference(day: int) -> None:
    (rise, sset, tithi, nak, yoga, rahu, yama, gulika, abhijit,
     dur, varjyam, amrita) = REFERENCE[day]
    p = panchang(dt.date(2026, 12, day), **HYD)
    assert close(p["sun"]["sunrise"], at(day, rise))
    assert close(p["sun"]["sunset"], at(day, sset))
    assert close(p["tithi"][0]["end"], at(day, tithi))
    assert close(p["nakshatra"][0]["end"], at(day, nak))
    assert close(p["yoga"][0]["end"], at(day + (day in YOGA_NEXT_DAY), yoga))
    avoid, good = p["avoid_times"], p["good_times"]
    assert close(avoid["rahu_kalam"]["start"], at(day, rahu))
    assert close(avoid["yamagandam"]["start"], at(day, yama))
    assert close(avoid["gulika_kalam"]["start"], at(day, gulika))
    if abhijit is None:
        assert good["abhijit"] is None
    else:
        assert close(good["abhijit"]["start"], at(day, abhijit))
    for got, want in ((avoid["durmuhurtam"], dur), (avoid["varjyam"], varjyam), (good["amrita_kalam"], amrita)):
        assert len(got) == len(want), (got, want)
        for g, (d, hm) in zip(got, want):
            assert close(g["start"], at(d, hm)), (g, d, hm)


@pytest.mark.parametrize("day", sorted(NAMES))
def test_names_match_reference(day: int) -> None:
    tithi, paksha, nak, yoga, karanas = NAMES[day]
    p = panchang(dt.date(2026, 12, day), **HYD)
    assert (p["tithi"][0]["name"], p["tithi"][0]["paksha"]) == (tithi, paksha)
    assert p["nakshatra"][0]["name"] == nak
    assert p["yoga"][0]["name"] == yoga
    assert [k["name"] for k in p["karana"]] == karanas


def test_calendar_year_and_month() -> None:
    p = panchang(dt.date(2026, 12, 16), **HYD)
    assert p["vara"]["name"] == "Budhavaaram"
    assert p["year"] == {"samvatsara": "Parabhava", "shaka": 1948, "ayana": "Dakshinayanam",
                         "ruthu": "Hemanta", "masa": "Margashiram", "adhika": False,
                         "masa_system": "amanta"}


@pytest.mark.parametrize(("date", "samvatsara", "masa"), [
    (dt.date(2025, 3, 25), "Krodhi", "Phalgunam"),       # just before Ugadi 2025 (30 Mar)
    (dt.date(2025, 4, 2), "Vishwavasu", "Chaitram"),     # just after it
    (dt.date(2026, 3, 22), "Parabhava", "Chaitram"),     # after Ugadi 2026 (19 Mar)
])
def test_year_turns_at_ugadi(date: dt.date, samvatsara: str, masa: str) -> None:
    p = panchang(date, **HYD)
    assert (p["year"]["samvatsara"], p["year"]["masa"]) == (samvatsara, masa)


def test_api_shape_and_errors() -> None:
    ok = client.post("/v1/panchang", json={"date": "2026-12-16", **HYD})
    assert ok.status_code == 200
    body = ok.json()
    assert body["ayanamsa"].startswith("Lahiri") and body["panchang"]["date"] == "2026-12-16"

    bad_zone = client.post("/v1/panchang", json={"date": "2026-12-16", **HYD, "zone": "Mars/Olympus"})
    assert bad_zone.status_code == 422 and bad_zone.json()["detail"]["error"] == "unknown_zone"
    for date, kind in (("2026-12-16", "polar night"), ("2026-06-21", "midnight sun")):
        polar = client.post("/v1/panchang", json={"date": date, **HYD, "lat": 78.2})
        assert polar.status_code == 422 and polar.json()["detail"]["error"] == "no_sunrise"
        assert kind in polar.json()["detail"]["message"]
    extra = client.post("/v1/panchang", json={"date": "2026-12-16", **HYD, "name": "x"})
    assert extra.status_code == 422


def test_other_zone_uses_local_clock() -> None:
    # New York in summer: sunrise near 05:25 EDT; times carry the -04:00 offset.
    p = panchang(dt.date(2026, 6, 21), "America/New_York", 40.71427, -74.00597)
    rise = dt.datetime.fromisoformat(p["sun"]["sunrise"])
    assert rise.utcoffset() == dt.timedelta(hours=-4)
    assert dt.time(5, 15) <= rise.time() <= dt.time(5, 35)


# ---------- panchangam styles (decision D19) ----------
CHENNAI = {"zone": "Asia/Kolkata", "lat": 13.0878, "lon": 80.2785}


@pytest.mark.parametrize(("date", "masa", "day", "year"), [
    (dt.date(2026, 1, 13), "Margazhi", 29, "Vishwavasu"),
    (dt.date(2026, 1, 14), "Thai", 1, "Vishwavasu"),       # Pongal: Makara sankranti before sunset
    (dt.date(2025, 4, 13), "Panguni", 30, "Krodhi"),      # Panguni began after sunset on 14 Mar, so 15 Mar was day 1
    (dt.date(2025, 4, 14), "Chithirai", 1, "Vishwavasu"),  # Tamil New Year: the year turns here, not at Ugadi
    (dt.date(2026, 4, 14), "Chithirai", 1, "Parabhava"),
])
def test_tamil_solar_calendar(date: dt.date, masa: str, day: int, year: str) -> None:
    t = panchang(date, **CHENNAI)["calendars"]["tamil"]
    assert (t["masa"], t["day"], t["samvatsara"]) == (masa, day, year)


@pytest.mark.parametrize(("date", "amanta", "paksha", "purnimanta", "vs"), [
    (dt.date(2025, 3, 25), "Phalgunam", "Krishna", "Chaitram", 2081),  # dark half: named one month ahead
    (dt.date(2025, 4, 2), "Chaitram", "Shukla", "Chaitram", 2082),     # Vikram Samvat turns at Chaitra Shukla 1
    (dt.date(2026, 1, 13), "Pushyam", "Krishna", "Maagham", 2082),
    (dt.date(2026, 12, 16), "Margashiram", "Shukla", "Margashiram", 2083),
])
def test_purnimanta_months(date: dt.date, amanta: str, paksha: str, purnimanta: str, vs: int) -> None:
    cal = panchang(date, **HYD)["calendars"]
    assert (cal["amanta"]["masa"], cal["amanta"]["paksha"]) == (amanta, paksha)
    assert (cal["purnimanta"]["masa"], cal["purnimanta"]["vikram_samvat"]) == (purnimanta, vs)


def test_styles_share_the_amanta_year_block() -> None:
    p = panchang(dt.date(2026, 12, 16), **HYD)
    assert p["calendars"]["amanta"]["masa"] == p["year"]["masa"]
    assert p["calendars"]["amanta"]["samvatsara"] == p["year"]["samvatsara"]


# ---------- lagnam through the day (decision D20) ----------
def test_lagna_table_covers_the_day_in_order() -> None:
    p = panchang(dt.date(2026, 12, 17), **HYD)
    lag = p["lagna"]
    assert lag[0]["start"] <= p["sun"]["sunrise"] < lag[0]["end"]
    assert lag[-1]["start"] < p["sun"]["next_sunrise"] <= lag[-1]["end"]
    assert all(a["end"] == b["start"] for a, b in zip(lag, lag[1:]))
    names = [x["name"] for x in lag]
    rasis = ("Mesham", "Vrushabham", "Mithunam", "Karkatakam", "Simham", "Kanya",
             "Tula", "Vruschikam", "Dhanussu", "Makaram", "Kumbham", "Meenam")
    assert all(rasis.index(b) == (rasis.index(a) + 1) % 12 for a, b in zip(names, names[1:]))
    assert 12 <= len(lag) <= 14


def test_lagna_matches_the_birth_chart_engine() -> None:
    """At the middle of each lagnam window, the vendor chart engine gives the same lagnam."""
    p = panchang(dt.date(2026, 12, 17), **HYD)
    for w in p["lagna"][1:-1]:
        start, end = dt.datetime.fromisoformat(w["start"]), dt.datetime.fromisoformat(w["end"])
        mid = start + (end - start) / 2
        res = client.post("/v1/chart", json={
            "date": mid.date().isoformat(), "time": mid.strftime("%H:%M:%S"), **HYD, "today": "2026-12-17",
        })
        assert res.status_code == 200, res.text
        assert res.json()["chart"]["lagna"]["rasi"] == w["name"], mid


def test_no_lagna_table_beyond_60_degrees() -> None:
    p = panchang(dt.date(2026, 6, 1), zone="Europe/Oslo", lat=62.0, lon=10.0)
    assert p["lagna"] == []
