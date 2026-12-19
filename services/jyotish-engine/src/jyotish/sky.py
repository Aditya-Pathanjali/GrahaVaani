"""Sky events used by the good-days finder (decision D29, step M1). New code, not vendored.

- Moudhyam: Guruvu or Shukrudu too close to Ravi (combust). Limits restated from
  compute_chart.py / rules.md §3; tests/test_muhurtam.py keeps them identical.
- Eclipses (grahanam): solar and lunar eclipses visible at a place.

Same ephemeris settings as panchang.py (Moshier). Separation from Ravi does not depend on
the ayanamsa, so sidereal longitudes are used as elsewhere.
"""

from __future__ import annotations

import swisseph as swe

from jyotish.panchang import FLAGS

COMBUST = {"Guruvu": 11.0, "Shukrudu": 10.0}
COMBUST_VAKRA = {"Shukrudu": 8.0}
_IDS = {"Guruvu": swe.JUPITER, "Shukrudu": swe.VENUS}


def _lon_speed(jd: float, pid: int) -> tuple[float, float]:
    res = swe.calc_ut(jd, pid, FLAGS)
    xx = res[0] if isinstance(res[0], (tuple, list)) else res
    return xx[0] % 360.0, xx[3]


def moudhyam(jd: float) -> dict[str, dict]:
    """Guruvu and Shukrudu at ``jd``: separation from Ravi, retrograde, and whether combust."""
    sun = _lon_speed(jd, swe.SUN)[0]
    out = {}
    for name, pid in _IDS.items():
        lon, speed = _lon_speed(jd, pid)
        sep = abs((lon - sun + 180.0) % 360.0 - 180.0)
        vakra = speed < 0
        limit = COMBUST_VAKRA.get(name, COMBUST[name]) if vakra else COMBUST[name]
        out[name] = {"separation": round(sep, 2), "vakra": vakra, "limit": limit, "combust": sep < limit}
    return out


def eclipses(start_jd: float, end_jd: float, lat: float, lon: float) -> list[dict]:
    """Eclipses visible at the place whose visible part overlaps [start_jd, end_jd).

    Solar: first to last contact. Lunar: umbral (partial or total) phase only; penumbral-only
    eclipses are left out, as Telugu panchangams do not observe them. Swiss Ephemeris gives 0 for
    a contact that happens below the horizon; the visible part then starts at sunrise / moonrise
    or ends at sunset / moonset, which it reports in the same result.
    """
    geo = (lon, lat, 0.0)
    found: list[dict] = []

    jd = start_jd - 1.0
    while True:
        flags, tret, _ = swe.sol_eclipse_when_loc(jd, geo, swe.FLG_MOSEPH)
        if tret[0] - 1.0 >= end_jd:
            break
        a, b = tret[1] or tret[5], tret[4] or tret[6]
        if flags & swe.ECL_VISIBLE and a and b and a < end_jd and b > start_jd:
            kind = "total" if flags & swe.ECL_TOTAL else "annular" if flags & swe.ECL_ANNULAR else "partial"
            found.append({"body": "solar", "type": kind, "start": a, "end": b})
        jd = tret[0] + 1.0

    jd = start_jd - 1.0
    while True:
        flags, tret, _ = swe.lun_eclipse_when_loc(jd, geo, swe.FLG_MOSEPH)
        if tret[0] - 1.0 >= end_jd:
            break
        umbral = flags & (swe.ECL_PARTIAL | swe.ECL_TOTAL)
        a, b = tret[2] or tret[8], tret[3] or tret[9]
        if umbral and a and b and a < end_jd and b > start_jd:
            found.append({"body": "lunar", "type": "total" if flags & swe.ECL_TOTAL else "partial", "start": a, "end": b})
        jd = tret[0] + 1.0

    return sorted(found, key=lambda e: e["start"])
