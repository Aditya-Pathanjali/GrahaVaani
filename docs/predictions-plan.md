# Predictions: plan

Status: **approved by the owner on 2026-12-22 and being built** (decision D31). Not on the live site until the owner says so.

A person opens their chart and presses **Generate predictions**. They see their life areas, each with predictions worked out from their own planets, and what the running dasa means for each. **View more details** opens one area with every prediction, the reason for each, and dated periods.

Every prediction is a chart fact plus a rule. No AI, nothing random: the same details on the same day give the same page; different charts give different pages.

Rule references: **R** = `andhra-jyotisham/references/rules.md`, **C** = `career_rules.md`, **M** = `marriage_rules.md`, **L** = `love_rules.md`, **S** = `andhra-jyotisham/SKILL.md`, all under `services/jyotish-engine/vendor/skills/`.

## 1. Decisions

| # | Decision |
|---|---|
| P1 | The career timing crash is worked around in our own code. The vendored file is untouched and the fault is logged in `engine-discrepancies.md`. |
| P2 | Character uses lagna, lagna lord, Moon, Ravi, birth-star lord and the grahas on the 1st house. Sign wording is built from the element, quality and lord of the sign. |
| P3 | **Dated periods are shown for every area** (owner, 2026-12-22: no need to hold them back). Areas without a written timing score use the career formula pointed at their own houses (section 4). |
| P4 | A clear notice says predictions do not always come true and must be checked before relying on them. It is on the overview, in every opened area and beside the dates. |
| P5 | Each area uses the skill's own checks for that area, not one general formula. |
| P6 | The step where the skills let the AI choose and word the evidence is replaced by fixed rules. |
| P7 | No fixed list of answers. Statements come from a library keyed by placement, and each chart shows the ones that are strongest in it. |

## 2. How a prediction is made

1. **Facts:** each house's sign, lord, occupants and drishti; each graha's dignity, combustion, D9 and D10; yogas; the skills' own career, love and marriage results.
2. **Statements:** every fact that matches a library entry becomes a statement with its text, reason, rule, factor and tone (helps, mixed, needs care).
3. **Order:** by how prominent the fact is in this chart (yogas, occupied houses, very strong or weak grahas first). The overview takes the top three from different kinds of fact; details show all.
4. **Strength** (S Step 12): 40 + 8 × supports − 8 × contradictions over F1 house, F2 karaka, F3 D9 or D10, F6 yoga, plus 4 once for a strong deciding graha.
5. **Cap** by birth time: 75, or 60 for a round time; −15 if lagna is within 1° of a sign edge.

Bands: 70+ strong, 55–69 moderate, 40–54 mixed, under 40 light. On the page this is **support in your chart**, never the chance of something happening.

## 3. Areas

| Area | Houses | Karakas | Rules |
|---|---|---|---|
| Current period | those of the running lords | — | R§10, R§12, `dasa_phala.py` |
| Character | 1, Moon, Ravi | Ravi, Chandrudu | R§5–§8, C§4 (element, quality) |
| Career | 10, 6, 2, 11 | Shani, Ravi, Budhudu | C§1–§9 |
| Money | 2, 11, 5, 9 | Guruvu | R§7–§9, C§6 |
| Education | 5, 4, 9 | Budhudu, Guruvu | R§7, §8, S§4 |
| Love | 5, 7, 11 | Shukrudu, Chandrudu | L§1–§7 |
| Marriage | 7, 2, 11 | Shukrudu (men), Guruvu (women) | M§1–§6 |
| Family and children | 2, 5, 4, 9 | Guruvu, Chandrudu | R§7, §8 |
| Home and property | 4, 11 | Kujudu, Shukrudu | R§7, §8 |
| Health habits | 1, 6 | Ravi, Chandrudu | R§7, §8, S§1.3 |
| Travel and abroad | 9, 12, 7, 3 | Rahuvu, Chandrudu | R§7, §8, C§5 |

The rulebook has a written lord-in-house table only for career, love and marriage. For the other areas the wording combines the rulebook's meanings of the two houses (R§8). It is our wording and marked `R§8 (combined)`.

## 4. Dated periods

- **Career, love, marriage:** the skills' own timing scripts.
- **Other areas (our extension):** the same formula with the area's own houses. Link score: owns 2, occupies 2, aspects 1, with the lord 1; first house full weight, others 0.6. Dasa = 0.25 maha + 0.35 antar + 0.40 pratyantara. Combined = 0.6 dasa + 0.4 gochara, day by day. The transit check uses the area's first house in place of the 10th, and career-only bonuses (D10, 10th from Moon) are dropped.
- **When no period passes** the skills' threshold, the two best-scoring pratyantaras are shown as **lighter periods**, as the marriage skill does.
- A period never shows more support than the birth chart gives that area (R§13).
- Dates are month ranges with the possible shift in days if the birth time is 2 minutes off.

**Known limit.** In one real check the love timing did not flag a confirmed past event. The method is traditional and unproven, which is why P4 exists. The owner will test with other birth dates.

## 5. Left out on purpose

- **Love:** the intimacy section (D8) and `teevrata_sannihityam`; coming break-up periods (a past one can be checked in Ask, D32); `multiple_attractions`.
- **Marriage:** past romance and "revival" notes. Opposed categories are worded as "family discussion may be needed".
- **Everywhere:** death, longevity, named illness, accidents, "no marriage", divorce, number of partners or children, caste, religion, skin colour, investment advice, gemstones.
- **Under 18:** love, marriage, children and career periods. Age uses the server's clock, so a false `today` cannot unlock them.

## 6. Build

**Engine** (`services/jyotish-engine/src/jyotish/predictions/`): `facts.py`, `library.py` (wording), `areas.py`, `scripts.py` (runs the skills), `timing_worker.py` (P1 and section 4), `periods.py`, `build.py`.

- `POST /v1/predictions`: all areas. `POST /v1/predictions/{area}`: one area with dated periods.
- One failed area is returned as unavailable; the rest still show.
- Wording lives in the engine so tests can check every sentence. English first; other languages add a library file each and need a native reader.

**Website:** `/predictions` and a **Generate predictions** button on `/chart`; `/career`, `/love` and `/marriage` lead to their area. Birth details never appear in the URL and nothing is saved.

## 7. Tests

- Every library table is complete; no banned words; every statement has a reason and a rule.
- Same input, same output; statements differ widely across synthetic charts.
- Strength adds up; periods never exceed the birth chart's support.
- The wrapper matches the original script wherever that works, and crashing charts pass.
- Under 18, including a false `today`; missing gender; one area failing.
- `uv run pytest`, `npm run typecheck`, `npm run build`, vendor snapshot unchanged, browser check on desktop and phone.

## 8. Ask and past events (D32)

- Ask matches a typed question to a topic and a time, then answers from that person's predictions in fixed wording. No AI.
- A question that names a time gets a plain answer: marked, lightly marked or not marked, with the nearest marked periods.
- Past periods and past dasas appear only in such an answer, never on the predictions page.
- Love, marriage and career dates are never read before adult age.

## 9. More areas and combinations (D33)

- Fifteen life areas plus the current period. New ones: parents, friends, rivals, change, luck.
- Combinations are found in `combos.py`. A yoga under pressure (weak, combust or in 6, 8 or 12) is named but is not counted as a strength.
- Sade Sati and other Shani phases that are over are shown only when a question asks about the past.
- Not covered: a month-by-month forecast across every area, and other languages for the prediction text.

## 10. Page order (D34)

- Past events (closed), right now, coming periods, then what the chart says.
- A dated period that has already started is shown under "Right now", not under "Coming periods" or "Past events".
