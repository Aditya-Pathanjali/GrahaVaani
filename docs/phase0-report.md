# Phase 0 report (phase 1): in progress

Requirements §2. Started 2026-12-15 during skeleton setup. Sections marked **TODO** must be completed before the phase 1 gate review.

## 1. Codebase map (AstroAI)

Summary of the deep dive. Full per-file list: **TODO**.

- **Not used:** `lib/computation/**` (engine replaced; see §3 of requirements for the measured defects), all Flutter UI, ads, RevenueCat, paywall, mocks, tarot, numerology, Western.
- **Port candidates** (each needs a provenance row in `decisions.md`, gate G2):
  - gazetteer search logic (`lib/data/gazetteer/*.dart`)
  - South Indian grid layout (`kundli_grid.dart`)
  - auth helpers (`backend/src/lib/auth/*`)
  - AI provider shape (`backend/src/lib/ai/provider.ts`)
  - Prisma models
- **Data:** `assets/geo/cities15000.tsv` is derived from GeoNames (CC BY 4.0). Prefer regenerating it from GeoNames directly over copying AstroAI's file.
- **New finding:** AstroAI pins next 16.3.1 and zod 4.4.3, which have critical and high advisories (decisions D5).

## 2. Engine inventory

### CLI commands (unmodified vendor scripts)

| Script | Commands | Key flags |
|---|---|---|
| `andhra-jyotisham/scripts/compute_chart.py` | (single) | `--date --time --tz --lat --lon --today --node --scan-days` |
| `career/scripts/career_engine.py` | `natal`, `timing`, `selftest` | birth + `--node --node-aspects --year-days --today --report-md`; timing: `--event {job,change,promotion,govt,business,foreign,all} --from --years --threshold` |
| `marriage/scripts/marriage_engine.py` | `natal`, `timing`, `selftest` | birth + `--gender` (required); timing: `--event {meet,marriage,all} --from --years --threshold --min-age` |
| `love/scripts/love_engine.py` | `natal`, `timing`, `selftest` | birth; timing: `--event --past --from --years --threshold --include-intimacy` (excluded in v1, D8) |
| `compatibility/scripts/compat_engine.py` | `match`, `koota`, `selftest` | `--a-*/--b-*` partner birth + gender + `--{a,b}-moon --{a,b}-time-source`; `--timing --wedding --years`; `koota --bride-moon --groom-moon` (Moon-only mode) |
| `meeting/scripts/meeting_engine.py` | `scan`, `selftest` | `--a-*/--b-*` partner birth + gender; `--years --no-past` |
| `rectify/scripts/rectify_engine.py` | `scan`, `table`, `calibrate`, `events` | `--date --tz --lat --lon --gender --window --lagna-hint --known-lagna --event TYPE:DATE[:w] --step --beta --top` |

**Notes for the API design (phase 3):**
- Every engine defaults `--today` / `--from` to `dt.date.today()`. Rule X4 makes them explicit.
- `rectify` defaults `--tz` to 5.5 silently. The API MUST require a zone (E2).
- `compat_engine` and `meeting_engine` import `../../marriage/scripts` (and meeting imports compat). Extraction must keep that dependency order: core → marriage → compat → meeting.
- `rectify calibrate` and every `selftest` are internal. Do not expose them over HTTP.

### Rectify event types

`marriage, love_start, separation, first_job, promotion, job_loss, business_start, child_birth, sibling_birth, education_milestone, higher_studies, relocation_abroad, property_vehicle, financial_gain, financial_loss, accident_surgery, major_illness, father_passing, mother_passing`

### Confidence coverage (drives decision D7)

| Engine | Full confidence in code | Gives F4/F5 hints only |
|---|---|---|
| compatibility, meeting, rectify | yes (`confidence()` with D ceilings) | — |
| chart, career, marriage, love | no | career, marriage, love emit `f4_hint`/`f5_hint`; F1/F2/F3/F6 and D were judged by the AI reading the skill |

### E1–E10 gap table: **TODO**

Mark each item present / partial / missing, with file:line.

## 3. Runtime baseline (unmodified scripts)

Measured 2026-12-15 on the owner's Windows machine with `uv run python tools/bench_vendor.py`. Inputs: two synthetic charts, the vendor self-test sample chart (A) and chart B. `--today 2026-12-15`. Times include Python start-up and the Swiss Ephemeris import, a large share of the short cases.

| Case | Runs | Median | Max | Output |
|---|---|---|---|---|
| chart | 5 | 0.23 s | 0.26 s | 18.5 KiB |
| career natal | 3 | 0.28 s | 0.31 s | 16.7 KiB |
| career timing all, 3 y | 3 | 0.43 s | 0.49 s | 21.1 KiB |
| marriage natal | 3 | 0.19 s | 0.21 s | 19.3 KiB |
| marriage timing all, 3 y | 3 | 0.82 s | 0.83 s | 22.3 KiB |
| love natal | 3 | 0.22 s | 0.23 s | 17.2 KiB |
| love timing, 3 y | 3 | 0.45 s | 0.47 s | 51.8 KiB |
| compat match | 3 | 0.23 s | 0.36 s | 12.9 KiB |
| compat match + timing, 3 y | 2 | 1.54 s | 1.60 s | 17.5 KiB |
| meeting scan, 3 y | 2 | 0.90 s | 0.91 s | 40.1 KiB |
| rectify scan, full day, 6 events | 2 | 1.64 s | 1.65 s | 19.8 KiB |

Re-measured after the D10 anonymisation. The first run, on the original chart, was about 2× slower across the board, most likely because of machine load, so treat these as order-of-magnitude figures until measured in a container.

**Implications:**
- Module timing (< 5 s) and rectify (< 90 s) already meet the E12 targets.
- Chart is 0.23–0.50 s including process start-up. In-process it should land well under the 500 ms p95 target; verify in phase 3.
- Rectify is 20–50× under budget. Keep it async anyway (E12) for windows that cross midnight and for future event weighting.
- Peak memory: **TODO**. Needs `psutil` or container metrics.

## 4. Determinism

The same command run twice produced byte-identical output (md5 compared) for chart, career timing and rectify scan. The only randomness is `random.Random(seed)` in rectify. Golden-fixture parity (T1) is therefore achievable.

## 5. Dasa offset note: **TODO**

On the owner's private reference chart (not kept in the repo), the engine's maha dasa start was about 3 days earlier than AstroSage's, and an antar dasa start 1 day earlier. Investigate year length (`--year-days`), ayanamsa variant and Moon longitude, then recommend whether to expose `year_days`.

## 6. Decision gates

See `decisions.md`.
- G1: decide before launch.
- G2: Regular License. Free v1, or upgrade, or keep AstroAI code out.
- G3: web only.
- G4: open.
