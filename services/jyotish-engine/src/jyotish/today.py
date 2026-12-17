"""Today for you (decision D16): a person's birth Moon against one panchangam day.

New code, not part of the vendored engine. It reads the person's janma
nakshatram and rasi from the unmodified ``compute_chart.py`` output and the
day's Moon from ``jyotish.panchang``, then applies the two daily checks of
Telugu panchangams:

* Tarabalam: count from the birth star to the day's star (1-27), reduced to
  the nine taras. Sampat, Kshema, Sadhana, Mitra and Parama Mitra are good;
  Vipat, Pratyak and Naidhana are not; Janma (the birth star itself) is mixed.
* Chandrabalam: the day's Moon sign counted from the birth Moon sign. 1, 3,
  6, 7, 10 and 11 are good; 8 is Chandrashtamam.

Both rules were checked against Drik Panchang's published Tarabalam and
Chandrabalam lists (tests/test_today.py). Wording avoids anything §8 bans:
Naidhana is described as a low day, never by its literal meaning.
"""

from __future__ import annotations

import datetime as dt

from jyotish.facing import house_facing
from jyotish.panchang import NAKSHATRAS, RASIS

TARAS = (
    ("Janma", "neutral", "Your own birth star returns: a mixed day. Keep important starts modest."),
    ("Sampat", "good", "Sampat tara: favourable for money matters and gains."),
    ("Vipat", "bad", "Vipat tara: small obstacles are likely. Double-check plans."),
    ("Kshema", "good", "Kshema tara: a steady, comfortable day."),
    ("Pratyak", "bad", "Pratyak tara: things may push back. Avoid confrontations."),
    ("Sadhana", "good", "Sadhana tara: good for effort and getting things done."),
    ("Naidhana", "bad", "Naidhana tara: a low day. Don't start new things; rest and routine work are fine."),
    ("Mitra", "good", "Mitra tara: friendly and helpful; good for meeting people."),
    ("Parama Mitra", "good", "Parama Mitra tara: very friendly; good for new beginnings."),
)
# Plain-language guide to the nine taras, shown with the day reading. ``meaning`` is
# the everyday sense of the name; Naidhana is given only as "low ebb" (§8). An empty
# ``go_easy_on`` means nothing needs special care that day.
TARA_GUIDE = (
    {"name": "Janma", "meaning": "birth", "quality": "neutral",
     "about": "Your own birth star comes back. You may feel more sensitive than usual, so the day is mixed.",
     "good_for": "prayer, routine work, looking after yourself",
     "go_easy_on": "big launches and major purchases"},
    {"name": "Sampat", "meaning": "wealth", "quality": "good",
     "about": "A day of gain. Effort tends to bring something back.",
     "good_for": "money matters, buying, business deals, asking for what you are owed",
     "go_easy_on": ""},
    {"name": "Vipat", "meaning": "trouble", "quality": "bad",
     "about": "Small hurdles and delays are likely. Things may need a second try.",
     "good_for": "routine work and finishing what is already started",
     "go_easy_on": "starting journeys, signing papers, new ventures"},
    {"name": "Kshema", "meaning": "well-being", "quality": "good",
     "about": "A calm, comfortable day. Things tend to go smoothly.",
     "good_for": "home and family matters, steady work, health routines",
     "go_easy_on": ""},
    {"name": "Pratyak", "meaning": "opposition", "quality": "bad",
     "about": "People or circumstances may push back against you.",
     "good_for": "quiet planning and working on your own",
     "go_easy_on": "arguments, negotiations, confrontations"},
    {"name": "Sadhana", "meaning": "achievement", "quality": "good",
     "about": "Effort pays off. A day for getting things done.",
     "good_for": "hard work, study, applications, reaching a goal",
     "go_easy_on": ""},
    {"name": "Naidhana", "meaning": "low ebb", "quality": "bad",
     "about": "The weakest of the nine taras: energy and luck run low.",
     "good_for": "rest, prayer, routine work",
     "go_easy_on": "starting anything new, big decisions, starting journeys"},
    {"name": "Mitra", "meaning": "friend", "quality": "good",
     "about": "A friendly, supportive day. Others are willing to help.",
     "good_for": "meeting people, asking for help, partnerships",
     "go_easy_on": ""},
    {"name": "Parama Mitra", "meaning": "close friend", "quality": "good",
     "about": "The best of the friendly taras. A good day to begin things.",
     "good_for": "new beginnings, important meetings, celebrations",
     "go_easy_on": ""},
)
GOOD_CHANDRA = (1, 3, 6, 7, 10, 11)
CHANDRA_NOTE = {
    1: "Moon in your own sign: emotions run high but the day supports you.",
    3: "Moon 3rd from yours: courage and initiative are supported.",
    6: "Moon 6th from yours: good for clearing problems and competition.",
    7: "Moon 7th from yours: good for partnerships and dealings with others.",
    10: "Moon 10th from yours: good for work and recognition.",
    11: "Moon 11th from yours: good for gains and wishes.",
    2: "Moon 2nd from yours: not supportive; watch spending and words.",
    4: "Moon 4th from yours: not supportive; home matters may need attention.",
    5: "Moon 5th from yours: not supportive; avoid speculative choices.",
    8: "Chandrashtamam: the Moon is 8th from yours. Keep the day light; postpone big decisions.",
    9: "Moon 9th from yours: not supportive; expect some delays.",
    12: "Moon 12th from yours: not supportive; expenses and tiredness possible.",
}


def tara(birth_nak: int, day_nak: int) -> dict:
    count = (day_nak - birth_nak) % 27 + 1
    n = (count - 1) % 9
    name, quality, note = TARAS[n]
    return {"count": count, "number": n + 1, "name": name, "quality": quality, "note": note}


def chandra(birth_rasi: int, day_rasi: int) -> dict:
    house = (day_rasi - birth_rasi) % 12 + 1
    quality = "good" if house in GOOD_CHANDRA else ("bad" if house == 8 else "weak")
    return {"house": house, "quality": quality, "chandrashtamam": house == 8, "note": CHANDRA_NOTE[house]}


def verdict(t: dict, c: dict) -> str:
    """'good' | 'mixed' | 'careful'."""
    if c["chandrashtamam"]:
        return "careful"
    if t["quality"] == "good" and c["quality"] == "good":
        return "good"
    if t["quality"] == "bad" and c["quality"] != "good":
        return "careful"
    return "mixed"


def _t(iso: str) -> dt.datetime:
    return dt.datetime.fromisoformat(iso)


def day_reading(chart: dict, pan: dict) -> dict:
    """Combine a compute_chart.py result (``--today`` = the day) with that day's panchangam."""
    birth_nak = NAKSHATRAS.index(chart["janma"]["nakshatra"])
    birth_rasi = RASIS.index(chart["janma"]["rasi"])
    start, end = _t(pan["sun"]["sunrise"]), _t(pan["sun"]["next_sunrise"])

    # Split the day wherever the Moon changes nakshatram or rasi.
    cuts = {start, end}
    for seg in pan["nakshatra"] + pan["moon_rasi"]:
        for key in ("start", "end"):
            t = _t(seg[key])
            if start < t < end:
                cuts.add(t)
    edges = sorted(cuts)

    def covering(segs: list[dict], t: dt.datetime) -> dict:
        return next(s for s in segs if _t(s["start"]) <= t < _t(s["end"]))

    windows = []
    for a, b in zip(edges, edges[1:]):
        nak = covering(pan["nakshatra"], a)
        ras = covering(pan["moon_rasi"], a)
        t, c = tara(birth_nak, NAKSHATRAS.index(nak["name"])), chandra(birth_rasi, RASIS.index(ras["name"]))
        windows.append({
            "start": a.isoformat(), "end": b.isoformat(),
            "moon_nakshatra": nak["name"], "moon_rasi": ras["name"],
            "tara": t, "chandra": c, "verdict": verdict(t, c),
        })

    # Headline: the window that covers most of the daylight hours.
    sunset = _t(pan["sun"]["sunset"])

    def daylight(w: dict) -> float:
        a, b = max(_t(w["start"]), start), min(_t(w["end"]), sunset)
        return max(0.0, (b - a).total_seconds())

    main = max(windows, key=daylight)
    return {
        "janma": chart["janma"],
        # Birth lagnam and house facing (D21), for the Ask page; not used by the day verdict.
        "lagna": {"rasi": chart["lagna"]["rasi"]} if "lagna" in chart else None,
        "house_facing": house_facing(chart["janma"]["rasi"]),
        "headline": {"verdict": main["verdict"], "window_start": main["start"], "window_end": main["end"]},
        "windows": windows,
        "chandrashtamam_today": any(w["chandra"]["chandrashtamam"] for w in windows),
        "dasa": chart["vimshottari"].get("current"),
        "next_antar": _next_antar(chart),
        "gochara": chart["gochara_today"],
        "tara_guide": list(TARA_GUIDE),
    }


def _next_antar(chart: dict) -> dict | None:
    v = chart["vimshottari"]
    cur = v.get("current")
    if not cur:
        return None
    seq = v.get("antar_dasas_of_current_maha", []) + v.get("antar_dasas_of_next_maha", [])
    for i, p in enumerate(seq):
        if p["start"] == cur["antar"]["start"] and p["lord"] == cur["antar"]["lord"]:
            return seq[i + 1] if i + 1 < len(seq) else None
    return None
