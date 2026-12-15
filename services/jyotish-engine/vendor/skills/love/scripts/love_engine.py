#!/usr/bin/env python3
"""
love_engine.py - calculator for the /love sub-skill of andhra-jyotisham.

  natal    : love-life promise - 5/7/11/12/8 from Lagna & Chandra, Shukra/Kuja/
             Chandra condition, love yogas, 7 relationship-strength dimensions,
             pattern tags, D9 sustenance, Ashtakavarga, Vimshottari
  timing   : day-by-day Vimshottari (MD/AD/PD) x gochara scan, never before the
             native's 18th birthday -> romance / deepening / commitment / healing
             windows, optional intimacy windows, breakup jagratta windows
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

ADULT_AGE = 18
EVENTS = {
    "romance": {"pos": [5, 7, 11, 3], "neg": [6, 8], "moon": [5, 7],
                "karaka": {"Shukrudu": 1.0, "Chandrudu": 0.5, "Rahuvu": 0.3},
                "label": "kotha aakarshana / prema arambham"},
    "deepening": {"pos": [5, 4, 11, 7], "neg": [6, 8, 12], "moon": [5, 4],
                  "karaka": {"Shukrudu": 0.8, "Chandrudu": 0.8},
                  "label": "bandham balapadatam (emotional deepening)"},
    "intimacy": {"pos": [12, 7, 5, 8], "neg": [6], "moon": [7, 12],
                 "karaka": {"Shukrudu": 1.0, "Kujudu": 0.75},
                 "label": "sannihityam / physical closeness (tendency, adults only)"},
    "commitment": {"pos": [7, 5, 11, 2], "neg": [6, 8, 12], "moon": [7],
                   "karaka": {"Shukrudu": 0.8, "Guruvu": 0.5, "Shani": 0.3},
                   "label": "commitment / bandhaniki peru"},
    "healing": {"pos": [4, 9, 5, 11], "neg": [8, 12], "moon": [4, 9],
                "karaka": {"Guruvu": 0.8, "Chandrudu": 0.5},
                "label": "manasu kudutapadatam / recovery"},
    "breakup": {"pos": [6, 8, 12], "neg": [5, 11], "moon": [6, 8, 12],
                "karaka": {"Ketuvu": 0.6, "Shani": 0.4},
                "label": "godavalu / dooram / vidipovadam (jagratta)"},
}
GURU_GOOD = {2: 12, 5: 4, 7: 3, 9: 10, 11: 8}
SHANI_GOOD = {3: 12, 6: 9, 11: 5}
SHUKRA_GOOD = {1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 11: 3, 12: 6}
PHASES = {12: "Elinati-1", 1: "Elinati-2 (peak)", 2: "Elinati-3", 4: "Ardhashtama", 8: "Ashtama"}
PHASE_PEN = {12: 0.10, 1: 0.15, 2: 0.10, 4: 0.10, 8: 0.15}
FIXED, DUAL, WATER = (1, 4, 7, 10), (2, 5, 8, 11), (3, 7, 11)
POSITIVE_DIGS = ("Uchcha", "Moolatrikonam", "Swakshetram")


# ---------- chart ----------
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
    ch = {"birth": birth, "asc": asc, "lag": lag, "P": P,
          "moon_sign": P["Chandrudu"]["sign"], "lag9": C.d9_sign(asc),
          "moon_speed": raw["Chandrudu"][1]}
    ch["sens"] = {"d1_lagna": C.minutes_to_boundary(jd, a.lat, a.lon, 30.0),
                  "d9_lagna": C.minutes_to_boundary(jd, a.lat, a.lon, 30.0 / 9.0)}
    ch["d9_sensitive"] = min(ch["sens"]["d9_lagna"].values()) < 5
    for n in C.ORDER:
        P[n]["strength"] = C.strength(n, ch)
    ch["av"] = C.ashtakavarga(ch)
    ch["shani_fb"] = bool(set(C.owned_houses("Shani", lag)) & {1, 5, 9})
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
        return f"{a} drishti on {b} (one-way, weaker)"
    if ba:
        return f"{b} drishti on {a} (one-way, weaker)"
    return None


def conn(ch, a, b):
    return connection(ch, a, b) if a != b else None


def on_sign(ch, g, s):
    P = ch["P"]
    return P[g]["sign"] == s or C.aspects(g, P[g]["sign"], s)


def adult_from(birth):
    try:
        return birth.replace(year=birth.year + ADULT_AGE)
    except ValueError:  # 29 Feb
        return birth.replace(year=birth.year + ADULT_AGE, day=28)


def age_years(birth, when):
    return round((when - birth).days / 365.25, 2)


def paksha(ch):
    P = ch["P"]
    e = (P["Chandrudu"]["lon"] - P["Ravi"]["lon"]) % 360
    return (e if e <= 180 else 360 - e) / 180.0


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
        f.append("D9 lagna changes within 5 min: use D9 signs only")
    mn = ch["P"]["Chandrudu"]["lon"] % C.NAK_LEN
    if mn < 0.6 or C.NAK_LEN - mn < 0.6:
        f.append("Moon within 0.6° of nakshatra edge: dasa-timing items capped at 50")
    return f


def snote(ch, grahas):
    P = ch["P"]
    return "; ".join(f"{g}: {P[g]['dignity']}, {P[g]['house']}va bhavam"
                     + (", astangatvam" if P[g].get("astangatvam") else "")
                     + f", strength {P[g]['strength']}" for g in grahas if g in P)


# ---------- natal ----------
def bhava(ch, h, ref):
    P, av = ch["P"], ch["av"]
    s = (ref + h - 1) % 12
    lord = C.SIGN_LORD[s]
    lp = P[lord]
    occ = [n for n in C.ORDER if P[n]["sign"] == s]
    asp = [n for n in C.ORDER if n not in occ and C.aspects(n, P[n]["sign"], s)]
    return {"rasi": C.RASI[s], "lord": lord,
            "lord_house_from_ref": C.house_from(lp["sign"], ref),
            "lord_house_from_lagna": lp["house"], "lord_dignity": lp["dignity"],
            "lord_combust": lp.get("astangatvam", False), "lord_strength": lp["strength"],
            "lord_d9": C.RASI[lp["d9"]], "lord_d9_dignity": C.dignity(lord, lp["d9"]),
            "occupants": occ, "aspected_by": asp, "sav": av["sav"][s],
            "nature": {"element": C.ELEMENT[s], "quality": C.QUALITY[s]}}


def karaka(ch, n):
    P = ch["P"]
    p = P[n]
    return {"rasi": p["rasi"], "deg": p["deg"], "house": p["house"], "dignity": p["dignity"],
            "strength": p["strength"], "astangatvam": p.get("astangatvam"),
            "nakshatra": f"{p['nakshatra']}-{p['pada']}", "nak_lord": p["nak_lord"],
            "owns": C.owned_houses(n, ch["lag"]) if n in C.SEVEN else [],
            "with": [x for x in C.ORDER if x != n and P[x]["sign"] == p["sign"]],
            "aspected_by": [x for x in C.ORDER if x != n and P[x]["sign"] != p["sign"]
                            and C.aspects(x, P[x]["sign"], p["sign"])],
            "d9": C.RASI[p["d9"]],
            "d9_dignity": C.dignity(n, p["d9"]) if n in C.SEVEN else "n/a",
            "vargottamam": p["vargottamam"]}


def love_yogas(ch):
    P = ch["P"]
    l5, l6, l7, l8, l9, l11, l12 = (L(ch, h) for h in (5, 6, 7, 8, 9, 11, 12))
    t5 = (ch["lag"] + 4) % 12
    t7 = (ch["lag"] + 6) % 12
    Sk = P["Shukrudu"]
    Y = []

    def add(name, grahas, basis, effect):
        Y.append({"yoga": name, "grahas": grahas, "basis": basis, "effect": effect,
                  "note": snote(ch, grahas)})

    def pair(a, b, name, effect):
        c = conn(ch, a, b)
        if c:
            add(name, [a, b], c, effect)
    pair(l5, l7, "Prema-Kalatra sambandham (5-7 adhipatulu)", "prema → commitment tendency")
    if P[l5]["house"] == 7:
        add("5va adhipati 7 lo", [l5], "sthiti", "prema → commitment tendency")
    if P[l7]["house"] == 5:
        add("7va adhipati 5 lo", [l7], "sthiti", "partner through romance")
    pair("Shukrudu", "Kujudu", "Shukra-Kuja sambandham", "tivra aakarshana, passion; quick fights")
    pair("Chandrudu", "Shukrudu", "Chandra-Shukra sambandham", "romantic sensitivity, emotional bonding")
    pair("Chandrudu", "Kujudu", "Chandra-Kuja sambandham", "emotional intensity, quick reactions")
    if l5 != "Shukrudu":
        pair(l5, "Shukrudu", "5va adhipati + Shukrudu", "romance central in life")
    pair(l5, l11, "5-11 sambandham", "friends → romance, wishes fulfilled")
    pair(l5, l9, "5-9 sambandham", "elders' blessing if 9th lord strong; values test if weak")
    pair(l5, l12, "5-12 sambandham", "dooram / rahasyam / tyagam")
    pair(l5, l6, "5-6 sambandham", "godavalu, ego clashes, disputes break bonds")
    pair(l5, l8, "5-8 sambandham", "akasmika maarpulu, rahasyam, lothaina badha")
    if l6 == "Shukrudu":
        add("Shukrudu 6va adhipati", ["Shukrudu"], "lordship",
            "prema karakude godavala bhavaniki adhipati: relationships meet conflict")
    else:
        pair(l6, "Shukrudu", "6va adhipati + Shukrudu", "conflict with partner")
    if P[l5]["house"] in C.DUSTHANA:
        add(f"5va adhipati {P[l5]['house']} lo (viyoga sthanam)", [l5], "sthiti",
            "prema lo lotu/dooram/godava tendency")
    for n in C.NODES:
        if P[n]["sign"] == Sk["sign"]:
            add(f"Shukrudu + {n}", ["Shukrudu", n], "yuti",
                "Rahu: tivra, unconventional, bhrama" if n == "Rahuvu"
                else "Ketu: detachment, akasmika vidipovadam")
        if P[n]["house"] in (5, 7):
            add(f"{n} {P[n]['house']}va bhavam lo", [n], "sthiti",
                "unconventional / bhinna nepathyam" if n == "Rahuvu" else "detachment / breaks")
        if l5 != "Shukrudu" and P[n]["sign"] == P[l5]["sign"]:
            add(f"5va adhipati + {n}", [l5, n], "yuti", "prema vishayamlo akasmika maarpulu")
    if P["Guruvu"]["sign"] == P["Rahuvu"]["sign"] and P["Guruvu"]["house"] in (5, 7):
        add("Guru-Chandala (5/7 lo)", ["Guruvu", "Rahuvu"], "yuti",
            "vyaktini ardham chesukovadam lo bhrama")
    if on_sign(ch, "Shani", Sk["sign"]):
        add("Shani + Shukrudu (yuti/drishti)", ["Shani", "Shukrudu"], "sambandham",
            "aalasyam, mature/older partner, modata badha tarvata nibaddhata")
    if on_sign(ch, "Shani", t5):
        add("Shani 5va bhavam tho", ["Shani"], "sthiti/drishti", "serious attachments, delay, pareeksha")
    if Sk.get("astangatvam"):
        add("Shukrudu astangatvam", ["Shukrudu"], f"{Sk['sep_from_ravi']}° from Ravi",
            "prema ego/peddala/duty kinda nalugutundi")
    if l5 != "Shukrudu" and P[l5].get("astangatvam"):
        add("5va adhipati astangatvam", [l5], f"{P[l5]['sep_from_ravi']}° from Ravi",
            "nirnayalu peddala/authority chetullo")
    if Sk["dignity"] == "Neecha":
        why = []
        if C.dignity("Shukrudu", Sk["d9"]) in ("Uchcha", "Swakshetram"):
            why.append("D9 uchcha/swa")
        for x in (C.SIGN_LORD[Sk["sign"]], C.SIGN_LORD[C.EXALT["Shukrudu"]]):
            if C.house_from(P[x]["sign"], ch["lag"]) in C.KENDRA:
                why.append(f"{x} kendra lo")
        add("Shukrudu Neecha" + (" — bhanga" if why else ""), ["Shukrudu"],
            why or "no cancellation", "modata nirasha, tarvata parinati" if why else "nirasha tendency")
    gp = [x for x, s in (("5va", t5), ("7va", t7), ("Shukra", Sk["sign"])) if on_sign(ch, "Guruvu", s)]
    if gp:
        add("Guru raksha (" + ", ".join(gp) + ")", ["Guruvu"], "sthiti/drishti",
            "prema lo gauravam, chivariki sthiratvam")
    if (Sk["sign"] in C.OWN["Shukrudu"] or Sk["sign"] == C.EXALT["Shukrudu"]) and Sk["house"] in C.KENDRA:
        add("Malavya (Pancha Mahapurusha)", ["Shukrudu"], f"{Sk['rasi']} kendra", "aakarshana, sukham")
    if Sk["house"] == 12:
        add("Shukrudu 12 lo (shayya sukha sthanam)", ["Shukrudu"], "sthiti",
            "sannihityam vaipu tendency; rahasyam/dooram")
    return Y


def dimensions(ch):
    P = ch["P"]
    l3, l5, l6, l7, l9, l12 = (L(ch, h) for h in (3, 5, 6, 7, 9, 12))
    t5 = (ch["lag"] + 4) % 12
    t7 = (ch["lag"] + 6) % 12
    Sk, Ch, Ku, Bu = P["Shukrudu"], P["Chandrudu"], P["Kujudu"], P["Budhudu"]
    keys = ("aakarshana", "bhavana_lothu", "teevrata_sannihityam", "nibaddhata",
            "sambhashana", "sthiratvam", "bahya_anukulyata")
    D = {k: {"plus": [], "minus": []} for k in keys}

    def p(k, w):
        D[k]["plus"].append(w)

    def m(k, w):
        D[k]["minus"].append(w)
    node_sk = [n for n in C.NODES if P[n]["sign"] == Sk["sign"]]
    k = "aakarshana"
    if Sk["strength"] >= 6:
        p(k, f"Shukrudu balamga ({Sk['strength']})")
    elif Sk["strength"] < 3:
        m(k, f"Shukrudu balaheenam ({Sk['strength']})")
    if Sk["house"] in (1, 4, 5, 7, 9, 10):
        p(k, f"Shukrudu {Sk['house']}va bhavam")
    if Sk["house"] in (1, 7):
        p(k, "Shukrudu Lagnam meeda (sthiti/drishti)")
    if "Rahuvu" in node_sk:
        p(k, "Rahu+Shukra: tivra aakarshana (bhrama kooda)")
    if Sk.get("astangatvam"):
        m(k, "Shukrudu astangatvam")
    k = "bhavana_lothu"
    pk = paksha(ch)
    if pk >= 0.5:
        p(k, f"Chandra paksha balam ({pk:.2f})")
    elif pk < 0.33:
        m(k, f"kshina Chandrudu ({pk:.2f}): sulabhamga gaayapadatam")
    if Ch["dignity"] in POSITIVE_DIGS:
        p(k, f"Chandrudu {Ch['dignity']}")
    if conn(ch, "Chandrudu", "Shukrudu"):
        p(k, "Chandra-Shukra sambandham")
    if Ch["house"] in (4, 5, 7):
        p(k, f"Chandrudu {Ch['house']} lo")
    if Ch["house"] in (8, 12):
        p(k, f"Chandrudu {Ch['house']} lo: lothaina, rahasyamaina bhavalu")
    if Ch["sign"] in WATER:
        p(k, "jala rasi Chandrudu")
    if on_sign(ch, "Shani", Ch["sign"]):
        m(k, "Shani tho Chandrudu: bhavalu lopale")
    k = "teevrata_sannihityam"
    c = conn(ch, "Shukrudu", "Kujudu")
    if c:
        p(k, f"Shukra-Kuja ({c})")
    if Ku["house"] in (5, 7, 8, 12) or on_sign(ch, "Kujudu", t7):
        p(k, f"Kujudu {Ku['house']} lo / 7 meeda drishti")
    if Sk["house"] in (8, 12):
        p(k, f"Shukrudu {Sk['house']} lo")
    occ12 = [n for n in ("Rahuvu", "Chandrudu") if P[n]["house"] == 12]
    if occ12:
        p(k, "12 lo " + ", ".join(occ12))
    if Ku["strength"] >= 6:
        p(k, "Kujudu balamga")
    elif Ku["strength"] < 3:
        m(k, "Kujudu balaheenam")
    if on_sign(ch, "Shani", Sk["sign"]):
        m(k, "Shani tho Shukrudu: samyamanam/aalasyam")
    if "Ketuvu" in node_sk:
        m(k, "Ketu+Shukra: detachment")
    k = "nibaddhata"
    if any(on_sign(ch, "Guruvu", s) for s in (t5, t7, Sk["sign"])):
        p(k, "Guru 5/7/Shukra meeda")
    if any(on_sign(ch, "Shani", s) for s in (t5, t7, Sk["sign"])):
        p(k, "Shani 5/7/Shukra tho: nibaddhata (aalasyam tho)")
    if t5 in FIXED or Sk["sign"] in FIXED:
        p(k, "sthira rasi (5va/Shukra)")
    d9s = C.dignity("Shukrudu", Sk["d9"])
    if d9s in ("Uchcha", "Swakshetram"):
        p(k, f"D9 Shukrudu {d9s}")
    elif d9s == "Neecha":
        m(k, "D9 Shukrudu Neecha")
    if conn(ch, l5, l7):
        p(k, "5-7 adhipatula sambandham")
    if any(P[n]["house"] in (5, 7) for n in C.NODES) or node_sk:
        m(k, "Rahu/Ketu 5/7 lo leda Shukra tho")
    if t5 in DUAL and Sk["sign"] in DUAL:
        m(k, "dvisvabhava 5va + Shukra: maarpulu")
    k = "sambhashana"
    if Bu["strength"] >= 6:
        p(k, "Budhudu balamga")
    elif Bu["strength"] < 3:
        m(k, "Budhudu balaheenam")
    if Bu.get("astangatvam"):
        m(k, "Budhudu astangatvam")
    if conn(ch, "Budhudu", "Shukrudu"):
        p(k, "Budha-Shukra sambandham")
    if Ch["house"] == 8:
        m(k, "Chandrudu 8 lo: bhavalu bayatiki cheppaleru")
    if P[l3]["strength"] >= 6:
        p(k, "3va adhipati balamga")
    k = "sthiratvam"
    if P[l5]["house"] in C.DUSTHANA:
        m(k, f"5va adhipati {P[l5]['house']} lo")
    else:
        p(k, f"5va adhipati {P[l5]['house']} lo (dusthanam kaadu)")
    if P[l7]["house"] in C.DUSTHANA:
        m(k, f"7va adhipati {P[l7]['house']} lo")
    if l6 == "Shukrudu":
        m(k, "Shukrudu 6va adhipati")
    for x, lab in ((l5, "5va adhipati"), (l7, "7va adhipati"), ("Shukrudu", "Shukrudu")):
        if x != l6 and conn(ch, l6, x):
            m(k, f"6va adhipati + {lab}")
    for n in C.NODES:
        if P[n]["sign"] in (t5, t7, Sk["sign"]):
            m(k, f"{n} 5/7/Shukra meeda")
    if Sk.get("astangatvam"):
        m(k, "Shukrudu astangatvam")
    if Sk["strength"] >= 6:
        p(k, "Shukrudu balamga")
    if on_sign(ch, "Guruvu", t5) or on_sign(ch, "Guruvu", t7):
        p(k, "Guru raksha 5/7")
    k = "bahya_anukulyata"
    if conn(ch, l5, l9) and P[l9]["strength"] >= 5:
        p(k, "5-9 sambandham, 9va adhipati balamga")
    if on_sign(ch, "Guruvu", t5):
        p(k, "Guru drishti 5va bhavam")
    for x in {l5, l7, "Shukrudu"}:
        if P[x].get("astangatvam"):
            m(k, f"{x} astangatvam: peddala prabhavam ekkuva")
    if on_sign(ch, "Ravi", t5) or on_sign(ch, "Ravi", t7):
        m(k, "Ravi 5/7 tho: peddala abhiprayam nirnayatmakam")
    if any(P[n]["house"] in (5, 7) for n in C.NODES) or "Rahuvu" in node_sk:
        m(k, "bhinna nepathyam: kutumba abhyantharam avakasam")
    if conn(ch, l5, l12) or P[l5]["house"] == 12 or Sk["house"] == 12:
        m(k, "dooram / long-distance")
    if any(P[n]["house"] == 2 for n in ("Shani", "Kujudu", "Rahuvu", "Ketuvu")):
        m(k, "2 lo papa graham: kutumba matalu")
    return {k: {"score": int(C.clamp(5 + len(v["plus"]) - len(v["minus"]), 0, 10)), **v}
            for k, v in D.items()}


def patterns(ch):
    P = ch["P"]
    l3, l5, l6, l7, l8, l11, l12 = (L(ch, h) for h in (3, 5, 6, 7, 8, 11, 12))
    t5 = (ch["lag"] + 4) % 12
    t7 = (ch["lag"] + 6) % 12
    Sk = P["Shukrudu"]
    T = {k: [] for k in ("multiple_attractions", "rahasyam", "long_distance",
                         "bhinna_nepathyam", "aalasyam_seriousness", "viyoga_soochana",
                         "snehitulu_premikulu", "prema_to_commitment")}

    def a(k, w):
        T[k].append(w)
    if P["Rahuvu"]["sign"] == Sk["sign"]:
        a("multiple_attractions", "Rahu+Shukra")
    if Sk["sign"] in DUAL:
        a("multiple_attractions", "Shukrudu dvisvabhava rasi")
    if t5 in DUAL:
        a("multiple_attractions", "5va bhavam dvisvabhava")
    if conn(ch, "Shukrudu", "Kujudu"):
        a("multiple_attractions", "Shukra-Kuja")
    if conn(ch, l5, l11):
        a("multiple_attractions", "5-11 link")
    if Sk["house"] in (5, 11):
        a("multiple_attractions", f"Shukrudu {Sk['house']} lo")
    if P[l5]["house"] in (8, 12):
        a("rahasyam", f"5va adhipati {P[l5]['house']} lo")
    if P[l12]["house"] == 5:
        a("rahasyam", "12va adhipati 5 lo")
    if Sk["house"] in (8, 12):
        a("rahasyam", f"Shukrudu {Sk['house']} lo")
    if P["Chandrudu"]["house"] == 8:
        a("rahasyam", "Chandrudu 8 lo")
    if conn(ch, l5, l8):
        a("rahasyam", "5-8 link")
    if conn(ch, l5, l12):
        a("long_distance", "5-12 link")
    if conn(ch, l7, l12):
        a("long_distance", "7-12 link")
    if P[l5]["house"] in (9, 12):
        a("long_distance", f"5va adhipati {P[l5]['house']} lo")
    if P[l7]["house"] in (9, 12):
        a("long_distance", f"7va adhipati {P[l7]['house']} lo")
    if P["Rahuvu"]["house"] in (5, 7, 12):
        a("long_distance", f"Rahuvu {P['Rahuvu']['house']} lo")
    if P["Rahuvu"]["house"] in (5, 7) or P["Rahuvu"]["sign"] in (Sk["sign"], P[l5]["sign"]):
        a("bhinna_nepathyam", "Rahu 5/7 lo leda Shukra/5va adhipati tho")
    if P["Ketuvu"]["house"] in (5, 7):
        a("bhinna_nepathyam", f"Ketuvu {P['Ketuvu']['house']} lo")
    if on_sign(ch, "Shani", Sk["sign"]):
        a("bhinna_nepathyam", "Shani+Shukra: vayasu teda / mature partner")
    if any(on_sign(ch, "Shani", s) for s in (t5, t7, Sk["sign"])):
        a("aalasyam_seriousness", "Shani 5/7/Shukra tho")
    if Sk["sign"] in C.OWN["Shani"]:
        a("aalasyam_seriousness", "Shukrudu Shani rasi lo")
    if P[l5]["house"] in C.DUSTHANA:
        a("viyoga_soochana", f"5va adhipati {P[l5]['house']} lo")
    if l6 == "Shukrudu" or any(conn(ch, l6, x) for x in {l5, l7, "Shukrudu"} if x != l6):
        a("viyoga_soochana", "6va adhipati link (5/7/Shukra)")
    if P["Ketuvu"]["sign"] in (Sk["sign"], P[l5]["sign"]) or P["Ketuvu"]["house"] == 5:
        a("viyoga_soochana", "Ketu Shukra/5va tho")
    if Sk.get("astangatvam"):
        a("viyoga_soochana", "Shukrudu astangatvam")
    if l5 != "Shukrudu" and P[l5].get("astangatvam"):
        a("viyoga_soochana", "5va adhipati astangatvam")
    if Sk["dignity"] == "Neecha":
        a("viyoga_soochana", "Shukrudu Neecha")
    if paksha(ch) < 0.33 and on_sign(ch, "Shani", P["Chandrudu"]["sign"]):
        a("viyoga_soochana", "kshina Chandra + Shani drishti")
    if conn(ch, l11, l5) or conn(ch, l11, l7):
        a("snehitulu_premikulu", "11va adhipati 5/7 link")
    if conn(ch, "Budhudu", "Shukrudu"):
        a("snehitulu_premikulu", "Budha-Shukra")
    if conn(ch, l3, l5):
        a("snehitulu_premikulu", "3-5 link")
    if Sk["house"] in (3, 11):
        a("snehitulu_premikulu", f"Shukrudu {Sk['house']} lo")
    if conn(ch, l5, l7):
        a("prema_to_commitment", "5-7 link")
    if P[l5]["house"] == 7 or P[l7]["house"] == 5:
        a("prema_to_commitment", "5/7 adhipatula sthiti")
    if Sk["house"] in (5, 7):
        a("prema_to_commitment", f"Shukrudu {Sk['house']} lo")
    if on_sign(ch, "Guruvu", t5) and on_sign(ch, "Guruvu", t7):
        a("prema_to_commitment", "Guru 5 & 7 rendintini chustunnadu")
    return {k: {"count": len(v), "evidence": v} for k, v in T.items()}


def vim_section(ch, a):
    yd = a.year_days
    mahas, bal = C.vim_mahas(ch["P"]["Chandrudu"]["lon"], ch["birth"], yd, 12)
    today = dt.datetime.strptime(a.today, "%Y-%m-%d")
    cur = next((m for m in mahas if m["start"] <= today < m["end"]), None)
    per_min = ch["moon_speed"] / 1440.0 / C.NAK_LEN
    return {"year_days": yd, "balance_at_birth_years": round(bal, 4),
            "maha_dasas": [C.ser(m) for m in mahas[:10]],
            "current_chain": C.chain_at(mahas, today, yd),
            "antar_dasas_of_current_maha": [C.ser(x) for x in C.sub_periods(
                cur["lord"], cur["years"], cur["start"], yd)] if cur else [],
            "dasa_shift_days_per_birth_minute": round(
                C.DASHA_YEARS[mahas[0]["lord"]] * per_min * yd, 2)}


def natal_report(ch, a):
    today = dt.datetime.strptime(a.today, "%Y-%m-%d")
    age = age_years(ch["birth"], today)
    if age < ADULT_AGE:
        return {"refused": f"native is {age} years old (under {ADULT_AGE}); love-life reading not produced"}
    P, lag, moon = ch["P"], ch["lag"], ch["moon_sign"]
    return {
        "method": {"ayanamsa": "Lahiri", "houses": "whole sign", "node": a.node,
                   "node_aspects": a.node_aspects},
        "age_now": age, "adult_from": C.iso(adult_from(ch["birth"])),
        "data_flags": data_flags(ch, a),
        "lagna": {"rasi": C.RASI[lag], "deg": C.dms(ch["asc"]), "d9": C.RASI[ch["lag9"]],
                  "d9_sensitive": ch["d9_sensitive"], "sensitivity_minutes": ch["sens"]},
        "janma": {"rasi": P["Chandrudu"]["rasi"],
                  "nakshatra": f"{P['Chandrudu']['nakshatra']}-{P['Chandrudu']['pada']}",
                  "paksha_strength": round(paksha(ch), 2)},
        "bhavas_from_lagna": {h: bhava(ch, h, lag) for h in (5, 7, 11, 12, 8, 3, 4, 6)},
        "bhavas_from_chandra": {h: bhava(ch, h, moon) for h in (5, 7)},
        "karakas": {n: karaka(ch, n) for n in ("Shukrudu", "Kujudu", "Chandrudu", "Budhudu",
                                               "Rahuvu", "Ketuvu", "Shani", "Guruvu")},
        "love_yogas": love_yogas(ch),
        "dimensions": dimensions(ch),
        "patterns": patterns(ch),
        "ashtakavarga": {"sav_by_house": {h: ch["av"]["sav"][(lag + h - 1) % 12] for h in range(1, 13)},
                         "bav_guru": dict(zip(C.RASI, ch["av"]["bav"]["Guruvu"])),
                         "bav_shani": dict(zip(C.RASI, ch["av"]["bav"]["Shani"])),
                         "bav_shukra": dict(zip(C.RASI, ch["av"]["bav"]["Shukrudu"]))},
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
    kw = spec["karaka"].get(n, 0.0)
    if kw:
        s += 1.5 * kw
        why.append(f"karaka ({kw})")
    if n in C.SEVEN:
        dg = C.dignity(n, P[n]["d9"])
        if ev == "breakup":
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
        out.append({"date": t, "pos": pos,
                    "S": {n: C.sign_of(pos[n][0]) for n in C.ORDER},
                    "vakri": {n: pos[n][1] < 0 for n in ("Guruvu", "Shani")}})
        t += dt.timedelta(days=1)
    return out


def gochara_love(ch, day, ev):
    pos, S = day["pos"], day["S"]
    P, moon, lag, av = ch["P"], ch["moon_sign"], ch["lag"], ch["av"]
    t4, t5, t7 = (lag + 3) % 12, (lag + 4) % 12, (lag + 6) % 12
    m5 = (moon + 4) % 12
    sk = P["Shukrudu"]["sign"]
    l5s, l7s = P[L(ch, 5)]["sign"], P[L(ch, 7)]["sign"]
    rom, com = {t5, m5, sk, l5s}, {t7, l7s}
    sc, risk, tags, unmod = 0.0, 0.0, [], False

    def on(g, x):
        return S[g] == x or C.aspects(g, S[g], x)
    g = S["Guruvu"]
    gm = C.house_from(g, moon)
    if gm in GURU_GOOD:
        v = has_vedha(S, moon, GURU_GOOD[gm], "Guruvu")
        sc += 0.10 if v else 0.25
        tags.append(f"Guruvu {gm}va from Chandra" + (f" - vedha ({v})" if v else " (shubham)"))
    elif gm in (8, 12):
        sc -= 0.05
        risk += 0.08
        tags.append(f"Guruvu {gm}va from Chandra (pratikulam)")
    g5 = on("Guruvu", t5) or on("Guruvu", m5)
    if g5:
        sc += 0.12
        tags.append("Guru on/drishti 5va bhavam")
    if on("Guruvu", sk):
        sc += 0.10
        tags.append("Guru on/drishti janma Shukrudu")
    if on("Guruvu", l5s):
        sc += 0.06
        tags.append("Guru on 5va adhipati rasi")
    g7 = any(on("Guruvu", x) for x in com)
    if g7:
        sc += 0.12 if ev == "commitment" else 0.05
        tags.append("Guru on 7va bhavam/adhipati")
    if ev == "healing" and (on("Guruvu", moon) or on("Guruvu", t4)):
        sc += 0.12
        tags.append("Guru on Chandra/4va (manasu kudutapadatam)")
    gb = av["bav"]["Guruvu"][g]
    sc += 0.06 if gb >= 5 else (0.02 if gb == 4 else -0.04)
    gk = C.kakshya(pos["Guruvu"][0])
    if gk in av["contrib"]["Guruvu"][g]:
        sc += 0.03
        tags.append(f"Guru kakshya {gk} (bindu)")
    s = S["Shani"]
    sm = C.house_from(s, moon)
    soft = ch["shani_fb"] or s in C.OWN["Shani"] or s == C.EXALT["Shani"] or av["bav"]["Shani"][s] >= 4
    if sm in SHANI_GOOD:
        v = has_vedha(S, moon, SHANI_GOOD[sm], "Shani")
        sc += 0.05 if v else 0.12
        tags.append(f"Shani {sm}va from Chandra" + (f" - vedha ({v})" if v else " (shubham)"))
    if sm in PHASES:
        pen = PHASE_PEN[sm] / (2 if soft else 1)
        sc -= pen
        risk += pen * 2
        unmod = not soft
        tags.append(f"Shani {PHASES[sm]}" + (" (moderated)" if soft else ""))
    s5 = on("Shani", t5) or on("Shani", sk)
    if s5:
        tags.append("Shani 5va/Shukra meeda: aalasyam, seriousness, pareeksha")
        if ev in ("romance", "intimacy"):
            sc -= 0.05
        if ev == "commitment":
            sc += 0.05
        if not soft:
            risk += 0.10
    s7 = any(on("Shani", x) for x in com)
    if s7 and ev == "commitment":
        sc += 0.04
    if (on("Guruvu", t5) or on("Guruvu", l5s)) and (on("Shani", t5) or on("Shani", l5s)):
        sc += 0.10
        tags.append("Guru-Shani joint influence: 5va bhavam/adhipati")
    if g7 and s7:
        sc += 0.12 if ev == "commitment" else 0.04
        tags.append("Guru-Shani joint influence: 7va bhavam/adhipati")
    if S["Rahuvu"] in rom | com:
        tags.append("Rahuvu 5/7/Shukra meeda: akasmika tivra aakarshana (bhrama jagratta)")
        if ev in ("romance", "intimacy"):
            sc += 0.08
        risk += 0.10
    if S["Ketuvu"] in rom | com:
        tags.append("Ketuvu 5/7/Shukra meeda: dooram / detachment")
        if ev in ("romance", "deepening", "commitment"):
            sc -= 0.05
        risk += 0.20
    if moon in (S["Rahuvu"], S["Ketuvu"]):
        tags.append("Rahu/Ketu janma Chandruni meeda: manasika ullolam")
        risk += 0.10
        if ev == "healing":
            sc -= 0.05
    if C.house_from(S["Rahuvu"], moon) in (3, 6, 11):
        sc += 0.03
    sv = S["Shukrudu"]
    svm = C.house_from(sv, moon)
    shukra_ok = ((svm in SHUKRA_GOOD and not has_vedha(S, moon, SHUKRA_GOOD[svm], "Shukrudu"))
                 or sv in rom | com)
    kuja_on = any(S["Kujudu"] == x or C.aspects("Kujudu", S["Kujudu"], x) for x in (t7, sk))
    return {"score": C.clamp(sc, 0, 1), "risk": C.clamp(risk, 0, 1), "tags": tags,
            "unmod": unmod, "shukra_ok": shukra_ok, "kuja_on": kuja_on}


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
        g = gochara_love(ch, e, ev)
        gv = g["risk"] if ev == "breakup" else g["score"]
        days.append({"date": t, "row": i, "dasa": ds, "goch": gv, "comb": 0.6 * ds + 0.4 * gv,
                     "tags": g["tags"], "unmod": g["unmod"],
                     "shukra_ok": g["shukra_ok"], "kuja_on": g["kuja_on"]})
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
           "dasa_chains": chains,
           "common_gochara": [t for t, c in cnt.most_common() if c >= 0.3 * len(seg)],
           "peak_gochara": days[am]["tags"],
           "sookshma_in_peak": sook, "sookshma_best": [x for x in sook if x["link"] >= 0.5],
           "shukra_months_in_peak": date_ranges([d["date"] for d in days[ps:pe + 1] if d["shukra_ok"]]),
           "kuja_months_in_peak": date_ranges([d["date"] for d in days[ps:pe + 1] if d["kuja_on"]]),
           "dasa_mean": round(dmean, 3), "gochara_mean": round(gmean, 3)}
    if ev != "breakup":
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


def timing_report(ch, a):
    yd = a.year_days
    today = dt.datetime.strptime(a.today, "%Y-%m-%d")
    af = adult_from(ch["birth"])
    if af > today:
        return {"refused": f"native is under {ADULT_AGE}; love timing not produced"}
    t0 = af if a.past else max(dt.datetime.strptime(a.from_, "%Y-%m-%d"), af)
    t1 = today if a.past else t0 + dt.timedelta(days=int(365.25 * a.years))
    if t1 <= t0:
        return {"error": "empty range (check --from / --years)"}
    if a.event == "all":
        events = ["romance", "deepening", "commitment", "healing", "breakup"]
    else:
        events = [a.event]
    if a.include_intimacy and "intimacy" not in events:
        events.append("intimacy")
    if "intimacy" in events and not a.include_intimacy:
        return {"error": "intimacy windows need --include-intimacy (adults only, only when asked)"}
    mahas, _ = C.vim_mahas(ch["P"]["Chandrudu"]["lon"], ch["birth"], yd, 12)
    rows = C.flatten_pd(mahas, t0, t1, yd)
    eph = ephem_days(t0, t1)
    per_min = ch["moon_speed"] / 1440.0 / C.NAK_LEN
    out = {"range": {"from": C.iso(t0), "to": C.iso(t1)}, "past": bool(a.past),
           "adult_from": C.iso(af), "clipped_to_adult": t0 == af,
           "chain_at_start": C.chain_at(mahas, t0, yd),
           "dasa_shift_days_per_birth_minute": round(C.DASHA_YEARS[mahas[0]["lord"]] * per_min * yd, 2),
           "data_flags": data_flags(ch, a), "events": {}}
    for ev in events:
        brk = ev == "breakup"
        days, Lc = scan_event(ch, rows, eph, ev)
        thr = max(a.threshold, percentile([d["comb"] for d in days], 0.80 if brk else 0.75))
        runs = find_runs(days, thr, 0.40 if brk else 0.45)
        wins = [describe(rows, days, r, ev, Lc, yd) for r in runs]
        strong = [w for w in wins if w["band"] in ("balamga", "madhyamam")]
        out["events"][ev] = {"label": EVENTS[ev]["label"], "threshold_used": round(thr, 3),
                             "link_scores": Lc, "windows": wins,
                             "first_strong_window": strong[0] if strong else None,
                             "pd_table": pd_table(rows, days)}
    return out


# ---------- selftest ----------
def selftest():
    ns = argparse.Namespace(date="1999-07-23", time="11:08:00", tz=5.5, lat=16.5062, lon=80.648,
                            node="mean", node_aspects="7", year_days=365.25, today="2026-11-20")
    ch = build_chart(ns)
    P = ch["P"]
    checks = []

    def ok(name, cond, got):
        checks.append({"check": name, "pass": bool(cond), "got": got})
    ok("Lagna Kanya ~21°15'", ch["lag"] == 5 and abs(ch["asc"] % 30 - 21.248) < 0.1,
       f"{C.RASI[ch['lag']]} {C.dms(ch['asc'])}")
    ok("Chandrudu Anuradha-2", P["Chandrudu"]["nakshatra"] == "Anuradha" and P["Chandrudu"]["pada"] == 2,
       P["Chandrudu"]["deg"])
    ok("5va adhipati Shani 8 lo (Mesham)", L(ch, 5) == "Shani" and P["Shani"]["house"] == 8,
       f"{L(ch, 5)} {P[L(ch, 5)]['house']}")
    ok("Adult-from date 2017-07-23", C.iso(adult_from(ch["birth"])) == "2017-07-23",
       C.iso(adult_from(ch["birth"])))
    mahas, _ = C.vim_mahas(P["Chandrudu"]["lon"], ch["birth"], 365.25, 12)
    bu = next(x for x in mahas if x["lord"] == "Budhudu")
    rh = next(x for x in C.sub_periods("Budhudu", 17, bu["start"], 365.25) if x["lord"] == "Shani")
    ok("Budha-Shani AD ~2026-11-08 -> ~2029-07-18",
       abs((rh["start"] - dt.datetime(2026, 11, 8)).days) <= 3
       and abs((rh["end"] - dt.datetime(2029, 7, 18)).days) <= 3,
       f"{C.iso(rh['start'])} -> {C.iso(rh['end'])}")
    young = argparse.Namespace(**{**vars(ns), "date": "2012-01-01", "today": "2026-11-20"})
    yc = build_chart(young)
    ok("Under-18 native refused", "refused" in natal_report(yc, young), "refused")
    print(json.dumps({"all_pass": all(c["pass"] for c in checks), "checks": checks},
                     indent=2, ensure_ascii=False, default=str))


# ---------- CLI ----------
def main():
    base = argparse.ArgumentParser(add_help=False)
    base.add_argument("--date", required=True)
    base.add_argument("--time", required=True)
    base.add_argument("--tz", type=float, required=True)
    base.add_argument("--lat", type=float, required=True)
    base.add_argument("--lon", type=float, required=True)
    base.add_argument("--node", choices=["mean", "true"], default="mean")
    base.add_argument("--node-aspects", dest="node_aspects", choices=["7", "579"], default="7")
    base.add_argument("--year-days", dest="year_days", type=float, default=365.25)
    base.add_argument("--today", default=dt.date.today().isoformat())
    ap = argparse.ArgumentParser(description="Andhra Parashari /love calculator")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("natal", parents=[base])
    pt = sub.add_parser("timing", parents=[base])
    pt.add_argument("--event", choices=list(EVENTS) + ["all"], default="all")
    pt.add_argument("--past", action="store_true",
                    help="scan from the 18th birthday up to --today")
    pt.add_argument("--from", dest="from_", default=dt.date.today().isoformat())
    pt.add_argument("--years", type=float, default=3.0)
    pt.add_argument("--threshold", type=float, default=0.40)
    pt.add_argument("--include-intimacy", dest="include_intimacy", action="store_true",
                    help="adults only; only when the user asks")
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
