"""Local birth time + IANA zone -> UTC offset (requirements §4 E2).

Zone rules come only from the pinned ``tzdata`` package, never from the
operating system, so Windows and Linux resolve every historical offset the
same way (pre-1955 Indian offsets, wartime +06:30, DST anywhere).
"""

from __future__ import annotations

import datetime as dt
import zoneinfo
from dataclasses import dataclass, field

# Ignore any system zoneinfo directory: use the tzdata package only.
zoneinfo.reset_tzpath(to=[])


@dataclass
class TimeResolutionError(Exception):
    """A local time that cannot be turned into one UTC offset."""

    error: str  # "unknown_zone" | "time_nonexistent" | "time_ambiguous"
    message: str
    candidates: list[dict[str, object]] = field(default_factory=list)


def format_offset(offset: dt.timedelta) -> str:
    """+05:30, -04:00, +05:53:20 (seconds only when present)."""
    total = int(offset.total_seconds())
    sign = "-" if total < 0 else "+"
    total = abs(total)
    hours, rest = divmod(total, 3600)
    minutes, seconds = divmod(rest, 60)
    text = f"{sign}{hours:02d}:{minutes:02d}"
    return f"{text}:{seconds:02d}" if seconds else text


def _exists(aware: dt.datetime, zone: zoneinfo.ZoneInfo) -> bool:
    """True when the wall time survives a round trip through UTC."""
    back = aware.astimezone(dt.timezone.utc).astimezone(zone)
    return back.replace(tzinfo=None) == aware.replace(tzinfo=None, fold=0)


def resolve_offset(local: dt.datetime, zone_name: str, fold: int | None = None) -> dt.timedelta:
    """Return the UTC offset in force at ``local`` (naive wall time) in ``zone_name``.

    Raises TimeResolutionError for an unknown zone, a wall time skipped by a
    clock change (DST gap), or a repeated wall time (DST overlap) when ``fold``
    does not say which of the two is meant.
    """
    try:
        zone = zoneinfo.ZoneInfo(zone_name)
    except (zoneinfo.ZoneInfoNotFoundError, ValueError) as exc:
        raise TimeResolutionError("unknown_zone", f"Unknown time zone: {zone_name}") from exc

    first = local.replace(tzinfo=zone, fold=0)
    second = local.replace(tzinfo=zone, fold=1)
    off0, off1 = first.utcoffset(), second.utcoffset()
    assert off0 is not None and off1 is not None
    candidates = [
        {"fold": 0, "offset": format_offset(off0)},
        {"fold": 1, "offset": format_offset(off1)},
    ]

    if off0 == off1:
        return off0
    if not _exists(first, zone):
        raise TimeResolutionError(
            "time_nonexistent",
            "The clocks skipped this local time (a daylight-saving change). Check the birth time.",
            candidates,
        )
    if fold is None:
        raise TimeResolutionError(
            "time_ambiguous",
            "This local time happened twice (clocks went back). Choose which one.",
            candidates,
        )
    return off1 if fold == 1 else off0
