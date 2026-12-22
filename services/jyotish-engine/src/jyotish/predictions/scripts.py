"""Runs the vendored career, love and marriage scripts, and our timing worker, as subprocesses."""

from __future__ import annotations

from pathlib import Path

from jyotish.chart import chart_argv, run_chart
from jyotish.runner import run_script
from jyotish.snapshot import SKILLS_DIR

WORKER = Path(__file__).with_name("timing_worker.py")
CAREER_DIR = SKILLS_DIR / "career" / "scripts"


def _engine(skill: str) -> Path:
    return SKILLS_DIR / skill / "scripts" / f"{skill}_engine.py"


def natal(birth: dict, gender: str | None, adult: bool) -> dict[str, dict | None]:
    """compute_chart plus the skills' natal readings. Love and marriage are never run under 18."""
    argv = chart_argv(**birth)
    return {
        "chart": run_chart(**birth),
        "career": run_script(_engine("career"), ["natal", *argv]),
        "love": run_script(_engine("love"), ["natal", *argv]) if adult else None,
        "marriage": run_script(_engine("marriage"), ["natal", "--gender", gender or "other", *argv]) if adult else None,
    }


def scan_years(area: str) -> int:
    return 6 if area == "marriage" else 4


def timing(area: str, birth: dict, gender: str | None, start: str | None = None, years: float | None = None) -> dict:
    """{"events": {name: {"windows", "pd_table"}}, "care": [...], "shift": days per birth minute}.

    The usual scan starts today; a question about another time gives its own start (``periods.asked``).
    """
    argv = ["--from", start or birth["today"], "--years", str(years or scan_years(area)), *chart_argv(**birth)]
    if area in ("love", "marriage"):
        extra = ["--gender", gender or "other"] if area == "marriage" else []
        raw = run_script(_engine(area), ["timing", "--event", "all", *extra, *argv])
        care = []
    else:
        raw = run_script(WORKER, [str(CAREER_DIR), area, *argv])
        care = raw.get("jagratta_windows", [])
    return {"events": raw.get("events", {}), "care": care, "shift": raw.get("dasa_shift_days_per_birth_minute", 0)}
