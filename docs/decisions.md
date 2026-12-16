# Decisions log

Owner decisions and open gates. Where this file and `requirements.md` disagree, **this file wins**; the requirement it overrides is cited.

## Decided

| # | Date | Decision | Overrides / notes |
|---|---|---|---|
| D1 | 2026-12-15 | Working name **GrahaVaani** (గ్రహవాణి, "voice of the grahas"). | A web search found no existing product with this name. The nearest is the unrelated "VedVaani" app. |
| D2 | 2026-12-15 | `apps/web` is a **fresh Next.js 16 app**. AstroAI files are ported one at a time, only when a phase needs them, and each port is recorded in the provenance list below. | Overrides §3 "the existing Next.js app, moved here". |
| D3 | 2026-12-15 | Default language **Tenglish** (`te-Latn`), with Telugu script (`te`) and English (`en`) selectable. The audience is Telugu speakers. | Refines §7 N4 and §11. |
| D4 | 2026-12-15 | Tooling: **npm workspaces** (pnpm isn't installed and Node 26 has no corepack); **uv** + Python **3.12** for the engine. | Python version superseded by D12. |
| D5 | 2026-12-15 | Pinned **next 16.5.1** and **zod 4.6.7**. AstroAI's pins (next 16.3.1, zod 4.4.3) have critical advisories, including unauthenticated RCE (GHSA-p293-qw3h-jr36, GHSA-2xp9-vwfh-vxw4), plus a high zod DoS (GHSA-mrhx-c7xc-m3w5). | The original AstroAI backend has the same exposure. |
| D6 | 2026-12-15 | The engine source is a frozen snapshot of `~/.claude/skills/{andhra-jyotisham,career,compatibility,love,marriage,meeting,rectify}` in `services/jyotish-engine/vendor/skills/`, excluding `__pycache__`, `.pytest_cache` and `*.bak`. Integrity is checked by `vendor/SNAPSHOT.md5`, which a test enforces. | `C:\AI Stuff\Jyotishyam` matches these files exactly. It also holds 3 loose JSON files, which were **not** copied. |
| D7 | 2026-12-15 | **Confidence is codified in the engine.** F1, F2, F3 and F6 support/contradiction rules, plus the data ceiling D, become deterministic engine rules traced to the rules files, for chart, career, marriage and love. They are validated against skill-guided readings. Compatibility, meeting and rectify already compute confidence in code. | Makes §4 E11 and §6 concrete. This is new code beside the extracted engine, not a rewrite of it (§1). |
| D8 | 2026-12-15 | The Love **intimacy section is excluded from v1**: no `include_intimacy` in the API or UI. | Narrows §5 Love. Can be revisited behind an age gate and explicit opt-in. |
| D9 | 2026-12-15 | Phase numbering follows the §12 list, 1–7. "Phase 0 report and gates" is **phase 1**. Website pages are phase 6; account/security is phase 5. | Clarifies §12. |
| D10 | 2026-12-15 | **The vendor copy is anonymised for the public repo.** The skills' example/self-test chart and other test charts were real people's birth data. They were replaced by synthetic charts (sample male 1999-07-23 11:08 IST Vijayawada; sample female 2000-02-11 17:52 IST Hyderabad; sample male 2000-10-09 09:30 IST Kolkata). The engines' self-test expected values were regenerated from the engine itself. Worked examples based on a real chart were removed from the `SKILL.md` files, and `andhra-jyotisham/context.md` (a personal reading) was deleted. Astrology logic is unchanged. `SNAPSHOT.md5` was rebuilt. | Self-tests are now **regression** checks, not an external AstroSage check. External accuracy (T1c) must use public-figure charts with published data, or be run privately from `scratch/`. The owner's `~/.claude/skills` still holds the originals, so T1 parity compares against this vendor copy. |
| D11 | 2026-12-15 | The GitHub repo is **public** (owner decision). | Changes the G1 default below. |
| D12 | 2026-12-15 | The engine runs on Python **3.11** (owner decision). The pinned `pyswisseph==2.10.3.2` ships prebuilt wheels for CPython 3.6–3.11 only, so on 3.12 it compiles from source, which needs Microsoft C++ Build Tools on Windows and a C compiler in the container. 3.11 uses the same pyswisseph release, so the astrology is unchanged. | Overrides §3 "a Python 3.12 service" and the Python part of D4. |

## Open gates

| Gate | Status | Default until decided | Needed by |
|---|---|---|---|
| **G1** Swiss Ephemeris license (AGPL-3.0 vs Professional License) | **Decide before launch** | Moshier (`FLG_MOSEPH`) via pyswisseph. The source repo is public (D11) but has no licence file yet, and nothing is deployed. | Before any public deployment |
| **G2** Envato license | **Regular License**. It permits one end product whose users are **not charged**. | Keep AstroAI-derived code minimal and listed below. Either v1 stays free, or the owner upgrades to Extended, or the AstroAI-derived code is replaced first. The gazetteer data is GeoNames CC BY 4.0, so it can be regenerated without AstroAI code. | Before charging users |
| **G3** Flutter app scope | Default: web only | AstroAI Flutter app untouched; no API compatibility work. | — |
| **G4** LLM provider/model, hosting, payments | Open | Provider-agnostic narration layer; Vercel + a container platform in an Indian region; no payments in v1. | Phase 4 (LLM), Phase 7 (hosting) |

## AstroAI provenance (code ported into this repo)

None yet. Every file ported from AstroAI MUST be listed here with its source path, so the G2 exposure stays visible.

| Repo path | AstroAI source | Phase |
|---|---|---|
| — | — | — |
