# Compatibility Rules — Andhra Parashari (/compatibility)

Adds jataka-porutham detail to the master `rules.md` and the `/marriage` rules. On a conflict the master wins, then `/marriage`.

## 0. Sources & labels
- **[C] Classical / Muhurta texts.** Ashtakoota (8 kootas, 36 points) as taught in Muhurta Chintamani, Jyotirnibandha, Narada Samhita and Piyushadhara, plus the parihara verses quoted by those texts; Kuja dosham (master rule); Shani phases from Janma rasi.
- **[A] Andhra standard tables.** The cell values used here come from onlinejyotish.com (a Telugu jyotisha site) for Varna, Vashya, Tara, Graha Maitri, Gana, Nadi, band cut-offs and parihara lists. The tables there print **rows = bride, columns = groom**, and this skill follows the same convention.
- **[T] Traditional South Indian practice.** Rajju, Vedha, Mahendra, Stree Deergha; dosha samyam by malefics; dasa sandhi; cross-chart karaka links; the 7th-fit test.
- **[M] Modern aids, labelled.** Both charts' marriage-window overlap (from the `/marriage` engine); married-life complementarity.
- **Excluded:** Jaimini (Upapada, Darakaraka), KP, Western synastry and composite charts, numerology, Lal Kitab. Also excluded are verses that pronounce on a spouse's or partner's death or longevity, and caste-hierarchy readings: Varna koota is scored only as a numeric koota and is **never** interpreted as caste.

Different panchangams disagree on some cells (Vashya, Gana, Yoni grids). When the user's panchangam shows a different total, say this skill uses the Andhra standard tables, and that a difference of 0.5–3 points between panchangams is normal.

## 1. Roles
- Ashtakoota is defined with **bride** and **groom** roles. Varna, Vashya and Gana are direction-dependent. Tara, Yoni, Graha Maitri, Bhakoota and Nadi are symmetric.
- For a male + female pair, the female is the bride. For any other pair, compute **both orientations**, report both totals, and use the lower one for confidence. Never assume a couple's genders or orientation.
- Kootas use the **Moon's nakshatra, pada and rasi**. They tolerate birth-time error, except when the Moon is within ~0.6° of a nakshatra edge, or within 0.6° of Dhanussu 15° or Makaram 15° (Vashya halves).

## 2. Ashtakoota [C/A]

### 2.1 Varna (1)
| Rasi | Varna rank |
|---|---|
| Karkatakam, Vruschikam, Meenam | 4 (Brahmin) |
| Mesham, Simham, Dhanussu | 3 (Kshatriya) |
| Vrushabham, Kanya, Makaram | 2 (Vaishya) |
| Mithunam, Tula, Kumbham | 1 (Shudra) |

Score 1 if groom rank ≥ bride rank, else 0.

**Parihara:** the groom's Moon-sign lord has a higher graha-varna than the bride's Moon-sign lord. Graha varnas: Guru and Shukra 4, Ravi and Kuja 3, Chandra 2, Budha and Shani 1.

### 2.2 Vashya (2)
**Groups:**
- Chatushpada: Mesham, Vrushabham, Dhanussu 15–30°, Makaram 0–15°
- Nara: Mithunam, Kanya, Tula, Dhanussu 0–15°, Kumbham
- Jalachara: Karkatakam, Makaram 15–30°, Meenam
- Vanachara: Simham
- Keeta: Vruschikam

| Bride \ Groom | Chatushpada | Nara | Jalachara | Vanachara | Keeta |
|---|---|---|---|---|---|
| Chatushpada | 2 | 1 | 1 | 0 | 1 |
| Nara | 1 | 2 | 0.5 | 0 | 1 |
| Jalachara | 1 | 0.5 | 2 | 1 | 1 |
| Vanachara | 0 | 0 | 1 | 2 | 0 |
| Keeta | 1 | 0 | 1 | 0 | 2 |

### 2.3 Tara (3)
- Count from the bride's nakshatra to the groom's, inclusive, then take the remainder of the count divided by 9 (0 is read as 9). Remainder 3 (Vipat), 5 (Pratyak) or 7 (Naidhana) is unfavourable.
- Do the same count from the groom's nakshatra to the bride's.
- Each favourable direction gives 1.5, so the total is 0, 1.5 or 3.

### 2.4 Yoni (4)
| Yoni | Nakshatras |
|---|---|
| Ashwam (horse) | Ashwini, Satabhisham |
| Gajam (elephant) | Bharani, Revati |
| Mesham (sheep) | Krittika, Pushyami |
| Sarpam (serpent) | Rohini, Mrugasira |
| Shwanam (dog) | Arudra, Moola |
| Marjalam (cat) | Punarvasu, Aslesha |
| Mushikam (rat) | Makha, Pubba |
| Gow (cow) | Uttara, Uttarabhadra |
| Mahisham (buffalo) | Hasta, Swati |
| Vyaghram (tiger) | Chitta, Visakha |
| Mrugam (deer) | Anuradha, Jyeshta |
| Vanaram (monkey) | Purvashadha, Shravanam |
| Nakulam (mongoose) | Uttarashadha (Abhijit is not used in Vimshottari charts) |
| Simham (lion) | Dhanishta, Purvabhadra |

**Scoring:** Same yoni 4 · friendly 3 · neutral 2 · hostile 1 · Mahavaira 0.

**Mahavaira pairs [A]:** horse–buffalo, elephant–lion, sheep–monkey, serpent–mongoose, dog–deer, cat–rat, cow–tiger. These are the only 0 cells.

The friendly, neutral and hostile classes for the other cells "vary among commentaries" [A]. The engine uses the common 14×14 software grid, which is symmetric, has 4 on the diagonal, and has 0 only at the seven Mahavaira pairs.

**Parihara (not for Mahavaira):** Graha Maitri ≥ 4, or Nadi and Bhakoota both free of dosha.

### 2.5 Graha Maitri (5)
Use the Moon-sign lords of both partners. Each lord's view of the other (naisargika, master §2) is F (friend), N (neutral) or E (enemy).

| Pair of views | Points |
|---|---|
| F/F, or the same lord | 5 |
| F/N | 4 |
| N/N | 3 |
| F/E | 1 |
| N/E | 0.5 |
| E/E | 0 |

The Andhra standard grid [A] matches this rule in all 49 cells (verified by test).

### 2.6 Gana (6)
- **Deva:** Ashwini, Mrugasira, Punarvasu, Pushyami, Hasta, Swati, Anuradha, Shravanam, Revati
- **Manushya:** Bharani, Rohini, Arudra, Pubba, Uttara, Purvashadha, Uttarashadha, Purvabhadra, Uttarabhadra
- **Rakshasa:** Krittika, Aslesha, Makha, Chitta, Visakha, Jyeshta, Moola, Dhanishta, Satabhisham

| Bride \ Groom | Deva | Manushya | Rakshasa |
|---|---|---|---|
| Deva | 6 | 6 | 0 |
| Manushya | 5 | 6 | 0 |
| Rakshasa | 1 | 0 | 6 |

**Parihara [A]:** Moon-sign lords mutual friends (or the same lord); or Tara = 3; or Graha Maitri = 5 (Jyotirnibandha); or the same nakshatra with different rasis, or the same rasi with different nakshatras (Jyotirnibandha).

### 2.7 Bhakoota (7)
- Count the bride's Moon sign to the groom's (inclusive) as *n*.
- 1/1, 7/7, 3/11 and 4/10 score 7.
- 2/12 (dwirdwadasha), 5/9 (navapanchaka) and 6/8 (shashtashtaka) score 0, and that is **Bhakoota dosham**.

**Parihara [A]:** the two Moon signs have the same lord, or the lords are mutual friends.

Jyotih Prakasam also says a 9/5 is auspicious when the bride's sign is 9th from the groom's. Report this as a note only; it does not change the score.

### 2.8 Nadi (8)
- **Adi:** Ashwini, Arudra, Punarvasu, Uttara, Hasta, Jyeshta, Moola, Satabhisham, Purvabhadra
- **Madhya:** Bharani, Mrugasira, Pushyami, Pubba, Chitta, Anuradha, Purvashadha, Dhanishta, Uttarabhadra
- **Antya:** Krittika, Rohini, Aslesha, Makha, Swati, Visakha, Uttarashadha, Shravanam, Revati

Same nadi scores 0, and that is **Nadi dosham**. Different nadis score 8.

**Parihara:**
1. Same nakshatra with different rasis, or same rasi with different nakshatras (Jyotirnibandha) [A].
2. Moon-sign lords the same or mutual friends (Muhurta Ganapati) [A].
3. Both nakshatras are in the Narada list: Rohini, Arudra, Makha, Pushyami, Visakha, Shravanam, Bharani, Uttarabhadra [A].
4. Both nakshatras are in the Piyushadhara list: Rohini, Arudra, Mrugasira, Krittika, Pushyami, Shravanam, Revati, Uttarabhadra [A].

The two lists disagree. Name the list that applies, and treat lists 3 and 4 as weaker than rules 1 and 2.

**Same nakshatra and same pada:** no parihara applies. Report Nadi dosham as it stands.

### 2.9 Bands [A] (Jyotirnibandha)
| Bhakoota | Total | Band |
|---|---|---|
| free | ≤ 16 | unsuitable (alpam) |
| free | 17–20 | madhyamam |
| free | 21–30 | uttamam |
| free | 31–36 | ati uttamam |
| dosham (not cancelled) | ≤ 20 | unfavourable |
| dosham | 21–25 | madhyamam |
| dosham | 26–29 | uttamam |
| dosham | 30–36 | ati uttamam |

The common rule of thumb is that 18 or more is acceptable [A]. The total is **one input, not the verdict.**

### 2.10 What counts as a koota flaw
| Score | Label | Examples |
|---|---|---|
| 0 | **dosham** | Nadi 0/8, Bhakoota 0/7, Gana 0/6, Varna 0/1, Tara 0/3 |
| > 0 but ≤ 25% of max | **takkuva marks** | Vashya 0.5/2, Yoni 1/4, Graha Maitri 0.5 or 1/5, Gana 1/6 |

Both are listed as lopalu, with their parihara status. Gana parihara (§2.6) is also checked when Gana is 1.

## 3. South Indian checks [T]
| Check | Rule |
|---|---|
| **Rajju** | Groups: Paada (Ashwini, Aslesha, Makha, Jyeshta, Moola, Revati); Kati (Bharani, Pushyami, Pubba, Anuradha, Purvashadha, Uttarabhadra); Nabhi (Krittika, Punarvasu, Uttara, Visakha, Uttarashadha, Purvabhadra); Kantha (Rohini, Arudra, Hasta, Swati, Shravanam, Satabhisham); Siro (Mrugasira, Chitta, Dhanishta). The pattern repeats every 9 nakshatras: Paada, Kati, Nabhi, Kantha, Siro, Kantha, Nabhi, Kati, Paada. **Same rajju = Rajju dosham.** Traditional texts attach severe verses to this; this skill reports it only as "sampradaya prakaram pradhana jagratta soochana", never as harm to a person. |
| **Vedha** | Pairs: Ashwini–Jyeshta, Bharani–Anuradha, Krittika–Visakha, Rohini–Swati (index sum 17); Arudra–Shravanam, Punarvasu–Uttarashadha, Pushyami–Purvashadha, Aslesha–Moola (sum 26); Makha–Revati, Pubba–Uttarabhadra, Uttara–Purvabhadra, Hasta–Satabhisham (sum 35); Mrugasira–Chitta–Dhanishta (mutual). Partners' nakshatras in vedha = Vedha dosham. |
| **Mahendra** | Count from the bride's nakshatra to the groom's is 4, 7, 10, 13, 16, 19, 22 or 25 → favourable (prosperity, progeny). |
| **Stree Deergha** | Same count. ≥ 13 uttamam; 9–12 madhyamam; < 9 adhamam. Thresholds vary by region. |
| **Eka nakshatra** | Same nakshatra: some regions accept it with different padas or rasis. Report it as a note and suggest the family's own panchangam or pandit. |

## 4. Kuja dosham samyam [C/T]
- Compute each chart with the master rule: 2, 4, 7, 8, 12 from Lagna, Chandra and Shukra, with the master exceptions. Net dosham means at least one reference point is uncancelled.
- **Intensity:** count the uncancelled reference points (0–3).

| Both charts | Reading |
|---|---|
| Both net | **samyam** (balanced): no dosha issue |
| Neither | no issue |
| Only one | flaw |

- **[T] samya by malefics:** if only one chart has net dosham, check whether the other chart has Shani, Rahuvu or Kujudu in 1, 2, 4, 7, 8 or 12 from Lagna. If so, that counts as a mitigation ("samya avakasam"). It is weaker than a true samyam.
- Never imply harm to either partner. Phrase it as "vivaha jeevitham lo sahanam, open-ness avasaram".

## 5. Cross-chart factors (need both birth times; use min(D_a, D_b))
| Factor | Good | Flaw |
|---|---|---|
| **7th-fit [T]** | Partner's Lagna or Moon sign is the native's 7th rasi, the 7th lord's rasi, or a trine (1/5/9) from the native's 7th | — |
| **Lagna lords [T]** | Mutual friends (F/F or F/N) | Mutual enemies (E/E or E/N) |
| **Shukra–Kuja cross [T]** | A's Kuja on B's Shukra rasi (yuti or drishti), or the reverse: attraction and passion | Both directions plus Kuja on Chandra: fiery, quick quarrels |
| **Guru protection [T]** | Partner's Guru on the native's Moon, Lagna or 7th rasi (yuti or drishti) | — |
| **Malefic pressure [T]** | — | Partner's Shani, Rahu or Ketu occupying the native's Moon or 7th rasi |
| **Promise & tempo [C]** | — | Each chart's `/marriage` promise and tempo. Tempo mismatch (early vs late) is a timing flaw; a weak promise in either is a flaw to state gently |
| **Complementarity [M]** | One partner's dimension ≥ 6 where the other's is ≤ 3: compensates | Both ≤ 3 on the same dimension: a shared weak spot |
| **D9 [C]** | Karaka uchcha/swa in D9 (either chart) | Karaka neecha in D9 |
| **D9 lagna lords [C]** | Mutual friends (only if neither chart is `d9_sensitive`) | Mutual enemies |

The complementarity dimensions are those from `/marriage` `married_life`: harmony, affection, communication, in-laws, finances, luck.

## 6. Timing alignment
| Check | Rule |
|---|---|
| **Window overlap [M]** | Periods where both charts' `/marriage` combined score is ≥ 0.40 and the min of the two is highest. Gate: each chart's dasa ≥ 0.30. These are "kalisi vachhe kalalu" (joint windows), mixed at best unless both charts are ≥ 0.50. |
| **Wedding-date check** (optional) | For each partner: MD/AD/PD; **dasa sandhi** (MD change within ±180 days, AD change within ±30 days) [T]; Shani phase from Janma rasi (Elinati, Ardhashtama, Ashtama) moderated per master rules [C]; Guru from Janma rasi in 2, 5, 7, 9, 11 [C]; whether the date falls in that partner's own marriage-favourable PD (combined ≥ 0.45). |
| **Joint strain periods [T]** | Within 10 years, intervals ≥ 30 days where **both** partners run an AD whose lord, for their own lagna, owns a dusthana (6/8/12) and no trikona (1/5/9), or is a node placed in 6/8/12. Report as "iddariki okesari shramatho kudina kalam" with practical advice, never as danger. |

Muhurtam selection (choosing the wedding date itself) is **out of scope**; refer to the family's purohit.

## 7. Confidence mapping (master formula, Final = min(E, D))
**Data ceiling D:**
- Koota-only items rest on the Moon. Use the next row up from each partner's time quality, then take the min of the two. Cap at 50 if either Moon is within 0.6° of a nakshatra edge (or of Dhanussu/Makaram 15° for Vashya).
- Cross-chart and timing items use min(D_a, D_b) from the master table.

**Evidence factors:**
| Factor | Support | Contradiction |
|---|---|---|
| F1 koota total | band uttamam or ati uttamam | band unsuitable or unfavourable |
| F2 karakas | Shukra–Kuja cross or Guru protection present | malefic pressure present |
| F3 D9 | either karaka uchcha/swa in D9 | either karaka neecha in D9 |
| F4 dasa | joint window ≥ 0.50 | joint strain period overlaps the proposed window |
| F5 gochara | wedding date (if given) free of Elinati peak / Ashtama for both | Elinati peak / Ashtama, not moderated |
| F6 doshas | none uncancelled | any uncancelled Nadi, Bhakoota or Rajju, or a Kuja-dosham mismatch |

## 8. Verdict language
- Never "don't marry", "marriage will fail", or any death or separation certainty.
- Give **goods** (balalu) and **flaws** (lopalu) side by side, each with its parihara and practical meaning, then an overall reading:

| Pattern | Overall reading |
|---|---|
| Most kootas good and no uncancelled dosha | "chala anukulam" |
| Mixed | "madhyamam — ee vishayallo jagratta tho anukulam" |
| Several uncancelled doshas | "pandit tho vivaramga sampradinchandi; ee lopalu teevramainavi" |

- The decision belongs to the couple and their families. A chart match cannot measure mutual respect, values or consent. Say this once, kindly.
