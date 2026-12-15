#!/usr/bin/env python3
"""
marriage_engine.py - calculator for the /marriage sub-skill of andhra-jyotisham.

  natal    : promise & tempo, love-vs-arranged category (explicit, never default),
             partner portrait (weighted themes, tone, age hints, profession from the
             4th, derived family houses, interests, background, direction, distance,
             foreign), meeting channels, married-life profile, Kuja dosham,
             Vivaha Saham, D9, Vimshottari
  timing   : day-by-day Vimshottari x gochara from the legal minimum age ->
             meet / marriage windows (peak, sookshma, Ravi/Shukra/Kuja months,
             love-vs-family lean), obstacle windows, past-romance revival check
  selftest : verifies against the synthetic sample chart

Needs jyotish_core.py (identical copy of career/scripts/jyotish_core.py) here.
"""
import argparse
import datetime as dt
import json
import os
import sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import jyotish_core as C  # noqa: E402

MIN_AGE = {"male": 21, "female": 18, "other": 18}
UTTARAYANA = (9, 10, 11, 0, 1, 2)
GOOD_DIGS = ("Uchcha", "Moolatrikonam", "Swakshetram")

SIGN_THEMES = [
    ["bold", "independent", "quick decisions", "competitive"],
    ["steady", "comfort-loving", "patient", "family & money minded", "stubborn"],
    ["communicative", "curious", "versatile", "youthful", "restless"],
    ["caring", "emotional", "homely", "protective", "moody"],
    ["proud", "generous", "leadership", "image-conscious"],
    ["analytical", "practical", "detail-oriented", "health-conscious", "critical"],
    ["balanced", "social", "aesthetic", "diplomatic", "indecisive"],
    ["intense", "private", "loyal", "possessive", "research-minded"],
    ["optimistic", "principled", "travel-loving", "philosophical", "blunt"],
    ["ambitious", "disciplined", "practical", "reserved", "career-focused"],
    ["independent", "humanitarian", "unconventional", "intellectual", "detached"],
    ["compassionate", "spiritual", "artistic", "dreamy", "adaptable"],
]
PLANET_THEMES = {
    "Ravi": ["dignified", "proud", "leadership", "principled", "authority/government links"],
    "Chandrudu": ["caring", "emotional", "family-oriented", "moody", "imaginative"],
    "Kujudu": ["energetic", "direct", "quick-tempered", "athletic", "technical", "protective"],
    "Budhudu": ["intelligent", "talkative", "witty", "youthful", "analytical"],
    "Guruvu": ["wise", "educated", "ethical/religious", "advisory", "generous", "traditional values"],
    "Shukrudu": ["attractive", "artistic", "refined tastes", "social", "comfort-loving"],
    "Shani": ["serious", "hardworking", "mature", "disciplined", "reserved"],
    "Rahuvu": ["unconventional", "ambitious", "modern/foreign-minded", "tech-savvy", "restless"],
    "Ketuvu": ["spiritual", "detached", "introverted", "research-minded", "unpredictable"],
}
SIGN_INTERESTS = [
    ["sports", "adventure", "competitive activities"],
    ["music", "good food", "finance", "gardening/nature"],
    ["reading/writing", "social media", "puzzles/games", "short trips"],
    ["cooking", "home & family gatherings", "water places"],
    ["performing/stage", "leadership roles", "public events"],
    ["fitness/health routines", "organising", "research", "service"],
    ["arts", "fashion/design", "socialising"],
    ["mysteries/psychology", "research", "investing", "occult"],
    ["travel", "philosophy", "teaching", "outdoor sports"],
    ["career-building", "structured hobbies", "history", "administration"],
    ["technology", "social causes", "groups/networks", "science"],
    ["spirituality", "music/films", "charity", "imagination"],
]
PLANET_INTERESTS = {
    "Ravi": ["leadership", "public service"], "Chandrudu": ["travel", "cooking", "caring for others"],
    "Kujudu": ["sports/fitness", "machines/tech"], "Budhudu": ["reading", "technology", "trading/games"],
    "Guruvu": ["learning", "spirituality", "teaching"], "Shukrudu": ["music", "arts", "fashion", "films"],
    "Shani": ["long routines", "history", "serious work"], "Rahuvu": ["technology", "foreign culture", "new trends"],
    "Ketuvu": ["spirituality", "research", "solitude"],
}
FIELD = {
    "Ravi": "government, administration, management, authority roles",
    "Chandrudu": "public dealing, hospitality, nursing/health, food & liquids, travel, HR",
    "Kujudu": "engineering, technical, police/defence, surgery, real estate, sports",
    "Budhudu": "IT/software, accounts, data, commerce, writing/media, consulting",
    "Guruvu": "teaching, law, banking/finance advisory, counselling, religion",
    "Shukrudu": "arts/design, media, fashion/luxury, hospitality, beauty",
    "Shani": "industry, operations, infrastructure, service roles",
    "Rahuvu": "MNC/foreign, technology, aviation, pharma, unconventional fields",
    "Ketuvu": "research, technical specialisation, analytics, healing, spiritual",
}
DIR_SIGN = ("East", "South", "West", "North")
DIR_PLANET = {"Ravi": "East", "Shukrudu": "South-East", "Kujudu": "South", "Rahuvu": "South-West",
              "Shani": "West", "Chandrudu": "North-West", "Budhudu": "North", "Guruvu": "North-East"}
DIST_Q = {"chara": "far (travel/relocation)", "sthira": "same town/region",
          "dvisvabhava": "moderate distance"}
AGE_HINT = {"Shani": "older / mature", "Ravi": "older or authoritative", "Guruvu": "older or wiser",
            "Budhudu": "younger / youthful", "Chandrudu": "younger or similar age",
            "Kujudu": "close in age", "Shukrudu": "similar age",
            "Rahuvu": "noticeable age gap (either way)", "Ketuvu": "unusual gap or circumstances"}
MEET_HOUSE = {
    1: {"known_circle": 2}, 2: {"family_elders": 2},
    3: {"online_messages": 1.5, "known_circle": 1}, 4: {"family_elders": 1.5, "known_circle": 1},
    5: {"education_romance": 2, "friends_social": 0.5}, 6: {"workplace": 2},
    7: {"friends_social": 1, "workplace": 0.5, "known_circle": 0.5},
    8: {"sudden_unexpected": 2, "family_elders": 0.5},
    9: {"travel_distant": 1.5, "religious_cultural": 1, "education_romance": 0.5},
    10: {"workplace": 2}, 11: {"friends_social": 2}, 12: {"abroad": 1.5, "online_messages": 1},
}
MEET_PLANET = {
    "Ravi": {"family_elders": 1, "workplace": 0.5},
    "Chandrudu": {"family_elders": 1, "travel_distant": 0.5},
    "Kujudu": {"workplace": 0.5, "friends_social": 0.5},
    "Budhudu": {"online_messages": 1, "workplace": 0.5, "education_romance": 0.5},
    "Guruvu": {"family_elders": 1, "religious_cultural": 0.5, "education_romance": 0.5},
    "Shukrudu": {"friends_social": 1, "education_romance": 0.5},
    "Shani": {"workplace": 1, "known_circle": 0.5},
    "Rahuvu": {"online_messages": 1, "abroad": 1},
    "Ketuvu": {"religious_cultural": 1, "sudden_unexpected": 0.5},
}
EVENTS = {
    "marriage": {"pos": [7, 2, 11, 1], "neg": [6, 8, 12], "moon": [7],
                 "karaka": {"_K": 1.0, "Chandrudu": 0.3, "Rahuvu": 0.3},
                 "label": "vivaham (pelli jarige kalam)"},
    "meet": {"pos": [7, 5, 11, 3], "neg": [6, 8], "moon": [7, 5],
             "karaka": {"_K": 1.0, "Rahuvu": 0.3}, "label": "parichayam / proposals / matalu"},
    "obstacle": {"pos": [6, 8, 12], "neg": [7, 11], "moon": [8, 12],
                 "karaka": {"Shani": 0.4, "Ketuvu": 0.4}, "label": "aalasyam / adhyankalu (jagratta)"},
    "romance_past": {"pos": [5, 7, 11, 3], "neg": [6, 8], "moon": [5, 7],
                     "karaka": {"Shukrudu": 1.0, "Chandrudu": 0.5, "Rahuvu": 0.3},
                     "label": "gatha prema kalam (love link)"},
    "love_path": {"pos": [5, 11, 3], "neg": [], "moon": [5],
                  "karaka": {"Shukrudu": 0.5, "Rahuvu": 0.5, "Kujudu": 0.3}, "label": "love path"},
    "family_path": {"pos": [9, 2, 4], "neg": [], "moon": [9],
                    "karaka": {"Guruvu": 0.5, "Ravi": 0.3}, "label": "family path"},
}
GURU_GOOD = {2: 12, 5: 4, 7: 3, 9: 10, 11: 8}
SHANI_GOOD = {3: 12, 6: 9, 11: 5}
SHUKRA_GOOD = {1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 11: 3, 12: 6}
PHASES = {12: "Elinati-1", 1: "Elinati-2 (peak)", 2: "Elinati-3", 4: "Ardhashtama", 8: "Ashtama"}
PHASE_PEN = {12: 0.10, 1: 0.15, 2: 0.10, 4: 0.10, 8: 0.15}
KUJA_EXC = {2: (2, 5), 4: (0, 7), 7: (3, 9), 8: (8, 11), 12: (1, 6)}
CATEGORY_LABEL = {
    "UNCLEAR": "Spashtamaina soochana ledu (love/arranged rendu balaheenam)",
    "LOVE_OWN": "Prema vivaham — swayam nirnayam (kutumba patra takkuva)",
    "LOVE_OPPOSED": "Prema vivaham — kutumba abhyantharam tho",
    "LOVE_APPROVED": "Prema vivaham — peddala anumati tho",
    "LOVE_OPPOSED_THEN_APPROVED": "Prema — modata abhyantharam, tarvata peddala anumati",
    "LOVE_CUM_ARRANGED": "Love-cum-arranged — prema + peddala patra samanga",
    "ARRANGED_PURE": "Purti arranged — peddalu kudirchina sambandham",
    "ARRANGED_OWN_CHOICE": "Arranged — proposals lo tana ishtam / parichayam tarvata prema",
    "LEAN_LOVE": "Prema vaipu mogguchu (madhyamam)",
    "LEAN_ARRANGED": "Arranged vaipu mogguchu (madhyamam)",
}


# ---------- chart ----------
def add_years(d, n):
    try:
        return d.replace(year=d.year + n)
    except ValueError:
        return d.replace(year=d.year + n, day=28)


def build_chart(a):
    C.init(a.node, a.node_aspects)
    y, m, d = map(int, a.date.split("-"))
    tp = [int(x) for x in a.time.split(":")] + [0, 0]
    birth = dt.datetime(y, m, d, tp[0], tp[1], tp[2])
    jd = C.jd_from_local(birth, a.tz)
    asc, mc = C.asc_mc(jd, a.lat, a.lon)
    lag = C.sign_of(asc)
    raw = C.positions(jd)
    sun = raw["Ravi"][0]
    P = {}
    for n in C.ORDER:
        lon, spd = raw[n]
        s = C.sign_of(lon)
        nk, pada, nl = C.nakshatra(lon)
        e = {"lon": lon, "sign": s, "rasi": C.RASI[s], "deg": C.dms(lon),
             "house": C.house_from(s, lag), "vakram": spd < 0,
             "dignity": C.dignity(n, s, lon % 30), "nakshatra": nk, "pada": pada,
             "nak_lord": nl, "d9": C.d9_sign(lon)}
        e["vargottamam"] = e["d9"] == s
        if n in C.COMBUST:
            sep = abs((lon - sun + 180) % 360 - 180)
            lim = C.COMBUST_VAKRA.get(n, C.COMBUST[n]) if spd < 0 else C.COMBUST[n]
            e["astangatvam"] = sep < lim
            e["sep_from_ravi"] = round(sep, 2)
        if n in C.SEVEN:
            e["dig_bala"] = C.dig_bala(n, lon, asc, mc)
        P[n] = e
    ch = {"birth": birth, "asc": asc, "lag": lag, "P": P, "gender": a.gender,
          "karaka": "Guruvu" if a.gender == "female" else "Shukrudu",
          "moon_sign": P["Chandrudu"]["sign"], "lag9": C.d9_sign(asc),
          "moon_speed": raw["Chandrudu"][1]}
    ch["sens"] = {"d1_lagna": C.minutes_to_boundary(jd, a.lat, a.lon, 30.0),
                  "d9_lagna": C.minutes_to_boundary(jd, a.lat, a.lon, 30.0 / 9.0)}
    ch["d9_sensitive"] = min(ch["sens"]["d9_lagna"].values()) < 5
    for n in C.ORDER:
        P[n]["strength"] = C.strength(n, ch)
    ch["av"] = C.ashtakavarga(ch)
    ch["shani_fb"] = bool(set(C.owned_houses("Shani", lag)) & {1, 5, 9})
    l1, l7 = C.lord_of(1, lag), C.lord_of(7, lag)
    saham = (P[l1]["lon"] + P[l7]["lon"]) % 360
    ch["saham_lon"], ch["saham_sign"] = saham, C.sign_of(saham)
    ch["uttarayana"] = P["Ravi"]["sign"] in UTTARAYANA
    ch["ravi_target_nav"] = P["Guruvu"]["d9"] if ch["uttarayana"] else P["Shukrudu"]["d9"]
    ch["kuja"] = kuja_dosham(ch)
    return ch


def L(ch, h):
    return C.lord_of(h, ch["lag"])


def connection(ch, a, b):
    P = ch["P"]
    sa, sb = P[a]["sign"], P[b]["sign"]
    if sa == sb:
        return "yuti"
    if a in C.SEVEN and b in C.SEVEN and sa in C.OWN[b] and sb in C.OWN[a]:
        return "parivartana"
    ab, ba = C.aspects(a, sa, sb), C.aspects(b, sb, sa)
    if ab and ba:
        return "paraspara drishti"
    if ab:
        return f"{a} drishti on {b} (one-way)"
    if ba:
        return f"{b} drishti on {a} (one-way)"
    return None


def cw(ch, a, b):
    if a == b:
        return 0.0
    c = connection(ch, a, b)
    if not c:
        return 0.0
    return 0.5 if "one-way" in c else 1.0


def on_sign(ch, g, s):
    P = ch["P"]
    return P[g]["sign"] == s or C.aspects(g, P[g]["sign"], s)


def data_flags(ch, a):
    f = []
    tp = a.time.split(":")
    mm, ss = int(tp[1]), (int(tp[2]) if len(tp) > 2 else 0)
    if mm % 15 == 0 and ss == 0:
        f.append("round-figure birth time: treat as approximate (D=60)")
    d = ch["asc"] % 30
    if d < 1 or d > 29:
        f.append("Lagna within 1° of rasi edge (D −15)")
    if ch["d9_sensitive"]:
        f.append("D9 lagna changes within 5 min: D9 signs/dignity only, no D9 houses")
    mn = ch["P"]["Chandrudu"]["lon"] % C.NAK_LEN
    if mn < 0.6 or C.NAK_LEN - mn < 0.6:
        f.append("Moon within 0.6° of nakshatra edge: dasa-timing items capped at 50")
    return f


def bhava(ch, h, ref=None):
    P, av = ch["P"], ch["av"]
    ref = ch["lag"] if ref is None else ref
    s = (ref + h - 1) % 12
    lord = C.SIGN_LORD[s]
    lp = P[lord]
    occ = [n for n in C.ORDER if P[n]["sign"] == s]
    asp = [n for n in C.ORDER if n not in occ and C.aspects(n, P[n]["sign"], s)]
    return {"rasi": C.RASI[s], "lord": lord, "lord_house": lp["house"],
            "lord_dignity": lp["dignity"], "lord_strength": lp["strength"],
            "lord_combust": lp.get("astangatvam", False), "lord_d9": C.RASI[lp["d9"]],
            "occupants": occ, "aspected_by": asp, "sav": av["sav"][s],
            "nature": {"element": C.ELEMENT[s], "quality": C.QUALITY[s]}}


# ---------- natal ----------
def kuja_dosham(ch):
    P = ch["P"]
    ku = P["Kujudu"]
    gen = []
    if ku["sign"] in C.OWN["Kujudu"] or ku["sign"] == C.EXALT["Kujudu"]:
        gen.append("Kujudu swa/uchcha")
    if ch["lag"] in (3, 4):
        gen.append("Karkatakam/Simham lagnam (yogakaraka)")
    if ku["sign"] == P["Guruvu"]["sign"] or C.aspects("Guruvu", P["Guruvu"]["sign"], ku["sign"]):
        gen.append("Guru yuti/drishti")
    if ku["sign"] == P["Chandrudu"]["sign"]:
        gen.append("Chandra yuti")
    out, net_any = {}, False
    for ref, rs in (("Lagnam", ch["lag"]), ("Chandrudu", P["Chandrudu"]["sign"]),
                    ("Shukrudu", P["Shukrudu"]["sign"])):
        h = C.house_from(ku["sign"], rs)
        dosha = h in (2, 4, 7, 8, 12)
        exc = list(gen)
        if dosha and ku["sign"] in KUJA_EXC.get(h, ()):
            exc.append(f"{h}va bhavam lo {C.RASI[ku['sign']]} minahayimpu")
        net = dosha and not exc
        net_any = net_any or net
        out[ref] = {"house": h, "dosha_sthiti": dosha, "exceptions": exc if dosha else [], "net": net}
    out["net_dosham"] = net_any
    return out


def promise(ch):
    P, lag = ch["P"], ch["lag"]
    l7, K = L(ch, 7), ch["karaka"]
    t7 = (lag + 6) % 12
    p7 = P[l7]
    plus, delay, early = [], [], []
    if p7["strength"] >= 6:
        plus.append(f"7va adhipati {l7} balamga ({p7['strength']})")
    if p7["house"] in (1, 4, 5, 7, 9, 10):
        plus.append(f"7va adhipati {p7['house']} lo (kendra/trikona)")
    ben7 = [n for n in ("Guruvu", "Shukrudu", "Budhudu", "Chandrudu") if P[n]["house"] == 7]
    if ben7:
        plus.append("7 lo shubhulu: " + ", ".join(ben7))
    if on_sign(ch, "Guruvu", t7) or on_sign(ch, "Guruvu", p7["sign"]):
        plus.append("Guru 7/7va adhipati meeda")
    if P[K]["strength"] >= 6:
        plus.append(f"karaka {K} balamga")
    if C.dignity(K, P[K]["d9"]) in ("Uchcha", "Swakshetram"):
        plus.append(f"D9 lo karaka {C.dignity(K, P[K]['d9'])}")
    if p7["vargottamam"]:
        plus.append("7va adhipati vargottamam")
    if ch["av"]["sav"][t7] >= 28:
        plus.append(f"7va bhavam SAV {ch['av']['sav'][t7]}")
    shani_on = [x for x, s in (("7va", t7), ("7va adhipati", p7["sign"]), ("karaka", P[K]["sign"]))
                if on_sign(ch, "Shani", s)]
    if shani_on:
        delay.append("Shani on " + ", ".join(shani_on))
    if p7["house"] in C.DUSTHANA:
        delay.append(f"7va adhipati {p7['house']} lo")
    if P[K].get("astangatvam") or P[K]["dignity"] == "Neecha":
        delay.append(f"karaka {K} astangatvam/neecha")
    nodes17 = [n for n in C.NODES if P[n]["house"] in (1, 7)]
    if nodes17:
        delay.append("Rahu/Ketu 1/7 lo: " + ", ".join(nodes17))
    if ch["kuja"]["net_dosham"]:
        delay.append("Kuja dosham (raddu kaledu)")
    if ((on_sign(ch, "Shani", t7) or on_sign(ch, "Shani", lag))
            and (on_sign(ch, "Kujudu", t7) or on_sign(ch, "Kujudu", lag))):
        delay.append("Shani + Kuja on Lagnam/7")
    if p7["vakram"]:
        delay.append("7va adhipati vakram (aalasyam/punaravrutti)")
    if P["Ketuvu"]["house"] == 7:
        delay.append("Ketu 7 lo (aasakti takkuva/aalasyam)")
    if P["Shukrudu"]["house"] in (2, 7) and not on_sign(ch, "Shani", P["Shukrudu"]["sign"]):
        early.append(f"Shukrudu {P['Shukrudu']['house']} lo (Shani prabhavam ledu)")
    if p7["house"] in C.KENDRA and p7["strength"] >= 6 and not on_sign(ch, "Shani", p7["sign"]):
        early.append("balamaina 7va adhipati kendram lo")
    if (any(P[n]["house"] == 7 for n in ("Chandrudu", "Shukrudu", "Budhudu"))
            and not on_sign(ch, "Shani", t7)):
        early.append("7 lo Chandra/Shukra/Budha (Shani ledu)")
    if len(delay) >= len(early) + 2:
        tempo = "late"
    elif len(early) >= len(delay) + 2:
        tempo = "early"
    else:
        tempo = "normal"
    level = "strong" if len(plus) >= 4 else ("moderate" if len(plus) >= 2 else "weak")
    return {"promise": level, "plus": plus, "tempo": tempo, "delay": delay, "early": early}


def classify(Lv, Av, Ov):
    if Lv < 3.5 and Av < 3.5:
        return "UNCLEAR"
    if Lv >= 6 and Av >= 5 and abs(Lv - Av) <= 2:
        return "LOVE_OPPOSED_THEN_APPROVED" if Ov >= 3 else "LOVE_CUM_ARRANGED"
    if Lv >= 6 and Av <= 3:
        return "LOVE_OPPOSED" if Ov >= 2 else "LOVE_OWN"
    if Lv >= 6:
        return "LOVE_OPPOSED_THEN_APPROVED" if Ov >= 2 else "LOVE_APPROVED"
    if Av >= 6 and Lv <= 3:
        return "ARRANGED_PURE"
    if Av >= 6:
        return "ARRANGED_OWN_CHOICE"
    if Lv - Av >= 1:
        return "LEAN_LOVE"
    if Av - Lv >= 1:
        return "LEAN_ARRANGED"
    return "UNCLEAR"


def marriage_type(ch):
    P, lag = ch["P"], ch["lag"]
    l2, l4, l5, l7, l9, l11 = (L(ch, h) for h in (2, 4, 5, 7, 9, 11))
    t5, t7 = (lag + 4) % 12, (lag + 6) % 12
    Sk, Mo, Ku, Gu, Sn, Rh = (P[x] for x in ("Shukrudu", "Chandrudu", "Kujudu", "Guruvu", "Shani", "Rahuvu"))
    love, arr, opp = [], [], []

    def add(lst, w, why):
        if w > 0:
            lst.append({"w": round(w, 2), "why": why})
    add(love, 3 * cw(ch, l5, l7), "5-7 adhipatula sambandham")
    if P[l5]["house"] == 7:
        add(love, 2, "5va adhipati 7 lo")
    if P[l7]["house"] == 5:
        add(love, 2, "7va adhipati 5 lo")
    add(love, 2 * cw(ch, "Shukrudu", "Kujudu"), "Shukra-Kuja sambandham")
    if Rh["house"] in (5, 7, 11):
        add(love, 2, f"Rahuvu {Rh['house']} lo")
    if Rh["sign"] in (Sk["sign"], P[l7]["sign"]):
        add(love, 2, "Rahuvu Shukra/7va adhipati tho")
    mv = cw(ch, "Chandrudu", "Shukrudu")
    if mv and (Sk["house"] in (1, 5, 7, 11) or Mo["house"] in (1, 5, 7, 11)):
        add(love, 1.5 * mv, "Chandra-Shukra sambandham (1/5/7/11)")
    elif mv:
        add(love, 0.5 * mv, "Chandra-Shukra sambandham")
    if Sk["house"] in (1, 5, 7, 11):
        add(love, 1, f"Shukrudu {Sk['house']} lo")
    if P[l7]["house"] in (3, 11):
        add(love, 1, f"7va adhipati {P[l7]['house']} lo (swayam prayatnam/snehitulu)")
    add(love, max(cw(ch, l11, l7), cw(ch, l11, l5)), "11va adhipati 5/7 link")
    if on_sign(ch, "Kujudu", t7) or (l7 != "Kujudu" and on_sign(ch, "Kujudu", P[l7]["sign"])):
        add(love, 1, "Kuja drishti 7va bhavam/adhipati")
    if not ch["d9_sensitive"]:
        if any(C.house_from(P[n]["d9"], ch["lag9"]) in (1, 7) for n in ("Shukrudu", l5, "Rahuvu")):
            add(love, 1, "D9 lagna/7 lo Shukra/5va adhipati/Rahu")
    if Sk["d9"] == Ku["d9"]:
        add(love, 1, "D9 lo Shukra-Kuja yuti")
    if ch["gender"] == "female":
        add(love, cw(ch, "Kujudu", l7), "Kujudu + 7va adhipati (stree jatakam)")
    nine = max(cw(ch, l9, l7), 1.0 if P[l9]["house"] == 7 else 0.0, 1.0 if P[l7]["house"] == 9 else 0.0)
    add(arr, 2 * nine, "9va bhavam/adhipati - 7va adhipati link (peddala/dharma)")
    if P[l7]["house"] in (2, 4):
        add(arr, 1.5, f"7va adhipati {P[l7]['house']} lo (kutumbam)")
    rk7 = Rh["house"] == 7 or Ku["house"] == 7
    if Gu["house"] == 7 or on_sign(ch, "Guruvu", t7):
        add(arr, 1 if rk7 else 2, "Guru 7va bhavam meeda" + (" (Rahu/Kuja tho, balam takkuva)" if rk7 else ""))
    if l7 != "Guruvu" and Gu["sign"] != P[l7]["sign"] and C.aspects("Guruvu", Gu["sign"], P[l7]["sign"]):
        add(arr, 1, "Guru drishti 7va adhipati")
    if Sn["house"] == 7 or on_sign(ch, "Shani", t7):
        add(arr, 1.5, "Shani 7va bhavam meeda (sampradayam)")
    elders = [x for x in ("Ravi", "Guruvu", "Shani") if x != l7 and P[x]["sign"] == P[l7]["sign"]]
    if elders or P[l7].get("astangatvam"):
        add(arr, 1.5, "7va adhipati " + (("+ " + ", ".join(elders)) if elders else "astangatvam")
            + " (peddala nirnayam)")
    no_love = (cw(ch, l5, l7) == 0 and cw(ch, "Shukrudu", "Kujudu") == 0
               and Rh["house"] not in (5, 7) and Rh["sign"] != Sk["sign"])
    if no_love:
        add(arr, 2, "5-7 link, Shukra-Kuja, Rahu-5/7 levu")
    add(arr, cw(ch, l2, l7), "2va adhipati (kutumbam) - 7va adhipati link")
    add(arr, cw(ch, l4, l7), "4va adhipati (talli/illu) - 7va adhipati link")
    if Rh["house"] in (5, 7) or Rh["sign"] in (Sk["sign"], P[l7]["sign"]):
        add(opp, 1, "Rahu: bhinna nepathyam")
    for x in ("Shani", "Ravi"):
        if any(on_sign(ch, x, s) for s in (t5, t7)):
            add(opp, 1, f"{x} 5/7 meeda")
    if (any(P[n]["house"] == 9 for n in ("Shani", "Kujudu", "Rahuvu", "Ketuvu"))
            or P[l9]["house"] in C.DUSTHANA or any(P[n]["sign"] == P[l9]["sign"] for n in C.NODES)):
        add(opp, 1, "9va bhavam/adhipati badha")
    if P[l5]["house"] in C.DUSTHANA or P[l7]["house"] in C.DUSTHANA:
        add(opp, 1, "5/7 adhipati dusthanam lo")
    Ls, As, Os = (sum(x["w"] for x in lst) for lst in (love, arr, opp))
    Lv, Av = round(min(10, Ls * 10 / 12), 1), round(min(10, As * 10 / 12), 1)
    cat = classify(Lv, Av, Os)
    return {"category": cat, "label": CATEGORY_LABEL[cat], "love_score": Lv, "arranged_score": Av,
            "opposition": Os, "love_evidence": love, "arranged_evidence": arr,
            "opposition_evidence": opp}


def house_fields(ch, h):
    P, lag = ch["P"], ch["lag"]
    s = (lag + h - 1) % 12
    lord = C.SIGN_LORD[s]
    w, why = Counter(), {}

    def add(n, x, r):
        w[n] += x
        why.setdefault(n, []).append(r)
    add(lord, 3, f"{h}va adhipati")
    for n in C.ORDER:
        if P[n]["sign"] == s:
            add(n, 2.5, f"{h} lo")
        elif C.aspects(n, P[n]["sign"], s):
            add(n, 1, f"{h} meeda drishti")
    add(C.SIGN_LORD[P[lord]["d9"]], 1.5, f"{h}va adhipati navamsa adhipati")
    out = [{"graha": n, "score": round(v * (0.6 + 0.08 * C.clamp(P[n]["strength"], 0, 10)), 2),
            "why": why[n], "field": FIELD[n]} for n, v in w.items()]
    return sorted(out, key=lambda r: -r["score"])[:4]


def interests(ch):
    P, lag = ch["P"], ch["lag"]
    w, src = Counter(), {}

    def add(tags, x, r):
        for t in tags:
            w[t] += x
            src.setdefault(t, []).append(r)
    for h, wt in ((11, 2.0), (9, 1.0)):
        s = (lag + h - 1) % 12
        add(SIGN_INTERESTS[s], wt, f"{h}va rasi {C.RASI[s]}")
        for n in C.ORDER:
            if P[n]["sign"] == s:
                add(PLANET_INTERESTS[n], wt, f"{n} {h} lo")
        add(PLANET_INTERESTS[C.SIGN_LORD[s]], wt * 0.75, f"{h}va adhipati")
    add(PLANET_INTERESTS[L(ch, 7)], 1.0, "7va adhipati")
    for n in C.ORDER:
        if P[n]["house"] == 7:
            add(PLANET_INTERESTS[n], 1.0, f"{n} 7 lo")
    return [{"interest": t, "weight": round(v, 2), "sources": src[t]} for t, v in w.most_common(10)]


def portrait(ch):
    P, lag, moon = ch["P"], ch["lag"], ch["moon_sign"]
    l5, l7, l12, l2, l4 = L(ch, 5), L(ch, 7), L(ch, 12), L(ch, 2), L(ch, 4)
    K = ch["karaka"]
    t5, t7, m7 = (lag + 4) % 12, (lag + 6) % 12, (moon + 6) % 12
    th, src = Counter(), {}

    def addt(tags, w, why):
        for t in tags:
            th[t] += w
            src.setdefault(t, []).append(why)
    addt(SIGN_THEMES[t7], 2, f"7va rasi {C.RASI[t7]}")
    addt(PLANET_THEMES[l7], 2, f"7va adhipati {l7}")
    addt(SIGN_THEMES[P[l7]["sign"]], 1.5, f"7va adhipati rasi {P[l7]['rasi']}")
    occ = [n for n in C.ORDER if P[n]["sign"] == t7]
    for n in occ:
        addt(PLANET_THEMES[n], 2, f"7 lo {n}")
    for n in C.ORDER:
        if n not in occ and C.aspects(n, P[n]["sign"], t7):
            addt(PLANET_THEMES[n], 1, f"{n} drishti 7 meeda")
    addt(PLANET_THEMES[K], 1, f"karaka {K}")
    addt(SIGN_THEMES[P[K]["sign"]], 1, f"karaka rasi {P[K]['rasi']}")
    for n in C.ORDER:
        if n != K and P[n]["sign"] == P[K]["sign"]:
            addt(PLANET_THEMES[n], 0.75, f"karaka tho {n}")
    addt(SIGN_THEMES[m7], 1, f"Chandruni nunchi 7va rasi {C.RASI[m7]}")
    addt(SIGN_THEMES[P[l7]["d9"]], 1, f"7va adhipati D9 {C.RASI[P[l7]['d9']]}")
    addt(SIGN_THEMES[P[K]["d9"]], 1, f"karaka D9 {C.RASI[P[K]['d9']]}")
    if not ch["d9_sensitive"]:
        d7 = (ch["lag9"] + 6) % 12
        addt(SIGN_THEMES[d7], 1.5, f"D9 7va rasi {C.RASI[d7]}")
        for n in C.ORDER:
            if P[n]["d9"] == d7:
                addt(PLANET_THEMES[n], 1, f"D9 7 lo {n}")
    themes = [{"theme": t, "weight": round(w, 2), "n_sources": len(src[t]), "sources": src[t]}
              for t, w in th.most_common(16)]
    tone = {n: ("balamga" if P[n]["strength"] >= 6 else "madhyamam" if P[n]["strength"] >= 3 else "badhitam")
            for n in set([l7, K] + occ)}
    with_l7 = [x for x in C.ORDER if x != l7 and P[x]["sign"] == P[l7]["sign"]]
    ages = [{"graha": n, "hint": AGE_HINT[n], "via": "7 lo / 7va adhipati / tho"}
            for n in dict.fromkeys(occ + [l7] + with_l7) if n in AGE_HINT]
    if any(on_sign(ch, "Shani", s) for s in (t7, P[l7]["sign"], P[K]["sign"])):
        ages.append({"graha": "Shani", "hint": AGE_HINT["Shani"], "via": "drishti/sthiti"})
    derived = {k: bhava(ch, h) for k, h in (("spouse_career_4", 4), ("spouse_education_10", 10),
                                              ("spouse_education_11", 11), ("spouse_family_8", 8),
                                              ("father_in_law_3", 3), ("mother_in_law_10", 10),
                                              ("spouse_siblings_9", 9), ("spouse_income_5", 5))}
    l8 = L(ch, 8)
    if P[l8]["dignity"] in GOOD_DIGS + ("Mitra kshetram",) and P[l8]["house"] in (1, 4, 5, 7, 9, 10):
        derived["spouse_family_8"]["note"] = "8va adhipati balamga kendra/trikona: kutumbam sthitimantulu"
    diff, same = [], []
    if P["Rahuvu"]["house"] in (5, 7, 11):
        diff.append(f"Rahuvu {P['Rahuvu']['house']} lo")
    if P["Rahuvu"]["sign"] in (P["Shukrudu"]["sign"], P[l7]["sign"], P[K]["sign"]):
        diff.append("Rahuvu Shukra/7va adhipati/karaka tho")
    if P["Ketuvu"]["house"] == 7:
        diff.append("Ketuvu 7 lo")
    if P[l7]["house"] in (9, 12):
        diff.append(f"7va adhipati {P[l7]['house']} lo")
    if l5 != l7 and P[l5]["sign"] == P[l7]["sign"] and P[l7]["house"] == 9:
        diff.append("5-7 adhipatulu 9 lo")
    if (any(on_sign(ch, "Shani", s) for s in (t5, t7))
            and (on_sign(ch, "Shani", P[K]["sign"]) or P["Rahuvu"]["sign"] == P[K]["sign"])):
        diff.append("Shani 5/7 + karaka badha")
    if on_sign(ch, "Guruvu", t7) or on_sign(ch, "Guruvu", P[l7]["sign"]):
        same.append("Guru 7/7va adhipati meeda")
    if P[l7]["house"] in (2, 4):
        same.append(f"7va adhipati {P[l7]['house']} lo")
    if cw(ch, l7, l2) or cw(ch, l7, l4):
        same.append("7va adhipati 2/4 adhipati tho link")
    if not any(P[n]["sign"] in (t5, t7, P[K]["sign"]) for n in C.NODES):
        same.append("Rahu/Ketu 5/7/karaka meeda levu")
    if len(diff) >= len(same) + 1 and len(diff) >= 2:
        bg = "different background vaipu tendency"
    elif len(same) >= len(diff) + 1:
        bg = "same/similar background vaipu tendency"
    else:
        bg = "mixed (spashtata takkuva)"
    dv = Counter()
    dv[DIR_SIGN[t7 % 4]] += 2
    dv[DIR_SIGN[P[l7]["sign"] % 4]] += 2
    dv[DIR_SIGN[P[K]["sign"] % 4]] += 1
    for n in occ + [l7]:
        if n in DIR_PLANET:
            dv[DIR_PLANET[n]] += 1
    ds = Counter()
    ds[DIST_Q[C.QUALITY[P[l7]["sign"]]]] += 2
    ds[DIST_Q[C.QUALITY[P[l7]["d9"]]]] += 1
    lv7 = C.SIGN_LORD[(P["Shukrudu"]["sign"] + 6) % 12]
    ds[DIST_Q[C.QUALITY[P[lv7]["sign"]]]] += 1.5
    ds[DIST_Q[C.QUALITY[P[lv7]["d9"]]]] += 0.75
    h7 = P[l7]["house"]
    if h7 in (9, 12):
        ds["far / abroad"] += 2
    elif h7 == 4:
        ds["near home"] += 1.5
    elif h7 in (1, 3):
        ds["near / known circle"] += 1
    if P["Rahuvu"]["house"] in (7, 12) or P["Rahuvu"]["sign"] == P[l7]["sign"]:
        ds["far / abroad"] += 1
    fr = []
    if P["Rahuvu"]["house"] == 7:
        fr.append("Rahuvu 7 lo")
    if h7 in (9, 12):
        fr.append(f"7va adhipati {h7} lo")
    if P[l12]["house"] == 7:
        fr.append("12va adhipati 7 lo")
    if P["Rahuvu"]["sign"] == P[l7]["sign"]:
        fr.append("Rahuvu 7va adhipati tho")
    if cw(ch, l12, l7):
        fr.append("12-7 adhipatula link")
    flab = "tendency" if len(fr) >= 3 else ("possible" if len(fr) == 2 else "not indicated")
    return {"themes": themes, "tone": tone, "age_hints": ages,
            "profession_4th": house_fields(ch, 4), "derived_houses": derived,
            "interests": interests(ch),
            "background": {"label": bg, "different": diff, "same": same,
                           "note": "chart cannot say which community/religion; neutral only"},
            "direction_votes": dict(dv.most_common()), "direction_top": dv.most_common(1)[0][0],
            "distance_votes": dict(ds.most_common()), "distance_top": ds.most_common(1)[0][0],
            "foreign": {"label": flab, "evidence": fr,
                        "note": "foreign-born partner OR living abroad together; chart can't tell which"},
            "presence_element": C.ELEMENT[t7]}


def meeting(ch):
    P, lag = ch["P"], ch["lag"]
    l7 = L(ch, 7)
    t7 = (lag + 6) % 12
    w, src = Counter(), {}

    def add(k, x, r):
        w[k] += x
        src.setdefault(k, []).append(r)
    h = P[l7]["house"]
    for k, x in MEET_HOUSE[h].items():
        add(k, x, f"7va adhipati {h} lo")
    comp = [n for n in C.ORDER if P[n]["sign"] == t7] + \
           [n for n in C.ORDER if n != l7 and P[n]["sign"] == P[l7]["sign"]]
    for n in comp:
        for k, x in MEET_PLANET[n].items():
            add(k, x, f"{n} 7/7va adhipati tho")
    for hh, chan, x in ((11, "friends_social", 1.5), (3, "online_messages", 1.0), (5, "education_romance", 1.0),
                        (9, "travel_distant", 0.75), (9, "family_elders", 0.75), (10, "workplace", 1.5),
                        (2, "family_elders", 1.0), (4, "family_elders", 1.0), (12, "abroad", 1.0),
                        (12, "online_messages", 0.5)):
        lo = L(ch, hh)
        c = cw(ch, lo, l7)
        if lo != l7 and c:
            add(chan, x * c, f"{hh}va adhipati - 7va adhipati link")
    return [{"channel": k, "score": round(v, 2), "why": src[k]} for k, v in w.most_common()]


def married_life(ch):
    P, lag = ch["P"], ch["lag"]
    l1, l2, l4, l6, l7, l8, l11 = (L(ch, h) for h in (1, 2, 4, 6, 7, 8, 11))
    K = ch["karaka"]
    t7 = (lag + 6) % 12
    keys = ("anyonyata_harmony", "prema_affection", "sambhashana", "kutumbam_in_laws",
            "arthikam_after_marriage", "bhagyam_after_marriage")
    D = {k: {"plus": [], "minus": []} for k in keys}

    def p(k, x):
        D[k]["plus"].append(x)

    def m(k, x):
        D[k]["minus"].append(x)
    r = C.house_from(P[l7]["sign"], P[l1]["sign"])
    if l1 == l7:
        pass
    elif r in (6, 8):
        m("anyonyata_harmony", f"lagnadhipati-7va adhipati {r} sthanam (6/8)")
    elif r not in (2, 12):
        p("anyonyata_harmony", f"lagnadhipati-7va adhipati {r} sthanam")
    if on_sign(ch, "Guruvu", t7):
        p("anyonyata_harmony", "Guru drishti/sthiti 7")
    for n in ("Shani", "Kujudu", "Rahuvu", "Ketuvu", "Ravi"):
        if P[n]["house"] == 7:
            m("anyonyata_harmony", f"{n} 7 lo")
    for g, lab in ((K, "karaka"), (l7, "7va adhipati")):
        dg = C.dignity(g, P[g]["d9"])
        if dg in ("Uchcha", "Swakshetram"):
            p("anyonyata_harmony", f"D9 {lab} {dg}")
        elif dg == "Neecha":
            m("anyonyata_harmony", f"D9 {lab} Neecha")
    if P[K]["strength"] >= 6:
        p("prema_affection", f"karaka {K} balamga")
    elif P[K]["strength"] < 3:
        m("prema_affection", f"karaka {K} balaheenam")
    if cw(ch, "Chandrudu", "Shukrudu"):
        p("prema_affection", "Chandra-Shukra sambandham")
    if on_sign(ch, "Shani", P["Shukrudu"]["sign"]):
        m("prema_affection", "Shani-Shukra: bhavalu vyaktam cheyyadam lo samyamanam")
    if P["Chandrudu"]["house"] in (8, 12):
        m("prema_affection", f"Chandrudu {P['Chandrudu']['house']} lo: bhavalu lopale")
    Bu = P["Budhudu"]
    if Bu["strength"] >= 6:
        p("sambhashana", "Budhudu balamga")
    elif Bu["strength"] < 3:
        m("sambhashana", "Budhudu balaheenam")
    if Bu.get("astangatvam"):
        m("sambhashana", "Budhudu astangatvam")
    if P[L(ch, 3)]["strength"] >= 6:
        p("sambhashana", "3va adhipati balamga")
    if any(P[n]["house"] in (1, 7) for n in ("Ketuvu",)):
        m("sambhashana", "Ketu 1/7: detachment pattern")
    if any(P[n]["house"] == 2 for n in ("Guruvu", "Shukrudu", "Budhudu")):
        p("kutumbam_in_laws", "2 lo shubhudu")
    if any(P[n]["house"] == 2 for n in ("Shani", "Kujudu", "Rahuvu", "Ketuvu")):
        m("kutumbam_in_laws", "2 lo papa graham")
    if P[l6]["house"] in (1, 4, 7, 10):
        m("kutumbam_in_laws", f"6va adhipati {P[l6]['house']} lo (attavari tho ghatana tendency) [M]")
    if P[l8]["dignity"] in GOOD_DIGS and P[l8]["house"] in (1, 4, 5, 7, 9, 10):
        p("kutumbam_in_laws", "8va adhipati balamga kendra/trikona")
    if any(P[n]["house"] == 8 for n in ("Shani", "Rahuvu")):
        m("kutumbam_in_laws", "Shani/Rahu 8 lo")
    bad = [g for g in dict.fromkeys([K, l7, l2, l1])
           if P[g]["house"] in C.DUSTHANA or C.dignity(g, P[g]["d9"]) == "Neecha"]
    if len(bad) >= 2:
        m("arthikam_after_marriage", "karaka/1/2/7 adhipatulu dusthanam/D9 neecha: " + ", ".join(bad) + " [C]")
    if P[l7]["house"] in (2, 11) or cw(ch, l7, l2) or cw(ch, l7, l11):
        p("arthikam_after_marriage", "7va adhipati 2/11 tho link")
    if P[l7]["house"] in (1, 2, 9, 11):
        p("bhagyam_after_marriage", f"7va adhipati {P[l7]['house']} lo")
    if P[l1]["house"] == 7:
        p("bhagyam_after_marriage", "lagnadhipati 7 lo")
    if P["Guruvu"]["house"] == 7:
        p("bhagyam_after_marriage", "Guru 7 lo")
    if P[l7]["house"] in C.DUSTHANA:
        m("bhagyam_after_marriage", f"7va adhipati {P[l7]['house']} lo")
    dims = {k: {"score": int(C.clamp(5 + len(v["plus"]) - len(v["minus"]), 0, 10)), **v}
            for k, v in D.items()}
    res = []
    if P[l7]["house"] in (9, 12):
        res.append(f"7va adhipati {P[l7]['house']} lo: puttina ooriki dooram/videsham")
    if P["Rahuvu"]["house"] in (4, 12):
        res.append(f"Rahuvu {P['Rahuvu']['house']} lo: dooram/videsham")
    if P[l4]["house"] == 12:
        res.append("4va adhipati 12 lo: illu dooram")
    if P[l7]["house"] == 4 or (P[l4]["house"] == 4 and P[l4]["strength"] >= 6):
        res.append("puttina ooriki daggara tendency")
    trig = []
    if ch["kuja"]["net_dosham"] or P["Kujudu"]["house"] in (2, 7, 8):
        trig.append("Kuja: kopam/vegam — matalu jagratta")
    if P["Shani"]["house"] == 7:
        trig.append("Shani 7: duty vs affection — samayam ivvandi")
    if any(P[n]["house"] in (1, 7) for n in C.NODES):
        trig.append("Rahu/Ketu 1-7: expectations vs reality — spashtamaina matalu")
    if l6 != l7 and P[l6]["sign"] == P[l7]["sign"]:
        trig.append("6va adhipati 7va adhipati tho: chinna vivaadalu — boundaries")
    if P["Ravi"]["house"] == 7 or P[l7].get("astangatvam"):
        trig.append("Ravi/astangatvam: ego, peddala jokyam — nirnayalu iddaru kalisi")
    return {"dimensions": dims, "residence": res or ["spashtamaina soochana ledu"],
            "conflict_triggers": trig}


def d9_info(ch):
    P = ch["P"]
    l7, K = L(ch, 7), ch["karaka"]
    out = {"d9_lagna": C.RASI[ch["lag9"]], "d9_sensitive": ch["d9_sensitive"],
           "karaka_d9": {"rasi": C.RASI[P[K]["d9"]], "dignity": C.dignity(K, P[K]["d9"])},
           "l7_d9": {"rasi": C.RASI[P[l7]["d9"]], "dignity": C.dignity(l7, P[l7]["d9"]),
                     "navamsa_lord": C.SIGN_LORD[P[l7]["d9"]]},
           "vargottama": [n for n in C.ORDER if P[n]["vargottamam"]]}
    if not ch["d9_sensitive"]:
        d7 = (ch["lag9"] + 6) % 12
        out["d9_7th"] = {"rasi": C.RASI[d7], "lord": C.SIGN_LORD[d7],
                         "occupants": [n for n in C.ORDER if P[n]["d9"] == d7]}
    return out


def vim_section(ch, a):
    yd = a.year_days
    mahas, bal = C.vim_mahas(ch["P"]["Chandrudu"]["lon"], ch["birth"], yd, 12)
    today = dt.datetime.strptime(a.today, "%Y-%m-%d")
    cur = next((m for m in mahas if m["start"] <= today < m["end"]), None)
    per_min = ch["moon_speed"] / 1440.0 / C.NAK_LEN
    return {"year_days": yd, "maha_dasas": [C.ser(m) for m in mahas[:10]],
            "current_chain": C.chain_at(mahas, today, yd),
            "antar_dasas_of_current_maha": [C.ser(x) for x in C.sub_periods(
                cur["lord"], cur["years"], cur["start"], yd)] if cur else [],
            "dasa_shift_days_per_birth_minute": round(C.DASHA_YEARS[mahas[0]["lord"]] * per_min * yd, 2)}


def natal_report(ch, a):
    today = dt.datetime.strptime(a.today, "%Y-%m-%d")
    age = round((today - ch["birth"]).days / 365.25, 2)
    if age < 18:
        return {"refused": f"native is {age} years old (under 18); marriage reading not produced"}
    P, lag = ch["P"], ch["lag"]
    l7 = L(ch, 7)
    return {
        "method": {"ayanamsa": "Lahiri", "houses": "whole sign", "node": a.node,
                   "node_aspects": a.node_aspects, "gender": ch["gender"], "karaka": ch["karaka"]},
        "age_now": age, "data_flags": data_flags(ch, a),
        "lagna": {"rasi": C.RASI[lag], "deg": C.dms(ch["asc"]), "sensitivity_minutes": ch["sens"]},
        "janma": {"rasi": P["Chandrudu"]["rasi"],
                  "nakshatra": f"{P['Chandrudu']['nakshatra']}-{P['Chandrudu']['pada']}"},
        "seventh": {"from_lagna": bhava(ch, 7), "from_chandra": bhava(ch, 7, ch["moon_sign"]),
                    "from_shukra": bhava(ch, 7, P["Shukrudu"]["sign"]),
                    "lord_detail": {"graha": l7, "house": P[l7]["house"], "rasi": P[l7]["rasi"],
                                    "dignity": P[l7]["dignity"], "strength": P[l7]["strength"],
                                    "astangatvam": P[l7].get("astangatvam"), "vakram": P[l7]["vakram"],
                                    "nakshatra": f"{P[l7]['nakshatra']}-{P[l7]['pada']}",
                                    "dispositor": C.SIGN_LORD[P[l7]["sign"]],
                                    "navamsa_lord": C.SIGN_LORD[P[l7]["d9"]]}},
        "karaka": {"graha": ch["karaka"], "rasi": P[ch["karaka"]]["rasi"],
                   "house": P[ch["karaka"]]["house"], "dignity": P[ch["karaka"]]["dignity"],
                   "strength": P[ch["karaka"]]["strength"],
                   "astangatvam": P[ch["karaka"]].get("astangatvam"),
                   "with": [x for x in C.ORDER if x != ch["karaka"]
                            and P[x]["sign"] == P[ch["karaka"]]["sign"]]},
        "promise": promise(ch),
        "marriage_type": marriage_type(ch),
        "portrait": portrait(ch),
        "meeting": meeting(ch),
        "married_life": married_life(ch),
        "kuja_dosham": ch["kuja"],
        "vivaha_saham": {"rasi": C.RASI[ch["saham_sign"]], "deg": C.dms(ch["saham_lon"])},
        "d9": d9_info(ch),
        "uttarayana_birth": ch["uttarayana"],
        "vimshottari": vim_section(ch, a),
    }


# ---------- timing ----------
def link_score(ch, n, ev, depth=0):
    P, lag, moon = ch["P"], ch["lag"], ch["moon_sign"]
    spec = EVENTS[ev]
    s, why = 0.0, []
    own = C.owned_houses(n, lag) if n in C.SEVEN else []
    h = P[n]["house"]
    for i, b in enumerate(spec["pos"]):
        w = 1.0 if i == 0 else 0.6
        bs = (lag + b - 1) % 12
        if b in own:
            s += 2 * w
            why.append(f"owns {b}")
        if h == b:
            s += 2 * w
            why.append(f"in {b}")
        elif C.aspects(n, P[n]["sign"], bs):
            s += 1 * w
            why.append(f"drishti on {b}")
        lb = C.lord_of(b, lag)
        if lb != n and P[lb]["sign"] == P[n]["sign"]:
            s += 1 * w
            why.append(f"with {b}va adhipati")
    nl = P[n]["nak_lord"]
    if nl != n:
        nl_own = C.owned_houses(nl, lag) if nl in C.SEVEN else []
        if any(b in nl_own or P[nl]["house"] == b for b in spec["pos"]):
            s += 0.5
            why.append(f"nakshatra lord {nl} linked")
    for b in spec["moon"]:
        ms = (moon + b - 1) % 12
        if P[n]["sign"] == ms or (n in C.SEVEN and C.SIGN_LORD[ms] == n):
            s += 0.6
            why.append(f"{b}va from Chandra")
    kar = {(ch["karaka"] if k == "_K" else k): v for k, v in spec["karaka"].items()}
    if kar.get(n):
        s += 1.5 * kar[n]
        why.append(f"karaka ({kar[n]})")
    if ev in ("marriage", "meet"):
        l7 = C.lord_of(7, lag)
        if n == C.SIGN_LORD[P[l7]["d9"]]:
            s += 1.0
            why.append("7va adhipati navamsa adhipati")
        if n == C.SIGN_LORD[P[l7]["sign"]] and n != l7:
            s += 0.75
            why.append("7va adhipati dispositor")
        v7 = (P["Shukrudu"]["sign"] + 6) % 12
        if P[n]["sign"] == v7 or (n in C.SEVEN and C.SIGN_LORD[v7] == n):
            s += 0.5
            why.append("Shukruni nunchi 7")
        if not ch["d9_sensitive"]:
            d7 = (ch["lag9"] + 6) % 12
            if n == C.SIGN_LORD[ch["lag9"]]:
                s += 0.75
                why.append("D9 lagna adhipati")
            if n == C.SIGN_LORD[d7]:
                s += 0.75
                why.append("D9 7va adhipati")
            if P[n]["d9"] in (ch["lag9"], d7):
                s += 0.5
                why.append("D9 1/7 lo")
    if n in C.SEVEN and ev not in ("love_path", "family_path"):
        dg = C.dignity(n, P[n]["d9"])
        if ev == "obstacle":
            if dg == "Neecha":
                s += 0.3
                why.append("D9 Neecha")
        elif dg in ("Uchcha", "Swakshetram"):
            s += 0.5
            why.append(f"D9 {dg}")
        elif dg == "Neecha":
            s -= 0.5
            why.append("D9 Neecha")
    for b in spec["neg"]:
        if b in own or h == b:
            s -= 1.0
            why.append(f"linked to {b} (against)")
    if n in C.NODES and depth == 0:
        disp = C.SIGN_LORD[P[n]["sign"]]
        ds, _ = link_score(ch, disp, ev, 1)
        s += 0.6 * ds
        why.append(f"dispositor {disp}")
    m = 0.7 + 0.06 * C.clamp(P[n]["strength"], 0, 10)
    return s * m, why


def link_norm(ch, n, ev):
    raw, why = link_score(ch, n, ev)
    return {"score": round(C.clamp(raw / 6.0, 0, 1), 3), "raw": round(raw, 2), "why": why}


def rel(ch, a, b):
    if a == b:
        return 1.0
    P = ch["P"]
    h = C.house_from(P[b]["sign"], P[a]["sign"])
    f = 1.1 if h in (1, 4, 5, 7, 9, 10) else (1.0 if h in (2, 3, 11) else 0.85)
    if a in C.SEVEN and b in C.SEVEN:
        if b in C.FRIENDS[a]:
            f += 0.05
        elif b in C.ENEMIES[a]:
            f -= 0.05
    return f


def has_vedha(S, moon, vedha_house, mover):
    vs = (moon + vedha_house - 1) % 12
    for n, s in S.items():
        if n in ("Chandrudu", mover) or n in C.NODES:
            continue
        if {mover, n} == {"Ravi", "Shani"}:
            continue
        if s == vs:
            return n
    return None


def ephem_days(t0, t1):
    out, t = [], t0
    while t <= t1:
        pos = C.positions(C.jd_noon_ist(t))
        out.append({"date": t, "pos": pos, "S": {n: C.sign_of(pos[n][0]) for n in C.ORDER},
                    "vakri": {n: pos[n][1] < 0 for n in ("Guruvu", "Shani")}})
        t += dt.timedelta(days=1)
    return out


def gochara_m(ch, day, ev):
    S, pos = day["S"], day["pos"]
    P, lag, moon, av = ch["P"], ch["lag"], ch["moon_sign"], ch["av"]
    K = ch["karaka"]
    t1, t5, t7 = lag, (lag + 4) % 12, (lag + 6) % 12
    m5, m7 = (moon + 4) % 12, (moon + 6) % 12
    l1s = P[C.lord_of(1, lag)]["sign"]
    l7 = C.lord_of(7, lag)
    l7s, l7n = P[l7]["sign"], P[l7]["d9"]
    m7ls = P[C.SIGN_LORD[m7]]["sign"]
    ks, saham = P[K]["sign"], ch["saham_sign"]
    sc, risk, tags, unmod = 0.0, 0.0, [], False

    def on(g, x):
        return S[g] == x or C.aspects(g, S[g], x)
    g = S["Guruvu"]
    gm = C.house_from(g, moon)
    if gm in GURU_GOOD:
        v = has_vedha(S, moon, GURU_GOOD[gm], "Guruvu")
        sc += 0.07 if v else 0.18
        tags.append(f"Guruvu {gm}va from Chandra" + (f" - vedha ({v})" if v else " (shubham)"))
    elif gm in (8, 12):
        sc -= 0.04
        risk += 0.06
        tags.append(f"Guruvu {gm}va from Chandra (pratikulam)")
    if on("Guruvu", t7):
        sc += 0.12
        tags.append("Guru on/drishti 7va bhavam")
    if on("Guruvu", l7s):
        sc += 0.10
        tags.append("Guru on/drishti 7va adhipati rasi")
    if on("Guruvu", m7) or on("Guruvu", m7ls):
        sc += 0.05
        tags.append("Guru on 7va from Chandra")
    if on("Guruvu", ks):
        sc += 0.08
        tags.append(f"Guru on karaka {K}")
    if on("Guruvu", t1) or on("Guruvu", l1s):
        sc += 0.04
        tags.append("Guru on Lagnam/lagnadhipati")
    if C.house_from(g, l7s) in (1, 5, 9) or C.house_from(g, l7n) in (1, 5, 9):
        sc += 0.05
        tags.append("Guru trikonam lo 7va adhipati rasi/navamsa nunchi [C]")
    if on("Guruvu", saham):
        sc += 0.06
        tags.append("Guru on Vivaha Saham")
    if ev in ("meet", "romance_past") and (on("Guruvu", t5) or on("Guruvu", m5)):
        sc += 0.08
        tags.append("Guru on 5va bhavam")
    gb = av["bav"]["Guruvu"][g]
    sc += 0.05 if gb >= 5 else (0.02 if gb == 4 else -0.03)
    if C.kakshya(pos["Guruvu"][0]) in av["contrib"]["Guruvu"][g]:
        sc += 0.02
    s = S["Shani"]
    sm = C.house_from(s, moon)
    soft = ch["shani_fb"] or s in C.OWN["Shani"] or s == C.EXALT["Shani"] or av["bav"]["Shani"][s] >= 4
    if sm in SHANI_GOOD:
        v = has_vedha(S, moon, SHANI_GOOD[sm], "Shani")
        sc += 0.02 if v else 0.06
    if sm in PHASES:
        pen = PHASE_PEN[sm] / (2 if soft else 1)
        sc -= pen
        risk += pen * 2
        unmod = not soft
        tags.append(f"Shani {PHASES[sm]}" + (" (moderated)" if soft else ""))
    g7 = on("Guruvu", t7) or on("Guruvu", l7s)
    s7 = on("Shani", t7) or on("Shani", l7s)
    if s7:
        tags.append("Shani on 7/7va adhipati (formalisation)")
        if ev == "marriage":
            sc += 0.05
        if ev == "obstacle" and not soft:
            risk += 0.05
    if g7 and s7:
        sc += 0.15 if ev == "marriage" else 0.06
        tags.append("Guru-Shani joint influence: 7/7va adhipati (Lagna nunchi) [M]")
    if (on("Guruvu", m7) or on("Guruvu", m7ls)) and (on("Shani", m7) or on("Shani", m7ls)):
        sc += 0.07 if ev == "marriage" else 0.03
        tags.append("Guru-Shani joint: 7va from Chandra [M]")
    if S["Rahuvu"] in (t7, t1, ks) or (ev != "marriage" and S["Rahuvu"] == t5):
        sc += 0.05
        tags.append("Rahu on 7/Lagna/karaka (trigger, unconventional)")
    if S["Ketuvu"] in (t7, ks):
        sc -= 0.05
        risk += 0.15
        tags.append("Ketu on 7/karaka (aalasyam/detachment)")
    if not ch["d9_sensitive"]:
        d9l = ch["lag9"]
        d9ls = P[C.SIGN_LORD[d9l]]["sign"]
        if any(on(x, y) for x in ("Guruvu", "Shani") for y in (d9l, d9ls)):
            sc += 0.03
            tags.append("Guru/Shani on D9 lagna/adhipati")
    sv = S["Shukrudu"]
    svm = C.house_from(sv, moon)
    shukra_ok = (sv in (t7, l7s, ks, saham)
                 or (svm in SHUKRA_GOOD and not has_vedha(S, moon, SHUKRA_GOOD[svm], "Shukrudu")))
    rv = S["Ravi"]
    ravi_ok = ((C.house_from(rv, lag) in (1, 5, 7, 9) and on("Guruvu", rv))
               or (C.house_from(rv, ch["ravi_target_nav"]) in (1, 5, 9) and on("Guruvu", rv)))
    kuja_on = on("Kujudu", t7) or on("Kujudu", l7s)
    return {"score": C.clamp(sc, 0, 1), "risk": C.clamp(risk, 0, 1), "tags": tags, "unmod": unmod,
            "shukra_ok": shukra_ok, "ravi_ok": ravi_ok, "kuja_on": kuja_on}


def scan_event(ch, rows, eph, ev):
    Lc = {n: link_norm(ch, n, ev) for n in C.ORDER}
    days, i = [], 0
    for e in eph:
        t = e["date"]
        while i < len(rows) - 1 and rows[i]["pd"]["end"] <= t:
            i += 1
        r = rows[i]
        md, ad, pd = r["md"]["lord"], r["ad"]["lord"], r["pd"]["lord"]
        ds = C.clamp(0.25 * Lc[md]["score"] + 0.35 * Lc[ad]["score"] * rel(ch, md, ad)
                     + 0.40 * Lc[pd]["score"] * rel(ch, ad, pd), 0, 1)
        g = gochara_m(ch, e, ev)
        gv = g["risk"] if ev == "obstacle" else g["score"]
        days.append({"date": t, "row": i, "dasa": ds, "goch": gv, "comb": 0.6 * ds + 0.4 * gv,
                     "tags": g["tags"], "unmod": g["unmod"], "shukra_ok": g["shukra_ok"],
                     "ravi_ok": g["ravi_ok"], "kuja_on": g["kuja_on"]})
    return days, Lc


def band(x):
    return ("balamga" if x >= 0.62 else "madhyamam" if x >= 0.50
            else "mixed" if x >= 0.40 else "balaheenam")


def percentile(vals, q):
    v = sorted(vals)
    return v[int(q * (len(v) - 1))] if v else 0.0


def date_ranges(dates):
    out = []
    for d in dates:
        if out and (d - out[-1][1]).days <= 1:
            out[-1][1] = d
        else:
            out.append([d, d])
    return [f"{C.iso(a)} -> {C.iso(b)}" for a, b in out]


def find_runs(days, thr, need_dasa, min_len=14, gap=21):
    runs = []
    for i, d in enumerate(days):
        if d["comb"] >= thr and d["dasa"] >= need_dasa:
            if runs and i - runs[-1][1] <= gap:
                runs[-1][1] = i
            else:
                runs.append([i, i])
    return [r for r in runs if r[1] - r[0] + 1 >= min_len]


def describe(rows, days, run, ev, Lc, yd):
    s, e = run
    seg = days[s:e + 1]
    vals = [d["comb"] for d in seg]
    mx, mean = max(vals), sum(vals) / len(vals)
    am = s + vals.index(mx)
    ps, pe = am, am
    while ps > s and days[ps - 1]["comb"] >= mx - 0.03:
        ps -= 1
    while pe < e and days[pe + 1]["comb"] >= mx - 0.03:
        pe += 1
    chains = []
    for d in seg:
        r = rows[d["row"]]
        lab = f'{r["md"]["lord"]}-{r["ad"]["lord"]}-{r["pd"]["lord"]}'
        if chains and chains[-1]["dasa"] == lab:
            chains[-1]["to"] = C.iso(d["date"])
        else:
            chains.append({"dasa": lab, "from": C.iso(d["date"]), "to": C.iso(d["date"]),
                           "pd_full": f'{C.iso(r["pd"]["start"])} -> {C.iso(r["pd"]["end"])}'})
    cnt = Counter(t for d in seg for t in d["tags"])
    pr = rows[days[am]["row"]]
    pk0, pk1 = days[ps]["date"], days[pe]["date"] + dt.timedelta(days=1)
    sds = C.sub_periods(pr["pd"]["lord"], pr["pd"]["years"], pr["pd"]["start"], yd)
    sook = [{"lord": x["lord"], "from": C.iso(x["start"]), "to": C.iso(x["end"]),
             "link": Lc[x["lord"]]["score"]} for x in sds if x["end"] > pk0 and x["start"] < pk1]
    dmean = sum(d["dasa"] for d in seg) / len(seg)
    gmean = sum(d["goch"] for d in seg) / len(seg)
    out = {"from": C.iso(days[s]["date"]), "to": C.iso(days[e]["date"]),
           "mean": round(mean, 3), "max": round(mx, 3), "band": band(mean),
           "peak": f"{C.iso(days[ps]['date'])} -> {C.iso(days[pe]['date'])}",
           "peak_lords": {"md": pr["md"]["lord"], "ad": pr["ad"]["lord"], "pd": pr["pd"]["lord"]},
           "dasa_chains": chains,
           "common_gochara": [t for t, c in cnt.most_common() if c >= 0.3 * len(seg)],
           "peak_gochara": days[am]["tags"],
           "sookshma_in_peak": sook, "sookshma_best": [x for x in sook if x["link"] >= 0.5],
           "ravi_months_in_peak": date_ranges([d["date"] for d in days[ps:pe + 1] if d["ravi_ok"]]),
           "shukra_months_in_peak": date_ranges([d["date"] for d in days[ps:pe + 1] if d["shukra_ok"]]),
           "kuja_stretch_in_peak": date_ranges([d["date"] for d in days[ps:pe + 1] if d["kuja_on"]]),
           "dasa_mean": round(dmean, 3), "gochara_mean": round(gmean, 3)}
    if ev != "obstacle":
        unmod = sum(1 for d in seg if d["unmod"]) / len(seg)
        out["f4_hint"] = "support" if dmean >= 0.55 else ("contradiction" if dmean < 0.35 else "neutral")
        out["f5_hint"] = ("contradiction" if unmod > 0.5 or gmean < 0.30
                          else "support" if gmean >= 0.50 else "neutral")
    return out


def pd_table(rows, days):
    by = {}
    for d in days:
        by.setdefault(d["row"], []).append(d)
    out = []
    for i, r in enumerate(rows):
        ds = by.get(i)
        if not ds:
            continue

        def avg(k):
            return round(sum(x[k] for x in ds) / len(ds), 3)
        sandhi = []
        if abs((r["pd"]["start"] - r["ad"]["start"]).days) < 1:
            sandhi.append("AD arambham (sandhi)")
        if abs((r["ad"]["end"] - r["pd"]["end"]).days) < 1:
            sandhi.append("AD mugimpu (sandhi)")
        out.append({"dasa": f'{r["md"]["lord"]}-{r["ad"]["lord"]}-{r["pd"]["lord"]}',
                    "from": C.iso(r["pd"]["start"]), "to": C.iso(r["pd"]["end"]),
                    "dasa_score": avg("dasa"), "gochara_avg": avg("goch"),
                    "combined": avg("comb"), "band": band(avg("comb")), "sandhi": sandhi})
    return out


def windows_for(ch, rows, eph, ev, thr_base, q, need, yd, min_len=14):
    days, Lc = scan_event(ch, rows, eph, ev)
    thr = max(thr_base, percentile([d["comb"] for d in days], q))
    runs = find_runs(days, thr, need, min_len=min_len)
    wins = [describe(rows, days, r, ev, Lc, yd) for r in runs]
    return days, Lc, thr, wins


def timing_report(ch, a):
    yd = a.year_days
    today = dt.datetime.strptime(a.today, "%Y-%m-%d")
    if (today - ch["birth"]).days / 365.25 < 18:
        return {"refused": "native is under 18; marriage timing not produced"}
    min_age = a.min_age if a.min_age else MIN_AGE[ch["gender"]]
    legal = add_years(ch["birth"], min_age)
    t0 = dt.datetime.strptime(a.from_, "%Y-%m-%d")
    t1 = t0 + dt.timedelta(days=int(365.25 * a.years))
    clipped = t0 < legal
    t0 = max(t0, legal)
    if t1 <= t0:
        return {"error": f"range lies before the legal minimum age ({min_age}) date {C.iso(legal)}"}
    mahas, _ = C.vim_mahas(ch["P"]["Chandrudu"]["lon"], ch["birth"], yd, 12)
    rows = C.flatten_pd(mahas, t0, t1, yd)
    eph = ephem_days(t0, t1)
    ingress, prev = [], {}
    for e in eph:
        for g in ("Guruvu", "Shani", "Rahuvu"):
            s = e["S"][g]
            if g in prev and s != prev[g]:
                ingress.append({"graha": g, "date": C.iso(e["date"]), "enters": C.RASI[s],
                                "vakri": e["vakri"].get(g, True)})
            prev[g] = s
    per_min = ch["moon_speed"] / 1440.0 / C.NAK_LEN
    out = {"range": {"from": C.iso(t0), "to": C.iso(t1)}, "legal_min_age": min_age,
           "clipped_to_legal_age": clipped, "chain_at_start": C.chain_at(mahas, t0, yd),
           "dasa_shift_days_per_birth_minute": round(C.DASHA_YEARS[mahas[0]["lord"]] * per_min * yd, 2),
           "data_flags": data_flags(ch, a), "ingresses": ingress,
           "vivaha_saham": {"rasi": C.RASI[ch["saham_sign"]], "deg": C.dms(ch["saham_lon"])},
           "events": {}}
    events = ["meet", "marriage"] if a.event == "all" else [a.event]
    LOVE = {n: link_norm(ch, n, "love_path") for n in C.ORDER}
    FAM = {n: link_norm(ch, n, "family_path") for n in C.ORDER}
    for ev in events:
        if ev == "obstacle":
            continue
        days, Lc, thr, wins = windows_for(ch, rows, eph, ev, a.threshold, 0.75, 0.45, yd)
        for w in wins:
            lords = [w["peak_lords"]["ad"], w["peak_lords"]["pd"]]
            lp = sum(LOVE[n]["score"] for n in lords) / 2
            fp = sum(FAM[n]["score"] for n in lords) / 2
            w["type_lean"] = {"love_path": round(lp, 3), "family_path": round(fp, 3),
                              "lean": ("love-leaning" if lp - fp > 0.1 else
                                       "family-leaning" if fp - lp > 0.1 else "balanced")}
        top = sorted(wins, key=lambda w: -w["mean"])[:8]
        strong = [w for w in sorted(wins, key=lambda w: w["from"]) if w["band"] in ("balamga", "madhyamam")]
        out["events"][ev] = {"label": EVENTS[ev]["label"], "threshold_used": round(thr, 3),
                             "link_scores": Lc, "windows": sorted(top, key=lambda w: w["from"]),
                             "first_strong_window": strong[0] if strong else None,
                             "pd_table": pd_table(rows, days)}
    _, _, _, owins = windows_for(ch, rows, eph, "obstacle", 0.45, 0.80, 0.40, yd, min_len=21)
    out["obstacle_windows"] = owins[:6]
    adult = add_years(ch["birth"], 18)
    pend = min(today, t0)
    past_wins, past_lords = [], set()
    if (pend - adult).days > 30:
        prow = C.flatten_pd(mahas, adult, pend, yd)
        peph = ephem_days(adult, pend)
        _, _, _, past_wins = windows_for(ch, prow, peph, "romance_past", 0.50, 0.75, 0.45, yd)
        for w in past_wins:
            for c in w["dasa_chains"]:
                _, ad, pd = c["dasa"].split("-")
                past_lords |= {ad, pd}
    out["past_romance_windows"] = past_wins[:8]
    P = ch["P"]
    l5, l7 = L(ch, 5), L(ch, 7)
    if "marriage" in out["events"]:
        for w in out["events"]["marriage"]["windows"]:
            lords = {w["peak_lords"]["ad"], w["peak_lords"]["pd"]}
            ov = sorted(lords & past_lords)
            sig = []
            if ov:
                sig.append(f"gatha prema windows lo active ayina {ov} malli active")
            if cw(ch, l5, l7):
                sig.append("5-7 adhipatula link")
            if P["Shukrudu"]["vakram"] or P[l7]["vakram"]:
                sig.append("Shukra/7va adhipati vakram (punaravrutti)")
            if any(P[n]["house"] in (5, 11) for n in C.NODES):
                sig.append("Rahu/Ketu 5-11 aksham")
            tend = ("punaravrutti avakasam" if ov and len(sig) >= 2
                    else "kotha vyakti vaipu" if not ov else "mixed")
            w["revival"] = {"overlap_lords": ov, "signals": sig, "tendency": tend,
                            "note": "chart cannot confirm it is the same person"}
    return out


# ---------- selftest ----------
def selftest():
    ns = argparse.Namespace(date="1999-07-23", time="11:08:00", tz=5.5, lat=16.5062, lon=80.648,
                            node="mean", node_aspects="7", year_days=365.25, gender="male",
                            today="2026-11-20")
    ch = build_chart(ns)
    P = ch["P"]
    checks, info = [], {}

    def ok(name, cond, got):
        checks.append({"check": name, "pass": bool(cond), "got": got})
    ok("Lagna Kanya ~21°15'", ch["lag"] == 5 and abs(ch["asc"] % 30 - 21.248) < 0.1,
       f"{C.RASI[ch['lag']]} {C.dms(ch['asc'])}")
    ok("Chandrudu Anuradha-2", P["Chandrudu"]["nakshatra"] == "Anuradha" and P["Chandrudu"]["pada"] == 2,
       P["Chandrudu"]["deg"])
    l7 = L(ch, 7)
    ok("7va adhipati Guruvu 8 lo, astangatvam ledu", l7 == "Guruvu" and P[l7]["house"] == 8
       and not P[l7].get("astangatvam"), f"{l7} {P[l7]['house']} combust={P[l7].get('astangatvam')}")
    occ = sorted(n for n in C.ORDER if P[n]["house"] == 7)
    ok("7 lo grahalu levu", occ == [], occ)
    ok("Vivaha Saham Karkatakam ~21°12'", ch["saham_sign"] == 3 and abs(ch["saham_lon"] % 30 - 21.20) < 0.3,
       f"{C.RASI[ch['saham_sign']]} {C.dms(ch['saham_lon'])}")
    k = ch["kuja"]
    ok("Kuja: Lagnam (2) & Chandra (12) nunchi sthiti, raddu; Shukra nunchi ledu, net False",
       k["Lagnam"]["dosha_sthiti"] and not k["Lagnam"]["net"] and k["Chandrudu"]["dosha_sthiti"]
       and not k["Chandrudu"]["net"] and not k["Shukrudu"]["dosha_sthiti"] and not k["net_dosham"], k)
    pt = portrait(ch)
    ok("Direction top = East", pt["direction_top"] == "East", pt["direction_votes"])
    ok("Dakshinayana birth (Ravi Karkatakam)", ch["uttarayana"] is False, ch["uttarayana"])
    ok("Legal-age date (male 21) 2020-07-23", C.iso(add_years(ch["birth"], 21)) == "2020-07-23",
       C.iso(add_years(ch["birth"], 21)))
    mahas, _ = C.vim_mahas(P["Chandrudu"]["lon"], ch["birth"], 365.25, 12)
    bu = next(x for x in mahas if x["lord"] == "Budhudu")
    rh = next(x for x in C.sub_periods("Budhudu", 17, bu["start"], 365.25) if x["lord"] == "Shani")
    ok("Budha-Shani AD ~2026-11-08 -> ~2029-07-18",
       abs((rh["start"] - dt.datetime(2026, 11, 8)).days) <= 3
       and abs((rh["end"] - dt.datetime(2029, 7, 18)).days) <= 3,
       f"{C.iso(rh['start'])} -> {C.iso(rh['end'])}")
    info["d9_lagna_minutes"] = ch["sens"]["d9_lagna"]
    info["d9_sensitive"] = ch["d9_sensitive"]
    mt = marriage_type(ch)
    info["marriage_type"] = {k2: mt[k2] for k2 in ("category", "love_score", "arranged_score", "opposition")}
    print(json.dumps({"all_pass": all(c["pass"] for c in checks), "checks": checks, "info": info},
                     indent=2, ensure_ascii=False, default=str))


# ---------- CLI ----------
def main():
    base = argparse.ArgumentParser(add_help=False)
    base.add_argument("--date", required=True)
    base.add_argument("--time", required=True)
    base.add_argument("--tz", type=float, required=True)
    base.add_argument("--lat", type=float, required=True)
    base.add_argument("--lon", type=float, required=True)
    base.add_argument("--gender", choices=["male", "female", "other"], required=True)
    base.add_argument("--node", choices=["mean", "true"], default="mean")
    base.add_argument("--node-aspects", dest="node_aspects", choices=["7", "579"], default="7")
    base.add_argument("--year-days", dest="year_days", type=float, default=365.25)
    base.add_argument("--today", default=dt.date.today().isoformat())
    ap = argparse.ArgumentParser(description="Andhra Parashari /marriage calculator")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("natal", parents=[base])
    pt = sub.add_parser("timing", parents=[base])
    pt.add_argument("--event", choices=["meet", "marriage", "all"], default="all")
    pt.add_argument("--from", dest="from_", default=dt.date.today().isoformat())
    pt.add_argument("--years", type=float, default=6.0)
    pt.add_argument("--threshold", type=float, default=0.50)
    pt.add_argument("--min-age", dest="min_age", type=int, default=None,
                    help="legal minimum marriage age (default 21 male / 18 female/other)")
    sub.add_parser("selftest")
    a = ap.parse_args()
    if a.cmd == "selftest":
        selftest()
        return
    ch = build_chart(a)
    res = natal_report(ch, a) if a.cmd == "natal" else timing_report(ch, a)
    print(json.dumps(res, indent=2, ensure_ascii=False, default=str))


if __name__ == "__main__":
    main()