"""Dates on which Shani, Guruvu and Rahuvu change sign (Lahiri, like the rest of the engine)."""

from __future__ import annotations

import datetime as dt
from functools import lru_cache

import swisseph as swe

from jyotish.panchang import FLAGS

BODY = {"Shani": swe.SATURN, "Guruvu": swe.JUPITER, "Rahuvu": swe.MEAN_NODE}
STEP = 4  # days; the slowest turn-backs last months, so none is stepped over


def _sign(graha: str, day: int) -> int:
    d = dt.date.fromordinal(day)
    swe.set_sid_mode(swe.SIDM_LAHIRI, 0, 0)
    return int(swe.calc_ut(swe.julday(d.year, d.month, d.day, 12.0), BODY[graha], FLAGS)[0][0] % 360 // 30)


@lru_cache(maxsize=256)
def spans(graha: str, start: dt.date, end: dt.date) -> tuple[tuple[int, dt.date, dt.date], ...]:
    """(sign, first day, last day) from start to end, in order. A turn back into a sign is its own span."""
    a, z = start.toordinal(), end.toordinal()
    out, first, sign, day = [], a, _sign(graha, a), a
    while day < z:
        nxt = min(day + STEP, z)
        s = _sign(graha, nxt)
        if s != sign:
            lo, hi = day, nxt
            while hi - lo > 1:
                mid = (lo + hi) // 2
                lo, hi = (mid, hi) if _sign(graha, mid) == sign else (lo, mid)
            out.append((sign, dt.date.fromordinal(first), dt.date.fromordinal(hi - 1)))
            first, sign = hi, _sign(graha, hi)
            day = hi
        else:
            day = nxt
    out.append((sign, dt.date.fromordinal(first), dt.date.fromordinal(z)))
    return tuple(out)


PHASES = {"elinati": (12, 1, 2), "ardhashtama": (4,), "ashtama": (8,)}


def shani_phases(moon: int, start: dt.date, end: dt.date) -> list[tuple[str, dt.date, dt.date]]:
    """Shani's testing phases from the birth Moon that touch start..end (rules.md §12).

    Shani turns back for some months each year; short gaps inside one phase are joined.
    """
    out = []
    sky = spans("Shani", start - dt.timedelta(days=3700), end + dt.timedelta(days=3700))
    for name, houses in PHASES.items():
        runs: list[list[dt.date]] = []
        for sign, a, b in sky:
            if (sign - moon) % 12 + 1 in houses:
                if runs and (a - runs[-1][1]).days < 400:
                    runs[-1][1] = b
                else:
                    runs.append([a, b])
        out += [(name, a, b) for a, b in runs if b >= start and a <= end]
    return sorted(out, key=lambda p: p[1])
