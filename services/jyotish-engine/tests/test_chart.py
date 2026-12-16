"""/v1/chart and E2 time resolution. Synthetic charts only (decision D10)."""

import datetime as dt
import json
import os
import subprocess
import sys

import pytest
from fastapi.testclient import TestClient

from jyotish.api.app import app
from jyotish.chart import CHART_SCRIPT
from jyotish.timezone import TimeResolutionError, format_offset, resolve_offset

client = TestClient(app)

# The vendor self-test sample chart (synthetic): 1999-07-23 11:08 IST, Vijayawada.
SAMPLE = {
    "date": "1999-07-23", "time": "11:08:00", "zone": "Asia/Kolkata",
    "lat": 16.5062, "lon": 80.648, "today": "2026-12-15",
}


def test_chart_matches_unmodified_script() -> None:
    res = client.post("/v1/chart", json=SAMPLE)
    assert res.status_code == 200, res.text
    body = res.json()
    assert body["tz_offset_applied"] == "+05:30"
    assert body["computed_for_date"] == "2026-12-15"

    direct = subprocess.run(
        [sys.executable, str(CHART_SCRIPT), "--date", "1999-07-23", "--time", "11:08:00",
         "--tz", "5.5", "--lat", "16.5062", "--lon", "80.648", "--today", "2026-12-15"],
        capture_output=True, text=True, encoding="utf-8", check=True,
        env={**os.environ, "PYTHONIOENCODING": "utf-8"},
    )
    assert body["chart"] == json.loads(direct.stdout)


def test_chart_has_expected_sections() -> None:
    chart = client.post("/v1/chart", json=SAMPLE).json()["chart"]
    for key in ("lagna", "janma", "planets", "house_lords", "d9", "d10", "yogas_raw",
                "kuja_dosham_raw", "vimshottari", "gochara_today", "ingresses_next"):
        assert key in chart
    assert len(chart["planets"]) == 9


def test_ambiguous_time_returns_both_offsets() -> None:
    req = {**SAMPLE, "date": "2021-11-07", "time": "01:30:00", "zone": "America/New_York",
           "lat": 40.7128, "lon": -74.006}
    res = client.post("/v1/chart", json=req)
    assert res.status_code == 422
    detail = res.json()["detail"]
    assert detail["error"] == "time_ambiguous"
    assert [c["offset"] for c in detail["candidates"]] == ["-04:00", "-05:00"]

    picked = client.post("/v1/chart", json={**req, "fold": 1})
    assert picked.status_code == 200
    assert picked.json()["tz_offset_applied"] == "-05:00"


def test_nonexistent_time_is_rejected() -> None:
    req = {**SAMPLE, "date": "2021-03-14", "time": "02:30:00", "zone": "America/New_York",
           "lat": 40.7128, "lon": -74.006}
    res = client.post("/v1/chart", json=req)
    assert res.status_code == 422
    assert res.json()["detail"]["error"] == "time_nonexistent"


def test_unknown_zone_and_extra_fields_are_rejected() -> None:
    assert client.post("/v1/chart", json={**SAMPLE, "zone": "Mars/Olympus"}).json()["detail"]["error"] == "unknown_zone"
    assert client.post("/v1/chart", json={**SAMPLE, "name": "x"}).status_code == 422


@pytest.mark.parametrize(
    ("local", "zone", "expected"),
    [
        (dt.datetime(1943, 6, 1, 12, 0), "Asia/Kolkata", "+06:30"),   # wartime India
        (dt.datetime(1999, 7, 23, 11, 8, 59), "Asia/Kolkata", "+05:30"),
        (dt.datetime(2020, 1, 1, 0, 0), "Pacific/Kiritimati", "+14:00"),  # date line
        (dt.datetime(2020, 7, 1, 12, 0), "Europe/London", "+01:00"),
    ],
)
def test_historical_and_dst_offsets(local: dt.datetime, zone: str, expected: str) -> None:
    assert format_offset(resolve_offset(local, zone)) == expected


def test_resolve_offset_errors() -> None:
    with pytest.raises(TimeResolutionError) as exc:
        resolve_offset(dt.datetime(2021, 11, 7, 1, 30), "America/New_York")
    assert exc.value.error == "time_ambiguous"
