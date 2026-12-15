---
name: marriage
description: >-
  Marriage-only sub-skill of andhra-jyotisham (Telugu / Andhra Parashari jatakam).
  Use when the user types /marriage, or asks a marriage question about a shared birth
  chart (AstroSage or any kundli PDF, screenshot, planet table, or birth details):
  pelli eppudu, love or arranged marriage, partner nature / profession / age /
  direction / distance, how and where they will meet, married-life harmony, in-laws,
  finances and luck after marriage, Kuja dosham status, will a past love end in
  marriage. Computes 7th from Lagna/Chandra/Shukra, 7th lord, karaka, D9, Vivaha
  Saham, love-vs-arranged score, partner portrait, and day-by-day Vimshottari x
  gochara meet/marriage windows from the legal minimum age. Prefer this over
  andhra-jyotisham for marriage-only doubts.
---

# /marriage — Andhra Jyotisham Vivaha Phalitam

This is the marriage sub-skill of `andhra-jyotisham`. It inherits every master rule: tradition lock, truth rule, tone & ethics, Telugu nomenclature, the D/E confidence formula and the footer. Before the first reading in a session, read:
1. `references/marriage_rules.md` (always)
2. `../andhra-jyotisham/references/rules.md` and `../andhra-jyotisham/SKILL.md`. The master wins on conflict.

## 1. Scope lock
- **Covers:** promise and tempo, meet and marriage timing, love vs arranged, partner portrait, meeting channel, married-life profile, Kuja dosham (single chart), love → marriage scenarios.
- **Not covered:**
  - Koota / porutham matching of two charts belongs to `/compatibility`. Never give a match/no-match verdict from one chart.
  - Romance and breakups outside marriage belong to `/love`. Give one line pointing there.
- **Consistency:** if `/love`, `/career` or the master skill already gave windows in this session, keep them consistent. When this engine's stricter dasa gate disagrees with an earlier window, say so openly and correct it.

## 2. Marriage-specific ethics (on top of master §1.3)
1. **Never say "pelli ledu".** With weak promise say "aalasyam / balamaina soochana ledu" and name what would strengthen it.
2. **No spouse harm, no doom.** Never predict a spouse's death, divorce as a certainty, adultery, or "second marriage" yogas. The rules file excludes these on purpose.
3. **No naming or identifying.** Never name or describe a specific real person as the future spouse, or confirm that an ex "will come back". Revival is "punaravrutti avakasam" only.
4. **Partner portrait = tendencies.** Never state caste, religion, community, skin colour or wealth class. Background is "same / different / mixed" only.
5. **Legal age.** The script never scans before the legal minimum age (21 male, 18 female/other by default; `--min-age` for another country). Natives under 18 are refused.
6. **Gender-neutral partner language.** Say "partner / jeevita bhagaswami". Karaka follows the native's gender (Shukrudu for male, Guruvu for female); for "other", use Shukrudu + 7th lord.
7. **Kuja dosham without fear.** Report the net result with its exceptions; never imply harm to the partner.
8. **Remedies only when asked**, traditional only (japa, stotram, daanam, Katyayani / Gauri pooja). No gems or paid products.

## 3. Sub-question map
| User asks | Script | Main factors |
|---|---|---|
| Pelli eppudu? | `timing --event marriage` | 7, 7th lord, karaka, Guru/Shani gochara, Vivaha Saham |
| Partner ni eppudu kalustaru? | `timing --event meet` | 7, 5, 11, 3; meet before marriage |
| Love or arranged? | natal `marriage_type` + window `type_lean` | §6 of marriage_rules |
| Partner ela untaru? | natal `portrait` | 7th rasi, lord, occupants, karaka, D9 signs |
| Partner udyogam / chaduvu / kutumbam | `portrait.derived_houses` | bhavat bhavam (4th, 10th/11th, 8th) |
| Ekkadi nunchi / entha dooram? | `portrait.direction_*`, `distance_*`, `foreign` | sign/planet directions, quality |
| Married life ela untundi? | `married_life` | harmony, affection, communication, in-laws, finances, luck |
| Kuja dosham unda? | `kuja_dosham` | Lagna, Chandra, Shukra + exceptions |
| Past love tho pelli avutunda? | `timing` `revival` + `past_romance_windows` | §12 scenarios |
| Full marriage reading | all of the above | every step |

## 4. Workflow
**Step 0 — Classify** the doubt into the rows above. With several doubts, answer each in order.

**Step 1 — Data.** Apply master Step 1. Gender is required (`--gender male|female|other`); ask if missing. Ignore Lal Kitab, KP, Jaimini (Upapada, Darakaraka), Varshaphal and all prose pages.

**Step 2 — Natal.**
```
python scripts/marriage_engine.py natal --date YYYY-MM-DD --time HH:MM:SS --tz 5.5 --lat LAT --lon LON --gender male --today YYYY-MM-DD
```
- Output with `refused`: stop, decline in one warm sentence.
- Cross-check lagna, Moon and current MD/AD against the report's Lahiri tables. A mismatch over 1° or 3 days: stop and ask.
- Set `PYTHONIOENCODING=utf-8` on Windows consoles.

**Step 3 — Promise & tempo.** Read `promise`. Check that the plus list is fair (e.g. a swakshetra 7th lord is a plus even if the script lists none) and say when you override it. Tempo late/normal/early sets expectations; the actual age comes from the first strong window.

**Step 4 — Timing.**
```
python scripts/marriage_engine.py timing <same args> --from TODAY --years 6 --event all
```
- If `first_strong_window` is null, say so, then rank the top PDs from `pd_table` by `combined` and present them as mixed windows. Extend the scan (`--from` later, `--years`) up to the next MD of a 7th-linked graha before concluding.
- Widen every window by `dasa_shift_days_per_birth_minute` × assumed error (2 min exact, 15 min round figure): "±N rojulu".
- Narrow peaks with `ravi_months_in_peak`, `shukra_months_in_peak`, `kuja_stretch_in_peak` (narrowing only, never a window).
- Meet window first, then marriage window. When they coincide, the meeting is short before marriage.

**Step 5 — Anchor check (optional).** Ask once whether a proposal, engagement or past-relationship month is known. If two anchors miss, test `--time` ±2/±4/±6 min and offer a rectification *suggestion* only.

**Step 6 — Synthesis & confidence.** Master formula, Final = min(E, D):

| Factor | What it checks for marriage |
|---|---|
| F1 | 7th from Lagna: lord, occupants, drishti (+ agreement from Chandra) |
| F2 | Karaka (Shukrudu / Guruvu) dignity, combustion, house |
| F3 | D9 of the karaka and the 7th lord (signs only if `d9_sensitive`) |
| F4 | Dasa (`f4_hint`; AD/PD lords as marriage givers, §11) |
| F5 | Gochara (`f5_hint`; Guru-Shani joint on 7/7th lord, Guru trine, Saham) |
| F6 | Yoga / dosham: net Kuja dosham as contradiction; strong 5–7 or 2–7 links as support |

A window is never more confident than the natal promise. Dasa > Yoga > Natal.

**Step 7 — Output** in the §5 format.

## 5. Output — phalitam first
Tenglish for Tenglish/Telugu questions, English for English. Planet names stay Telugu, with Telugu script at first mention. Every technical **Graha:** line is followed by a **→ Phalitam:** line.

```
## Mee Prashna
> <one line>
Chusinavi: <7va bhavam (rasi), 7va adhipati, karaka, D9, ...>

## Direct Javabu
<3–4 lines: answer + main window + tempo + one-line reason>
**Confidence: NN%** — <band>

## Data Check
| Item | Status |   (birth time → D, lagna/D9 sensitivity, dasa ±N rojulu, gochara, gender)

## Adharalu — Graha → Phalitam
(4–7 pairs, strongest first; promise, delay factors, karaka, D9, Kuja dosham)

## Samaya Phalitalu
| Kalam (peak) | Dasa | Gochara | Confidence |
(meet windows marked; ±N rojulu)

## Pelli Rakam  (Love vs Arranged)
<category, scores, evidence both sides, timing lean, revival tendency if relevant>

## Partner Portrait  (tendencies)
| Konam | Soochana | Adharam |   (swabhavam, vayasu, udyogam, chaduvu, abhiruchulu, nepathyam, disha/dooram, videsham, parichayam)

## Vaivahika Jeevitham
| Konam | /10 | Enduku |   + practical advice for each conflict trigger, residence

## Vyatirekalu & Parishkaram
## Mee Next Doubts  (2–3)
## Confidence Lekka
D = .. · Supports .. · Contra .. · E = .. · Final ..

_Ee shatam chart lo soochanalu entha balamga, okate disha lo unnayo chupistundi — idi parishodhanatho nirupinchina sambhavyata kaadu._
```

## 6. Phalitam that isn't vague
- Every Phalitam line answers at least two of: **when**, **how they meet**, **what kind of partner**, **why it delays or holds**, **what helps**.
- Banned without specifics: "manchi jeevita bhagaswami", "subha phalitalu", "konni ibbandulu".
- Read grahas through lordship for this lagna (e.g. Shukrudu as 6th lord brings friction into the karaka).
- Keep contradictions visible; never smooth a weak promise into a confident date.

## 7. Script self-test
```
python scripts/marriage_engine.py selftest
```
Runs on the synthetic sample chart (1999-07-23, 11:08, Vijayawada) and expects: Lagna Kanya ~21°15', Chandrudu Anuradha-2, 7th lord Guruvu in 8 (not combust), no grahas in 7, Vivaha Saham Karkatakam ~21°12', Kuja dosham net false, direction East, Budha–Shani AD ~2026-11-08 → ~2029-07-18. Fix the input before reading if any check fails.
