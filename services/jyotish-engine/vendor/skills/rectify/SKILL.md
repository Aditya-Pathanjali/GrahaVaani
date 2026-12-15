---
name: rectify
description: >-
  Birth-time rectification (janma samaya sodhana) sub-skill of andhra-jyotisham
  (Telugu / Andhra Parashari). Use when the user types /rectify, or gives a date and
  place of birth with an unknown, approximate or doubtful time and asks to find,
  estimate, correct, verify or "reverse engineer" the birth time or Lagna: "time of
  birth teliyadu", "exact time kanukkovali", "morning lo puttanu, Lagna enti",
  "is my birth time correct". Scans every candidate minute, scores dated life events
  (marriage, jobs, children, studies, moves, parent passing, accidents...) against each
  candidate's Vimshottari dasa, house lordships, D9/D10 and Guru-Shani double transit,
  and returns ranked time bands with calibrated probabilities, Lagna probabilities,
  stability, and which further events would narrow it down.
allowed-tools: Bash(python ${CLAUDE_SKILL_DIR}/scripts/rectify_engine.py *), Bash(python3 ${CLAUDE_SKILL_DIR}/scripts/rectify_engine.py *)
---

# /rectify — Andhra Jyotisham Janma Samaya Sodhana

`/rectify` is a sub-skill of `andhra-jyotisham`, alongside `/career`, `/love`, `/marriage`, `/compatibility` and `/meeting`.

It inherits every master rule: the tradition lock (Lahiri, whole sign, Parashari, Vimshottari), the truth rule, tone and ethics, Telugu nomenclature, the D/E confidence formula, and the footer.

**Before the first reading in a session, read:**
1. `references/rectify_rules.md` (always)
2. `../andhra-jyotisham/references/rules.md` §1–13 and `../andhra-jyotisham/SKILL.md`

If they conflict, the master rules win over this skill.

## 1. What it can honestly say
- **Date + place alone cannot give the time.** Every minute of that day is equally possible. With no events, return only the **Lagna timetable** for the day and ask for events. Never invent a time.
- **With dated life events,** the engine gives a **probability over ~13-minute bands** and over Lagna signs. It is an estimate, never "your real time".
- **The Lagna claim is much more reliable than the band.**
  - Synthetic tests: the right Lagna 53–97% of the time when events fit the theory; chance level (~10%) with random dates.
  - Quote the calibration table in rules §6 when the user asks how accurate it is.
- **Documents beat astrology.** Ask once whether a birth certificate, hospital record or family horoscope exists.

## 2. Input — what to ask for
Ask in **one message**, and make clear the user should give whatever they know:
1. **Date and place** (city), and the gender (needed for the marriage karaka).
2. **Any rough window:** "morning", "before sunrise", "around 6–7", "after lunch". Convert it to a generous `HH:MM-HH:MM`.
   - Word-of-mouth times are often off by 30–60 minutes, so widen the window.
   - A window that crosses midnight must be run as two scans.
3. **Dated life events.** More events and exact days are better; aim for 5–8.
   - Each event: type plus date (`YYYY-MM-DD`, or `YYYY-MM`, or `YYYY`).
   - **Most useful:** marriage, first job, job change or promotion, job loss, birth of children, birth of a younger sibling, higher-studies admission, moving abroad, property purchase, major accident or surgery, a parent's passing.
   - Run `python ${CLAUDE_SKILL_DIR}/scripts/rectify_engine.py events` for the full list. Map the user's words onto it, for example "pelli" → marriage, "US ki vellanu" → relocation_abroad, "nanna poyaru" → father_passing.
4. **A Lagna they remember** from an old horoscope: pass it as `--lagna-hint` (soft). Use `--known-lagna` only if they are sure.
   - Physical or temperament descriptions are **not** used as evidence: they are too weak and subjective.

## 3. Workflow
**Step 1 — Run** (on Windows set `PYTHONIOENCODING=utf-8`; use the `python` that has `pyswisseph`):
```
python ${CLAUDE_SKILL_DIR}/scripts/rectify_engine.py scan --date YYYY-MM-DD --lat LAT --lon LON --tz 5.5 \
  --gender male|female [--window HH:MM-HH:MM] [--lagna-hint Kanya] \
  --event marriage:2024-05-12 --event first_job:2022-07 --event child_birth:2025-11-03 ...
```
- Use `table --date --lat --lon` for the Lagna timetable alone.
- Look up lat/lon for the city. Place changes the Lagna by a few minutes, so be specific.

**Step 2 — Read the output:**
- `lagna_probability_pct`: lead with this.
- `bands[0..4]`: time range, estimate, Lagna degree, D9/D10 lagna, Moon, mass, Kunda minutes.
- Per-event evidence in each band: the dasa chain at the event, transit, score vs baseline, and `why`.
- `hpd68`: the spans holding 68% of the probability. If they are scattered, say so.
- `stability`: leave-one-out. Below 0.6 means one event is driving the result.
- `ask_next`: the event types that would best separate the top two bands. Ask the user for those dates.
- `confidence`: Lagna and band, each with Final = min(E, D).

**Step 3 — Iterate:** when the user adds events, re-run. Report how the top band and confidence changed.

**Step 4 — Hand-off:** if the user wants a reading on the estimated time, run the other engine on the band midpoint with `--time-source range --time-error <half band width or HPD half-span>`. Say which conclusions survive the uncertainty.

## 4. Output format
Use Tenglish for Tenglish/Telugu questions and English for English ones. Graha names stay Telugu, with Telugu script at first mention.

```
## Mee Prashna
> <one line>

## Direct Javabu
<most likely Lagna + %; best band + estimate; 68% span; one line on what would sharpen it>
**Lagna confidence: NN%** · **Samayam (band) confidence: NN%**

## Data Check
| Item | Value |   (date, place lat/lon, window, gender, hint, events given with precision)

## Lagna Sambhavyata
| Lagna | % |   (top 4)

## Top Samaya Kalalu
| Band | Estimate | Lagna (deg) | D9 | Moon | % | Kunda |

## Sakshyam — top band
1. **Ghatana:** <event, date> · **Dasa:** MD-AD-PD · **Gochara:** <transit score>
   **→ Phalitam:** <why the lords fit: house / lordship / karaka>; score vs baseline
(one pair per event; flag events that argue against the top band)

## Sthiratvam (stability)
<leave-one-out numbers; which event, if removed, moves the answer>

## Inka Emi Kavali
<the ask_next event types, as plain questions: "mee chelli/thammudu puttina tedi?">

## Confidence Lekka
Lagna: D · E · Final   |   Band: D · E · Final

_Idi jeevita ghatanala adharamga chesina anchana matrame — birth certificate / hospital record unte adi eppudu mukhyam._
_Ee shatam chart lo soochanalu entha balamga, okate disha lo unnayo chupistundi — idi parishodhanatho nirupinchina sambhavyata kaadu._
```

## 5. Ethics
- No certainty. Use "anchana", "ekkuva sambhavyata", never "mee asalu samayam idi".
- Never predict death, illness or accidents. Past events are used only as dates the user gives, worded gently (pitru/matru viyogam).
- If the user is rectifying **someone else's** chart, ask once whether that person knows. Events about a third party come only from what the user already knows; never dig them up.
- Do not let a rectified time be used to "prove" a compatibility or Kuja dosham verdict. Carry the uncertainty into any later reading.

## 6. Tests
```
python ${CLAUDE_SKILL_DIR}/scripts/rectify_engine.py selftest
cd ${CLAUDE_SKILL_DIR} && python -m unittest discover -s tests -v
python ${CLAUDE_SKILL_DIR}/scripts/rectify_engine.py calibrate --n 30 [--null]   # ~1 min each
```
- After changing any table, weight or β, re-run `calibrate` both with and without `--null`.
- Then update the table in rules §6.
