# GrahaVaani · గ్రహవాణి

Andhra / Telugu Parashari Vedic astrology website. It computes a Lahiri chart from birth date, time and place, and gives evidence-backed, time-windowed predictions with confidence percentages. The astrology comes from the `andhra-jyotisham` skill engines. An AI only narrates what the engine computed.

**Status: phase 1 (Phase 0 report) plus a simple site (decisions D13-D19) in English, Hindi, Telugu, Kannada and Tamil, with optional accounts that save birth profiles for the family.** `/panchangam` gives the daily panchangam for any city in Telugu/Kannada, North Indian or Tamil style, `/today` a personal day reading (Tarabalam, Chandrabalam, dasa now), `/birth` the full Chart & Today output, and `/compatibility` the marriage matching (porutham). Other modules are not exposed yet.

## Layout

```
apps/web/                  Next.js 16 website: pages, auth, narration, persistence, the only public API
services/jyotish-engine/   private Python 3.11 engine service (FastAPI)
  vendor/skills/           frozen, read-only copy of the 7 skill engines (+ SNAPSHOT.md5)
  src/jyotish/             service code; phase 2 extracts the engines here
  tools/bench_vendor.py    runtime baseline for the unmodified engines
fixtures/golden/           outputs of the original scripts (phase 2 parity gate)
docs/
  requirements.md          the build brief (source of truth)
  decisions.md             owner decisions + open gates (wins over requirements)
  phase0-report.md         Phase 0 findings (in progress)
  engine-discrepancies.md  code-vs-rules mismatches, never fixed silently
```

## Run locally

Requires Node ≥ 22.12, npm, and [uv](https://docs.astral.sh/uv/).

```
# engine (terminal 1)
cd services/jyotish-engine
uv sync
uv run uvicorn jyotish.api.app:app --host 127.0.0.1 --port 8787

# web (terminal 2, repo root)
npm install
npm run dev          # http://localhost:3000, health at /api/health
```

## Checks

```
cd services/jyotish-engine && uv run pytest   # service tests + vendored skill suites (125 tests)
npm run typecheck && npm run build            # web
```

## Ground rules

- `vendor/skills` is read-only. A test fails if any byte changes. Its example charts are synthetic (`docs/decisions.md` D10).
- No real person's birth data in fixtures, tests, logs or commits.
- Readings never state a fact the engine did not compute.
- Licensing: Swiss Ephemeris is AGPL-3.0 (gate G1, to decide before launch). Place data is © GeoNames, CC BY 4.0.
- No licence file yet: all rights reserved until the owner chooses one.

Contributing: see [CONTRIBUTING.md](CONTRIBUTING.md).
