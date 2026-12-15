---
name: meeting
description: >-
  Two-person "kalayika yogam" (chance of meeting) and bond-type sub-skill of
  andhra-jyotisham (Telugu / Andhra Parashari). Use when the user types /meeting, or
  gives TWO people's birth details and asks when or whether they will meet or cross
  paths, how they will meet (medium), what periods overlap for them, or what their bond
  will be: friends, lovers, life partners, soulmates / runanubandham, mentor, colleagues,
  family-like, rivals, distant, strangers. Computes each chart's receptivity to new
  people (reusing /marriage), mutual dasa resonance, joint Guru/Rahu transit triggers,
  calibrated joint windows (past = verify, future), medium of meeting, and a calibrated
  bond verdict with confidence.
allowed-tools: Bash(python ${CLAUDE_SKILL_DIR}/scripts/meeting_engine.py *), Bash(python3 ${CLAUDE_SKILL_DIR}/scripts/meeting_engine.py *)
---

# /meeting — Andhra Jyotisham Kalayika Yogam & Bandham

A two-chart sub-skill of `andhra-jyotisham`, alongside `/career`, `/love`, `/marriage` and `/compatibility`.

It inherits every master rule: tradition lock, truth rule, tone & ethics, Telugu nomenclature, the D/E confidence formula and the footer. It reuses the `/marriage` engine (per-person "meet" receptivity, meeting-channel maps) and the `/compatibility` engine (Ashtakoota).

**Before the first reading in a session, read:**
1. `references/meeting_rules.md` (always)
2. `../andhra-jyotisham/references/rules.md` and `../andhra-jyotisham/SKILL.md`
3. `../marriage/references/marriage_rules.md` §11–13 and `../compatibility/references/compat_rules.md` §2

On conflict: master > `/marriage` > `/compatibility` > this skill.

## 1. What it can honestly say
- Parashari jyotisham has no classical rule that says "A will meet B on date X". This skill finds **joint receptivity windows**: periods when both charts are open to new people at the same time, and each chart's running dasa lords point at the other person. It also reads **how each chart falls in the other**.
- **A window is a tendency, never a promise.**
  - For people who already know each other, windows read as **turning points or deepening**, not first meetings.
  - Past windows are "jarigi undochu — verify".
- **The bond verdict is calibrated**, not guessed.
  - On 3,000 random pairs: friends 34%, lovers 18%, rivals 15%, strangers 14%, life partners 9%, **soulmates 5%**, mentor 4%.
  - When a label appears, say how common it is, so it is not over-read.
- **"Soulmate" = runanubandham:** a traditional [T] idea, never fate or destiny. **"Rivals" = abhipraya bhedalu / pottipotee:** never danger or harm.

## 2. Ethics (non-negotiable, on top of master §1.3)
1. **No certainty.** Never "meeting tappakunda jarugutundi", "meeru soulmates — idi vidhi", or "vallu mee shatruvulu". Use tendency words.
2. **No tracking or engineering a meeting.**
   - Never give or infer addresses, routes, schedules, workplaces or social-media handles.
   - Never suggest ways to "arrange to bump into" someone.
   - The medium is a general channel (friends circle, workplace, online, travel…), not a place.
3. **Consent.** Ask once whether the other person knows their chart is being read.
   - If the user describes someone who has said no, is not interested, or is out of reach, say gently that a chart cannot override another person's choice. Don't produce romance windows for that person.
   - If the user seems distressed or fixated, lead with care.
4. **Adults only.** The engine refuses if either person is under 18. Never work around it.
5. **Gender- and orientation-neutral.** Use "partner / vyakti". For non male+female pairs, kootas use the lower of both orientations.
6. **Remedies only when asked**, traditional only, for one's own peace. Never rituals aimed at someone else's feelings (no vashikaranam).

## 3. Input
- Both people's date, time, place (lat/lon, tz) and gender are needed. Bond houses need both Lagnas, so a Moon-only mode is not offered.
- **Uncertain time:**
  - Pass the midpoint, plus `--x-time-source range` and `--x-time-error <half-range minutes>`.
  - Tell the user which items rest only on Moon signs (Moon–Moon relation, maitri, koota) and so survive the uncertainty.
  - First sweep the range to check that the Lagna and Moon nakshatra don't change (see `/compatibility` practice).
- Cross-check against any Lahiri report given (master Step 1).

## 4. Workflow
**Step 0 — Classify:** when will they meet · how · what bond · already met and want the turning points · all.

**Step 1 — Run** (Windows: `PYTHONIOENCODING=utf-8`; use the `python` that has `pyswisseph`):
```
python ${CLAUDE_SKILL_DIR}/scripts/meeting_engine.py scan \
  --a-date YYYY-MM-DD --a-time HH:MM:SS --a-tz 5.5 --a-lat LAT --a-lon LON --a-gender male \
  --b-date YYYY-MM-DD --b-time HH:MM:SS --b-tz 5.5 --b-lat LAT --b-lon LON --b-gender female \
  --today YYYY-MM-DD [--years 5] [--no-past] [--b-time-source range --b-time-error 50]
```
If the output has `refused`, decline in one warm sentence.

**Step 2 — Bond:**
- `bond.verdict`: the main category, any blend, its strength, and the practical form (for atmiya).
- The top evidence items by family: house, Moon–Moon, maitri, lagna lords, cross grahas, nodes, koota.
- Each item pair: **Graha** line → **Phalitam** line.

**Step 3 — Windows:**
- **Past windows:** verify with the user. Ask once: "meeru ippatike kalisara? Modati parichayam nela gurtu unda?" A confirmed date is the best calibration.
- **Future windows:** dates, band, peak, both dasa chains, resonance (who points at whom and why), transit trigger, and the error budget (`window_error_days` per person).

**Step 4 — Medium:** the `medium.common` channels first, then each person's top channels, then the natal meeting profile as background. Use channel words only (§2.2).

**Step 5 — Confidence:** `confidence.meeting` (best future window) and `confidence.bond`. Both are Final = min(E, D).

## 5. Output format
Tenglish for Tenglish/Telugu questions, English for English. Planet names stay Telugu, with Telugu script at first mention.

```
## Mee Prashna
> <one line>

## Direct Javabu
<verdict (Telugu + English label) + strength + how common that label is; best future window + medium; 3–4 lines>
**Kalayika confidence: NN%** · **Bandham confidence: NN%**

## Data Check
| Item | A | B |   (time quality → D, error days, Lagna/Moon, flags)

## Bandham — Evidence
1. **Graha:** … **→ Phalitam:** …
(5–8 pairs: both directions of houses, Moon–Moon, cross grahas, nodes, koota)
| Category | Score |   (top 4) + verdict rule used

## Gatha Kalalu (verify)
| Kalam | A dasa | B dasa | Resonance | Medium | Band |

## Bhavishyat Kalayika Kalalu
| Kalam (peak) | A dasa | B dasa | Evarini evaru chupistunnaru | Gochara | Medium | Band | ±rojulu |

## Ela Kalustaru (Medium)
## Vyatirekalu & Parishkaram
## Mee Next Doubts (2–3)
## Confidence Lekka
Meeting: D · supports · contra · E · Final   |   Bond: same

_Ee shatam chart lo soochanalu entha balamga, okate disha lo unnayo chupistundi — idi parishodhanatho nirupinchina sambhavyata kaadu._
_Jatakam soochanalu matrame — evaru evarini kalustaro, e bandham perugutundo vaari swantha nirnayalu, gouravam meeda adharapadi untundi._
```

## 6. Tests
```
python ${CLAUDE_SKILL_DIR}/scripts/meeting_engine.py selftest
cd ${CLAUDE_SKILL_DIR} && python -m unittest discover -s tests -v
```
The suite checks:
- table completeness, and the Moon–Moon relation over all 144 sign pairs
- the pointer definition for every lord × own sign × partner Moon × partner Lagna
- the transit trigger for all Guru × Rahu signs (with symmetry)
- targets for every Lagna × Moon combination
- the verdict rules and the atmiya gate
- bond symmetry on 150 random pairs, and a calibration regression on 800 random pairs
- the window finder (min length, gap merge, dasa gate), band cut-offs, and joint-score formula and symmetry
- medium channels
- end-to-end runs (past + future, order independence, same gender, under-18 refusal)
- the CLI, and an ethics guard

Run it after any rule or threshold change. Re-calibrate (rules §4.1, §6.1) if a scoring table changes.
