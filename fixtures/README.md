# Fixtures

`golden/` holds the outputs of the **original, unmodified** skill scripts in
`services/jyotish-engine/vendor/skills/`, generated before any refactor starts
(requirements §9 T1). The refactored engine must reproduce them exactly.

Rules:
- Inputs are synthetic only (the vendor self-test chart is synthetic too). Never commit a real person's birth data.
- Every file records the exact command, `--today`, and the vendor snapshot hash it was generated from.
- Fixtures are regenerated only by the generator script, never edited by hand.
