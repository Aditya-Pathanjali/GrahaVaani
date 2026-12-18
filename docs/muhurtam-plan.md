# Plan: "Good days finder" (muhurtam shortlist)

Status: **M1 built, and personal mode live** (2026-12-18); activity rules (M2) wait for a source. Decision D29 proposed. Decided by the owner on 2026-12-18: source *Muhurta Chintamani* (a Telugu edition), reviewer a purohit, all four activity groups first, range 60/180 days. **Open:** the requirements change (§7.5) and the pages of the edition for each activity.

Requirements line 319 lists "muhurtam selection" as out of scope for v1. D29 brings a limited form in: the site **shortlists** suitable days and hours from published rules; it never fixes the final muhurtam. Every result says to confirm with a purohit.

## 1. What the user gets

People pick an **activity**, a **person** (saved profile or entered details) and a **date range** (default the next 60 days, at most 180), and get a list of suitable days, best first, each with its good hours and the reasons.

Activities, as owner listed them (2026-12-18):

| Key | Activity | Telugu | Whose chart |
|---|---|---|---|
| `vehicle` | Buying a vehicle | వాహన కొనుగోలు | the buyer |
| `property` | Buying land or a house (registration) | భూమి / ఇల్లు కొనుగోలు | the buyer |
| `gruhapravesam` | Moving into a new house | గృహప్రవేశం | the head of the family |
| `house_shift` | Moving into a rented or existing house | ఇంటి మార్పు | the head of the family |
| `annaprasana` | First rice feeding | అన్నప్రాశన | the child |
| `aksharabhyasam` | Starting letters | అక్షరాభ్యాసం | the child |
| `school_start` | First day of school | పాఠశాల ప్రారంభం | the child |
| `business_start` | Starting a business, shop or new work | వ్యాపార / కొత్త పని ప్రారంభం | the owner |

Later candidates, not in this plan: upanayanam, nischitartham and vivaham (marriage muhurtam is a much larger rule set), bhoomi puja / shankusthapana, travel.

Entry points: a new **Good days** page, and one Ask chip per activity ("When is a good day to buy a vehicle?").

## 2. How a day is judged

Two layers, in this order. A day must pass layer A to be listed; layer B ranks the days and picks the hours.

**A. The day itself (same for everyone), from the chosen source, per activity:**

1. Tithi: in the activity's good list; never in its forbidden list (e.g. Rikta tithis, Amavasya, where the source says so).
2. Nakshatra: in the activity's good list.
3. Weekday: in the activity's good list.
4. General exclusions the source applies to the activity, for example adhika masa, a masa the source forbids (e.g. Ashadham for gruhapravesam), Guru or Shukra moudhyam, eclipse days, Vishti karana, and the yogas it rejects (Vyatipata, Vaidhriti and others). **Each one is included only if the source states it for that activity.**

**B. The person (from the birth chart we already compute):**

5. Tarabalam: the day's nakshatra counted from the birth nakshatra; the source's bad taras exclude the day or lower it.
6. Chandrabalam: the Moon's rasi counted from the janma rasi; 8th from janma rasi (Chandrashtamam) excludes the day.
7. Optional, if the source asks for it: the current dasa lord or the lagna of the person.

**Hours within a good day:**

8. Lagnas the source recommends for the activity (often fixed or dual signs for gruhapravesam), taken from our D20 lagnam table, with the 8th from the person's janma lagna avoided if the source says so.
9. Removed: Rahu kalam, Yamagandam, Gulika kalam, Durmuhurtam, Varjyam. Preferred: Abhijit, Amrita kalam.

Every listed day shows each check as passed or failed, with the rule's citation (source, chapter or verse), the way the Dasas page shows its working.

## 3. Where the rules come from

The vendored engine has **no muhurtam rules**, and they must not be made up. Rules go into the data file `services/jyotish-engine/src/jyotish/muhurtam_rules.json` (our code, not vendor; JSON so no new dependency), one block per activity. The exact keys are in the docstring of `muhurtam.py`; in outline:

```yaml
gruhapravesam:
  source: "<book>, <chapter/verse or page>"
  tithi_good: [...]
  tithi_never: [...]
  nakshatra_good: [...]
  weekday_good: [...]
  masa_never: [...]
  exclusions: [adhika_masa, guru_moudhyam, shukra_moudhyam, eclipse, ...]
  lagna_good: [...]
  person: {tarabalam: good, chandrabalam: good, avoid_8th_lagna: true}
  reviewed_by: "<astrologer>, <date>"   # empty until reviewed
```

The site shows an activity only after its block has a `source` and a `reviewed_by`. Until then the page says "coming soon" for it.

## 4. New engine work

| Piece | What | Notes |
|---|---|---|
| Moudhyam | Guru and Shukra within the combustion limit from Ravi (rules.md §3) for each day | New, small: same Swiss Ephemeris calls as panchang.py |
| Eclipses | Solar and lunar eclipses visible at the place | `swe.sol_eclipse_when_loc` / `swe.lun_eclipse_when_loc` |
| `muhurtam.py` | Loads the rules, walks the date range day by day with `panchang()`, applies §2, returns days with checks and hours | Pure function; cache panchang per place and day |
| `/v1/muhurtam` | `{activity, birth, place, from, to}` → days | Same validation and signing as other routes; range capped at 180 days |
| Tests | Each rule block against hand-checked days from the source's own examples or a printed panchangam; synthetic charts only | Parity with a printed Telugu panchangam for a few known muhurtams |

## 5. Web work

- **Good days page** `/muhurtam`: activity picker, profile switcher (or guest form), place (defaults to the home place in Settings), date range, results list with open-to-see-working rows, in five languages.
- **Ask:** one chip and keyword list per activity, answering with the next 3 good days and a link to the full list.
- **Times** follow the user's Settings (D27: time zone, 12/24-hour).

## 6. Care (requirements §8)

- Shortlist wording: "suitable days", never "the auspicious time". Each result: "Confirm the final muhurtam with your purohit."
- No fear wording for rejected days ("not listed: Chandrashtamam for this person", not "dangerous day").
- Child activities need the child's own details; the page asks for them and says why.
- Regional practice differs (e.g. which masas are avoided). The source chosen in §7 sets the default; differences are noted, not mixed.

## 7. Owner decisions

1. **Rule source: decided, *Muhurta Chintamani*** (Daivajna Rama, 1600; owner, 2026-12-18). Every rule cites its chapter (prakarana) and verse. **Edition: a Telugu edition with commentary** (owner, 2026-12-18), shared page by page for each activity; its title, publisher and year go in every rule block. Rules are copied from those pages, never written from memory.
2. **Reviewer: decided, a practising purohit known to the team** (owner, 2026-12-18), who signs off each activity block (`reviewed_by`) before it is shown.
3. **First activities: decided, all four groups** (owner, 2026-12-18): vehicle, gruhapravesam (with house_shift), business_start, and the child events (annaprasana, aksharabhyasam, school_start). `property` follows in M4.
4. **Range: decided, default 60 days, maximum 180** (owner, 2026-12-18).
5. **Requirements change: open.** Amend line 319 to "muhurtam selection, except the D29 shortlist" once Aditya agrees (he co-owns the requirements).

## 8. Steps

| Step | Contents | Gate |
|---|---|---|
| M1 | **Done 2026-12-18.** `sky.py`: Guru / Shukra moudhyam (limits identical to the vendor table) and eclipses visible at the place (umbral lunar and solar, clipped to what is above the horizon). `muhurtam.py`: applies a rule block day by day, keeping only the hours where tithi, nakshatra, yoga, karana, lagnam, Tarabalam and Chandrabalam all hold at once, minus Rahu kalam, Yamagandam, Gulika kalam, Durmuhurtam, Varjyam and eclipses; each failed condition reported on its own; best days first. `muhurtam_rules.json` lists the eight activities with empty blocks, so none is offered. 12 tests with synthetic blocks. | Done |
| M2 | Rule blocks for vehicle, gruhapravesam, house_shift, business_start, annaprasana, aksharabhyasam and school_start, copied from the shared pages of the Telugu edition, with citations and parity tests | Purohit signs off each |
| M3 | `/v1/muhurtam`, the Good days page, Ask chips, five languages | `uv run pytest`, typecheck, build |
| M4 | Remaining activities, one block at a time, each reviewed | Reviewer signs off |

## 9. Risks

- **Wrong advice on a big family event.** Mitigated by citing every rule, the review gate, the shortlist wording and the purohit line.
- **Rules differ between traditions.** One source per activity, named on the page.
- **Cost of the search.** 180 days × panchang per place is about 180 engine calls; cache per place and day, and cap the range.

## 9. Personal mode, shipped first (owner decision 2026-12-18)

The owner has no Telugu edition to hand, so the finder ships first in a **personal mode** that needs no activity rules:
the page `/good-days` ("Your Good Days", *vyaktigata shubha dinalu*) and four Ask buttons (vehicle, gruhapravesam / moving house,
business or new work, annaprasana / aksharabhyasam). A day qualifies when Tarabalam and Chandrabalam are good (no Chandrashtamam),
there is no Guru or Shukra moudhyam and no eclipse; Rahu kalam, Yamagandam, Gulika kalam, Durmuhurtam and Varjyam are cut out;
daytime only, at least 48 minutes (`muhurtam.PERSONAL`). Every result says the activity rules are not applied yet and to confirm
the final muhurtam with a purohit. Engine: `POST /v1/muhurtam` returns `mode: "personal"` until the activity's block in
`muhurtam_rules.json` has a `source` and `reviewed_by`; then the block's rules are added on top automatically.

**Activity rules, later:** from the Sanskrit *Muhurta Chintamani* (public domain), each rule cited by prakarana and verse, reviewed
by the purohit before it goes live. Order: 1. vehicle, 2. business / new job, 3. gruhapravesam and bhoomi puja (solar months,
lagna shuddhi), 4. annaprasana and namakaranam. Ask the purohit to cross-check regional points (Tamil Karinaal, Amrita Siddhi /
Marana yoga, months avoided for gruhapravesam). Rule examples seen in chat or online are not a source.
