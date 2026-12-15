#!/usr/bin/env python3
"""
career_engine.py - calculator for the /career sub-skill of andhra-jyotisham.

  natal    : career promise - 10th from Lagna/Chandra/Ravi, karmajeeva, D10,
             career yogas, field ranking, service/business/govt/foreign tags,
             Ashtakavarga, Vimshottari with birth-time error budget
  timing   : day-by-day Vimshottari (MD/AD/PD) x gochara (Guru, Shani,
             Rahu/Ketu with vedha, BAV, kakshya) -> career windows, peaks,
             sookshma + Ravi month narrowing, jagratta windows, ingresses
  selftest : verifies the engine against the synthetic sample chart

Example:
  python3 career_engine.py timing --date 1999-07-23 --time 11:08:00 --tz 5.5 \
      --lat 16.5062 --lon 80.648 --event job --from 2026-11-20 --years 3
"""
import argparse
import datetime as dt
import json
import os
import sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import jyotish_core as C  # noqa: E402

FIELD = {
    "Ravi": "government, administration, management, politics, authority roles",
    "Chandrudu": "public dealing, hospitality, nursing/health, food & liquids, travel, HR",
    "Kujudu": "engineering, mechanical/technical, police/defence, surgery, real estate, sports",
    "Budhudu": "IT/software, accounts, data, commerce/trade, writing/media, consulting",
    "Guruvu": "teaching, law, banking/finance advisory, counselling, religion",
    "Shukrudu": "arts/design, media, fashion/luxury, vehicles, hospitality, beauty",
    "Shani": "industry, manufacturing, operations, infrastructure, oil/mining, service roles",
    "Rahuvu": "MNCs/foreign, technology, aviation, chemicals/pharma, unconventional fields",
    "Ketuvu": "research, technical specialisation, debugging/analytics, healing, spiritual",
}
SOURCE = {"Ravi": "tandri vaipu (father's side)", "Chandrudu": "talli vaipu (mother's side)",
          "Kujudu": "competition / pratyarthulu", "Budhudu": "mitrulu (friends' network)",
          "Guruvu": "sodarulu (brothers)", "Shukrudu": "bharya / streelu",
          "Shani": "sevakulu / team (subordinates)"}
TENTH_LORD_IN_HOUSE = {
    1: "self-made, reputation grows with age", 2: "earning via family/speech/finance; authority favour",
    3: "own initiative, communication, short travel", 4: "stable base, property/education links, near home",
    5: "intellect/advisory/creative roles", 6: "service, competition; rise by beating rivals",
    7: "business/partnership, public dealing, away from birthplace",
    8: "obstacles and sudden turns; research/insurance/hidden technical work",
    9: "dharma-karma link; teaching, law, foreign; father/guru support",
    10: "strong career, skilled, respected", 11: "gains, network, multiple incomes",
    12: "foreign lands/MNC abroad, hospitals/ashrams; high work expenses"}
MAHAPURUSHA = {"Kujudu": "Ruchaka", "Budhudu": "Bhadra", "Guruvu": "Hamsa",
               "Shukrudu": "Malavya", "Shani": "Sasa"}
EVENTS = {
    "job": {"pos": [10, 6, 11, 2], "neg": [8, 12], "label": "kotha udyogam / job offer"},
    "promotion": {"pos": [10, 11, 9, 1], "neg": [8, 12], "label": "promotion / hike / recognition"},
    "change": {"pos": [12, 3, 9, 10], "neg": [], "label": "job change / transfer / relocation"},
    "business": {"pos": [7, 10, 11, 3], "neg": [8, 12], "label": "business start / growth"},
    "foreign": {"pos": [12, 9, 7, 3, 10], "neg": [4], "label": "foreign job / onsite"},
    "govt": {"pos": [10, 6, 9, 1], "neg": [8, 12], "label": "government job / exams"},
    "risk": {"pos": [8, 12, 6], "neg": [10, 11], "label": "career jagratta (strain / break)"},
}
GURU_GOOD = {2: 12, 5: 4, 7: 3, 9: 10, 11: 8}      # good house from Moon: vedha house
SHANI_GOOD = {3: 12, 6: 9, 11: 5}
RAVI_GOOD = {3: 9, 6: 12, 10: 4, 11: 5}
PHASES = {12: "Elinati-1", 1: "Elinati-2 (peak)", 2: "Elinati-3", 4: "Ardhashtama", 8: "Ashtama"}
PHASE_PEN = {12: 0.10, 1: 0.15, 2: 0.10, 4: 0.10, 8: 0.15}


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
             "nak_lord": nl, "d9": C.d9_sign(lon), "d10": C.d10_sign(lon)}
        e["vargottamam"] = e["d9"] == s
        if n in C.COMBUST:
            sep = abs((lon - sun + 180) % 360 - 180)
            lim = C.COMBUST_VAKRA.get(n, C.COMBUST[n]) if spd < 0 else C.COMBUST[n]
            e["astangatvam"] = sep < lim
            e["sep_from_ravi"] = round(sep, 2)
        if n in C.SEVEN:
            e["dig_bala"] = C.dig_bala(n, lon, asc, mc)
        P[n] = e
    ch = {"birth": birth, "jd": jd, "asc": asc, "mc": mc, "lag": lag, "P": P,
          "moon_sign": P["Chandrudu"]["sign"], "lag9": C.d9_sign(asc),
          "lag10": C.d10_sign(asc), "moon_speed": raw["Chandrudu"][1]}
    ch["sens"] = {"d1_lagna": C.minutes_to_boundary(jd, a.lat, a.lon, 30.0),
                  "d9_lagna": C.minutes_to_boundary(jd, a.lat, a.lon, 30.0 / 9.0),
                  "d10_lagna": C.minutes_to_boundary(jd, a.lat, a.lon, 3.0)}
    ch["d9_sensitive"] = min(ch["sens"]["d9_lagna"].values()) < 5
    ch["d10_sensitive"] = min(ch["sens"]["d10_lagna"].values()) < 5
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


def snote(ch, grahas):
    P = ch["P"]
    return "; ".join(f"{g}: {P[g]['dignity']}, {P[g]['house']}va bhavam"
                     + (", astangatvam" if P[g].get("astangatvam") else "")
                     + f", strength {P[g]['strength']}" for g in grahas)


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
        f.append("D9 lagna changes within 5 min: no D9-lagna house claims")
    if ch["d10_sensitive"]:
        f.append("D10 lagna changes within 5 min: use D10 signs/dignity only, not D10 houses")
    mn = ch["P"]["Chandrudu"]["lon"] % C.NAK_LEN
    if mn < 0.6 or C.NAK_LEN - mn < 0.6:
        f.append("Moon within 0.6° of nakshatra edge: dasa-timing items capped at 50")
    return f


# ---------- natal ----------
def career_yogas(ch):
    P, lag, moon = ch["P"], ch["lag"], ch["moon_sign"]
    Y = []
    dk = frozenset((L(ch, 9), L(ch, 10)))
    c = connection(ch, L(ch, 9), L(ch, 10))
    if c:
        Y.append({"yoga": "Dharma-Karmadhipati", "grahas": sorted(dk), "basis": c,
                  "career_link": True, "note": snote(ch, sorted(dk))})
    seen = {dk}
    for k in (1, 4, 7, 10):
        for t in (5, 9):
            a, b = L(ch, k), L(ch, t)
            key = frozenset((a, b))
            if a == b or key in seen:
                continue
            seen.add(key)
            c = connection(ch, a, b)
            if c:
                Y.append({"yoga": f"Raja yoga ({k}va + {t}va adhipatulu)", "grahas": [a, b],
                          "basis": c, "career_link": L(ch, 10) in (a, b),
                          "note": snote(ch, [a, b])})
    if L(ch, 1) != L(ch, 10):
        c = connection(ch, L(ch, 1), L(ch, 10))
        if c:
            Y.append({"yoga": "Lagnadhipati-Karmadhipati sambandham",
                      "grahas": [L(ch, 1), L(ch, 10)], "basis": c, "career_link": True})
    for n in C.SEVEN:
        hs = set(C.owned_houses(n, lag))
        if hs & {4, 7, 10} and hs & {5, 9}:
            Y.append({"yoga": "Yogakaraka graham", "grahas": [n], "basis": sorted(hs),
                      "career_link": 10 in hs, "note": snote(ch, [n])})
    for ref_name, rs in (("Lagnam", lag), ("Chandrudu", moon)):
        ts = (rs + 9) % 12
        occ = [n for n in C.ORDER if P[n]["sign"] == ts]
        if occ and all(n in ("Guruvu", "Shukrudu", "Budhudu") for n in occ):
            Y.append({"yoga": f"Amala (10va from {ref_name})", "grahas": occ,
                      "basis": "only natural benefics in 10th", "career_link": True})
    for n, nm in MAHAPURUSHA.items():
        s = P[n]["sign"]
        if (s in C.OWN[n] or s == C.EXALT[n]) and P[n]["house"] in C.KENDRA:
            Y.append({"yoga": f"{nm} (Pancha Mahapurusha)", "grahas": [n],
                      "basis": f"{P[n]['rasi']}, {P[n]['house']}va bhavam",
                      "career_link": P[n]["house"] == 10,
                      "note": "astangatvam - weakened" if P[n].get("astangatvam") else ""})
    for h, nm in ((6, "Harsha"), (8, "Sarala"), (12, "Vimala")):
        lo = L(ch, h)
        if P[lo]["house"] in C.DUSTHANA:
            Y.append({"yoga": f"Viparita Raja ({nm})", "grahas": [lo],
                      "basis": f"{h}va adhipati {P[lo]['house']}va bhavam lo",
                      "career_link": True})
    for n in C.SEVEN:
        if P[n]["dignity"] != "Neecha":
            continue
        why = []
        for x in (C.SIGN_LORD[P[n]["sign"]], C.SIGN_LORD[C.EXALT[n]]):
            if (C.house_from(P[x]["sign"], lag) in C.KENDRA
                    or C.house_from(P[x]["sign"], moon) in C.KENDRA):
                why.append(f"{x} kendra lo (Lagna/Chandra nunchi)")
        disp = C.SIGN_LORD[P[n]["sign"]]
        if disp != n and C.aspects(disp, P[disp]["sign"], P[n]["sign"]):
            why.append("dispositor drishti")
        if P[disp]["sign"] in C.OWN[n]:
            why.append("parivartana with dispositor")
        if C.dignity(n, P[n]["d9"]) in ("Uchcha", "Swakshetram"):
            why.append("D9 lo uchcha/swa")
        Y.append({"yoga": "Neecha bhanga" if why else "Neecha (bhanga ledu)", "grahas": [n],
                  "basis": why or ["no cancellation found"],
                  "career_link": n == L(ch, 10) or P[n]["house"] == 10})
    gh = C.house_from(P["Guruvu"]["sign"], moon)
    if gh in C.KENDRA:
        g = P["Guruvu"]
        weak = (g["dignity"] in ("Neecha", "Shatru kshetram") or g.get("astangatvam")
                or g["house"] in C.DUSTHANA)
        Y.append({"yoga": "Gajakesari", "grahas": ["Guruvu", "Chandrudu"],
                  "basis": f"Guru {gh}va from Chandra", "career_link": False,
                  "note": "weakened" if weak else ""})
    if P["Ravi"]["sign"] == P["Budhudu"]["sign"]:
        Y.append({"yoga": "Budhaditya (low weight)", "grahas": ["Ravi", "Budhudu"],
                  "basis": "same rasi", "career_link": P["Budhudu"]["house"] == 10,
                  "note": "Budha astangatvam" if P["Budhudu"].get("astangatvam") else ""})
    for n in ("Guruvu", "Shukrudu", "Budhudu", "Chandrudu"):
        hs = set(C.owned_houses(n, lag))
        if hs & {4, 7, 10} and 1 not in hs:
            Y.append({"yoga": "Kendradhipatya dosham (note)", "grahas": [n],
                      "basis": sorted(hs), "career_link": 10 in hs})
    sav = lambda h: ch["av"]["sav"][(lag + h - 1) % 12]  # noqa: E731
    if sav(11) > sav(10) and sav(12) < sav(11) and sav(1) > sav(12):
        Y.append({"yoga": "Ashtakavarga labha rule", "grahas": [],
                  "basis": f"SAV 1/10/11/12 = {sav(1)}/{sav(10)}/{sav(11)}/{sav(12)}",
                  "career_link": True})
    return Y


def career_tags(ch):
    P, lag = ch["P"], ch["lag"]
    t10 = (lag + 9) % 12
    l10 = L(ch, 10)
    T = {k: [] for k in ("service", "business", "govt", "foreign", "instability", "self_made_rise")}

    def conn(a, b):
        return connection(ch, a, b) if a != b else None
    if P[l10]["house"] == 6:
        T["service"].append("10va adhipati 6 lo")
    if P[L(ch, 6)]["house"] == 10:
        T["service"].append("6va adhipati 10 lo")
    c = conn(L(ch, 6), l10)
    if c:
        T["service"].append(f"6-10 adhipatula sambandham ({c})")
    if P["Shani"]["house"] in (6, 10) or C.aspects("Shani", P["Shani"]["sign"], t10):
        T["service"].append("Shani (seva karakudu) 6/10 tho")
    if P[l10]["house"] == 7:
        T["business"].append("10va adhipati 7 lo")
    if P[L(ch, 7)]["house"] == 10:
        T["business"].append("7va adhipati 10 lo")
    c = conn(L(ch, 7), l10)
    if c:
        T["business"].append(f"7-10 adhipatula sambandham ({c})")
    if P["Budhudu"]["strength"] >= 6:
        T["business"].append("Budhudu balamga")
    if P[l10]["house"] in (3, 11):
        T["business"].append(f"10va adhipati {P[l10]['house']} lo")
    if P[L(ch, 3)]["strength"] >= 6:
        T["business"].append("3va adhipati balamga (swayam prayatnam)")
    R = P["Ravi"]
    if R["house"] == 10 or C.aspects("Ravi", R["sign"], t10):
        T["govt"].append("Ravi 10va bhavam tho")
    if l10 == "Ravi":
        T["govt"].append("Ravi 10va adhipati")
    else:
        c = conn("Ravi", l10)
        if c:
            T["govt"].append(f"Ravi + 10va adhipati ({c})")
    if R["dignity"] in ("Uchcha", "Moolatrikonam", "Swakshetram"):
        T["govt"].append(f"Ravi {R['dignity']}")
    if R["dig_bala"] >= 40:
        T["govt"].append(f"Ravi dig bala {R['dig_bala']}")
    if C.dignity("Ravi", R["d10"]) in ("Uchcha", "Swakshetram"):
        T["govt"].append("Ravi D10 lo uchcha/swa")
    if C.SIGN_LORD[P[l10]["d9"]] == "Ravi":
        T["govt"].append("Karmajeeva Ravi")
    if P[l10]["house"] == 12:
        T["foreign"].append("10va adhipati 12 lo")
    if P[L(ch, 12)]["house"] in (1, 10):
        T["foreign"].append(f"12va adhipati {P[L(ch, 12)]['house']} lo")
    for other, lab in ((l10, "10va"), (L(ch, 1), "lagna")):
        c = conn(L(ch, 12), other)
        if c:
            T["foreign"].append(f"12va + {lab} adhipati ({c})")
    if P["Rahuvu"]["house"] in (1, 7, 9, 10, 12):
        T["foreign"].append(f"Rahuvu {P['Rahuvu']['house']} lo")
    c = conn(L(ch, 9), L(ch, 12))
    if c:
        T["foreign"].append(f"9-12 adhipatula sambandham ({c})")
    if lag % 3 == 0 or t10 % 3 == 0:
        T["foreign"].append("Lagnam/10va chara rasi (prayanam, maarpulu)")
    if P["Shani"]["house"] == 12 or C.aspects("Shani", P["Shani"]["sign"], (lag + 11) % 12):
        T["foreign"].append("Shani 12 tho")
    for n in C.NODES:
        if P[n]["house"] in (10, 4):
            T["instability"].append(f"{n} {P[n]['house']} lo")
        if P[n]["sign"] == P[l10]["sign"]:
            T["instability"].append(f"10va adhipati {n} tho")
    if P[l10].get("astangatvam"):
        T["instability"].append("10va adhipati astangatvam")
    if P[l10]["house"] in (8, 12):
        T["instability"].append(f"10va adhipati {P[l10]['house']} lo")
    if P[l10]["strength"] < 3:
        T["instability"].append(f"10va adhipati balaheenam ({P[l10]['strength']})")
    for n in ("Shani", "Kujudu", "Ravi", "Rahuvu", "Ketuvu"):
        if P[n]["house"] in C.UPACHAYA:
            T["self_made_rise"].append(f"{n} upachaya ({P[n]['house']}) lo - kalam tho edugudala")
    return {k: {"count": len(v), "evidence": v} for k, v in T.items()}


def field_ranking(ch, tenth, strongest):
    P = ch["P"]
    w = {}

    def add(n, x, why):
        w.setdefault(n, [0.0, []])
        w[n][0] += x
        w[n][1].append(why)
    l10 = L(ch, 10)
    add(l10, 3, "10va adhipati")
    for n in tenth["Lagnam"]["occupants"]:
        add(n, 2.5, "10va bhavam lo")
    for n in tenth["Lagnam"]["aspected_by"]:
        add(n, 1, "10va bhavam meeda drishti")
    for ref, t in tenth.items():
        kj = t["karmajeeva"]["graha"]
        add(kj, 3 if ref == strongest else 1, f"karmajeeva ({ref})")
    add(C.SIGN_LORD[P[l10]["sign"]], 1, "10va adhipati dispositor")
    if not ch["d10_sensitive"]:
        add(C.SIGN_LORD[ch["lag10"]], 2, "D10 lagna adhipati")
        for n in C.ORDER:
            h = C.house_from(P[n]["d10"], ch["lag10"])
            if h in (1, 10):
                add(n, 1.5, f"D10 {h}va bhavam")
    for n in C.SEVEN:
        if C.dignity(n, P[n]["d10"]) in ("Uchcha", "Swakshetram"):
            add(n, 1, "D10 uchcha/swa")
    out = []
    for n, (sc, why) in w.items():
        mult = 0.6 + 0.08 * C.clamp(P[n]["strength"], 0, 10)
        out.append({"graha": n, "score": round(sc * mult, 2), "why": why, "field": FIELD[n]})
    return sorted(out, key=lambda r: -r["score"])


def vim_section(ch, a):
    yd = a.year_days
    mahas, bal = C.vim_mahas(ch["P"]["Chandrudu"]["lon"], ch["birth"], yd, 12)
    today = dt.datetime.strptime(a.today, "%Y-%m-%d")
    cur = next((m for m in mahas if m["start"] <= today < m["end"]), None)
    per_min = ch["moon_speed"] / 1440.0 / C.NAK_LEN
    shift = C.DASHA_YEARS[mahas[0]["lord"]] * per_min * yd
    sec = {"year_days": yd, "balance_at_birth_years": round(bal, 4),
           "maha_dasas": [C.ser(m) for m in mahas[:10]],
           "current_chain": C.chain_at(mahas, today, yd),
           "antar_dasas_of_current_maha": [C.ser(x) for x in C.sub_periods(
               cur["lord"], cur["years"], cur["start"], yd)] if cur else [],
           "dasa_shift_days_per_birth_minute": round(shift, 2)}
    if a.report_md:
        lord, date = a.report_md.split(":")
        rep = dt.datetime.strptime(date.strip(), "%Y-%m-%d")
        m = next((x for x in mahas if x["lord"] == lord.strip()), None)
        if m:
            diff = (m["start"] - rep).days
            sec["report_check"] = {"lord": m["lord"], "computed_start": C.iso(m["start"]),
                                   "report_start": C.iso(rep), "diff_days": diff,
                                   "ok": abs(diff) <= 3}
    return sec


def natal_report(ch, a):
    P, lag, av = ch["P"], ch["lag"], ch["av"]
    refs = {"Lagnam": lag, "Chandrudu": P["Chandrudu"]["sign"], "Ravi": P["Ravi"]["sign"]}
    elong = (P["Chandrudu"]["lon"] - P["Ravi"]["lon"]) % 360
    paksha = (elong if elong <= 180 else 360 - elong) / 180.0
    ref_strength = {"Lagnam": P[C.SIGN_LORD[lag]]["strength"],
                    "Chandrudu": round(P["Chandrudu"]["strength"] + 4 * paksha - 2, 2),
                    "Ravi": P["Ravi"]["strength"]}
    strongest = max(ref_strength, key=ref_strength.get)
    tenth = {}
    for ref, rs in refs.items():
        ts = (rs + 9) % 12
        lord = C.SIGN_LORD[ts]
        lp = P[lord]
        occ = [n for n in C.ORDER if P[n]["sign"] == ts]
        asp = [n for n in C.ORDER if n not in occ and C.aspects(n, P[n]["sign"], ts)]
        kj = C.SIGN_LORD[lp["d9"]]
        tenth[ref] = {
            "tenth_rasi": C.RASI[ts], "tenth_lord": lord,
            "lord_house_from_ref": C.house_from(lp["sign"], rs),
            "lord_dignity": lp["dignity"], "lord_combust": lp.get("astangatvam", False),
            "lord_strength": lp["strength"], "occupants": occ, "aspected_by": asp,
            "income_source_by_occupants": {n: SOURCE[n] for n in occ if n in SOURCE},
            "karmajeeva": {"tenth_lord_navamsa": C.RASI[lp["d9"]], "graha": kj, "field": FIELD[kj]},
            "sav_tenth": av["sav"][ts],
            "nature": {"element": C.ELEMENT[ts], "quality": C.QUALITY[ts]}}
    l10 = L(ch, 10)
    p10 = P[l10]
    disp = C.SIGN_LORD[p10["sign"]]
    nl = p10["nak_lord"]
    lag10 = ch["lag10"]
    d10l = C.SIGN_LORD[lag10]
    d10 = {"d10_lagna": C.RASI[lag10], "d10_lagna_lord": d10l,
           "d10_lagna_lord_d10_house": C.house_from(P[d10l]["d10"], lag10),
           "lagna_sensitive": ch["d10_sensitive"],
           "sensitivity_minutes": ch["sens"]["d10_lagna"],
           "d1_tenth_lord_in_d10": {"graha": l10, "d10_rasi": C.RASI[p10["d10"]],
                                    "d10_house": C.house_from(p10["d10"], lag10),
                                    "d10_dignity": C.dignity(l10, p10["d10"])},
           "grahas": {n: {"d10_rasi": C.RASI[P[n]["d10"]],
                          "d10_house": C.house_from(P[n]["d10"], lag10),
                          "d10_dignity": C.dignity(n, P[n]["d10"])} for n in C.ORDER},
           "note": "if lagna_sensitive: use d10_rasi/d10_dignity only, never d10_house"}
    grahas = {n: {"rasi": P[n]["rasi"], "deg": P[n]["deg"], "house": P[n]["house"],
                  "dignity": P[n]["dignity"], "strength": P[n]["strength"],
                  "nakshatra": f"{P[n]['nakshatra']}-{P[n]['pada']}", "nak_lord": P[n]["nak_lord"],
                  "d9": C.RASI[P[n]["d9"]], "d10": C.RASI[P[n]["d10"]],
                  "vargottamam": P[n]["vargottamam"], "vakram": P[n]["vakram"],
                  "astangatvam": P[n].get("astangatvam"), "sep_from_ravi": P[n].get("sep_from_ravi"),
                  "dig_bala": P[n].get("dig_bala"),
                  "owns": C.owned_houses(n, lag) if n in C.SEVEN else []} for n in C.ORDER}
    sav_h = {h: av["sav"][(lag + h - 1) % 12] for h in range(1, 13)}
    return {
        "method": {"ayanamsa": "Lahiri", "houses": "whole sign", "node": a.node,
                   "node_aspects": a.node_aspects, "ephemeris": "Swiss Ephemeris (Moshier)"},
        "data_flags": data_flags(ch, a),
        "lagna": {"rasi": C.RASI[lag], "deg": C.dms(ch["asc"]), "d9": C.RASI[ch["lag9"]],
                  "d10": C.RASI[lag10], "sensitivity_minutes": ch["sens"]},
        "janma": {"rasi": P["Chandrudu"]["rasi"],
                  "nakshatra": f"{P['Chandrudu']['nakshatra']}-{P['Chandrudu']['pada']}"},
        "grahas": grahas,
        "karma_bhava": {
            "from_refs": tenth, "ref_strength": ref_strength, "strongest_ref": strongest,
            "lagna_tenth_lord_detail": {
                "lord": l10, "house": p10["house"], "classical": TENTH_LORD_IN_HOUSE[p10["house"]],
                "dispositor": disp, "dispositor_house": P[disp]["house"],
                "nak_lord": nl, "nak_lord_house": P[nl]["house"],
                "d9": C.RASI[p10["d9"]], "d9_dignity": C.dignity(l10, p10["d9"])}},
        "d10": d10,
        "yogas": career_yogas(ch),
        "career_tags": career_tags(ch),
        "field_ranking": field_ranking(ch, tenth, strongest)[:6],
        "ashtakavarga": {"sav_by_house": sav_h,
                         "bav_guru": dict(zip(C.RASI, av["bav"]["Guruvu"])),
                         "bav_shani": dict(zip(C.RASI, av["bav"]["Shani"]))},
        "vimshottari": vim_section(ch, a),
    }


# ---------- timing ----------
def link_score(ch, n, ev, depth=0):
    P, lag = ch["P"], ch["lag"]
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
    if ev != "risk":
        ts_m = (ch["moon_sign"] + 9) % 12
        if P[n]["sign"] == ts_m or (n in C.SEVEN and C.SIGN_LORD[ts_m] == n):
            s += 0.75
            why.append("10va from Chandra")
        if not ch["d10_sensitive"]:
            hd = C.house_from(P[n]["d10"], ch["lag10"])
            if hd in (1, 4, 5, 7, 9, 10):
                s += 0.75
                why.append(f"D10 {hd}va bhavam")
            if C.SIGN_LORD[ch["lag10"]] == n:
                s += 0.75
                why.append("D10 lagna adhipati")
        if n in C.SEVEN:
            dg = C.dignity(n, P[n]["d10"])
            if dg in ("Uchcha", "Swakshetram"):
                s += 0.5
                why.append(f"D10 {dg}")
            elif dg == "Neecha":
                s -= 0.5
                why.append("D10 Neecha")
    for b in spec["neg"]:
        if b in own or h == b:
            s -= 1.0
            why.append(f"linked to {b} (against)")
    if n in C.NODES and depth == 0:
        disp = C.SIGN_LORD[P[n]["sign"]]
        ds, _ = link_score(ch, disp, ev, 1)
        s += 0.6 * ds
        why.append(f"dispositor {disp}")
    if n == C.SIGN_LORD[lag] and ev in ("job", "promotion", "govt", "business"):
        s += 0.5
        why.append("lagnadhipati")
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


def gochara_day(ch, day, ev):
    pos, S = day["pos"], day["S"]
    P, moon, lag, av = ch["P"], ch["moon_sign"], ch["lag"], ch["av"]
    t10, t10m = (lag + 9) % 12, (moon + 9) % 12
    l10s = P[C.lord_of(10, lag)]["sign"]
    sc, neg, tags = 0.0, 0.0, []

    def on(g, x):
        return S[g] == x or C.aspects(g, S[g], x)
    g = S["Guruvu"]
    gm = C.house_from(g, moon)
    if gm in GURU_GOOD:
        v = has_vedha(S, moon, GURU_GOOD[gm], "Guruvu")
        sc += 0.12 if v else 0.30
        tags.append(f"Guruvu {gm}va from Chandra" + (f" - vedha ({v})" if v else " (shubham)"))
    elif gm in (8, 12):
        sc -= 0.05
        tags.append(f"Guruvu {gm}va from Chandra (pratikulam)")
    g10, gl10 = on("Guruvu", t10), on("Guruvu", l10s)
    if g10:
        sc += 0.12
        tags.append("Guru on/drishti 10va bhavam")
    if gl10:
        sc += 0.10
        tags.append("Guru on/drishti 10va adhipati rasi")
    if on("Guruvu", t10m):
        sc += 0.05
        tags.append("Guru on 10va from Chandra")
    gb = av["bav"]["Guruvu"][g]
    sc += 0.08 if gb >= 5 else (0.03 if gb == 4 else -0.05)
    gk = C.kakshya(pos["Guruvu"][0])
    if gk in av["contrib"]["Guruvu"][g]:
        sc += 0.04
        tags.append(f"Guru kakshya {gk} (bindu undi)")
    s = S["Shani"]
    sm = C.house_from(s, moon)
    sb = av["bav"]["Shani"][s]
    soft = ch["shani_fb"] or s in C.OWN["Shani"] or s == C.EXALT["Shani"] or sb >= 4
    if sm in SHANI_GOOD:
        v = has_vedha(S, moon, SHANI_GOOD[sm], "Shani")
        sc += 0.08 if v else 0.20
        tags.append(f"Shani {sm}va from Chandra" + (f" - vedha ({v})" if v else " (shubham)"))
    unmod = False
    if sm in PHASES:
        pen = PHASE_PEN[sm] / (2 if soft else 1)
        sc -= pen
        neg += pen
        unmod = not soft
        tags.append(f"Shani {PHASES[sm]}" + (" (moderated)" if soft else ""))
    s10, sl10 = on("Shani", t10), on("Shani", l10s)
    if s10:
        sc += 0.06
        tags.append("Shani on/drishti 10va bhavam (karma activation)")
    if (g10 or gl10) and (s10 or sl10):
        sc += 0.12
        tags.append("Guru-Shani joint influence: 10va bhavam/adhipati")
    if on("Guruvu", t10m) and on("Shani", t10m):
        sc += 0.05
        tags.append("Guru-Shani joint: 10va from Chandra")
    rm = C.house_from(S["Rahuvu"], moon)
    if rm in (3, 6, 11):
        sc += 0.04
        tags.append(f"Rahuvu {rm}va from Chandra (shubham)")
    nodes10 = [n for n in C.NODES if S[n] in (t10, l10s)]
    if nodes10:
        tags.append(", ".join(nodes10) + " on 10va bhavam/adhipati (akasmika maarpu)")
        if ev == "change":
            sc += 0.08
        elif ev in ("job", "promotion", "govt"):
            sc -= 0.03
    if ev == "foreign" and (C.house_from(S["Rahuvu"], lag) in (9, 12)
                            or C.house_from(s, lag) in (9, 12)):
        sc += 0.05
        tags.append("Rahu/Shani 9/12 from Lagna (videsham)")
    if av["sav"][g] >= 28:
        sc += 0.02
    risk = C.clamp(neg * 3 + 0.15 * len(nodes10) + (0.10 if gm in (8, 12) else 0.0), 0, 1)
    rv = S["Ravi"]
    rmh = C.house_from(rv, moon)
    ravi_ok = ((rmh in RAVI_GOOD and not has_vedha(S, moon, RAVI_GOOD[rmh], "Ravi"))
               or rv in (t10, l10s))
    return {"score": C.clamp(sc, 0, 1), "risk": risk, "tags": tags,
            "unmod": unmod, "ravi_ok": ravi_ok}


def scan_event(ch, rows, eph, ev):
    Lc = {n: link_norm(ch, n, ev) for n in C.ORDER}
    Lr = {n: link_norm(ch, n, "risk") for n in C.ORDER}
    days, i = [], 0
    for e in eph:
        t = e["date"]
        while i < len(rows) - 1 and rows[i]["pd"]["end"] <= t:
            i += 1
        r = rows[i]
        md, ad, pd = r["md"]["lord"], r["ad"]["lord"], r["pd"]["lord"]
        ds = C.clamp(0.25 * Lc[md]["score"] + 0.35 * Lc[ad]["score"] * rel(ch, md, ad)
                     + 0.40 * Lc[pd]["score"] * rel(ch, ad, pd), 0, 1)
        dr = C.clamp(0.25 * Lr[md]["score"] + 0.35 * Lr[ad]["score"] + 0.40 * Lr[pd]["score"], 0, 1)
        g = gochara_day(ch, e, ev)
        days.append({"date": t, "row": i, "dasa": ds, "goch": g["score"],
                     "comb": 0.6 * ds + 0.4 * g["score"], "risk": 0.6 * dr + 0.4 * g["risk"],
                     "tags": g["tags"], "unmod": g["unmod"], "ravi_ok": g["ravi_ok"]})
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


def find_runs(days, key, thr, need_dasa=None, min_len=14, gap=21):
    runs = []
    for i, d in enumerate(days):
        if d[key] >= thr and (need_dasa is None or d["dasa"] >= need_dasa):
            if runs and i - runs[-1][1] <= gap:
                runs[-1][1] = i
            else:
                runs.append([i, i])
    return [r for r in runs if r[1] - r[0] + 1 >= min_len]


def describe(ch, rows, days, run, key, Lc, yd):
    s, e = run
    seg = days[s:e + 1]
    vals = [d[key] for d in seg]
    mx, mean = max(vals), sum(vals) / len(vals)
    am = s + vals.index(mx)
    ps, pe = am, am
    while ps > s and days[ps - 1][key] >= mx - 0.03:
        ps -= 1
    while pe < e and days[pe + 1][key] >= mx - 0.03:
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
    common = [t for t, c in cnt.most_common() if c >= 0.3 * len(seg)]
    pr = rows[days[am]["row"]]
    pk0, pk1 = days[ps]["date"], days[pe]["date"] + dt.timedelta(days=1)
    sds = C.sub_periods(pr["pd"]["lord"], pr["pd"]["years"], pr["pd"]["start"], yd)
    sook = [{"lord": x["lord"], "from": C.iso(x["start"]), "to": C.iso(x["end"]),
             "link": Lc[x["lord"]]["score"]} for x in sds if x["end"] > pk0 and x["start"] < pk1]
    dmean = sum(d["dasa"] for d in seg) / len(seg)
    gmean = sum(d["goch"] for d in seg) / len(seg)
    unmod = sum(1 for d in seg if d["unmod"]) / len(seg)
    out = {"from": C.iso(days[s]["date"]), "to": C.iso(days[e]["date"]),
           "mean": round(mean, 3), "max": round(mx, 3), "band": band(mean),
           "peak": f"{C.iso(days[ps]['date'])} -> {C.iso(days[pe]['date'])}",
           "dasa_chains": chains, "common_gochara": common,
           "peak_gochara": days[am]["tags"],
           "dasa_mean": round(dmean, 3), "gochara_mean": round(gmean, 3)}
    if key == "comb":
        out["sookshma_in_peak"] = sook
        out["sookshma_best"] = [x for x in sook if x["link"] >= 0.5]
        out["ravi_months_in_peak"] = date_ranges([d["date"] for d in days[ps:pe + 1] if d["ravi_ok"]])
        out["f4_hint"] = ("support" if dmean >= 0.55 else "contradiction" if dmean < 0.35 else "neutral")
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
        if abs((r["ad"]["start"] - r["md"]["start"]).days) < 1 and sandhi:
            sandhi.append("MD sandhi")
        out.append({"dasa": f'{r["md"]["lord"]}-{r["ad"]["lord"]}-{r["pd"]["lord"]}',
                    "from": C.iso(r["pd"]["start"]), "to": C.iso(r["pd"]["end"]),
                    "dasa_score": avg("dasa"), "gochara_avg": avg("goch"),
                    "combined": avg("comb"), "risk": avg("risk"),
                    "band": band(avg("comb")), "sandhi": sandhi})
    return out


def timing_report(ch, a):
    yd = a.year_days
    t0 = dt.datetime.strptime(a.from_, "%Y-%m-%d")
    t1 = t0 + dt.timedelta(days=int(365.25 * a.years))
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
    events = [x for x in EVENTS if x != "risk"] if a.event == "all" else [a.event]
    per_min = ch["moon_speed"] / 1440.0 / C.NAK_LEN
    out = {"range": {"from": C.iso(t0), "to": C.iso(t1)},
           "chain_at_start": C.chain_at(mahas, t0, yd),
           "dasa_shift_days_per_birth_minute": round(
               C.DASHA_YEARS[mahas[0]["lord"]] * per_min * yd, 2),
           "data_flags": data_flags(ch, a), "ingresses": ingress, "events": {}}
    risk_days = None
    for ev in events:
        days, Lc = scan_event(ch, rows, eph, ev)
        if risk_days is None:
            risk_days = days
        thr = max(a.threshold, percentile([d["comb"] for d in days], 0.75))
        runs = find_runs(days, "comb", thr, need_dasa=0.45)
        wins = [describe(ch, rows, days, r, "comb", Lc, yd) for r in runs]
        top = sorted(wins, key=lambda w: -w["mean"])[:8]
        out["events"][ev] = {
            "label": EVENTS[ev]["label"], "threshold_used": round(thr, 3),
            "link_scores": Lc,
            "windows": sorted(top, key=lambda w: w["from"]),
            "pd_table": pd_table(rows, days) if len(events) == 1 else "omitted for --event all"}
    rthr = max(0.45, percentile([d["risk"] for d in risk_days], 0.80))
    rruns = find_runs(risk_days, "risk", rthr, min_len=21)
    out["jagratta_windows"] = [describe(ch, rows, risk_days, r, "risk", {}, yd) for r in rruns][:6]
    return out


# ---------- selftest ----------
def selftest():
    ns = argparse.Namespace(date="1999-07-23", time="11:08:00", tz=5.5, lat=16.5062,
                            lon=80.648, node="mean", node_aspects="7", year_days=365.25)
    ch = build_chart(ns)
    P = ch["P"]
    checks = []

    def ok(name, cond, got):
        checks.append({"check": name, "pass": bool(cond), "got": got})
    ok("Lagna Kanya ~21°15'", ch["lag"] == 5 and abs(ch["asc"] % 30 - 21.248) < 0.1,
       f"{C.RASI[ch['lag']]} {C.dms(ch['asc'])}")
    m = P["Chandrudu"]
    ok("Chandrudu Vruschikam ~07°33' Anuradha-2",
       m["sign"] == 7 and abs(m["lon"] % 30 - 7.553) < 0.05 and m["nakshatra"] == "Anuradha"
       and m["pada"] == 2, f"{m['rasi']} {m['deg']} {m['nakshatra']}-{m['pada']}")
    mahas, _ = C.vim_mahas(m["lon"], ch["birth"], 365.25, 12)
    bu = next(x for x in mahas if x["lord"] == "Budhudu")
    ok("Budha MD start ~2012-07-18", abs((bu["start"] - dt.datetime(2012, 7, 18)).days) <= 3,
       C.iso(bu["start"]))
    rh = next(x for x in C.sub_periods("Budhudu", 17, bu["start"], 365.25) if x["lord"] == "Shani")
    ok("Budha-Shani AD ~2026-11-08 -> ~2029-07-18",
       abs((rh["start"] - dt.datetime(2026, 11, 8)).days) <= 3
       and abs((rh["end"] - dt.datetime(2029, 7, 18)).days) <= 3,
       f"{C.iso(rh['start'])} -> {C.iso(rh['end'])}")
    ok("D9 lagna Karkatakam", ch["lag9"] == 3, C.RASI[ch["lag9"]])
    ok("D10 lagna Dhanussu", ch["lag10"] == 8, C.RASI[ch["lag10"]])
    ok("Budhudu combust ~5.7°", P["Budhudu"].get("astangatvam")
       and abs(P["Budhudu"]["sep_from_ravi"] - 5.68) < 0.3, P["Budhudu"].get("sep_from_ravi"))
    exp = [30, 28, 28, 30, 24, 32, 21, 31, 30, 28, 33, 22]
    ok("SAV regression (synthetic chart)", ch["av"]["sav"] == exp, ch["av"]["sav"])
    ok("BAV Guru in Vrushabham = 7", ch["av"]["bav"]["Guruvu"][1] == 7, ch["av"]["bav"]["Guruvu"][1])
    ok("BAV Shani in Kumbham = 6", ch["av"]["bav"]["Shani"][10] == 6, ch["av"]["bav"]["Shani"][10])
    print(json.dumps({"all_pass": all(c["pass"] for c in checks), "checks": checks},
                     indent=2, ensure_ascii=False, default=str))


# ---------- CLI ----------
def main():
    base = argparse.ArgumentParser(add_help=False)
    base.add_argument("--date", required=True, help="YYYY-MM-DD")
    base.add_argument("--time", required=True, help="HH:MM[:SS] local")
    base.add_argument("--tz", type=float, required=True, help="hours east of UTC, e.g. 5.5")
    base.add_argument("--lat", type=float, required=True, help="decimal, N positive")
    base.add_argument("--lon", type=float, required=True, help="decimal, E positive")
    base.add_argument("--node", choices=["mean", "true"], default="mean")
    base.add_argument("--node-aspects", dest="node_aspects", choices=["7", "579"], default="7",
                      help="master rules.md: 7th only")
    base.add_argument("--year-days", dest="year_days", type=float, default=365.25)
    base.add_argument("--today", default=dt.date.today().isoformat())
    base.add_argument("--report-md", dest="report_md", default=None,
                      help='cross-check, e.g. "Budhudu:2016-11-02"')
    ap = argparse.ArgumentParser(description="Andhra Parashari /career calculator")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("natal", parents=[base])
    pt = sub.add_parser("timing", parents=[base])
    pt.add_argument("--event", choices=[e for e in EVENTS if e != "risk"] + ["all"], default="job")
    pt.add_argument("--from", dest="from_", default=dt.date.today().isoformat())
    pt.add_argument("--years", type=float, default=3.0)
    pt.add_argument("--threshold", type=float, default=0.50)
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