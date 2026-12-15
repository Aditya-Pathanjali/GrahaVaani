# Build Brief: Andhra Parashari Vedic Astrology Website on the AstroAI Codebase

You are the lead engineer. Build a production website that computes an accurate Vedic (Andhra / Telugu Parashari) birth chart from **date, time and place of birth** and gives **evidence-backed, time-windowed predictions with confidence percentages**.

The pieces come from three places:
- **Platform:** the CodeCanyon AstroAI codebase (accounts, database, AI narration).
- **Engine:** the Python engines of the `andhra-jyotisham` skill and its six sub-skills, wrapped as a service.
- **Method:** the same skills' rules.

**Rule language.** "MUST" and "MUST NOT" are hard requirements. Anything not covered here is a question for the owner, not a guess.

---

## 1. Source material (read fully before writing code)

| # | Source | Path | Use it for |
|---|---|---|---|
| S1 | Master skill | `~/.claude/skills/andhra-jyotisham/` (`SKILL.md`, `references/rules.md`, `scripts/compute_chart.py`) | Tradition lock, truth rule, ethics, Telugu nomenclature, 12-step workflow, D/E confidence model, output template, chart engine |
| S2 | Sub-skills | `~/.claude/skills/{career,marriage,love,compatibility,meeting,rectify}/` (`SKILL.md`, `references/*_rules.md`, `scripts/*_engine.py`, `scripts/jyotish_core.py`, `tests/`) | Module scope, sub-question maps, F1–F6 mappings, timing rules, ethics, output sections, module engines |
| S3 | AstroAI repo | `AstroAI/SourceCode/astro-ai/` | Platform to build on (§3) |

- **The S1 and S2 scripts are the engine.** They are about 8k lines of Python using `pyswisseph`, Lahiri and the Moshier ephemeris.
  - You wrap and harden them.
  - You MUST NOT rewrite their astrology in another language.
- **Spec precedence.** S1 wins over S2. Prose rules win over code. Record every discrepancy you find in `docs/engine-discrepancies.md`. Do not fix it silently.
- **Baseline already verified on the owner's machine:**
  - The S1 §8 self-test chart reproduces. (In this repo that chart is now synthetic; see decisions D10.)
  - The suites pass: compatibility 38/38, meeting 21/21, rectify 15/15.
  - All six copies of `jyotish_core.py` are byte-identical (md5 `5dcc81dd…` with CRLF endings; `b58bd8ce…` after the LF normalisation in this repo).

## 2. Phase 0: report and decision gates (STOP before building)

Deliver `docs/phase0-report.md`, then **stop and wait for owner approval**. It MUST contain:

1. **Codebase map:** every AstroAI file you will keep, port or delete (§3), each with a one-line reason.
2. **Engine inventory:**
   - Every public function and CLI command in S1/S2, with its inputs and its JSON output keys.
   - An E1–E10 gap table marking each item present, partial or missing, with the file and line.
3. **Runtime measurements** of the unmodified scripts: chart, each module's timing scan (3 years), and a full-day rectify scan with 6 events. Report p50/p95 and peak memory.
4. **Dasa offset note.** On the owner's private reference chart, the engine's maha dasa start was about 3 days earlier than AstroSage's (checked privately; no real chart is kept in the repo).
   - Explain the cause (year length, ayanamsa or Moon).
   - Recommend whether to expose the existing `--year-days` option.
5. **Decision gates.** Recommend an option for each; the owner decides.
   - **G1. Swiss Ephemeris license.** pyswisseph is AGPL-3.0, and the engine is served over a network, so AGPL §13 applies.
     - Option (a): publish the engine service source under AGPL.
     - Option (b): buy a Swiss Ephemeris Professional License.
     - Get the owner's legal sign-off.
     - Replacing it with AstroAI's ephemeris is **not** an option (§3).
   - **G2. Envato license.** Confirm the purchased AstroAI tier (Regular or Extended) permits a website that charges users.
   - **G3. Flutter app scope.** Default: web only. Leave the Flutter app untouched but keep its API routes backward-compatible.
   - **G4.** LLM provider and model; hosting for the web app and the engine (default: Vercel + a container platform in an Indian region); payments (default: none in v1).

## 3. What to take from AstroAI

### Why its engine is replaced

These figures were measured against Swiss Ephemeris Lahiri on 3,000 random births and all 46,656 Moon-pair matches.

**Planet positions (`lib/computation/**`):**
- Uses the Schlyter method; the docs falsely claim VSOP87.
- Moon error: median 1.1′, p95 3.2′, maximum 6′.
- About 3% of charts have at least one wrong D9 sign, and about 3.5% at least one wrong D10 sign.

**Dasa dates:**
- Every dasa boundary shifts: median 6 days, p95 23 days, worst 55 days. The skills' limit is 3 days.
- Antardashas of the first mahadasha are compressed rather than skipped.

**Guna Milan:**
- Vashya differs from the Andhra tables in 30% of pairs, Yoni in 43% and Gana in 33%. The total differs in 65% of pairs.
- There is no parihara, while 56% of pairs have a weak koota that the Andhra rules cancel.

**Missing entirely:**
- D9 and D10
- dignity, combustion and drishti
- yogas and Kuja dosham
- Ashtakavarga
- pratyantara and sookshma
- gochara and Sade Sati
- sensitivity
- Rajju and Vedha
- rectification
- the confidence model

### Keep, port and drop

| Decision | Item | Required change |
|---|---|---|
| **Keep and harden** | Next.js 16 App Router backend: `backend/src/app/api/**`, `lib/auth/*`, `lib/http.ts`, `lib/env.ts`, `lib/validation.ts` | All §10 fixes. Add tests (there are none today). |
| **Keep and change** | `lib/ai/provider.ts` (OpenAI / Gemini) | Temperature ≤ 0.3. Model set from env. JSON-schema output. |
| **Keep and change** | Narration route pattern `app/api/ai/[type]/route.ts` (auth → rate limit → cache → store) | Server-built context only (§7 N5). |
| **Keep and extend** | Prisma + Neon schema: User, Profile, Reading | Profile gains: birth seconds, `timeQuality`, `gender`, `placePrecision`. Reading gains: `engineVersion`, `inputsHash`, the ledger as JSON, `language`, `module`. Drop the client-keyed `HoroscopeCache` and `isPro`. |
| **Port to TypeScript** | Gazetteer `assets/geo/cities15000.tsv` (34,100 places with IANA zones) and the search logic in `lib/data/gazetteer/*.dart` (diacritics folding, prefix ranking) | Add a manual lat/lon + zone entry for places under 15k population. Show GeoNames `ATTRIBUTION.txt` (CC BY 4.0) on the site. |
| **Port, as layout only** | `lib/features/astrology/presentation/kundli_grid.dart` | Becomes a React South Indian chakram. |
| **Reference only** | `lib/domain/models/user_profile.dart` `birthUtc` | Do not copy its defects: a silent fallback to UTC+0 on an unknown zone, silent DST resolution, and dropped seconds. Time conversion moves to the engine (E2). |
| **Delete** | All of `lib/computation/**`; all Flutter UI; ads, RevenueCat, paywall, mock repositories; tarot, numerology and Western code; `HoroscopeCache` | Not used by the website. |

### Target layout (one repository)

- `apps/web`: the existing Next.js app, moved here. It holds the pages, auth, narration, persistence, and the only public API.
- `services/jyotish-engine`: a Python 3.12 service built from S1/S2 (§4). It is private and never exposed to the internet.
- `fixtures/`: golden inputs and outputs (§9).

## 4. Engine service requirements (`services/jyotish-engine`)

### Extraction (Phase 2)

Phase 2 is a pure refactor: zero behaviour change.

- **X1. One core.** One `jyotish/core.py`, from the single `jyotish_core.py`.
- **X2. Modules.** Each script becomes a module that imports the core: `chart.py`, `career.py`, `marriage.py`, `love.py`, `compat.py`, `meeting.py`, `rectify.py`.
  - Delete `love_engine.py.bak` and every `__pycache__`.
- **X3. No argparse in library code.**
  - Each command becomes a typed function: `natal()`, `timing()`, `scan()`, …
  - A CLI wrapper, `python -m jyotish.cli <module> <command>`, keeps the **original flags** so that parity tests can call both.
- **X4. No implicit inputs.**
  - Every function takes `today`, `node`, `year_days` and the ephemeris flags as explicit arguments.
  - No `dt.date.today()`. No global state, other than one engine init.
- **X5. Fixes come after parity.** Bug fixes and discrepancy fixes land only after T1 is green. Each one needs its own test, a `CHANGELOG.md` entry, and a bump of `ENGINE_VERSION`.

### Capabilities

- **E1. Tradition lock (S1 §1.1).**
  - Use: Lahiri, whole-sign houses, Parashari drishti, Vimshottari, D1 + D9 + D10, gochara from Janma Rasi (primary) and Lagna (secondary).
  - MUST NOT add: KP, Jaimini, Lal Kitab, Yogini, Tajika, Western aspects, Uranus/Neptune/Pluto.
- **E2. Time and place, moved into the engine.**
  - Input: the local date and time to the second, an IANA zone, lat and lon.
  - Resolve the offset with `zoneinfo` and the `tzdata` package (pinned, so Windows and Linux agree). This covers pre-1955 Indian offsets and wartime time.
  - Nonexistent or ambiguous local times MUST return `422 time_ambiguous`, with both candidate offsets, so the UI can ask the user.
  - The engine reports the offset it applied.
- **E3. Positions.**
  - 7 grahas plus Rahu and Ketu (mean node by default, true node optional), Lagna and MC.
  - Ephemeris flag fixed per G1 (Moshier by default), recorded in every output.
- **E4–E9. Keep what S1/S2 already compute:**
  - **E4.** Per-graha facts.
  - **E5.** Ashtakavarga, dig bala and the strength composite.
  - **E6.** Yogas and Kuja dosham.
  - **E7.** Vimshottari MD → AD → PD → SD, first-MD sub-periods skipped, `current_chain`, `dasa_shift_days_per_birth_minute`.
  - **E8.** Daily gochara scan with vakri re-entries, Elinati / Ardhashtama / Ashtama Shani, Guru–Shani double transit, vedha, BAV.
  - **E9.** Lagna, D9 and D10 change minutes, and Moon nakshatra-edge distance.
  - Close every "partial" or "missing" item in the Phase 0 gap table, under rule X5.
- **E10. Determinism and versioning.**
  - The same request gives byte-identical JSON.
  - Every response carries `engine_version`, `ephemeris`, `ayanamsa`, `node_type`, `year_days`, `computed_for_date` and `tz_offset_applied`.
- **E11. Evidence ledger (new code in the service).**
  - Each module response includes `ledger[]`. Each entry holds: `fact`, `rule_id` (pointing to the S1/S2 rules files), `conclusion`, `factor` (F1–F6), `effect` (+1 / −1 / 0), `window?` and `confidence_contrib`.
  - The confidence arithmetic (§6) is computed **in the engine** from the ledger. Nothing downstream recomputes it.
- **E12. API and operations.**
  - **Interface:** FastAPI with Pydantic v2 schemas. Versioned routes `/v1/chart`, `/v1/{career|marriage|love}/{natal|timing}`, `/v1/compatibility`, `/v1/meeting`, `/v1/rectify`, `/v1/health`, `/v1/version`.
  - **OpenAPI:** exported. TypeScript client types are generated from it, never written by hand.
  - **Rectify is async:** `POST` returns a job id; `GET` returns progress and the result. Hard caps: a scan window of at most 24 h and at most 20 events.
  - **Private access:**
    - Reachable only from `apps/web`, on a private network or through HMAC-signed requests with a rotating secret.
    - Request size and time limits; CPU and memory limits per container.
  - **Stateless:**
    - Stores no birth data.
    - Never logs request bodies.
    - Logs carry only a request id, the route, the duration and the status.
  - **Performance targets** (confirm against the Phase 0 measurements):
    - Chart p95 < 500 ms.
    - Module timing (3 years) p95 < 5 s.
    - Rectify full day < 90 s, with progress updates.
    - Cache results in `apps/web` by `inputsHash + engine_version + date`.

## 5. Prediction modules (each maps to one engine module)

| Module | Engine source | Inputs | MUST compute (from the matching S2 skill) |
|---|---|---|---|
| **Chart & Today** | `compute_chart.py` | 1 profile | D1/D9/D10 chakram, planet table, current MD–AD–PD–SD with dates, Sade Sati status, current transits, next ingresses |
| **Ask (master)** | S1 workflow | 1 profile + free-text question | Classify the question (S1 Step 0, §4 question map) → route to a module, or to the general 12-step reading |
| **Career** | `career_engine.py` | 1 profile | 10th from Lagna, Chandra and Ravi; 10th lord; karmajeeva; D10; career yogas; SAV 10/11; tags; top-3 field ranking; event windows `job / change / promotion / govt / business / foreign`; jagratta windows |
| **Marriage** | `marriage_engine.py` | 1 profile + gender | Promise and tempo; 7th from Lagna, Chandra and Shukra; karaka; D9; Vivaha Saham; love-vs-arranged score; partner portrait (tendencies only); married-life profile; meet and marriage windows starting at the legal minimum age |
| **Love** | `love_engine.py` | 1 profile | 5/7/11/12/8; Shukra, Kuja and Chandra; love yogas; the 7 relationship-strength dimensions; D9 sustenance; past (verify) / present / future windows, never before age 18 |
| **Compatibility** | `compat_engine.py` | 2 profiles, or Moon nakshatra-pada only | All 8 kootas (Andhra tables) with parihara status; Rajju, Vedha, Mahendra, Stree Deergha; Kuja samyam; cross-chart factors; joint windows and joint strain periods; check of a proposed date (never choosing one). Moon-only mode caps D at 45. |
| **Meeting** | `meeting_engine.py` | 2 full profiles | Each chart's receptivity; mutual dasa resonance; joint Guru and Rahu triggers; calibrated joint windows (past = verify); medium as a *channel only*; calibrated bond verdict with its base rate shown |
| **Rectify** | `rectify_engine.py` | Date, place, optional window and Lagna hint, dated events | Minute-by-minute scan → Lagna probabilities, top ~13-minute bands, hpd68, leave-one-out stability, `ask_next`. With no events, return only the Lagna timetable. Async job (E12). |

**Timing rules for every module (S2 career §4):**
- Three tiers: AD gives the theme, PD the window, SD plus Ravi the peak month.
- Double gate: dasa support ≥ 0.45 AND a gochara trigger.
- Promise first: below 40, the event is not timed.
- Sandhi flag on PDs touching an AD boundary.
- Month ranges plus a peak; never a single date.
- Every window is widened by ± error-budget days, shown as "±N days".

## 6. Confidence model (exact, computed in the engine, unit-tested)

- **D (data ceiling):** from the S1 Step 12 table, chosen from a required "time quality" field on the birth form: record / exact unstated / round or approximate / range / unknown.
- **Modifiers:**
  - Lagna within 1° of a rasi edge: −15.
  - Varga lagna changes within ±5 min: claims resting on it are capped at 50.
  - Moon within 0.6° of a nakshatra edge: dasa timing capped at 50.
  - Vague place: −10.
  - Claims resting only on Moon or graha signs: use the next row up.
- **E (evidence):**
  - E = 40 + 8·supports − 8·contradictions, plus 4 for one uchcha, swakshetra or vargottama decider.
  - F1–F6 use the module's mapping; each factor gives at most one support and one contradiction.
  - Clamp E to 10–85.
  - An unverified transit factor scores 0.
- **Final** = min(E, D), shown with bands (strong / moderate / mixed / weak).
- A timing window's confidence never exceeds the natal promise.
- The arithmetic is always displayed.
- The S1 §1.4 disclaimer is shown on every reading.

## 7. Narration layer (AI explains; it never computes)

- **N1.** The LLM receives only the engine's `ledger[]`, the confidence block and the module's output schema. It receives no raw chart and no birth details.
- **N2.** The LLM MUST NOT produce any placement, degree, date, window or percentage that is not in the ledger.
  - A server-side validator MUST reject any output that mentions a graha–rasi–house combination, date or number not present in the ledger.
  - On rejection: retry once, then fall back to the **deterministic template renderer**, which MUST exist and MUST produce a complete reading with AI turned off.
- **N3. Output format** follows the S1/S2 templates. Every technical line is paired with its effect line ("**Graha:** … / **→ Phalitam:** …").
  - Banned vague phrases: S2 career §7.
  - Contradictions stay visible.
- **N4. Languages:** English, Tenglish and Telugu script, chosen per reading. Telugu graha names are always used, with the script shown at first mention.
- **N5.** Replace the existing `SAFETY_SYSTEM_PROMPT` and `buildReadingPrompt` with per-module prompts that embed the module's scope lock and ethics rules. Remove the client-supplied `context` free-for-all: the server builds the context from stored profile IDs.

## 8. Ethics and content rules (enforced in code, not only in prompts)

- **Never output:**
  - death, longevity or ayurdaya
  - a partner's or relative's death
  - accidents or diseases as certainties
  - "no marriage", divorce or adultery verdicts
  - caste, religion, community or skin colour, including Varna koota used as anything but a number
  - partner counts or names
  - tracking or "arrange to meet" advice
  - gemstones or paid products
  - investment, trading or legal advice
- A banned-term lint MUST run on every rendered reading, in all three languages.
- **Remedies:** only on request, and only traditional ones (japa, stotram, daanam, graha shanti).
- **Age gates** are enforced in the engine **and** again in `apps/web`:
  - Love, Compatibility and Meeting refuse anyone under 18.
  - Marriage scans start at the legal minimum age (default 21 male, 18 female or other; configurable by country).
  - These gates MUST NOT be bypassable through any API.
- **Two-person modules** require a consent confirmation that the other person knows.
- **Partner language** is gender-neutral. A non male+female pair is computed in both koota orientations, and the lower result is reported.
- **Legal:** a site-wide "for guidance and cultural interest" notice, Terms, and a Privacy Policy covering birth data.

## 9. Acceptance tests (all MUST pass in CI; report failures verbatim)

- **T1. Refactor parity (Phase 2 gate).**
  - Fixtures cover:
    - the S1 §8 self-test chart
    - every input in the S2 `tests/`
    - ≥ 300 random births (years 1900–2100, latitudes −55 to +65, ≥ 20 IANA zones)
    - every module command, with `--today` pinned
  - The refactored package's JSON MUST deep-equal the **original, unmodified scripts'** output for the same arguments, floats included.
  - Commit the original scripts' outputs as `fixtures/golden/*.json` before refactoring starts.
- **T1b. Existing suites.** The S2 tests (compatibility, meeting, rectify; 74 tests today) run against the package and stay green. Add equivalent suites for chart, career, marriage and love.
- **T1c. External accuracy.**
  - Positions: on 300 fixture births, the configured ephemeris vs Swiss Ephemeris with JPL-based `.se1` files.
    - Moon ≤ 10″; other grahas ≤ 30″; Lagna ≤ 0.01°.
    - Rasi, nakshatra, pada, D9 and D10 signs: exact.
  - AstroSage: the S1 §8 table matches within its stated tolerances.
- **T2. Rectify:** the `rectify/tests` calibration cases reproduce the Lagna hit-rate within ±5 percentage points.
- **T3. Units:**
  - E2 time conversion: DST gaps and overlaps returning 422, historical IST, wartime +6:30, the international date line, seconds preserved.
  - Confidence arithmetic: every branch.
  - Ledger: every module response has a ledger, and its arithmetic reproduces the reported confidence.
- **T4. Narration:** a 50-reading adversarial set. The validator catches 100% of injected invented placements, and the banned-term lint catches 100% of seeded terms.
- **T5. Security:** one regression test for each §10 item. The engine rejects unsigned requests and is not reachable from the public internet.
- **T6. E2E (Playwright):** birth form → chart → each module → PDF export, on mobile and desktop viewports, including the ambiguous-time prompt.
- **T7. Contract and performance:**
  - The generated TypeScript client matches the OpenAPI spec.
  - The E12 latency targets hold under 20 concurrent users.

## 10. Security and privacy (fixes from the AstroAI audit; all mandatory)

1. Remove the seller's defaults: `ASTROAI_BACKEND_URL` (`astroai.devsnack.dev`), the seller's RevenueCat test key, and the AdMob test IDs. All config comes from env, and the app fails fast if it is missing.
2. **Webhooks:** fail closed when the secret is unset.
3. **OAuth:** the audience is required, `email_verified` is required, and nothing is skipped on empty env.
4. **Rate limiting:** durable and distributed (not in-memory), per user and per IP, covering login, register, guest, AI and engine-backed routes.
   - Guest sessions get a hard quota.
   - AI cost caps apply per user per day.
   - Each user gets a limited number of concurrent rectify jobs.
5. **Validation:** Zod size limits on every field and the body.
   - Invalid dates return 400, never 500.
   - Register MUST NOT reveal whether an email exists.
6. **Cache keys** are server-derived (`inputsHash + module + engine_version + date`); never client-supplied.
7. **JWT:** short-lived access token plus a rotating refresh token, with revocation on logout and password change.
8. **Logging:** never log request bodies, birth data or tokens, in either `apps/web` or the engine.
9. **Birth data:** encrypted at rest (field-level), plus an account-deletion and data-export endpoint (DPDP Act / GDPR ready).
10. **Headers:** CSP, HSTS, CSRF protection on cookie auth, and dependency audits in CI (npm and pip).

## 11. Website (UX requirements)

- **Pages:**
  - Landing
  - Birth details form: date; time to the second, with explicit AM/PM; time quality; place autocomplete showing lat/lon/tz, plus manual entry; gender
  - Chart and Today
  - Ask a doubt
  - The seven module pages
  - Saved profiles
  - Reading history
  - PDF export
  - Account and privacy
- **The chart** is a South Indian chakram, fixed signs, Meenam top-left. It offers a D1/D9/D10 toggle, a planet table, and an expandable 4-level dasa timeline.
- **Every prediction** shows its window, confidence, band and a "Why?" drawer that opens its ledger entries.
- **Rectify** has a wizard for dated events, a progress bar, and a result that is clearly labelled as an estimate.
- **Quality bar:** mobile-first, WCAG 2.2 AA, i18n (en / te / Tenglish), LCP < 2.5 s on 4G.

## 12. Delivery phases and definition of done

1. Phase 0 report and gates (STOP).
2. Golden fixtures committed, then engine extraction (X1–X5), with T1 and T1b green.
3. Service API: E2 time conversion, E11 ledger, E12 operations, gap closures. T1c, T2, T3 and T7 green.
4. Narration, ethics and T4.
5. `apps/web` security hardening and T5.
6. Website and T6.
7. Deployment docs, covering both services, secrets rotation and the G1 license notice.

After each phase, report what was built, test results with numbers, deviations, and open questions.

**Done means:**
- All tests are green.
- No TODOs remain in the engine.
- Every reading is reproducible from its stored `engineVersion`, `inputsHash` and ledger.
- A reading never states a fact that the engine did not compute.

**Out of scope for v1:** Western astrology, tarot, numerology, KP, Jaimini, Lal Kitab, muhurtam selection, Flutter app changes, payments (unless G4 says otherwise), and any rewrite of the engine's astrology in another language.
