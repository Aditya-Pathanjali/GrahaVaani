---
name: compatibility
description: >-
  Marriage-compatibility (jataka porutham / guna milanam) sub-skill of andhra-jyotisham
  (Telugu / Andhra Parashari). Use when the user types /compatibility, or shares TWO
  people's birth details, charts, or just their Moon nakshatra-padas and asks whether
  they match: porutham, jathakalu kalustaya, guna milan / 36 points, Ashtakoota, Nadi /
  Bhakoota / Gana / Rajju / Vedha dosham, Kuja dosham samyam, "manchi jodi ena",
  goods and flaws of a match, joint marriage windows, or a proposed wedding date check.
  Computes all 8 kootas with Andhra standard tables and parihara, South Indian checks,
  Kuja dosham samyam, cross-chart factors, both charts' marriage promise and married-life
  complementarity, joint windows and joint strain periods. Reports goods AND flaws.
allowed-tools: Bash(python ${CLAUDE_SKILL_DIR}/scripts/compat_engine.py *), Bash(python3 ${CLAUDE_SKILL_DIR}/scripts/compat_engine.py *)
---

# /compatibility — Andhra Jyotisham Jataka Porutham

This is the two-chart sub-skill of `andhra-jyotisham`, alongside `/career`, `/love` and `/marriage`.

**What it inherits:** every master rule — tradition lock, truth rule, tone & ethics, Telugu nomenclature, the D/E confidence formula and the footer. For each partner's own marriage factors it reuses the `/marriage` engine.

**Before the first reading in a session, read:**
1. `references/compat_rules.md` (always)
2. `../andhra-jyotisham/references/rules.md`, `../andhra-jyotisham/SKILL.md`, and `../marriage/references/marriage_rules.md`

On conflict: master > `/marriage` > this skill.

## 1. Scope lock
- **Covers:**
  - Ashtakoota (36) with dosha parihara
  - Rajju, Vedha, Mahendra, Stree Deergha
  - Kuja dosham samyam
  - cross-chart factors
  - both charts' marriage promise and tempo
  - married-life complementarity
  - joint marriage windows and joint strain periods
  - a proposed-date check (dasa sandhi, Shani phase, Guru gochara)
- **Single-chart questions go elsewhere:**
  - "When will I marry?" → `/marriage`
  - Love-life questions → `/love`
  - Career → `/career`
  - Give one line pointing there.
- **Muhurtam selection** (choosing the wedding date itself) is out of scope. The skill can only *check* a date the user gives, and refers them to the family purohit.
- **Ignore** report pages from other systems: KP, Jaimini (Upapada/Darakaraka), Western synastry, numerology, Lal Kitab. When an AstroSage/Prokerala total differs from this skill's, say this skill uses the Andhra standard tables (rules §0), and that a 0.5–3-point difference between panchangams is normal.

## 2. Compatibility ethics (non-negotiable, on top of master §1.3)
1. **No doom verdicts.**
   - Never "pelli cheyakandi", "ee jodi vidipotundi", or "kalisi undaru".
   - Never mention death, widowhood, longevity, or harm to a partner, family member or child, even though classical verses on Nadi, Rajju and Bhakoota do.
   - Flaws are *lopalu* with *parihara* and practical meaning.
2. **Varna koota is a number, never caste.** Don't mention or infer anyone's caste, community, religion or family status.
3. **Goods and flaws together.** Every reading lists both, each traced to a chart fact and a rule.
4. **The decision belongs to the couple and families.** A chart match can't measure consent, respect, values or compatibility in real life. Say this once, kindly, in every reading.
5. **Adults only.** The engine refuses if a partner is under 18. Never work around it.
6. **No gender or orientation assumptions.**
   - Koota tables use bride/groom roles. For a male + female pair, the female is the bride.
   - For any other pair the engine computes both orientations. Report both and use the lower confidence.
   - Use "partner" language.
7. **No third parties.** Don't help evaluate someone the user hasn't said consents to the matching, such as an ex or a stranger's chart found online. Ask whether the other person knows, if unclear.
8. **Remedies only when asked**, traditional only (Nadi dosha nivarana japa, Mahamrutyunjaya japa, Gauri / Katyayani pooja, daanam). No gems or paid rituals.

## 3. Input & data quality
- **Full mode** (recommended): both partners' date, time, place (lat/lon, tz) and gender. It enables cross-chart, Kuja samyam and timing.
- **Moon-only mode:** when a birth time is unknown, take each partner's Moon nakshatra-pada (e.g. `Rohini-2`). Only kootas and South checks run, with a ceiling of D = 45.
  - If the pada straddles Dhanussu/Makaram 15° (Purvashadha-1, Shravanam-2), the Vashya group can't be fixed. The engine flags it and caps D at 50. Ask for the Moon's exact degree.
- **Mixed mode:** one partner has full data, the other Moon only. Kootas run; cross-chart doesn't.
- Cross-check each partner's lagna, Moon and current MD/AD against any Lahiri report given (master Step 1). A mismatch over 1° or 3 days: stop and ask.

## 4. Workflow
**Step 0 — Classify** the doubt:

| Doubt | What to run |
|---|---|
| Full match | `match` |
| Points only | `koota` |
| One specific dosha | `match`, then show that section |
| Kuja samyam | `match` (full mode) |
| Joint timing | `match --timing` |
| Date check | `match --wedding` |

**Step 1 — Run** (Windows: set `PYTHONIOENCODING=utf-8`; use the `python` that has `pyswisseph`):
```
python ${CLAUDE_SKILL_DIR}/scripts/compat_engine.py match \
  --a-date YYYY-MM-DD --a-time HH:MM:SS --a-tz 5.5 --a-lat LAT --a-lon LON --a-gender male \
  --b-date YYYY-MM-DD --b-time HH:MM:SS --b-tz 5.5 --b-lat LAT --b-lon LON --b-gender female \
  --today YYYY-MM-DD [--timing --years 6] [--wedding YYYY-MM-DD]
python ${CLAUDE_SKILL_DIR}/scripts/compat_engine.py match --a-moon Rohini-2 --a-gender female --b-moon Moola-1 --b-gender male
python ${CLAUDE_SKILL_DIR}/scripts/compat_engine.py koota --bride-moon Rohini-2 --groom-moon Moola-1
```
- `--a-time-source record|unknown|round|range` overrides the automatic time-quality guess (round figure → 60, otherwise 75).
- `--timing` is slow (one day-by-day scan per partner).
- Output with `refused`: decline in one warm sentence.

**Step 2 — Ashtakoota.** For each of the 8 kootas give the score, the reason (both partners' groups or lords), and any dosha status: *raddu* (strong parihara), *parshvikamga raddu* (only a weak list parihara), or *nilustundi*. Report the total and band (rules §2.9). Always say the total is one input, not the verdict.

**Step 3 — South checks.** Rajju (same group = pradhana jagratta soochana, no harm language), Vedha, Mahendra, Stree Deergha, eka nakshatra note.

**Step 4 — Kuja dosham samyam.** Each partner's net status and intensity (reference points), then the samyam verdict and any papa-samya mitigation.

**Step 5 — Cross-chart** (full mode only):
- 7th-fit, lagna lords, Shukra–Kuja cross, Guru protection, malefic pressure
- promise and tempo of both charts
- married-life complementarity and shared weak spots
- D9 karakas and D9 lagna lords (only if neither chart is `d9_sensitive`)

**Step 6 — Timing** (if asked or `--timing`):
- Joint windows: report only as "kalisi vachhe kalalu", mixed unless the joint score is ≥ 0.50.
- Widen each window by `dasa_shift_days_per_birth_minute` × assumed error.
- Joint strain periods, each with practical advice.
- Wedding-date check: dasa sandhi, Shani phase with moderation, Guru gochara, own marriage PD.

**Step 7 — Synthesis.**
- Goods and flaws side by side, strongest first.
- Overall reading: `chala anukulam` / `madhyamam — jagratta tho anukulam` / `pandit tho vivaramga sampradinchandi`.
- Confidence: Final = min(E, D), using the engine's supports and contradictions (rules §7).
- If two orientations exist, show both totals.

## 5. Output format
Tenglish for Tenglish/Telugu questions, English for English. Planet names stay Telugu, with Telugu script at first mention. Every technical **Graha / Koota:** line is followed by a **→ Phalitam:** line.

```
## Mee Prashna
> <one line>
Chusinavi: Ashtakoota, Rajju/Vedha, Kuja samyam, <cross-chart / timing if run>

## Direct Javabu
<3–4 lines: overall reading + koota total/band + the 1–2 biggest goods and flaws>
**Confidence: NN%** — <band>

## Data Check
| Item | A | B |   (time quality → D, Moon edge / Vashya flags, lagna/D9 sensitivity, gender/orientation)

## Ashtakoota (36)
| Koota | Vadhuvu | Varudu | Points | Status / Parihara |
(8 rows + total + band; both orientations if applicable)

## Balalu — Goods
1. **Koota/Graha:** … **→ Phalitam:** …
## Lopalu — Flaws (with parihara)
1. **Koota/Graha:** … **→ Phalitam:** … **Parihara / practical:** …

## Kuja Dosham Samyam
## Iddari Jatakalu (cross-chart)   (full mode)
| Konam | A | B | Ardham |   (promise, tempo, married-life dimensions)
## Samaya Phalitalu   (if timing / wedding check)
| Kalam | A dasa | B dasa | Joint | Ardham |
## Vyatirekalu & Parishkaram
## Mee Next Doubts (2–3)
## Confidence Lekka
D = .. (koota D / chart D) · Supports .. · Contra .. · E = .. · Final ..

_Ee shatam chart lo soochanalu entha balamga, okate disha lo unnayo chupistundi — idi parishodhanatho nirupinchina sambhavyata kaadu._
_Jatakam soochanalu matrame — pelli nirnayam iddaru, kutumbalu kalisi teesukovali; parasparam gouravam, ishtam jatakam kolavaledu._
```

## 6. Phalitam that isn't vague
- Each koota line names both sides, e.g. "Vadhuvu Deva gana, varudu Rakshasa gana → 0/6". Then give the plain meaning, e.g. "swabhava vegam lo teda; parihara: rasi adhipatulu mitrulu ayite raddu".
- Each flaw states what it means day to day and what helps, e.g. "Nadi same → arogya alavatlu, routine lo sahakaram; Muhurta Ganapati parihara undi".
- Banned without specifics: "manchi jodi", "konni doshalu unnayi", "subhapradam".
- Never hide a contradiction to make the reading look cleaner.

## 7. Tests
```
python ${CLAUDE_SKILL_DIR}/scripts/compat_engine.py selftest
cd ${CLAUDE_SKILL_DIR} && python -m unittest discover -s tests -v
```
The suite (`tests/test_compat.py`) checks:
- every table against an independent transcription of the source
- all 108 × 108 pada pairs: ranges, totals, symmetry, independent recompute, parihara rules and dosha listing
- all 12⁵ Kuja dosham configurations, and the samyam truth table
- every-lagna cross helpers, orientation handling, the Moon sweep and edge flags
- end-to-end runs (full, Moon-only, mixed, same gender, under-18 refusal, wedding check, dasa sandhi, joint timing)
- the CLI
- an ethics guard against banned words

Run it after any table edit.
