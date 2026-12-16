# jyotish-engine (private service)

Python 3.11 service that will expose the andhra-jyotisham skill engines over a
private, signed HTTP API. It is never reachable from the public internet.

- `vendor/skills/`: frozen, **read-only** copy of the seven skills (source: `~/.claude/skills`). Checked by `vendor/SNAPSHOT.md5`.
- `src/jyotish/`: service code. In Phase 2 the vendored scripts are extracted here (requirements §4 X1-X5).
- `tests/`: service tests. `pytest` also runs the vendored skill suites unmodified.

```
uv sync
uv run pytest
uv run uvicorn jyotish.api.app:app --port 8787
```
