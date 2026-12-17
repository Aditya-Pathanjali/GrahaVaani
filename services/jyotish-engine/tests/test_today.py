"""Today for you (decision D16): Tarabalam / Chandrabalam rules and the API.

Reference: Drik Panchang "Chandrabalam & Tarabalam" lists for Hyderabad on
16 and 19 Dec 2026 (read 2026-12-16), as nakshatra / rasi indices
(0 = Ashwini / Mesham). Birth data here is the repo's synthetic test chart.
"""

from __future__ import annotations

import datetime as dt
import re

import pytest
from fastapi.testclient import TestClient

from jyotish import today
from jyotish.api.app import app
from jyotish.chart import run_chart
from jyotish.panchang import NAKSHATRAS, RASIS

client = TestClient(app)

# Day's Moon nakshatram -> birth nakshatras Drik lists as having good Tarabalam.
GOOD_TARA = {
    23: [0, 2, 4, 6, 7, 9, 11, 13, 15, 16, 18, 20, 22, 24, 25],      # 16 Dec until 2:02 PM (Satabhisham)
    24: [1, 3, 5, 7, 8, 10, 12, 14, 16, 17, 19, 21, 23, 25, 26],     # 16 Dec after (Purvabhadra)
    26: [0, 1, 3, 5, 7, 9, 10, 12, 14, 16, 18, 19, 21, 23, 25],      # 19 Dec until 3:58 PM (Revati)
    0: [1, 2, 4, 6, 8, 10, 11, 13, 15, 17, 19, 20, 22, 24, 26],      # 19 Dec after (Ashwini)
}
# Day's Moon rasi -> (birth rasis with good Chandrabalam, rasi with Chandrashtamam).
GOOD_CHANDRA = {
    10: ([0, 1, 4, 5, 8, 10], 3),   # 16 Dec, Kumbham
    11: ([1, 2, 5, 6, 9, 11], 4),   # 19 Dec until 3:58 PM, Meenam
    0: ([0, 2, 3, 6, 7, 10], 5),    # 19 Dec after, Mesham
}


@pytest.mark.parametrize("day_nak", sorted(GOOD_TARA))
def test_tarabalam_matches_reference(day_nak: int) -> None:
    good = [b for b in range(27) if today.tara(b, day_nak)["quality"] == "good"]
    assert good == GOOD_TARA[day_nak]


@pytest.mark.parametrize("day_rasi", sorted(GOOD_CHANDRA))
def test_chandrabalam_matches_reference(day_rasi: int) -> None:
    good, ashtama = GOOD_CHANDRA[day_rasi]
    assert [b for b in range(12) if today.chandra(b, day_rasi)["quality"] == "good"] == good
    assert [b for b in range(12) if today.chandra(b, day_rasi)["chandrashtamam"]] == [ashtama]


def test_tara_names_and_janma() -> None:
    assert today.tara(5, 5)["name"] == "Janma" and today.tara(5, 5)["quality"] == "neutral"
    assert [today.tara(0, n)["name"] for n in range(9)] == [t[0] for t in today.TARAS]
    assert today.tara(0, 9)["name"] == "Janma" and today.tara(0, 9)["count"] == 10


def test_verdicts() -> None:
    good_t, bad_t, janma = today.tara(0, 1), today.tara(0, 2), today.tara(0, 0)
    good_c, weak_c, ashtama = today.chandra(0, 0), today.chandra(0, 1), today.chandra(0, 7)
    assert today.verdict(good_t, good_c) == "good"
    assert today.verdict(good_t, ashtama) == "careful"   # Chandrashtamam always wins
    assert today.verdict(bad_t, weak_c) == "careful"
    assert today.verdict(bad_t, good_c) == "mixed"
    assert today.verdict(janma, good_c) == "mixed"
    assert today.verdict(good_t, weak_c) == "mixed"


def test_tara_guide_follows_tara_order() -> None:
    assert [(g["name"], g["quality"]) for g in today.TARA_GUIDE] == [(t[0], t[1]) for t in today.TARAS]


def test_wording_avoids_banned_topics() -> None:
    """Requirements §8: no death, accidents or disease in any daily text."""
    guide = [" ".join((g["meaning"], g["about"], g["good_for"], g["go_easy_on"])) for g in today.TARA_GUIDE]
    text = " ".join([t[2] for t in today.TARAS] + list(today.CHANDRA_NOTE.values()) + guide).lower()
    assert not re.search(r"death|die|dying|accident|disease|illness|danger", text)


BIRTH = {"date": "1999-07-23", "time": "11:08:00", "zone": "Asia/Kolkata", "lat": 16.50745, "lon": 80.6466}
HYD = {"zone": "Asia/Kolkata", "lat": 17.38405, "lon": 78.45636}


def test_api_reading_and_parity_with_chart() -> None:
    r = client.post("/v1/today", json={"birth": BIRTH, "day": "2026-12-19", "place": HYD})
    assert r.status_code == 200
    rd = r.json()["reading"]
    direct = run_chart(date=BIRTH["date"], time=BIRTH["time"], tz_hours=5.5, lat=BIRTH["lat"],
                       lon=BIRTH["lon"], today="2026-12-19", node="mean")
    assert rd["janma"] == direct["janma"]
    assert rd["dasa"] == direct["vimshottari"]["current"]
    assert rd["gochara"] == direct["gochara_today"]
    assert [g["name"] for g in rd["tara_guide"]] == [t[0] for t in today.TARAS]

    # 19 Dec: Moon leaves Revati / Meenam together at ~3:58 PM, so two windows.
    w = rd["windows"]
    assert [(x["moon_nakshatra"], x["moon_rasi"]) for x in w] == [("Revati", "Meenam"), ("Ashwini", "Mesham")]
    assert w[0]["end"] == w[1]["start"]
    birth_nak = NAKSHATRAS.index(rd["janma"]["nakshatra"])
    birth_rasi = RASIS.index(rd["janma"]["rasi"])
    assert w[0]["tara"] == today.tara(birth_nak, 26) and w[1]["chandra"] == today.chandra(birth_rasi, 0)
    assert rd["headline"]["verdict"] in {"good", "mixed", "careful"}


def test_api_errors() -> None:
    early = client.post("/v1/today", json={"birth": BIRTH, "day": "1990-01-01", "place": HYD})
    assert early.status_code == 422 and early.json()["detail"]["error"] == "day_before_birth"
    extra = client.post("/v1/today", json={"birth": BIRTH, "day": "2026-12-19", "place": HYD, "name": "x"})
    assert extra.status_code == 422
    polar = client.post("/v1/today", json={"birth": BIRTH, "day": "2026-12-19", "place": {**HYD, "lat": 78.2}})
    assert polar.status_code == 422 and polar.json()["detail"]["error"] == "no_sunrise"


def test_headline_uses_daylight_window() -> None:
    pan = {
        "sun": {"sunrise": "2026-01-01T06:00:00+05:30", "sunset": "2026-01-01T18:00:00+05:30",
                "next_sunrise": "2026-01-02T06:00:00+05:30"},
        "nakshatra": [{"name": "Ashwini", "start": "2025-12-31T20:00:00+05:30", "end": "2026-01-01T08:00:00+05:30"},
                      {"name": "Bharani", "start": "2026-01-01T08:00:00+05:30", "end": "2026-01-02T09:00:00+05:30"}],
        "moon_rasi": [{"name": "Mesham", "start": "2025-12-30T00:00:00+05:30", "end": "2026-01-03T00:00:00+05:30"}],
    }
    chart = {"janma": {"rasi": "Mesham", "nakshatra": "Revati", "pada": 1},
             "vimshottari": {}, "gochara_today": {}}
    rd = today.day_reading(chart, pan)
    assert len(rd["windows"]) == 2
    assert rd["headline"]["window_start"] == "2026-01-01T08:00:00+05:30"
    assert dt.datetime.fromisoformat(rd["windows"][0]["start"]).hour == 6


# ---------- house facing and birth lagnam for the Ask page (decision D21) ----------
def test_house_facing_rule_table() -> None:
    from jyotish.facing import house_facing
    expected = {
        "East": ("Mesham", "Simham", "Dhanussu"),
        "South": ("Vrushabham", "Kanya", "Makaram"),
        "West": ("Mithunam", "Tula", "Kumbham"),
        "North": ("Karkatakam", "Vruschikam", "Meenam"),
    }
    for direction, rasis in expected.items():
        for r in rasis:
            f = house_facing(r)
            assert f["direction"] == direction, r
            assert tuple(f["rasis_with_this_direction"]) == rasis


def test_house_facing_matches_vendor_marriage_table() -> None:
    """The restated table must stay identical to the vendored marriage rules' direction table."""
    import pathlib
    from jyotish.facing import house_facing
    text = (pathlib.Path(__file__).parents[1] / "vendor/skills/marriage/references/marriage_rules.md").read_text("utf-8")
    rows = re.findall(r"^\| ([A-Za-z, ]+) \| (East|South|West|North) \|$", text, re.M)
    assert len(rows) == 4
    for rasis, direction in rows:
        for r in rasis.split(", "):
            assert house_facing(r)["direction"] == direction


def test_today_reading_carries_lagna_and_facing() -> None:
    rd = client.post("/v1/today", json={"birth": BIRTH, "day": "2026-12-19", "place": HYD}).json()["reading"]
    direct = run_chart(date=BIRTH["date"], time=BIRTH["time"], tz_hours=5.5, lat=BIRTH["lat"],
                       lon=BIRTH["lon"], today="2026-12-19", node="mean")
    assert rd["lagna"]["rasi"] == direct["lagna"]["rasi"]
    assert rd["house_facing"]["rasi"] == rd["janma"]["rasi"]
