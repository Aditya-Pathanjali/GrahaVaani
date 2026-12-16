"""Chart & Today: the unmodified vendor ``compute_chart.py`` (decision D13)."""

from __future__ import annotations

from jyotish.runner import EngineRunError, run_script
from jyotish.snapshot import SKILLS_DIR

CHART_SCRIPT = SKILLS_DIR / "andhra-jyotisham" / "scripts" / "compute_chart.py"

__all__ = ["CHART_SCRIPT", "EngineRunError", "chart_argv", "run_chart"]


def chart_argv(*, date: str, time: str, tz_hours: float, lat: float, lon: float,
               today: str, node: str = "mean") -> list[str]:
    """The script's own CLI flags (kept identical for later parity tests)."""
    return [
        "--date", date, "--time", time, "--tz", repr(tz_hours),
        "--lat", repr(lat), "--lon", repr(lon), "--today", today, "--node", node,
    ]


def run_chart(**kwargs: object) -> dict:
    return run_script(CHART_SCRIPT, chart_argv(**kwargs), timeout=30)  # type: ignore[arg-type]
