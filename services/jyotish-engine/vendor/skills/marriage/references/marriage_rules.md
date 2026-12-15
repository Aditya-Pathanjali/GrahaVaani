# Marriage Rules — Andhra Parashari (/marriage)

Adds detail to the master `rules.md`; the master wins on conflict.

## 0. Sources & labels
- **[C] Classical (BPHS, Phaladeepika, Saravali, Brihat Jataka tradition):**
  - 7th house, 7th lord, karaka, D9, Kuja dosham
  - Dasa givers: 7th lord, planets in or aspecting the 7th, dispositor of the 7th lord, lord of the navamsa occupied by the 7th lord, Shukrudu, lagna lord, 2nd/11th lords
  - Guru in trine to the 7th lord's rasi or navamsa
  - Sun-transit month rules
  - Sign and planet directions
  - Sign quality → distance
- **[T] Traditional Andhra practice:**
  - love vs arranged scoring
  - meeting channels
  - age-gap hints
  - background tendencies
  - derived houses (bhavat bhavam) for the partner's career and family
- **[M] Modern aids, labelled as such:**
  - Guru-Shani double transit
  - Kuja transit for narrowing
  - 6th lord in 7 for in-law friction
- **Excluded:** Upapada, Darakaraka (Jaimini); KP sub-lords; spouse-death, adultery and caste-hierarchy yogas; skin colour.

## 1. Framework
| Factor | Role |
|---|---|
| 7th from Lagna | primary: the partner and the marriage |
| 7th from Chandra | emotional fit |
| 7th from Shukrudu | partnership quality; distance rule |
| Karaka | Shukrudu (male natives), Guruvu (female natives) [C]; others: Shukrudu + 7th lord |
| 2 | family addition |
| 11 | desire fulfilled |
| 1 | 7th from the 7th |
| 9 | elders, dharma |
| 5 | romance |
| 8 | partner's family/wealth; sudden turns |
| 12 | bed pleasures, distance |
| 6 | conflict |
| D9 | sustenance and true quality of the marriage |

## 2. 7th lord in houses [C/T]
| House | Marriage phalitam | Meeting channel |
|---|---|---|
| 1 | partner close to self; strong attachment; partner may come through own circle | known circle |
| 2 | through family/relatives; wealth or family growth after marriage | family/relatives |
| 3 | courageous, communicative partner; effort needed | siblings, neighbours, messages, short trips |
| 4 | domestic happiness; homely partner; property after marriage | mother, relatives, home area |
| 5 | love link; intelligent, creative partner | studies, romance, hobbies |
| 6 | delays or conflict before or after; partner in service/health/law; care needed | workplace, service, competition |
| 7 | strong partner focus; dignified partner | public, social, business settings |
| 8 | delay, sudden turns, secrecy; in-laws prominent; transformation | sudden or unexpected circumstances |
| 9 | dharmic/good family, possibly distant or different culture; fortune after marriage | travel, higher studies, teachers, father's contacts, religious functions |
| 10 | career-minded partner; marriage supports status | workplace, profession |
| 11 | gains through partner; social partner | friends, network |
| 12 | far/abroad; expenses; bed pleasures; settling away | abroad, online/long-distance |

The 7th lord's dignity, combustion and drishti scale everything above.

| Condition | Effect |
|---|---|
| Combust | elders or authority decide |
| Vakri | delay or revisiting |
| Vargottama | stable |

## 3. Planets in the 7th [T]
| Graha | Partner tendency | Marriage effect |
|---|---|---|
| Ravi | dignified, proud, principled; older/authority | ego clashes; elders/father involved |
| Chandrudu | caring, emotional, family-minded; younger/similar | early or emotional bond; moods |
| Kujudu | energetic, direct, quick-tempered; technical/athletic | passion and friction; check Kuja dosham |
| Budhudu | intelligent, talkative, youthful; business/IT/communication | friendship-based; younger partner |
| Guruvu | wise, educated, ethical, traditional | protection; fortune after marriage; elders involved |
| Shukrudu | attractive, artistic, refined, social | romance, comforts; check dignity |
| Shani | serious, hardworking, mature/older, reserved | delay, then stability; duty-based |
| Rahuvu | unconventional, ambitious, modern/foreign-minded | different background; sudden; illusion check |
| Ketuvu | spiritual, detached, introverted | delay or disinterest; unusual circumstances |

## 4. 7th rasi → partner themes [T]
| Rasi | Themes |
|---|---|
| Mesham | bold, independent, quick decisions, competitive |
| Vrushabham | steady, comfort-loving, patient, family & money minded, stubborn |
| Mithunam | communicative, curious, versatile, youthful, restless |
| Karkatakam | caring, emotional, homely, protective, moody |
| Simham | proud, generous, leadership, image-conscious |
| Kanya | analytical, practical, detail-oriented, health-conscious, critical |
| Tula | balanced, social, aesthetic, diplomatic, indecisive |
| Vruschikam | intense, private, loyal, possessive, research-minded |
| Dhanussu | optimistic, principled, travel-loving, philosophical, blunt |
| Makaram | ambitious, disciplined, practical, reserved, career-focused |
| Kumbham | independent, humanitarian, unconventional, intellectual, detached |
| Meenam | compassionate, spiritual, artistic, dreamy, adaptable |

| Element | Presence & style |
|---|---|
| Agni | energetic |
| Bhu | grounded |
| Vayu | lively, talkative |
| Jala | soft, emotive |

## 5. Promise and tempo
- **Promise (+):**
  - 7th lord strong, or in a kendra/trikona
  - benefics in the 7th
  - Guru on the 7th or 7th lord
  - strong karaka
  - D9 karaka uchcha/swa
  - 7th lord vargottama
  - SAV of the 7th ≥ 28
- **Delay:**
  - Shani on the 7th, 7th lord or karaka
  - 7th lord in 6/8/12
  - karaka combust or neecha
  - Rahu/Ketu in 1/7
  - net Kuja dosham
  - Shani+Kuja on lagna/7th
  - vakri 7th lord
  - Ketu in 7
- **Early:**
  - Shukrudu in 2/7 without Shani
  - strong 7th lord in a kendra without Shani
  - Chandra/Shukra/Budha in 7 without Shani
- **Tempo rule:**

| Condition | Tempo |
|---|---|
| delay count ≥ early count + 2 | late |
| early count ≥ delay count + 2 | early |
| otherwise | normal |

  The actual age comes from the first strong window. Never say "no marriage"; say "aalasyam / balamaina soochana ledu".

## 6. Love vs arranged [T] (script implements exactly this)
**Love score (raw):**

| Indicator | Points |
|---|---|
| 5–7 lords connected (one-way drishti = half) | 3 |
| 5th lord in 7 | 2 |
| 7th lord in 5 | 2 |
| Shukra–Kuja connected | 2 |
| Rahu in 5/7/11 | 2 |
| Rahu with Shukra or 7th lord | 2 |
| Chandra–Shukra with either in 1/5/7/11 (elsewhere 0.5) | 1.5 |
| Shukra in 1/5/7/11 | 1 |
| 7th lord in 3/11 | 1 |
| 11th lord linked to 5th/7th lord | 1 |
| Kuja drishti on 7th or 7th lord | 1 |
| D9: Shukra, 5th lord or Rahu in D9 1/7 (if not sensitive) | 1 |
| Shukra–Kuja same D9 sign | 1 |
| Female native: Kuja–7th lord link | 1 |

**Arranged score (raw):**

| Indicator | Points |
|---|---|
| 9th lord linked to 7th lord, or 9th lord in 7, or 7th lord in 9 | 2 |
| 7th lord in 2/4 | 1.5 |
| Guru in or aspecting 7th (only 1 if Rahu or Kuja is in 7) | 2 |
| Guru drishti on 7th lord | 1 |
| Shani in or aspecting 7th | 1.5 |
| 7th lord with Ravi/Guru/Shani, or combust (elders decide) | 1.5 |
| No 5–7 link, no Shukra–Kuja, no Rahu on 5/7/Shukra | 2 |
| 2nd lord linked to 7th lord | 1 |
| 4th lord linked to 7th lord | 1 |

**Opposition (one point each):**
- Rahu on 5/7 or with Shukra/7th lord
- Shani on 5/7
- Ravi on 5/7
- 9th house or 9th lord afflicted
- 5th or 7th lord in a dusthana

**Scaling:** L, A = min(10, raw × 10 ÷ 12).

**Categories:**

| Condition | Category |
|---|---|
| L < 3.5 and A < 3.5 | UNCLEAR |
| L ≥ 6, A ≥ 5, \|L − A\| ≤ 2 | LOVE_CUM_ARRANGED (O ≥ 3 → LOVE_OPPOSED_THEN_APPROVED) |
| L ≥ 6, A ≤ 3 | LOVE_OWN (O ≥ 2 → LOVE_OPPOSED) |
| L ≥ 6, other A | LOVE_APPROVED (O ≥ 2 → LOVE_OPPOSED_THEN_APPROVED) |
| A ≥ 6, L ≤ 3 | ARRANGED_PURE |
| A ≥ 6, other L | ARRANGED_OWN_CHOICE (arranged, own choice from proposals / love after introduction) |
| L − A ≥ 1 | LEAN_LOVE |
| A − L ≥ 1 | LEAN_ARRANGED |
| else | UNCLEAR |

**Timing lean:** take the AD and PD lords of the best marriage window. Compare their link to the love path (5, 11, 3; Shukra, Rahu, Kuja) with their link to the family path (9, 2, 4; Guru, Ravi). A difference > 0.1 is a lean.

## 7. Partner portrait [T]
**Themes are weighted by source:**

| Source | Weight |
|---|---|
| 7th rasi | 2 |
| 7th lord (graha) | 2 |
| 7th lord's rasi | 1.5 |
| occupants of 7 | 2 each |
| aspects on 7 | 1 each |
| karaka (graha) | 1 |
| karaka's rasi | 1 |
| grahas with karaka | 0.75 |
| 7th from Chandra | 1 |
| 7th lord's D9 rasi | 1 |
| karaka's D9 rasi | 1 |
| D9 7th rasi (if not sensitive) | 1.5 |
| D9 7th occupants (if not sensitive) | 1 |

Tone follows the source graha's strength: balamga → the positive face of a theme; badhitam → its shadow face (e.g. "direct" becomes "harsh").

**Derived houses:**

| House | Shows (relative to the partner) |
|---|---|
| 4th (10th from 7th) | partner's profession — fields from its lord, occupants and aspects |
| 10th / 11th (4th / 5th from 7th) | partner's education |
| 8th (2nd from 7th) | partner's family and wealth; dignified 8th lord in kendra/trikona → family with means |
| 3rd (9th from 7th) | partner's father |
| 10th (4th from 7th) | partner's mother |
| 9th (3rd from 7th) | partner's siblings |
| 5th (11th from 7th) | partner's income |
| 11th (5th from 7th), 9th (3rd from 7th) | interests (primary, secondary) |

**Age gap:**

| Graha on 7th / 7th lord / karaka | Age tendency |
|---|---|
| Shani | older/mature |
| Ravi | older/authority |
| Guru | older/wiser |
| Budha | younger |
| Chandra | younger/similar |
| Kuja | close |
| Shukra | similar |
| Rahu | noticeable gap |
| Ketu | unusual |

**Background:**
- *Different:* Rahu in 5/7/11; Rahu with Shukra, 7th lord or karaka; Ketu in 7; 7th lord in 9/12; 5th and 7th lords together in 9; Shani on 5/7 plus karaka affliction.
- *Same:* Guru on the 7th or 7th lord; 7th lord in 2/4; 7th lord linked to the 2nd/4th lord; no node on 5/7/karaka.
- *Label:* the lean needs ≥ 1 more vote and ≥ 2 total; otherwise mixed.

**Direction** [C] (from the birthplace):

| Rasi | Direction |
|---|---|
| Mesham, Simham, Dhanussu | East |
| Vrushabham, Kanya, Makaram | South |
| Mithunam, Tula, Kumbham | West |
| Karkatakam, Vruschikam, Meenam | North |

| Graha | Direction |
|---|---|
| Ravi | E |
| Shukrudu | SE |
| Kujudu | S |
| Rahuvu | SW |
| Shani | W |
| Chandrudu | NW |
| Budhudu | N |
| Guruvu | NE |

Votes: 7th rasi 2, 7th lord's rasi 2, karaka rasi 1, occupants 1 each, 7th lord graha 1.

**Distance** [C/T]:

| Signal | Reading | Weight |
|---|---|---|
| 7th lord's rasi quality | chara far / sthira same town / dvisvabhava moderate | 2 |
| 7th lord's D9 quality | same scale | 1 |
| 7th lord from Shukrudu: rasi | same scale | 1.5 |
| 7th lord from Shukrudu: D9 | same scale | 0.75 |
| 7th lord in 9/12 | far/abroad | 2 |
| 7th lord in 4 | near | 1.5 |
| 7th lord in 1/3 | known/near | 1 |
| Rahu in 7/12 or with 7th lord | far | 1 |

**Foreign link:** Rahu in 7; 7th lord in 9/12; 12th lord in 7; Rahu with 7th lord; 12th–7th lord link.

| Count | Reading |
|---|---|
| 3 or more | tendency |
| 2 | possible |

This can mean a foreign-born partner OR living abroad together; the chart can't tell which.

## 8. Meeting [T]
Channels: family/elders, friends/social, workplace, education/romance, travel/distant, abroad, online/messages, religious/cultural, known circle, sudden/unexpected. Scored from:
- the 7th lord's house (§2)
- grahas in the 7th or with the 7th lord:

| Graha | Channel |
|---|---|
| Budha | online, work, studies |
| Shukra | social events |
| Guru | family, temple, studies |
| Ravi | father, official settings |
| Chandra | mother, travel |
| Kuja | work, sports |
| Shani | work, long-known person |
| Rahu | online, abroad |
| Ketu | religious, sudden |

- lord links to the 7th lord: 11th → friends, 3rd → messages, 5th → studies/romance, 9th → travel/elders, 10th → work, 2nd/4th → family, 12th → abroad/online

The meet window is timed by the `meet` event.

## 9. Married life [T/C]
**Dimensions (5 + plus − minus, clamped 0–10):**
- **Harmony:** relation of the 7th lord from the lagna lord (6/8 −; 2/12 neutral; others +); Guru drishti on 7; malefics in 7; D9 karaka and 7th lord dignity
- **Affection:** karaka strength; Chandra–Shukra; Shani on Shukra; Chandra in 8/12
- **Communication:** Budha strength/combustion; 3rd lord
- **Family/in-laws:** benefics or malefics in 2; 6th lord in 1/4/7/10 [M]; dignified 8th lord in kendra/trikona; Shani/Rahu in 8
- **Finances after marriage:** [C] karaka and lords of 1, 2, 7 in 6/8/12 or D9 neecha → decline (two or more); 7th lord in 2/11 or linked to the 2nd/11th lord → growth
- **Luck after marriage:** 7th lord in 1/2/9/11; lagna lord in 7; Guru in 7; 7th lord in a dusthana (−)

**Residence:**

| Signal | Reading |
|---|---|
| 7th lord in 9/12, Rahu in 4/12, 4th lord in 12 | away from birthplace / abroad |
| 7th lord in 4, strong 4th lord in 4 | near the birthplace |

**Conflict triggers:** Kuja on 7/2/8 with net dosham; Shani in 7; Rahu/Ketu in 1/7; 6th lord with the 7th lord; Ravi in 7 (ego). Each comes with practical advice.

**Kuja dosham:** the master rule (2/4/7/8/12 from Lagna, Chandra, Shukra) with these exceptions:
- Kuja swa/uchcha
- Karkatakam or Simham lagna
- Guru yuti/drishti
- Chandra yuti
- house-specific rasis:

| Kuja in house | Exception rasis |
|---|---|
| 2nd | Mithunam, Kanya |
| 4th | Mesham, Vruschikam |
| 7th | Karkatakam, Makaram |
| 8th | Dhanussu, Meenam |
| 12th | Vrushabham, Tula |

## 10. D9
- Karaka and 7th lord dignity in D9 drive sustenance.

| D1 | D9 | Reading |
|---|---|---|
| strong | weak | sweet start, effort to sustain |
| weak | strong | improves after the early years |

- D9 lagna, D9 7th and their occupants are used only if `d9_sensitive` is false.

## 11. Timing
**Dasa givers [C]:**

| Giver | Bonus |
|---|---|
| 7th lord | — |
| grahas in or aspecting the 7th | — |
| 7th lord's dispositor | +0.75 |
| navamsa lord of the 7th lord | +1.0 |
| karaka | 1.5 × weight |
| lagna lord (7th from 7th) | — |
| 2nd / 11th lords | — |
| lord of the 7th from Shukrudu | +0.5 |
| Chandra and Rahu ("natural givers") | small |
| D9 lagna lord / D9 7th lord (if not sensitive) | — |

**Vivaha Saham:** (lagna lord longitude + 7th lord longitude) mod 360. Guru or Shukra transiting it is a trigger.

**Gochara:**
- *Guru [C]:*
  - good from Chandra (2/5/7/9/11, with vedha)
  - on the 7th, the 7th lord's rasi, the karaka, or the lagna/lagna lord
  - in trine (1/5/9) to the 7th lord's rasi or navamsa
  - on Vivaha Saham
  - BAV ≥ 5; kakshya with a bindu
- *Shani:* on the 7th or 7th lord = formalisation; Elinati/Ashtama/Ardhashtama moderated by the master rules.
- *Joint Guru + Shani [M]:* both on the 7th or 7th lord from Lagna → strongest; from Chandra → secondary.
- *Rahu* on 7/Lagna/karaka = trigger (unconventional). *Ketu* there = delay or detachment.
- *D9 (if not sensitive):* Guru/Shani on the D9 lagna or its lord.

**Month narrowing (never a window):**
- *Ravi [C]:* transiting 1/5/7/9 from Lagna while aspected by Guru. Or in trine to the navamsa rasi of Guru (Uttarayana births: natal Ravi in Makaram–Mithunam) or of Shukra (Dakshinayana births), while aspected by Guru.
- *Shukra:* on the 7th, 7th lord, karaka or Saham, or in its good houses from Chandra (with vedha).
- *Kuja [M]:* on the 7th or 7th lord → narrower stretch.

**Order:** meet window first, then marriage window. When they coincide, the meeting is short before marriage (arranged or a fast decision).

**Legal-age gate:** default 21 male / 18 female/other; country-adjustable.

## 12. Love ↔ marriage scenarios (links with /love)
| Scenario | Chart signals |
|---|---|
| Past love → marries the same person | past-romance AD/PD lords re-activate in the marriage window, plus 5–7 link / vakri Shukra or 7th lord / nodes on 5–11 → "punaravrutti avakasam" (never confirm it is the same person) |
| Break-up → new person, arranged | no lord overlap; family-leaning window; ARRANGED_* |
| Break-up → new love → marriage | love-leaning window; LOVE_* category; new 5–7 activation |
| Arranged introduction → love before the wedding | family-leaning meet window, love-leaning marriage window; ARRANGED_OWN_CHOICE |
| Long-distance love → marriage | 5–12 / 7–12 links; 7th lord in 9/12; Rahu |
| Opposed love → later acceptance | LOVE_OPPOSED_THEN_APPROVED; Guru joint influence on 7 in the marriage window |

If /love was run in the session, keep its past windows consistent with these.

## 13. Script scoring (transparency)
- **Link score:**

| Connection | Points |
|---|---|
| owns a supporting bhava | 2 |
| occupies it | 2 |
| aspects it | 1 |
| conjunct its lord | 1 |
| (primary bhava ×1.0, others ×0.6) | |
| nakshatra lord linked | +0.5 |
| Chandra-reference bhava link | +0.6 |
| karaka | weight × 1.5 |
| marriage bonuses | §11 |
| D9 uchcha/swa | +0.5 |
| D9 neecha | −0.5 |
| owns/occupies an "against" bhava | −1 |
| Rahu/Ketu: dispositor | +0.6 × its link |

  The total is multiplied by a strength factor (0.7–1.3) and divided by 6, capped at 1.
- **Dasa score** = 0.25·MD + 0.35·AD·rel + 0.40·PD·rel.
- **Combined** = 0.6·dasa + 0.4·gochara.
- **Windows:** combined ≥ max(threshold, 75th percentile) and dasa ≥ 0.45; gaps ≤ 21 days merged; < 14 days dropped.
- **Bands:** balamga ≥ 0.62, madhyamam ≥ 0.50, mixed ≥ 0.40.