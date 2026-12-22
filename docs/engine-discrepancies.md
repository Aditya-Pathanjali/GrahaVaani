# Engine discrepancies

Requirements §1: wherever the vendored code and the rules prose disagree, or S2 and S1 disagree, record it here. **Never fix silently.** Fixes land only after T1 parity (rule X5), each with a test, a `CHANGELOG.md` entry and an `ENGINE_VERSION` bump.

| # | Found | Where (file:line) | Code does | Rules say | Impact | Status |
|---|---|---|---|---|---|---|
| 1 | 2026-12-22 | `vendor/skills/career/scripts/career_engine.py:828` (fails at line 743) | Caution (`jagratta`) periods are described with an empty link-score table, so `describe()` raises `KeyError`. The value is discarded afterwards. | Caution periods should be listed with the other periods. | Any chart with a caution period loses **all** career timing (8 of 84 synthetic charts). | Worked around in `predictions/timing_worker.py` (decision D31); vendored file unchanged. Output is identical where the script works. |
