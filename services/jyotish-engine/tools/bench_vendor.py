"""Phase 0 runtime baseline: times the UNMODIFIED vendored skill scripts.

Inputs are two synthetic charts: the vendor self-test sample chart (A) and chart B.
Never put a real person's birth data here.

Usage:  uv run python tools/bench_vendor.py [--quick]
"""

from __future__ import annotations

import argparse
import json
import os
import statistics
import subprocess
import sys
import time
from pathlib import Path

SKILLS = Path(__file__).resolve().parents[1] / "vendor" / "skills"
TODAY = "2026-12-15"

A = dict(date="1999-07-23", time="11:08:00", tz="5.5", lat="16.5062", lon="80.6480", gender="male")
B = dict(date="1998-03-09", time="06:20:00", tz="5.5", lat="17.3850", lon="78.4867", gender="female")


def birth(p: dict[str, str], gender: bool = False) -> list[str]:
    args = ["--date", p["date"], "--time", p["time"], "--tz", p["tz"], "--lat", p["lat"], "--lon", p["lon"]]
    return args + (["--gender", p["gender"]] if gender else [])


def pair(a: dict[str, str], b: dict[str, str]) -> list[str]:
    out: list[str] = []
    for prefix, p in (("a", a), ("b", b)):
        out += [f"--{prefix}-date", p["date"], f"--{prefix}-time", p["time"], f"--{prefix}-tz", p["tz"],
                f"--{prefix}-lat", p["lat"], f"--{prefix}-lon", p["lon"], f"--{prefix}-gender", p["gender"]]
    return out


EVENTS = ["first_job:2021-09", "higher_studies:2017-08", "sibling_birth:2003-06",
          "relocation_abroad:2023-04", "education_milestone:2015-05", "property_vehicle:2025-10"]

CASES: list[tuple[str, str, list[str], int]] = [
    ("chart", "andhra-jyotisham/scripts/compute_chart.py", birth(A) + ["--today", TODAY], 5),
    ("career natal", "career/scripts/career_engine.py", ["natal", *birth(A), "--today", TODAY], 3),
    ("career timing all 3y", "career/scripts/career_engine.py",
     ["timing", *birth(A), "--today", TODAY, "--event", "all", "--from", TODAY, "--years", "3"], 3),
    ("marriage natal", "marriage/scripts/marriage_engine.py", ["natal", *birth(A, True), "--today", TODAY], 3),
    ("marriage timing all 3y", "marriage/scripts/marriage_engine.py",
     ["timing", *birth(A, True), "--today", TODAY, "--event", "all", "--from", TODAY, "--years", "3"], 3),
    ("love natal", "love/scripts/love_engine.py", ["natal", *birth(A), "--today", TODAY], 3),
    ("love timing 3y", "love/scripts/love_engine.py",
     ["timing", *birth(A), "--today", TODAY, "--from", TODAY, "--years", "3"], 3),
    ("compat match", "compatibility/scripts/compat_engine.py", ["match", *pair(A, B), "--today", TODAY], 3),
    ("compat match + timing 3y", "compatibility/scripts/compat_engine.py",
     ["match", *pair(A, B), "--today", TODAY, "--timing", "--years", "3"], 2),
    ("meeting scan 3y", "meeting/scripts/meeting_engine.py", ["scan", *pair(A, B), "--today", TODAY, "--years", "3"], 2),
    ("rectify scan full day, 6 events", "rectify/scripts/rectify_engine.py",
     ["scan", "--date", A["date"], "--tz", A["tz"], "--lat", A["lat"], "--lon", A["lon"], "--gender", "male",
      *[x for e in EVENTS for x in ("--event", e)]], 2),
]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--quick", action="store_true", help="one run per case")
    args = ap.parse_args()
    env = {**os.environ, "PYTHONIOENCODING": "utf-8"}
    rows = []
    for name, script, argv, runs in CASES:
        runs = 1 if args.quick else runs
        times, size, err = [], 0, ""
        for _ in range(runs):
            t0 = time.perf_counter()
            proc = subprocess.run([sys.executable, str(SKILLS / script), *argv],
                                  capture_output=True, text=True, encoding="utf-8", env=env, timeout=1800)
            times.append(time.perf_counter() - t0)
            if proc.returncode != 0:
                err = (proc.stderr or proc.stdout).strip().splitlines()[-1:] or ["exit %d" % proc.returncode]
                err = err[0][:160]
                break
            size = len(proc.stdout.encode("utf-8"))
            json.loads(proc.stdout)  # must be valid JSON
        rows.append((name, runs, statistics.median(times), max(times), size, err))
        print(f"{name:34} runs={len(times)} median={statistics.median(times):7.2f}s max={max(times):7.2f}s "
              f"out={size/1024:7.1f} KiB {('ERROR: ' + err) if err else ''}", flush=True)


if __name__ == "__main__":
    main()
