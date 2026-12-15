#!/usr/bin/env python3
"""
compat_engine.py - calculator for the /compatibility sub-skill of andhra-jyotisham.

  match    : two partners -> Ashtakoota (36, Andhra standard tables) with dosha
             parihara, South Indian checks (Rajju, Vedha, Mahendra, Stree Deergha),
             Kuja dosham samyam, cross-chart factors (7th-fit, lagna lords,
             Shukra-Kuja, Guru protection, malefic pressure, promise/tempo,
             married-life complementarity, D9), optional joint marriage windows,
             joint strain periods, wedding-date check, goods/flaws, confidence
  koota    : Moon nakshatra-pada only (no birth time) -> Ashtakoota + South checks
  selftest : hand-verified reference cases

Partners are given as full birth data (--a-date ... --a-gender) or Moon only
(--a-moon Rohini-2). Rows/columns of Andhra tables are bride/groom; for any pair
that is not male+female both orientations are computed.

Needs jyotish_core.py here and ../../marriage/scripts/marriage_engine.py.
"""
import argparse
import datetime as dt
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
MARRIAGE = os.path.normpath(os.path.join(HERE, "..", "..", "marriage", "scripts"))
sys.path.insert(0, HERE)
sys.path.insert(1, MARRIAGE)
import jyotish_core as C  # noqa: E402

try:
    import marriage_engine as M  # noqa: E402
except ImportError:  # koota-only mode still works
    M = None

NL = C.NAK_LEN
PADA_LEN = NL / 4

# ---------- Ashtakoota tables (rules §2) ----------
VARNA_RANK = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4]          # by rasi; 4 = highest
VARNA_NAME = {4: "Brahmana", 3: "Kshatriya", 2: "Vaishya", 1: "Shudra"}
GRAHA_VARNA = {"Guruvu": 4, "Shukrudu": 4, "Ravi": 3, "Kujudu": 3, "Chandrudu": 2,
               "Budhudu": 1, "Shani": 1}

VASHYA_GROUPS = ["Chatushpada", "Nara", "Jalachara", "Vanachara", "Keeta"]
VASHYA = [  # rows bride, cols groom
    [2, 1, 1, 0, 1],
    [1, 2, 0.5, 0, 1],
    [1, 0.5, 2, 1, 1],
    [0, 0, 1, 2, 0],
    [1, 0, 1, 0, 2],
]

YONI_NAMES = ["Ashwam", "Gajam", "Mesham", "Sarpam", "Shwanam", "Marjalam", "Mushikam",
              "Gow", "Mahisham", "Vyaghram", "Mrugam", "Vanaram", "Nakulam", "Simham"]
YONI_OF = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1]
YONI = [
    [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1],
    [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
    [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
    [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
    [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
    [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
    [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
    [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
    [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
    [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
    [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
    [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
    [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
    [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
]
MAHAVAIRA = {(0, 8), (1, 13), (2, 11), (3, 12), (4, 10), (5, 6), (7, 9)}

GANA_NAMES = ["Deva", "Manushya", "Rakshasa"]
GANA_OF = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0]
GANA = [  # rows bride, cols groom
    [6, 6, 0],
    [5, 6, 0],
    [1, 0, 6],
]

NADI_NAMES = ["Adi", "Madhya", "Antya"]
NADI_OF = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2]
NARADA_NADI_OK = {"Rohini", "Arudra", "Makha", "Pushyami", "Visakha", "Shravanam",
                  "Bharani", "Uttarabhadra"}
PIYUSHA_NADI_OK = {"Rohini", "Arudra", "Mrugasira", "Krittika", "Pushyami", "Shravanam",
                   "Revati", "Uttarabhadra"}

BHAKOOTA_DOSHA = {2: "dwirdwadasha (2/12)", 12: "dwirdwadasha (2/12)",
                  5: "navapanchaka (5/9)", 9: "navapanchaka (5/9)",
                  6: "shashtashtaka (6/8)", 8: "shashtashtaka (6/8)"}

# ---------- South Indian tables (rules §3) ----------
RAJJU_NAMES = ["Paada", "Kati", "Nabhi", "Kantha", "Siro"]
RAJJU_CYCLE = [0, 1, 2, 3, 4, 3, 2, 1, 0]
MAHENDRA = {4, 7, 10, 13, 16, 19, 22, 25}
VEDHA_TRIPLE = {4, 13, 22}


def rajju_of(i):
    return RAJJU_CYCLE[i % 9]


VEDHA_PAIRS = [(0, 17), (1, 16), (2, 15), (3, 14),          # index sum 17
               (5, 21), (6, 20), (7, 19), (8, 18),          # sum 26
               (9, 26), (10, 25), (11, 24), (12, 23)]       # sum 35


def vedha_partners(i):
    if i in VEDHA_TRIPLE:
        return VEDHA_TRIPLE - {i}
    return {b if a == i else a for a, b in VEDHA_PAIRS if i in (a, b)}


# ---------- helpers ----------
def view(a, b):
    """How graha a regards graha b: F, N or E (naisargika)."""
    if a == b:
        return "F"
    if b in C.FRIENDS[a]:
        return "F"
    if b in C.ENEMIES[a]:
        return "E"
    return "N"


MAITRI_POINTS = {"FF": 5, "FN": 4, "NF": 4, "NN": 3, "FE": 1, "EF": 1,
                 "NE": 0.5, "EN": 0.5, "EE": 0}


def maitri(a, b):
    if a == b:
        return 5
    return MAITRI_POINTS[view(a, b) + view(b, a)]


def mutual_friends(a, b):
    return a == b or (view(a, b) == "F" and view(b, a) == "F")


def vashya_group(lon):
    s, d = C.sign_of(lon), C.norm(lon) % 30
    if s in (0, 1):
        return 0
    if s in (2, 5, 6, 10):
        return 1
    if s in (3, 11):
        return 2
    if s == 4:
        return 3
    if s == 7:
        return 4
    if s == 8:
        return 1 if d < 15 else 0
    return 0 if d < 15 else 2          # Makaram


def count(frm, to):
    return (to - frm) % 27 + 1


def tara_ok(c):
    return (c % 9) not in (3, 5, 7)


def moon_info(lon):
    lon = C.norm(lon)
    i = int(lon // NL)
    pada = int((lon % NL) // PADA_LEN) + 1
    s = C.sign_of(lon)
    into = lon % NL
    flags = []
    if into < 0.6 or NL - into < 0.6:
        flags.append("Chandrudu nakshatra anchu (0.6°) daggara: kootalu maravochu")
    d = lon % 30
    if s in (8, 9) and abs(d - 15) < 0.6:
        flags.append("Chandrudu Dhanussu/Makaram 15° daggara: Vashya group maravochu")
    return {"lon": round(lon, 4), "rasi": C.RASI[s], "sign": s, "nak_i": i,
            "nakshatra": C.NAK[i], "pada": pada, "lord": C.SIGN_LORD[s],
            "gana": GANA_NAMES[GANA_OF[i]], "nadi": NADI_NAMES[NADI_OF[i]],
            "yoni": YONI_NAMES[YONI_OF[i]], "rajju": RAJJU_NAMES[rajju_of(i)],
            "vashya": VASHYA_GROUPS[vashya_group(lon)],
            "varna": VARNA_NAME[VARNA_RANK[s]], "sensitive": flags}


VASHYA_AMBIG = "Chandrudu pada Dhanussu/Makaram 15° ni daatutundi: Vashya group nirdharinchalemu (exact Moon degree kavali)"


def pada_vashya_ambiguous(lon):
    """True when the whole pada containing lon straddles Dhanussu/Makaram 15° (pada-only input)."""
    lon = C.norm(lon)
    start = (lon // PADA_LEN) * PADA_LEN
    for split in (8 * 30 + 15, 9 * 30 + 15):
        if start < split < start + PADA_LEN:
            return True
    return False


def parse_moon(text):
    """'Rohini-2' -> Moon longitude at the middle of that pada."""
    name, _, p = text.replace(" ", "").rpartition("-")
    if not name:
        raise ValueError("use NAKSHATRA-PADA, e.g. Rohini-2")
    idx = {n.lower(): k for k, n in enumerate(C.NAK)}.get(name.lower())
    if idx is None:
        raise ValueError(f"unknown nakshatra {name!r}; use one of {C.NAK}")
    pada = int(p)
    if not 1 <= pada <= 4:
        raise ValueError("pada must be 1-4")
    return idx * NL + (pada - 0.5) * PADA_LEN


# ---------- Ashtakoota ----------
def ashtakoota(bride_lon, groom_lon):
    b, g = moon_info(bride_lon), moon_info(groom_lon)
    bi, gi, bs, gs = b["nak_i"], g["nak_i"], b["sign"], g["sign"]
    bl, gl = b["lord"], g["lord"]
    same_nak, same_sign = bi == gi, bs == gs
    K, doshas = {}, []

    # 1 Varna
    v = 1 if VARNA_RANK[gs] >= VARNA_RANK[bs] else 0
    par = []
    if v == 0 and GRAHA_VARNA[gl] > GRAHA_VARNA[bl]:
        par.append("varudi rasi adhipati graha-varna ekkuva [A]")
    K["varna"] = {"score": v, "max": 1, "bride": b["varna"], "groom": g["varna"],
                  "parihara": par}
    # 2 Vashya
    vb, vg = vashya_group(bride_lon), vashya_group(groom_lon)
    K["vashya"] = {"score": VASHYA[vb][vg], "max": 2, "bride": VASHYA_GROUPS[vb],
                   "groom": VASHYA_GROUPS[vg], "parihara": []}
    # 3 Tara
    c_bg, c_gb = count(bi, gi), count(gi, bi)
    t = 1.5 * tara_ok(c_bg) + 1.5 * tara_ok(c_gb)
    K["tara"] = {"score": t, "max": 3, "count_bride_to_groom": c_bg,
                 "count_groom_to_bride": c_gb, "parihara": []}
    # 4 Yoni
    yb, yg = YONI_OF[bi], YONI_OF[gi]
    y = YONI[yb][yg]
    mv = tuple(sorted((yb, yg))) in MAHAVAIRA
    K["yoni"] = {"score": y, "max": 4, "bride": YONI_NAMES[yb], "groom": YONI_NAMES[yg],
                 "mahavaira": mv, "parihara": []}
    # 5 Graha Maitri
    gm = maitri(bl, gl)
    K["graha_maitri"] = {"score": gm, "max": 5, "bride_lord": bl, "groom_lord": gl,
                         "views": view(bl, gl) + "/" + view(gl, bl), "parihara": []}
    # 6 Gana
    ga = GANA[GANA_OF[bi]][GANA_OF[gi]]
    K["gana"] = {"score": ga, "max": 6, "bride": b["gana"], "groom": g["gana"], "parihara": []}
    # 7 Bhakoota
    n_bg, n_gb = (gs - bs) % 12 + 1, (bs - gs) % 12 + 1
    bh_dosha = n_bg in BHAKOOTA_DOSHA
    K["bhakoota"] = {"score": 0 if bh_dosha else 7, "max": 7, "relation": f"{n_bg}/{n_gb}",
                     "dosha": BHAKOOTA_DOSHA.get(n_bg), "parihara": [], "notes": []}
    if bh_dosha and n_bg == 9:
        K["bhakoota"]["notes"].append(
            "vadhuvu rasi varudi rasi nunchi 9 lo: Jyotih Prakasam prakaram shubham (score maradu)")
    # 8 Nadi
    nd_dosha = NADI_OF[bi] == NADI_OF[gi]
    K["nadi"] = {"score": 0 if nd_dosha else 8, "max": 8, "bride": b["nadi"], "groom": g["nadi"],
                 "parihara": []}

    # parihara
    if K["yoni"]["score"] <= 1 and not mv:
        if gm >= 4:
            K["yoni"]["parihara"].append("Graha Maitri >= 4 [A]")
        if not bh_dosha and not nd_dosha:
            K["yoni"]["parihara"].append("Nadi, Bhakoota dosha leni [A]")
    if ga <= 1:
        p = K["gana"]["parihara"]
        if mutual_friends(bl, gl):
            p.append("rasi adhipatulu paraspara mitrulu [A]")
        if t == 3:
            p.append("Tara poorti (3) [A]")
        if gm == 5:
            p.append("Graha Maitri poorti (5) [Jyotirnibandha]")
        if (same_nak and not same_sign) or (same_sign and not same_nak):
            p.append("oke nakshatram vere rasi / oke rasi vere nakshatram [Jyotirnibandha]")
    if bh_dosha:
        if bl == gl:
            K["bhakoota"]["parihara"].append("rendu rasulaku oke adhipati [A]")
        elif mutual_friends(bl, gl):
            K["bhakoota"]["parihara"].append("rasi adhipatulu paraspara mitrulu [A]")
    if nd_dosha:
        p = K["nadi"]["parihara"]
        if (same_nak and not same_sign) or (same_sign and not same_nak):
            p.append("oke nakshatram vere rasi / oke rasi vere nakshatram [Jyotirnibandha] (balamaina)")
        if mutual_friends(bl, gl):
            p.append("rasi adhipatulu same/paraspara mitrulu [Muhurta Ganapati] (balamaina)")
        if b["nakshatra"] in NARADA_NADI_OK and g["nakshatra"] in NARADA_NADI_OK:
            p.append("Narada Samhita nakshatra list (balaheenamaina)")
        if b["nakshatra"] in PIYUSHA_NADI_OK and g["nakshatra"] in PIYUSHA_NADI_OK:
            p.append("Piyushadhara nakshatra list (balaheenamaina)")
        if same_nak and b["pada"] == g["pada"]:
            p.clear()
            p.append("oke nakshatram, oke padam: parihara vartinchadu")
            K["nadi"]["parihara_void"] = True

    total = sum(k["score"] for k in K.values())
    for name in ("varna", "vashya", "tara", "yoni", "graha_maitri", "gana", "bhakoota", "nadi"):
        k = K[name]
        if is_low(k["score"], k["max"]):
            strong = [x for x in k["parihara"] if "balaheenamaina" not in x and "vartinchadu" not in x]
            weak = [x for x in k["parihara"] if "balaheenamaina" in x]
            status = ("raddu (parihara)" if strong else
                      "parshvikamga raddu (balaheenamaina parihara)" if weak else "nilustundi")
            doshas.append({"koota": name, "score": k["score"], "max": k["max"],
                           "kind": "dosham" if k["score"] == 0 else "takkuva marks",
                           "status": status, "parihara": k["parihara"]})
    bh_adverse = bh_dosha and not K["bhakoota"]["parihara"]
    band = band_of(total, bh_adverse)
    return {"bride": b, "groom": g, "kootas": K, "total": total, "max": 36,
            "band": band, "bhakoota_adverse": bh_adverse, "doshas": doshas}


def is_low(score, mx):
    """A koota is a flaw at 0 (dosham) or at <= 25% of its max (takkuva marks): rules §2.10."""
    return score / mx <= 0.25


def band_of(total, bh_adverse):
    if bh_adverse:
        return ("unfavourable" if total <= 20 else "madhyamam" if total <= 25
                else "uttamam" if total < 30 else "ati uttamam")
    return ("unsuitable (alpam)" if total <= 16 else "madhyamam" if total <= 20
            else "uttamam" if total <= 30 else "ati uttamam")


# ---------- South Indian checks ----------
def south_checks(bride_lon, groom_lon):
    bi, gi = moon_info(bride_lon)["nak_i"], moon_info(groom_lon)["nak_i"]
    c = count(bi, gi)
    sd = "uttamam" if c >= 13 else ("madhyamam" if c >= 9 else "adhamam")
    out = {
        "rajju": {"bride": RAJJU_NAMES[rajju_of(bi)], "groom": RAJJU_NAMES[rajju_of(gi)],
                  "dosha": rajju_of(bi) == rajju_of(gi)},
        "vedha": {"dosha": gi in vedha_partners(bi)},
        "mahendra": {"count": c, "ok": c in MAHENDRA},
        "stree_deergha": {"count": c, "level": sd},
        "eka_nakshatra": bi == gi,
    }
    return out


# ---------- chart building ----------
def partner_ns(a, p):
    g = lambda k: getattr(a, f"{p}_{k}")  # noqa: E731
    return argparse.Namespace(date=g("date"), time=g("time"), tz=g("tz"), lat=g("lat"),
                              lon=g("lon"), gender=g("gender"), node=a.node,
                              node_aspects=a.node_aspects, year_days=a.year_days,
                              today=a.today, min_age=None)


def time_quality(ns, source):
    if source and source != "auto":
        return source
    tp = ns.time.split(":")
    mm, ss = int(tp[1]), (int(tp[2]) if len(tp) > 2 else 0)
    return "round" if mm % 15 == 0 and ss == 0 else "unknown"


D_TABLE = {"record": 85, "unknown": 75, "round": 60, "range": 45, "none": 35}
D_UP = {35: 45, 45: 60, 60: 75, 75: 85, 85: 85}


def chart_d(ch, quality):
    d = D_TABLE[quality]
    if ch is not None:
        x = ch["asc"] % 30
        if x < 1 or x > 29:
            d -= 15
    return d


# ---------- Kuja dosham samyam ----------
def kuja_samyam(cha, chb):
    def summary(ch):
        k = ch["kuja"]
        refs = [r for r in ("Lagnam", "Chandrudu", "Shukrudu") if k[r]["net"]]
        return {"net": k["net_dosham"], "intensity": len(refs), "from": refs, "detail": k}

    sa, sb = summary(cha), summary(chb)

    def malefic_samya(other):
        P = other["P"]
        return [n for n in ("Shani", "Rahuvu", "Kujudu") if P[n]["house"] in (1, 2, 4, 7, 8, 12)]
    if sa["net"] and sb["net"]:
        verdict, mit = "samyam (iddarikee undi: balanced)", []
    elif not sa["net"] and not sb["net"]:
        verdict, mit = "iddarikee net dosham ledu", []
    else:
        who, other = ("A", chb) if sa["net"] else ("B", cha)
        mit = malefic_samya(other)
        verdict = (f"{who} ki matrame net dosham: lopam"
                   + (" (rendo jatakam lo papa samya avakasam [T])" if mit else ""))
    return {"A": sa, "B": sb, "verdict": verdict, "papa_samya": mit,
            "mismatch": sa["net"] != sb["net"]}


# ---------- cross-chart ----------
def on(ch_src, graha, sign):
    p = ch_src["P"][graha]
    return p["sign"] == sign or C.aspects(graha, p["sign"], sign)


def seventh_fit(native, partner):
    lag = native["lag"]
    t7 = (lag + 6) % 12
    l7s = native["P"][C.lord_of(7, lag)]["sign"]
    hits = []
    for lab, s in (("Lagnam", partner["lag"]), ("Chandrudu", partner["moon_sign"])):
        if s == t7:
            hits.append(f"partner {lab} = 7va rasi")
        elif s == l7s:
            hits.append(f"partner {lab} = 7va adhipati rasi")
        elif C.house_from(s, t7) in (5, 9):
            hits.append(f"partner {lab} 7va rasi ki trikonam")
    return hits


def cross_factors(cha, chb):
    goods, flaws = [], []

    def g(x, w, src, why):
        goods.append({"item": x, "weight": w, "source": src, "why": why})

    def f(x, w, src, why, parihara=None):
        flaws.append({"item": x, "weight": w, "source": src, "why": why,
                      "parihara": parihara or []})
    for nat, par, n1, n2 in ((cha, chb, "A", "B"), (chb, cha, "B", "A")):
        h = seventh_fit(nat, par)
        if h:
            g(f"{n2} {n1} jatakam lo 7va bhavaniki saripotunnaru", 1, "[T]", h)
    la, lb = C.lord_of(1, cha["lag"]), C.lord_of(1, chb["lag"])
    vv = view(la, lb) + view(lb, la)
    if la == lb or vv in ("FF", "FN", "NF"):
        g("lagnadhipatulu mitrulu", 1, "[T]", [f"{la}-{lb} {vv}"])
    elif vv in ("EE", "EN", "NE"):
        f("lagnadhipatulu shatruvulu", 1, "[T]", [f"{la}-{lb} {vv}"],
          ["swabhava bhedalu: okari space ni gouravinchadam"])
    sk = []
    if on(cha, "Kujudu", chb["P"]["Shukrudu"]["sign"]):
        sk.append("A Kuja -> B Shukra")
    if on(chb, "Kujudu", cha["P"]["Shukrudu"]["sign"]):
        sk.append("B Kuja -> A Shukra")
    if sk:
        g("Shukra-Kuja aakarshana (cross)", 1, "[T]", sk)
    if len(sk) == 2 and (on(cha, "Kujudu", chb["moon_sign"]) or on(chb, "Kujudu", cha["moon_sign"])):
        f("teevramaina passion + tvaraga godavalu", 0.5, "[T]", sk + ["Kuja on Chandra"],
          ["kopam vachhinappudu viraamam; tarvata matladadam"])
    for nat, par, n1, n2 in ((cha, chb, "A", "B"), (chb, cha, "B", "A")):
        t7 = (nat["lag"] + 6) % 12
        hits = [lab for lab, s in (("Chandrudu", nat["moon_sign"]), ("Lagnam", nat["lag"]),
                                   ("7va rasi", t7)) if on(par, "Guruvu", s)]
        if hits:
            g(f"{n2} Guruvu {n1} {', '.join(hits)} meeda: raksha", 1, "[T]", hits)
        mp = [f"{x} on {lab}" for x in ("Shani", "Rahuvu", "Ketuvu")
              for lab, s in (("Chandrudu", nat["moon_sign"]), ("7va rasi", t7))
              if par["P"][x]["sign"] == s]
        if mp:
            f(f"{n2} papa grahalu {n1} Chandra/7 meeda", 1, "[T]", mp,
              ["ottidi samayallo opika; bhadhyatalu panchukovadam"])
    pa, pb = M.promise(cha), M.promise(chb)
    for n1, pr in (("A", pa), ("B", pb)):
        if pr["promise"] == "weak":
            f(f"{n1} jatakam lo vivaha vagdanam balaheenam (aalasyam soochana)", 1, "[C]",
              pr["delay"], ["kalam teesukovadam; tondara nirnayalu vaddu"])
    if {pa["tempo"], pb["tempo"]} == {"early", "late"}:
        f("vivaha tempo bhedam (okaru early, okaru late)", 0.5, "[C]",
          [f"A {pa['tempo']}, B {pb['tempo']}"], ["timing pai iddaru angeekarinchali"])
    ma, mb = M.married_life(cha)["dimensions"], M.married_life(chb)["dimensions"]
    comp, shared = [], []
    for k in ma:
        x, y = ma[k]["score"], mb[k]["score"]
        if (x >= 6 and y <= 3) or (y >= 6 and x <= 3):
            comp.append(f"{k}: A {x} / B {y}")
        if x <= 3 and y <= 3:
            shared.append(f"{k}: A {x} / B {y}")
    if comp:
        g("okari balam marokari lopanni poorti chestundi", 1, "[M]", comp)
    if shared:
        f("iddarikee oke balaheenamaina konam", 1, "[M]", shared,
          ["aa vishayam meeda spashtamaina oppandam, counselling sahayam"])
    d9 = {}
    for n1, ch in (("A", cha), ("B", chb)):
        Kk = ch["karaka"]
        dg = C.dignity(Kk, ch["P"][Kk]["d9"])
        d9[n1] = {"karaka": Kk, "d9": C.RASI[ch["P"][Kk]["d9"]], "dignity": dg}
        if dg in ("Uchcha", "Swakshetram"):
            g(f"{n1} karaka {Kk} D9 lo {dg}", 1, "[C]", [d9[n1]["d9"]])
        elif dg == "Neecha":
            f(f"{n1} karaka {Kk} D9 lo Neecha", 1, "[C]", [d9[n1]["d9"]],
              ["sambandham nilupukovadaniki ekkuva shraddha"])
    if not cha["d9_sensitive"] and not chb["d9_sensitive"]:
        a9, b9 = C.SIGN_LORD[cha["lag9"]], C.SIGN_LORD[chb["lag9"]]
        v9 = view(a9, b9) + view(b9, a9)
        if a9 == b9 or v9 in ("FF", "FN", "NF"):
            g("D9 lagnadhipatulu mitrulu", 0.5, "[C]", [f"{a9}-{b9} {v9}"])
        elif v9 in ("EE", "EN", "NE"):
            f("D9 lagnadhipatulu shatruvulu", 0.5, "[C]", [f"{a9}-{b9} {v9}"])
    return {"goods": goods, "flaws": flaws, "promise": {"A": pa, "B": pb},
            "married_life": {"A": {k: v["score"] for k, v in ma.items()},
                             "B": {k: v["score"] for k, v in mb.items()}}, "d9": d9}


# ---------- timing ----------
def strain_lord(ch, lord):
    if lord in C.NODES:
        return ch["P"][lord]["house"] in C.DUSTHANA
    own = set(C.owned_houses(lord, ch["lag"]))
    return bool(own & {6, 8, 12}) and not own & {1, 5, 9}


def antar_list(ch, t0, t1, yd):
    mahas, _ = C.vim_mahas(ch["P"]["Chandrudu"]["lon"], ch["birth"], yd, 12)
    out = []
    for md in mahas:
        if md["end"] < t0 or md["start"] > t1:
            continue
        for ad in C.sub_periods(md["lord"], md["years"], md["start"], yd):
            if ad["end"] < t0 or ad["start"] > t1:
                continue
            out.append({"md": md["lord"], "ad": ad["lord"], "start": ad["start"], "end": ad["end"]})
    return out, mahas


def joint_strain(cha, chb, t0, years, yd):
    t1 = t0 + dt.timedelta(days=int(365.25 * years))
    la, _ = antar_list(cha, t0, t1, yd)
    lb, _ = antar_list(chb, t0, t1, yd)
    out = []
    for x in la:
        if not strain_lord(cha, x["ad"]):
            continue
        for y in lb:
            if not strain_lord(chb, y["ad"]):
                continue
            s, e = max(x["start"], y["start"], t0), min(x["end"], y["end"], t1)
            if (e - s).days >= 30:
                out.append({"from": C.iso(s), "to": C.iso(e),
                            "A": f"{x['md']}-{x['ad']}", "B": f"{y['md']}-{y['ad']}"})
    return out


def timing_ns(base, t0, years):
    return argparse.Namespace(**{**vars(base), "from_": C.iso(t0), "years": years,
                                 "event": "marriage", "threshold": 0.50, "min_age": None})


def joint_windows(cha, chb, nsa, nsb, t0, years):
    ta = M.timing_report(cha, timing_ns(nsa, t0, years))
    tb = M.timing_report(chb, timing_ns(nsb, t0, years))
    if "events" not in ta or "events" not in tb:
        return {"error": "timing unavailable (legal age / range)", "A": ta, "B": tb}
    pa, pb = ta["events"]["marriage"]["pd_table"], tb["events"]["marriage"]["pd_table"]
    rows = []
    for x in pa:
        if x["dasa_score"] < 0.30 or x["combined"] < 0.40:
            continue
        for y in pb:
            if y["dasa_score"] < 0.30 or y["combined"] < 0.40:
                continue
            s, e = max(x["from"], y["from"]), min(x["to"], y["to"])
            if s < e and (dt.date.fromisoformat(e) - dt.date.fromisoformat(s)).days >= 14:
                m = min(x["combined"], y["combined"])
                rows.append({"from": s, "to": e, "A": x["dasa"], "B": y["dasa"],
                             "A_combined": x["combined"], "B_combined": y["combined"],
                             "joint": round(m, 3),
                             "band": "madhyamam" if m >= 0.50 else "mixed"})
    rows.sort(key=lambda r: -r["joint"])
    return {"joint_windows": rows[:8],
            "A_first_strong": ta["events"]["marriage"]["first_strong_window"],
            "B_first_strong": tb["events"]["marriage"]["first_strong_window"],
            "dasa_shift_days_per_birth_minute": {
                "A": ta["dasa_shift_days_per_birth_minute"],
                "B": tb["dasa_shift_days_per_birth_minute"]}}


PHASES = {12: "Elinati-1", 1: "Elinati-2 (peak)", 2: "Elinati-3", 4: "Ardhashtama", 8: "Ashtama"}


def wedding_check(ch, ns, when):
    yd = ns.year_days
    _, mahas = antar_list(ch, when, when, yd)
    chain = C.chain_at(mahas, when, yd)
    md_edges = [m["start"] for m in mahas] + [m["end"] for m in mahas]
    cur_md = next(m for m in mahas if m["start"] <= when < m["end"])
    ad_edges = []
    near = dt.timedelta(days=3 * 365)
    for m in mahas:
        if m["start"] - near <= when <= m["end"] + near:
            for ad in C.sub_periods(m["lord"], m["years"], m["start"], yd):
                ad_edges += [ad["start"], ad["end"]]
    md_gap = min(abs((e - when).days) for e in md_edges)
    ad_gap = min(abs((e - when).days) for e in ad_edges)
    pos = C.positions(C.jd_noon_ist(when))
    sh, gu = C.sign_of(pos["Shani"][0]), C.sign_of(pos["Guruvu"][0])
    hs, hg = C.house_from(sh, ch["moon_sign"]), C.house_from(gu, ch["moon_sign"])
    phase = PHASES.get(hs)
    mod = []
    if phase:
        if ch["shani_fb"]:
            mod.append("Shani ee lagnaniki shubhudu")
        if sh in (9, 10, 6):
            mod.append("Shani swa/uchcha rasi lo gochara")
        if ch["av"]["bav"]["Shani"][sh] >= 4:
            mod.append(f"Shani BAV {ch['av']['bav']['Shani'][sh]} >= 4")
    tr = M.timing_report(ch, timing_ns(ns, when - dt.timedelta(days=10), 0.06))
    pd_row = None
    if "events" in tr:
        for r in tr["events"]["marriage"]["pd_table"]:
            if r["from"] <= C.iso(when) < r["to"]:
                pd_row = r
    return {"chain": [f"{c['level']}: {c['lord']}" for c in chain],
            "md_sandhi": md_gap <= 180, "md_gap_days": md_gap,
            "ad_sandhi": ad_gap <= 30, "ad_gap_days": ad_gap,
            "shani_from_moon": hs, "shani_phase": phase, "shani_moderation": mod,
            "shani_unmoderated": bool(phase in ("Elinati-2 (peak)", "Ashtama") and not mod),
            "guru_from_moon": hg, "guru_good": hg in (2, 5, 7, 9, 11),
            "own_marriage_pd": pd_row,
            "own_pd_favourable": bool(pd_row and pd_row["combined"] >= 0.45)}


# ---------- confidence & verdict ----------
def confidence(koota, cross, kuja, south, d_koota, d_chart, joint=None, wed=None):
    sup, con = [], []
    if koota["band"] in ("uttamam", "ati uttamam"):
        sup.append(f"F1 koota {koota['total']}/36 {koota['band']}")
    elif koota["band"] in ("unsuitable (alpam)", "unfavourable"):
        con.append(f"F1 koota {koota['total']}/36 {koota['band']}")
    if cross is not None:
        if any("Shukra-Kuja" in x["item"] or "raksha" in x["item"] for x in cross["goods"]):
            sup.append("F2 Shukra-Kuja cross / Guru raksha")
        if any("papa grahalu" in x["item"] for x in cross["flaws"]):
            con.append("F2 papa graha ottidi")
        dg = [v["dignity"] for v in cross["d9"].values()]
        if any(x in ("Uchcha", "Swakshetram") for x in dg):
            sup.append("F3 D9 karaka balam")
        if "Neecha" in dg:
            con.append("F3 D9 karaka neecha")
    if joint and joint.get("joint_windows"):
        if joint["joint_windows"][0]["joint"] >= 0.50:
            sup.append("F4 joint window >= 0.50")
    if joint and joint.get("strain_overlaps_best"):
        con.append("F4 joint strain overlaps best window")
    if wed:
        bad = [k for k, w in wed.items() if w["shani_unmoderated"]]
        if bad:
            con.append("F5 Shani peak/Ashtama at wedding: " + ",".join(bad))
        else:
            sup.append("F5 wedding date gochara clear")
    uncancelled = [d["koota"] for d in koota["doshas"]
                   if d["status"] == "nilustundi" and d["koota"] in ("nadi", "bhakoota")]
    if south["rajju"]["dosha"]:
        uncancelled.append("rajju")
    if kuja is not None and kuja["mismatch"] and not kuja["papa_samya"]:
        uncancelled.append("kuja mismatch")
    partial = [d["koota"] for d in koota["doshas"]
               if d["status"].startswith("parshvikamga") and d["koota"] in ("nadi", "bhakoota")]
    if uncancelled:
        con.append("F6 " + ", ".join(uncancelled))
    elif not partial:
        sup.append("F6 pradhana doshalu levu / raddu")
    E = max(10, min(85, 40 + 8 * len(sup) - 8 * len(con)))
    D = d_koota if cross is None else min(d_koota, d_chart)
    final = min(E, D)
    bandc = ("strong" if final >= 70 else "moderate" if final >= 55
             else "mixed" if final >= 40 else "weak")
    return {"supports": sup, "contradictions": con, "E": E, "D": D, "final": final, "band": bandc,
            "uncancelled_major": uncancelled}


def overall(conf, koota):
    if not conf["uncancelled_major"] and koota["total"] >= 21:
        return "chala anukulam"
    if len(conf["uncancelled_major"]) >= 2 or koota["band"] in ("unsuitable (alpam)", "unfavourable"):
        return "pandit tho vivaramga sampradinchandi — lopalu teevramainavi"
    return "madhyamam — jagratta tho anukulam"


def koota_goods_flaws(koota, south):
    goods, flaws = [], []
    for name, k in koota["kootas"].items():
        frac = k["score"] / k["max"]
        if frac >= 0.75:
            goods.append({"item": f"{name} {k['score']}/{k['max']}", "source": "[C/A]"})
    for d in koota["doshas"]:
        flaws.append({"item": f"{d['koota']} {d['score']}/{d['max']} ({d['kind']})", "status": d["status"],
                      "parihara": d["parihara"], "source": "[C/A]"})
    if south["rajju"]["dosha"]:
        flaws.append({"item": f"Rajju dosham ({south['rajju']['bride']})",
                      "status": "nilustundi (sampradaya jagratta)", "parihara": [], "source": "[T]"})
    else:
        goods.append({"item": "Rajju vere", "source": "[T]"})
    if south["vedha"]["dosha"]:
        flaws.append({"item": "Vedha dosham", "status": "nilustundi", "parihara": [], "source": "[T]"})
    if south["mahendra"]["ok"]:
        goods.append({"item": "Mahendra porutham", "source": "[T]"})
    if south["stree_deergha"]["level"] == "uttamam":
        goods.append({"item": "Stree Deergha uttamam", "source": "[T]"})
    elif south["stree_deergha"]["level"] == "adhamam":
        flaws.append({"item": "Stree Deergha adhamam", "status": "chinna lopam",
                      "parihara": [], "source": "[T]"})
    return goods, flaws


def match_core(bride_lon, groom_lon):
    k = ashtakoota(bride_lon, groom_lon)
    s = south_checks(bride_lon, groom_lon)
    g, f = koota_goods_flaws(k, s)
    return k, s, g, f


def orientations(ga, gb):
    """Return list of (label, bride_key, groom_key)."""
    if {ga, gb} == {"male", "female"}:
        return [("A vadhuvu" if ga == "female" else "B vadhuvu",
                 "A" if ga == "female" else "B", "B" if ga == "female" else "A")]
    return [("A vadhuvu-patram", "A", "B"), ("B vadhuvu-patram", "B", "A")]


def match_report(a):
    today = dt.datetime.strptime(a.today, "%Y-%m-%d")
    partners, d_k, d_c = {}, [], []
    for p in ("a", "b"):
        moon = getattr(a, f"{p}_moon")
        gender = getattr(a, f"{p}_gender")
        if moon:
            lon = parse_moon(moon)
            partners[p.upper()] = {"chart": None, "moon_lon": lon, "gender": gender,
                                   "quality": "none",
                                   "flags": [VASHYA_AMBIG] if pada_vashya_ambiguous(lon) else []}
            d_k.append(D_UP[D_TABLE["none"]])
            continue
        if M is None:
            raise SystemExit("marriage_engine.py not found: full-chart mode needs ../../marriage/scripts")
        ns = partner_ns(a, p)
        ch = M.build_chart(ns)
        if (today - ch["birth"]).days / 365.25 < 18:
            return {"refused": "a partner is under 18; compatibility not produced"}
        q = time_quality(ns, getattr(a, f"{p}_time_source"))
        d = chart_d(ch, q)
        partners[p.upper()] = {"chart": ch, "ns": ns, "moon_lon": ch["P"]["Chandrudu"]["lon"],
                               "gender": gender, "quality": q, "flags": M.data_flags(ch, ns)}
        d_k.append(D_UP[D_TABLE[q]])
        d_c.append(d)
    A, B = partners["A"], partners["B"]
    sens = (moon_info(A["moon_lon"])["sensitive"] + moon_info(B["moon_lon"])["sensitive"]
            + [f for v in (A, B) for f in v.get("flags", []) if f == VASHYA_AMBIG])
    d_koota = min(d_k) if not sens else min(min(d_k), 50)
    full = A["chart"] is not None and B["chart"] is not None
    d_chart = min(d_c) if full else None

    out = {"method": {"tables": "Andhra standard (onlinejyotish.com) rows=bride cols=groom",
                      "ayanamsa": "Lahiri", "node": a.node},
           "data": {k: {"quality": v["quality"], "gender": v["gender"],
                        "moon": moon_info(v["moon_lon"]), "flags": v.get("flags", [])}
                    for k, v in partners.items()},
           "orientations": []}
    cross = kuja = joint = None
    wed = None
    if full:
        cross = cross_factors(A["chart"], B["chart"])
        kuja = kuja_samyam(A["chart"], B["chart"])
        t0 = max(today, dt.datetime.strptime(a.from_, "%Y-%m-%d")) if a.from_ else today
        strain = joint_strain(A["chart"], B["chart"], t0, 10, a.year_days)
        out["kuja_dosham"] = kuja
        out["cross_chart"] = cross
        out["joint_strain_periods"] = strain
        if a.timing:
            joint = joint_windows(A["chart"], B["chart"], A["ns"], B["ns"], t0, a.years)
            best = joint.get("joint_windows", [])
            if best:
                bw = best[0]
                joint["strain_overlaps_best"] = any(s["from"] < bw["to"] and bw["from"] < s["to"]
                                                    for s in strain)
            out["timing"] = joint
        if a.wedding:
            w = dt.datetime.strptime(a.wedding, "%Y-%m-%d")
            wed = {k: wedding_check(partners[k]["chart"], partners[k]["ns"], w) for k in ("A", "B")}
            out["wedding_check"] = {"date": a.wedding, **wed}
    for label, bk, gk in orientations(A["gender"], B["gender"]):
        k, s, g, f = match_core(partners[bk]["moon_lon"], partners[gk]["moon_lon"])
        conf = confidence(k, cross, kuja, s, d_koota, d_chart, joint, wed)
        goods = g + (cross["goods"] if cross else [])
        flaws = f + (cross["flaws"] if cross else [])
        if kuja and kuja["mismatch"]:
            flaws.append({"item": "Kuja dosham bhedam", "status": kuja["verdict"],
                          "parihara": kuja["papa_samya"], "source": "[C/T]"})
        elif kuja:
            goods.append({"item": "Kuja dosham: " + kuja["verdict"], "source": "[C]"})
        if wed:
            for kk, w in wed.items():
                if w["md_sandhi"] or w["ad_sandhi"]:
                    flaws.append({"item": f"{kk} dasa sandhi at wedding date", "source": "[T]",
                                  "status": f"MD gap {w['md_gap_days']}d, AD gap {w['ad_gap_days']}d",
                                  "parihara": []})
                if w["shani_phase"]:
                    flaws.append({"item": f"{kk} {w['shani_phase']} at wedding date", "source": "[C]",
                                  "status": "moderated" if w["shani_moderation"] else "nilustundi",
                                  "parihara": w["shani_moderation"]})
                if w["guru_good"]:
                    goods.append({"item": f"{kk} Guru gochara {w['guru_from_moon']}va (shubham)",
                                  "source": "[C]"})
        if out.get("joint_strain_periods"):
            flaws.append({"item": "iddariki okesari shramatho kudina kalalu", "source": "[T]",
                          "status": f"{len(out['joint_strain_periods'])} periods (10 yrs)",
                          "parihara": ["aa kalallo pedda nirnayalu kalisi, nidanamga"]})
        out["orientations"].append({
            "label": label, "bride": bk, "groom": gk, "ashtakoota": k, "south": s,
            "goods": goods, "flaws": flaws, "confidence": conf, "overall": overall(conf, k)})
    out["d"] = {"koota": d_koota, "chart": d_chart,
                "note": "koota items rest on the Moon (next row up); chart items use min of both"}
    return out


# ---------- selftest ----------
def selftest():
    checks = []

    def ok(name, cond, got):
        checks.append({"check": name, "pass": bool(cond), "got": got})
    k = ashtakoota(parse_moon("Ashwini-1"), parse_moon("Bharani-1"))
    ok("Ashwini-1 bride + Bharani-1 groom = 34", k["total"] == 34,
       {n: v["score"] for n, v in k["kootas"].items()})
    k = ashtakoota(parse_moon("Rohini-2"), parse_moon("Moola-1"))
    ok("Rohini-2 bride + Moola-1 groom = 14 (bhakoota 6/8 nilustundi)",
       k["total"] == 14 and k["bhakoota_adverse"],
       {n: v["score"] for n, v in k["kootas"].items()})
    k = ashtakoota(parse_moon("Rohini-2"), parse_moon("Rohini-2"))
    ok("Same nakshatra-pada = 28, Nadi parihara void", k["total"] == 28 and k["kootas"]["nadi"].get("parihara_void"),
       k["kootas"]["nadi"])
    k1 = ashtakoota(parse_moon("Ashwini-1"), parse_moon("Krittika-1"))
    k2 = ashtakoota(parse_moon("Krittika-1"), parse_moon("Ashwini-1"))
    ok("Gana Deva bride/Rakshasa groom 0, reverse 1",
       k1["kootas"]["gana"]["score"] == 0 and k2["kootas"]["gana"]["score"] == 1,
       (k1["kootas"]["gana"]["score"], k2["kootas"]["gana"]["score"]))
    s = south_checks(parse_moon("Rohini-1"), parse_moon("Swati-1"))
    ok("Rohini-Swati vedha", s["vedha"]["dosha"], s["vedha"])
    s = south_checks(parse_moon("Mrugasira-1"), parse_moon("Dhanishta-1"))
    ok("Mrugasira-Dhanishta vedha + Siro rajju", s["vedha"]["dosha"] and s["rajju"]["dosha"], s)
    print(json.dumps({"all_pass": all(c["pass"] for c in checks), "checks": checks},
                     indent=2, ensure_ascii=False, default=str))


# ---------- CLI ----------
def add_partner(ap, p):
    ap.add_argument(f"--{p}-date")
    ap.add_argument(f"--{p}-time")
    ap.add_argument(f"--{p}-tz", type=float, default=5.5)
    ap.add_argument(f"--{p}-lat", type=float)
    ap.add_argument(f"--{p}-lon", type=float)
    ap.add_argument(f"--{p}-gender", choices=["male", "female", "other"], required=True)
    ap.add_argument(f"--{p}-moon", help="NAKSHATRA-PADA when birth time is unknown, e.g. Rohini-2")
    ap.add_argument(f"--{p}-time-source", choices=["auto", "record", "unknown", "round", "range"],
                    default="auto")


def main():
    ap = argparse.ArgumentParser(description="Andhra Parashari /compatibility calculator")
    sub = ap.add_subparsers(dest="cmd", required=True)
    pm = sub.add_parser("match")
    for p in ("a", "b"):
        add_partner(pm, p)
    pm.add_argument("--node", choices=["mean", "true"], default="mean")
    pm.add_argument("--node-aspects", dest="node_aspects", choices=["7", "579"], default="7")
    pm.add_argument("--year-days", dest="year_days", type=float, default=365.25)
    pm.add_argument("--today", default=dt.date.today().isoformat())
    pm.add_argument("--from", dest="from_", default=None)
    pm.add_argument("--years", type=float, default=6.0)
    pm.add_argument("--timing", action="store_true", help="joint marriage windows (slow)")
    pm.add_argument("--wedding", help="YYYY-MM-DD proposed date to check")
    pk = sub.add_parser("koota")
    pk.add_argument("--bride-moon", required=True)
    pk.add_argument("--groom-moon", required=True)
    sub.add_parser("selftest")
    a = ap.parse_args()
    if a.cmd == "selftest":
        selftest()
        return
    if a.cmd == "koota":
        C.init()
        k, s, g, f = match_core(parse_moon(a.bride_moon), parse_moon(a.groom_moon))
        notes = [f"{r}: {VASHYA_AMBIG}" for r, m in (("bride", a.bride_moon), ("groom", a.groom_moon))
                 if pada_vashya_ambiguous(parse_moon(m))]
        res = {"ashtakoota": k, "south": s, "goods": g, "flaws": f, "notes": notes}
    else:
        for p in ("a", "b"):
            if not getattr(a, f"{p}_moon"):
                miss = [x for x in ("date", "time", "lat", "lon") if getattr(a, f"{p}_{x}") is None]
                if miss:
                    ap.error(f"partner {p.upper()}: give --{p}-moon or all of "
                             + ", ".join(f"--{p}-{x}" for x in miss))
        C.init(a.node, a.node_aspects)
        res = match_report(a)
    print(json.dumps(res, indent=2, ensure_ascii=False, default=str))


if __name__ == "__main__":
    main()
