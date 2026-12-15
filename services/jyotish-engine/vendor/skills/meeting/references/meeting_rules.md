# Meeting & Bond Rules — Andhra Parashari (/meeting)

Adds two-person "kalayika" (meeting) and "bandham" (bond type) detail. On a conflict the master `rules.md` wins, then `/marriage`, then `/compatibility`.

## 0. What this can and cannot say
- Parashari jyotisham has no single classical rule of the form "person A will meet person B on date X". What it does have:
  - each chart's dasa and gochara rules for when **new significant people enter one's life**
  - traditional ways of reading **how one chart falls in another**
- This skill combines these into **joint receptivity windows**: periods when *both* charts are activated for new connections at the same time, and the two charts point at each other.
- A window is a tendency, never a guarantee that two people will cross paths. People who already know each other show windows as **deepening or turning points**.
- Labels:

| Label | Meaning |
|---|---|
| [C] | classical rule (BPHS, Phaladeepika, Muhurta texts) |
| [T] | traditional Andhra/South Indian practice |
| [M] | modern combination aid of this skill, stated openly |

## 1. Per-person receptivity [C/T] (reuses `/marriage` "meet" event)
- **Bhavas:** 7 (others, partners), 5 (romance, creative bonds), 11 (friends, networks), 3 (communication, neighbours).
- **Against:** 6, 8.
- **Karaka:** Shukrudu for men, Guruvu for women, Shukra + 7th lord for others, plus Rahuvu at 0.3.
- **Dasa score:** 0.25·MD + 0.35·AD·rel + 0.40·PD·rel, with link scores as in `/marriage` §13.
- **Gochara score:**
  - Guru good from Chandra, with vedha
  - Guru on 5/7 or on the 7th lord
  - Shani on 7
  - Rahu on 7, Lagna or karaka
- Per-person daily **comb = 0.6·dasa + 0.4·gochara**.

## 2. Mutual dasa resonance [T]
- A dasa lord L of person X **points at** person Y when, in X's own chart, L owns, occupies, or aspects (Parashari drishti) the rasi of Y's Janma Chandra or Y's Lagna.
- Rahu and Ketu own nothing: they point by occupation or 7th drishti only.
- **Pointer strength** of a lord:

| Value | Condition |
|---|---|
| 1.0 | owns or occupies Y's Moon or Lagna rasi |
| 0.5 | drishti only |
| 0 | otherwise |

- **Daily resonance** = (strength_X + strength_Y) / 2. Each side's strength is the stronger of its AD and PD lords.

- Rationale [T]: in Andhra practice, a period whose lord rules the sign where another person's Moon or Lagna falls is read as a period in which "that kind of person" becomes active in one's life.

## 3. Joint transit trigger [M on C rules]
**Per day**, with targets = the rasis 5th, 7th and 11th from each person's Lagna and Janma rasi:

| Value | Condition |
|---|---|
| 1.0 | Transit Guruvu **sits** in a target rasi of both |
| 0.5 | Guru sits in one person's target and aspects the other's |
| 0.5 | Rahuvu sits in a common target |
| 0 | otherwise |

## 4. Joint window [M]
- **Joint score:** J = 0.45·min(comb_A, comb_B) + 0.35·resonance + 0.20·transit.
- **A window** is where J ≥ max(0.45, 80th percentile of the scan), each partner's dasa is ≥ 0.30, it lasts ≥ 10 days, and gaps ≤ 14 days are merged.
- **Bands (calibrated, §4.1):** balamga ≥ 0.694 · madhyamam ≥ 0.613 · mixed ≥ 0.541. Windows need J ≥ max(0.541, 80th percentile of that pair's own scan).
- **Past windows** run from when the younger partner turns 18 up to today. Label them "jarigi undochu — verify". A user-confirmed first-meeting date is the best calibration.
- **§4.1 Calibration:** J was computed for 60 random Indian birth pairs (1980–2005) over 730 days (2027–2028). Percentiles: 70th = 0.541, 85th = 0.613, 95th = 0.694. So "balamga" means a day in the top 5% for a random pair. In that sample resonance averaged 0.68; Guru alone was active on 58% of days, and on 17% at full strength (sitting in both targets). This is why neither resonance nor transit makes a window on its own.
- **Error:** widen each edge by each partner's dasa shift per birth-minute × assumed time error (2 min exact, 15 min round figure, half the range for a time range).

## 5. Medium of meeting (how) [T]
Channels come from the AD and PD lords of both partners at the window peak, weighted:
- the house the lord occupies from its own Lagna (`/marriage` MEET_HOUSE map)
- each house it owns, at half weight
- the graha's own nature (`/marriage` MEET_PLANET map)

Channels: known_circle, family_elders, online_messages, education_romance, workplace, friends_social, travel_distant, religious_cultural, abroad, sudden_unexpected.

- A channel in **both** partners' top three is the "common medium".
- Each partner's natal `/marriage` meeting profile is background only.

## 6. Bond type [T] (where each falls in the other's chart)
**House placement (both directions).** For person X, count the house of Y's Janma rasi and of Y's Lagna from X's Lagna.

| House | Bond themes | Points |
|---|---|---|
| 1 | close identity bond (atmiyata), partner | atmiya 1, premikulu 1 |
| 2 | family-like, shared resources | kutumbam 2 |
| 3 | companion, sibling-like, colleague | snehitulu 1, sahodyogulu 1 |
| 4 | home-like comfort, family | kutumbam 1.5, snehitulu 0.5 |
| 5 | romance, creative bond, mentor-pupil | premikulu 2 |
| 6 | rivalry, competition, service | pratyarthulu 2 |
| 7 | partner, open dealings (also open rivalry) | jeevita_bhagaswami 2, premikulu 0.5 |
| 8 | intense, hidden, transformative | atmiya 1, pratyarthulu 1 |
| 9 | mentor, guide, dharma bond | guru_shishya 2 |
| 10 | work, authority, professional | sahodyogulu 2 |
| 11 | friend, network, gains | snehitulu 2 |
| 12 | distant, secret, spiritual or foreign link; may pass by | dooram 1.5, atmiya 0.5 |

**Moon–Moon relation** (count from X's Moon to Y's, as in Bhakoota):

| Relation | Points |
|---|---|
| 1/1 | atmiya 2, premikulu 1 |
| 7/7 | jeevita_bhagaswami 2, premikulu 1 |
| 3/11 | snehitulu 2 |
| 4/10 | kutumbam 1, sahodyogulu 1 |
| 5/9 | guru_shishya 1, premikulu 1 |
| 2/12 | dooram 1.5 |
| 6/8 | pratyarthulu 2 |

**Graha maitri** (Moon-sign lords, `/compatibility` §2.5):

| Points | Effect |
|---|---|
| ≥ 4 | snehitulu +1 |
| ≤ 0.5 | pratyarthulu +1 |

**Lagna lords:** mutual friends → snehitulu +1; mutual enemies → pratyarthulu +1.

**Cross grahas** (X's graha occupying or aspecting Y's Moon or Lagna rasi; both directions):

| X's graha | Points |
|---|---|
| Shukrudu | premikulu +1 |
| Kujudu on Y's Shukrudu rasi | premikulu +1 |
| Guruvu | guru_shishya +1, snehitulu +0.5 |
| Budhudu | snehitulu +1 |
| Chandrudu (yuti only) | atmiya +1 |
| Shani (yuti only) | sahodyogulu +0.5, pratyarthulu +0.5 |
| Kujudu on Moon (yuti only) | pratyarthulu +1 |
| Rahuvu or Ketuvu (yuti on Moon or Lagna) | atmiya (runanubandham) +1 |

**Koota** (`/compatibility`, lower orientation total for non male+female pairs):

| Condition | Points |
|---|---|
| total ≥ 25 | jeevita_bhagaswami +2 |
| total 18–24 | jeevita_bhagaswami +1 |
| total < 18 | pratyarthulu +0.5 |
| Yoni Mahavaira | pratyarthulu +1 |
| Gana 0 | pratyarthulu +0.5 |

**Categories (Telugu label → English):**

| Category | English | Notes |
|---|---|---|
| snehitulu | friends | |
| premikulu | lovers / romantic attraction | adults only |
| jeevita_bhagaswami | life partners | adults only |
| atmiya | soulmates / runanubandham (karmic bond) | **[T] traditional idea, not a classical yoga** |
| guru_shishya | mentor / guide | |
| sahodyogulu | colleagues / professional | |
| kutumbam | family-like | |
| pratyarthulu | rivals / friction (abhipraya bhedalu) | never "enemies who harm" |
| dooram | distant / passing acquaintance | |
| aparichitulu | strangers | **derived**, not scored directly |

**Verdict:**
1. **Atmiya gate:** atmiya can lead only with a score ≥ 5 **and** evidence from ≥ 3 families. Otherwise it drops to last place.
2. If the top score is < 3, the verdict is **aparichitulu** (strangers / no strong bond indicated).
3. The top category wins outright if it is ≥ 1 above the next.
4. If two categories are within 1 point, report both ("snehitulu → premikulu", etc.).
5. Strength: top < 3 balaheenam · 3–4.5 madhyamam · ≥ 4.5 balamga.
6. If the verdict is atmiya, also show the runner-up as the practical form of the bond.
7. If either person is under 18, the engine refuses all output.

**§6.1 Calibration** (3,000 random pairs):
- Top-score percentiles: 25th = 3.0, 50th = 3.75, 75th = 4.5.
- Verdict mix: snehitulu 34%, premikulu 18%, pratyarthulu 15%, aparichitulu 14%, jeevita_bhagaswami 9%, **atmiya 5%**, guru_shishya 4%, others < 1%.
- So "atmiya" is reported for roughly 1 in 18 random pairs. Say this when it appears, so the label is not over-read.

## 7. Confidence (master formula, Final = min(E, D))
**Data ceiling:** D = min(D_A, D_B). Use the next row up for items resting only on Moon signs.

**Meeting claim (best future window):**

| Factor | Support | Contradiction |
|---|---|---|
| F1 | natal: best bond score ≥ 5 | verdict is aparichitulu |
| F2 | karaka: both partners' comb ≥ 0.5 at the peak | either < 0.35 |
| F3 | D9: D9 lagna lords mutual friends (only if neither is `d9_sensitive`) | mutual enemies |
| F4 | dasa: resonance = 1.0 at the peak | resonance 0 |
| F5 | gochara: transit trigger at the peak | none during the window |
| F6 | yoga/koota: koota ≥ 18 or bond ≥ 6 | koota < 12 |

**Bond claim:**
- Supports are the top category's evidence items, at most 6, one per evidence family: house, Moon–Moon, maitri, lagna lords, cross grahas, koota.
- Contradictions are evidence families that point to a different top category.

## 8. Ethics specific to this skill
- Never claim certainty that two people will meet, fall in love, or become enemies.
- Never help locate, track, follow or "engineer" meeting a specific person. This skill gives tendencies only, and never addresses, routes, schedules or social-media handles.
- Ask once whether the other person knows their chart is being read (master §1.3 and `/compatibility` §2.7). If the user describes someone who has said no, or is unreachable, say gently that a chart cannot override another person's choice.
- "Soulmate" is presented as the traditional idea of runanubandham, never as fate or destiny.
- "Rivals" is described as abhipraya bhedalu or pottipotee, never as danger or harm.
- Adults only. Gender-neutral wording.
