"""/v1/compatibility. Synthetic charts only (decision D10)."""

import json
import os
import subprocess
import sys

from fastapi.testclient import TestClient

from jyotish.api.app import app
from jyotish.compat import COMPAT_SCRIPT, NAKSHATRAS

client = TestClient(app)
TODAY = "2026-12-15"

# Synthetic sample charts from decision D10.
A = {"gender": "male", "birth": {"date": "1999-07-23", "time": "11:08:00", "zone": "Asia/Kolkata",
                                 "lat": 16.5062, "lon": 80.648}}
B = {"gender": "female", "birth": {"date": "2000-02-11", "time": "17:52:00", "zone": "Asia/Kolkata",
                                   "lat": 17.385, "lon": 78.4867}}


def direct(*argv: str) -> dict:
    proc = subprocess.run([sys.executable, str(COMPAT_SCRIPT), *argv], capture_output=True, text=True,
                          encoding="utf-8", check=True, env={**os.environ, "PYTHONIOENCODING": "utf-8"})
    return json.loads(proc.stdout)


def test_full_charts_match_unmodified_script() -> None:
    res = client.post("/v1/compatibility", json={"a": A, "b": B, "today": TODAY})
    assert res.status_code == 200, res.text
    body = res.json()
    assert body["partners"]["A"] == {"mode": "birth", "zone": "Asia/Kolkata", "tz_offset_applied": "+05:30"}
    expected = direct("match", "--a-date", "1999-07-23", "--a-time", "11:08:00", "--a-tz", "5.5",
                      "--a-lat", "16.5062", "--a-lon", "80.648", "--a-gender", "male",
                      "--b-date", "2000-02-11", "--b-time", "17:52:00", "--b-tz", "5.5",
                      "--b-lat", "17.385", "--b-lon", "78.4867", "--b-gender", "female",
                      "--today", TODAY, "--node", "mean")
    assert body["result"] == expected
    assert len(body["result"]["orientations"]) == 1
    assert "kuja_dosham" in body["result"]


def test_moon_only_mode_matches_script() -> None:
    req = {"a": {"gender": "female", "moon": {"nakshatra": "Rohini", "pada": 2}},
           "b": {"gender": "male", "moon": {"nakshatra": "Moola", "pada": 1}}, "today": TODAY}
    body = client.post("/v1/compatibility", json=req).json()
    expected = direct("match", "--a-moon", "Rohini-2", "--a-gender", "female",
                      "--b-moon", "Moola-1", "--b-gender", "male", "--today", TODAY, "--node", "mean")
    assert body["result"] == expected
    assert body["result"]["orientations"][0]["ashtakoota"]["total"] == 14  # vendor selftest value
    assert body["partners"]["A"] == {"mode": "moon"}


def test_same_gender_pair_gets_both_orientations() -> None:
    req = {"a": {**A, "gender": "female"}, "b": B, "today": TODAY}
    body = client.post("/v1/compatibility", json=req).json()
    assert len(body["result"]["orientations"]) == 2


def test_under_18_is_refused() -> None:
    young = {"gender": "male", "birth": {**A["birth"], "date": "2012-01-01"}}
    res = client.post("/v1/compatibility", json={"a": young, "b": B, "today": TODAY})
    assert res.status_code == 422
    assert res.json()["detail"]["error"] == "under_18"


def test_ambiguous_time_names_the_partner() -> None:
    ny = {"gender": "female", "birth": {"date": "1990-10-28", "time": "01:30:00",
                                        "zone": "America/New_York", "lat": 40.71, "lon": -74.0}}
    res = client.post("/v1/compatibility", json={"a": A, "b": ny, "today": TODAY})
    assert res.status_code == 422
    detail = res.json()["detail"]
    assert detail["error"] == "time_ambiguous"
    assert detail["partner"] == "B"


def test_bad_inputs_are_rejected() -> None:
    both = {"gender": "male", "birth": A["birth"], "moon": {"nakshatra": "Rohini", "pada": 1}}
    neither = {"gender": "male"}
    bad_star = {"gender": "male", "moon": {"nakshatra": "Pluto", "pada": 1}}
    bad_pada = {"gender": "male", "moon": {"nakshatra": "Rohini", "pada": 5}}
    for p in (both, neither, bad_star, bad_pada):
        assert client.post("/v1/compatibility", json={"a": p, "b": B, "today": TODAY}).status_code == 422


def test_nakshatra_list_matches_engine() -> None:
    sys.path.insert(0, str(COMPAT_SCRIPT.parent))
    import jyotish_core  # vendor core, read-only

    assert tuple(jyotish_core.NAK) == NAKSHATRAS
