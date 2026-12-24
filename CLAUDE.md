# Astromihira: working rules for agents

Read `docs/requirements.md` and `docs/decisions.md` before changing anything. `decisions.md` wins where they differ.

- **Phases:** follow `requirements.md` §12, numbered as in `decisions.md` D9. Do not start a phase before the previous one's gate is green and reported.
- **Engine:** the astrology lives in `services/jyotish-engine/vendor/skills` and is **read-only** (enforced by `SNAPSHOT.md5`). Never rewrite it in another language. Never fix it silently: log mismatches in `docs/engine-discrepancies.md`.
- **Parity before change:** golden fixtures come from the original scripts and must be committed before any extraction (§9 T1).
- **Privacy:** never put a real person's birth data in code, fixtures, tests, logs or commits. Use synthetic charts only (the vendor self-test chart is synthetic; see `docs/decisions.md` D10).
- **AstroAI code (gate G2, Regular License):** port only when a phase needs it, and record every ported file in the `decisions.md` provenance table.
- **Excluded in v1:** the Love intimacy section (D8), Western astrology, tarot, numerology, KP, Jaimini, Lal Kitab.
- **Checks before reporting done:** `uv run pytest` in the engine; `npm run typecheck && npm run build` at the root. Report failures verbatim.
