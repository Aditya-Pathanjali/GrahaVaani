# Contributing

## Setup

See [README.md](README.md#run-locally). You need Node ≥ 22.12 and [uv](https://docs.astral.sh/uv/); uv installs Python 3.12 itself.

## Before you start

Read these, in order:

1. [docs/requirements.md](docs/requirements.md): the build brief.
2. [docs/decisions.md](docs/decisions.md): owner decisions. Where they disagree with the requirements, the decisions win.
3. [docs/phase0-report.md](docs/phase0-report.md): what has been measured so far.
4. [CLAUDE.md](CLAUDE.md): working rules for AI coding assistants. They apply to people too.

## Workflow

- Branch from `main`, then open a pull request. Don't push to `main` directly.
- Keep each PR to one phase or one topic.
- Before opening a PR, run the checks:

  ```
  cd services/jyotish-engine && uv run pytest
  npm run typecheck && npm run build
  ```

## Hard rules

- **`services/jyotish-engine/vendor/` is read-only.** `tests/test_service.py` fails if any byte changes. If an engine change is ever really needed, record it in `docs/decisions.md` and rebuild `vendor/SNAPSHOT.md5` in the same PR.
- **Never commit a real person's birth data.** That covers code, fixtures, tests, logs, screenshots and commit messages. Use synthetic charts. Keep private test data in `scratch/`, which git ignores.
- **Never rewrite the astrology.** Wrap the engine; see requirements §1.
- **Code-vs-rules mismatches** go in `docs/engine-discrepancies.md`. Never fix them silently.
- **No secrets in git.** Copy `apps/web/.env.example` to `apps/web/.env.local`.
