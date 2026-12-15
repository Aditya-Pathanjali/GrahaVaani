# Rectification Rules — Andhra Parashari (/rectify, janma samaya sodhana)

This file adds birth-time estimation. If anything here conflicts with the master `rules.md`, the master wins.

Every rule is labelled by where it comes from:

| Label | Meaning |
|---|---|
| [C] | Classical (BPHS and similar texts) |
| [T] | Traditional South Indian practice |
| [M] | Modern aid used by this skill, stated openly |

## 0. What this can and cannot say
- **Date and place alone cannot fix the time.**
  - The Lagna moves through all 12 rasis in a day (about 2 hours each), and the D9 lagna changes every ~13 minutes.
  - Without other evidence every minute is equally likely, so the engine only returns the Lagna timetable.
- **The evidence is dated life events.** Each candidate minute gives a different Vimshottari timeline and a different set of house lordships. The minutes whose dasa lords and Guru–Shani transits keep pointing at the right houses on the right dates score higher. This is the classical *event-based* rectification [C/T].
- **The result is a probability over time bands, never one exact minute.** Always say so.
- **First choice is always a document:** a birth certificate, hospital record, or a family horoscope written at the time. Rectification is for when none exists.

## 1. Candidate charts [C]
- **Grid:** every 2 minutes (default) across the given window, or the whole day if no window is given.
- **For each candidate:**
  - Lagna sign and degree, D9 lagna, D10 lagna
  - all graha signs (D1/D9/D10)
  - Janma Chandra and nakshatra, and from it the Vimshottari dasa table
- **Why the dasa moves with the time:** the Moon moves about 0.5° per hour, so the dasa timeline shifts by days to months per hour of birth time. If the Moon changes nakshatra during the day, the whole dasa sequence changes.

## 2. Event → houses [C]
| Event | Primary | Secondary | Karaka | Varga |
|---|---|---|---|---|
| marriage | 7, 2 | 11, 12 | Shukrudu (male) / Guruvu (female) | D9 |
| love_start | 5, 7 | 11 | Shukrudu | D9 |
| separation | 6, 12 | 8, 1 | Shukrudu | D9 |
| first_job | 10, 6 | 2, 11 | Shani | D10 |
| promotion | 10, 11 | 2 | Ravi | D10 |
| job_loss | 12, 9 (12th from 10th) | 5, 8 | Shani | D10 |
| business_start | 7, 10 | 3, 11 | Budhudu | D10 |
| child_birth | 5, 9 | 2, 11 | Guruvu | — |
| sibling_birth | 3, 11 | — | Kujudu | — |
| education_milestone | 4, 5 | 9, 2 | Budhudu | — |
| higher_studies | 9, 4 | 5, 12 | Guruvu | — |
| relocation_abroad | 12, 9 | 3, 4 | Rahuvu | — |
| property_vehicle | 4 | 11, 2 | Kujudu | — |
| financial_gain | 11, 2 | 5, 9 | Guruvu | — |
| financial_loss | 12, 8 | 6 | Shani | — |
| accident_surgery | 8, 6 | 12, 1 | Kujudu | — |
| major_illness | 6, 8 | 12, 1 | Shani | — |
| father_passing | 10, 3 (marakas of the 9th) | 9, 4 | Ravi | — |
| mother_passing | 5, 10 (marakas of the 4th) | 4, 11 | Chandrudu | — |

Parent events are **past events the user gives**. Word them as pitru/matru viyogam. The skill never predicts them.

## 3. Lord link (0.1–1) [C/M]
How strongly a dasa lord signifies the event houses:

| Condition | Score |
|---|---|
| Occupies or owns a primary house | 1.0 |
| Occupies or owns a secondary house | 0.75 |
| Aspects a primary house (Parashari drishti) | 0.6 |
| Is the karaka, or sits with a primary-house lord | 0.55 |
| Aspects a secondary house | 0.4 |
| Rahuvu/Ketuvu with none of the above | 0.7 × their dispositor's link |
| Otherwise | 0.1 |

**Varga check** for D9 (marriage, love, separation) and D10 (career events): the lord is in, or owns, the varga lagna or its 7th/10th, which scores 1; it aspects that house, which scores 0.5. The link becomes 0.8·D1 + 0.2·varga. The varga check separates candidates *within* the same Lagna sign.

**Dasa score** = 0.2·MD + 0.35·AD + 0.45·PD link.

## 4. Transit [C/T, K.N. Rao double transit]
- **Targets:** the first primary house's rasi, and the rasi where that house's lord sits in the natal chart.
- **Scoring:**

| Guru touches a target (sits or aspects 5/7/9) | Shani touches a target (sits or aspects 3/7/10) | Score |
|---|---|---|
| yes | yes | 1.0 |
| yes | no | 0.5 |
| no | yes | 0.35 |
| no | no | 0 |

- **Event score** = 0.7·dasa + 0.3·transit.
- **Date precision:**
  - A month date is averaged over 4 sample days (weight 0.8).
  - A year-only date is averaged over 12 sample days (weight 0.4).

## 5. Baseline and posterior [M]
- **Evidence** = event score − that candidate's own average score for the same event type over 48 reference dates spread across the life span the events cover. This keeps a Lagna whose lords are "everywhere" from winning by default.
- **Posterior:** p(c) ∝ prior(c) · exp(β · Σ weight·evidence), with β = 3.0 (§6).
- **Prior:**
  - Uniform inside the window.
  - `--lagna-hint` multiplies the prior by 3 for that sign (a soft hint, for example a remembered chart).
  - `--known-lagna` is a hard filter. Use it only when the Lagna is certain.
- **Bands:** contiguous runs of the same (Lagna, D9 lagna), each about 13 minutes.
- **Reported:**
  - the top 5 bands with mass, estimate and per-event evidence
  - Lagna probability
  - the 68% HPD spans
  - leave-one-out stability
  - the event types that would best separate the top two bands

## 6. Calibration [M] (`calibrate`, synthetic, 6 events each, β = 3)
| Scenario | Lagna hit | Reported Lagna mass | Band (~13 min) hit | Median error |
|---|---|---|---|---|
| Events strongly consistent with theory (top 15% days) | 97% | 52% | 50% | 7 min |
| Events mildly consistent (top 40% days) | 53% | 31% | 20% | ~95 min |
| Random event dates (null) | 10% (chance 8%) | 23% | 0% | ~7 h |

What this means:
- These tests are **model-consistent**: the events were generated with the same rules. They show the upper limit of what the method can do, not real-world accuracy. Real life events are noisy, so expect something near the middle row.
- At β = 3 the method under-reports when the evidence is good, and over-reports a little under the null. That is why the stability check and the D cap (§7) also limit confidence.
- Re-run `calibrate` (with `--null` too) after changing any table or weight.

## 7. Confidence (master formula: Final = min(E, D))
**D, the data ceiling:**

| Evidence | D |
|---|---|
| 0 events | 0 (no estimate) |
| 1–2 events | 35 |
| 3–4 events | 55 |
| ≥ 5 events | 65 |
| ≥ 6 events with exact day dates | 75 |

**E:**
- Lagna: E = Lagna mass × (0.5 + 0.5 × leave-one-out Lagna stability)
- Band: E = band mass × (0.5 + 0.5 × leave-one-out band stability)

**Report both.** The Lagna claim is usually far more reliable than the ~13-minute band.

## 8. Kunda [T] (reported only, not scored)
- **Rule:** Lagna longitude × 81, taken mod 360, should fall in a nakshatra ruled by the same lord as the Janma nakshatra.
- **Status:** some Andhra/South practitioners use it as a fine check. It is listed as "Kunda match minutes" inside each band and is never used as proof.

## 9. Ethics
- Never present an estimated time as the person's "true" time. Always say "estimate, with this probability".
- Parent-passing and illness events are used only as past dates the user gives. Never predict death or illness. Master §1.3 applies to everything downstream.
- When a later reading is built on a rectified time, carry the band into it: use the `range` time source in the other engines, with the band half-width as the error.
