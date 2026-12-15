#!/usr/bin/env python3
"""
meeting_engine.py - calculator for the /meeting sub-skill of andhra-jyotisham.

  scan     : two people's full birth data -> per-person "meet" receptivity
             (reuses /marriage), mutual dasa resonance, joint Guru/Rahu transit
             trigger, joint windows (past = verify, future), medium of meeting,
             bond type (friends / lovers / life partners / atmiya-runanubandham /
             mentor / colleagues / family-like / rivals / distant / strangers),
             confidence
  selftest : quick checks on the synthetic sample chart

Needs jyotish_core.py here, ../../marriage/scripts/marriage_engine.py and
../../compatibility/scripts/compat_engine.py. Rules: references/meeting_rules.md.
"""
import argparse
import datetime as dt
import json
import os
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.normpath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
sys.path.insert(1, os.path.join(BASE, "marriage", "scripts"))
sys.path.insert(2, os.path.join(BASE, "compatibility", "scripts"))
import jyotish_core as C  # noqa: E402
import marriage_engine as M  # noqa: E402
import compat_engine as X  # noqa: E402

ADULT = 18
CATEGORIES = ["snehitulu", "premikulu", "jeevita_bhagaswami", "atmiya", "guru_shishya",
              "sahodyogulu", "kutumbam", "pratyarthulu", "dooram"]
ROMANCE = {"premikulu", "jeevita_bhagaswami"}
LABEL_EN = {"snehitulu": "friends", "premikulu": "lovers / romantic attraction",
            "jeevita_bhagaswami": "life partners", "atmiya": "soulmates (runanubandham, [T])",
            "guru_shishya": "mentor / guide", "sahodyogulu": "colleagues / professional",
            "kutumbam": "family-like", "pratyarthulu": "rivals / friction",
            "dooram": "distant / passing acquaintance", "aparichitulu": "strangers"}
HOUSE_BOND = {
    1: {"atmiya": 1, "premikulu": 1}, 2: {"kutumbam": 2},
    3: {"snehitulu": 1, "sahodyogulu": 1}, 4: {"kutumbam": 1.5, "snehitulu": 0.5},
    5: {"premikulu": 2}, 6: {"pratyarthulu": 2},
    7: {"jeevita_bhagaswami": 2, "premikulu": 0.5}, 8: {"atmiya": 1, "pratyarthulu": 1},
    9: {"guru_shishya": 2}, 10: {"sahodyogulu": 2}, 11: {"snehitulu": 2},
    12: {"dooram": 1.5, "atmiya": 0.5},
}
MOON_BOND = {
    (1, 1): {"atmiya": 2, "premikulu": 1}, (7, 7): {"jeevita_bhagaswami": 2, "premikulu": 1},
    (3, 11): {"snehitulu": 2}, (4, 10): {"kutumbam": 1, "sahodyogulu": 1},
    (5, 9): {"guru_shishya": 1, "premikulu": 1}, (2, 12): {"dooram": 1.5},
    (6, 8): {"pratyarthulu": 2},
}


def moon_relation(sx, sy):
    n, m = C.house_from(sy, sx), C.house_from(sx, sy)
    return tuple(sorted((n, m)))


# ---------- per-person helpers ----------
def points_at(chx, lord, chy):
    """Reasons why dasa lord `lord` of X points at person Y (rules §2)."""
    P = chx["P"]
    out = []
    for lab, s in (("Chandrudu", chy["moon_sign"]), ("Lagnam", chy["lag"])):
        if lord in C.SEVEN and C.SIGN_LORD[s] == lord:
            out.append(f"{lord} owns partner {lab} rasi {C.RASI[s]}")
        if P[lord]["sign"] == s:
            out.append(f"{lord} sits in partner {lab} rasi {C.RASI[s]}")
        elif C.aspects(lord, P[lord]["sign"], s):
            out.append(f"{lord} drishti on partner {lab} rasi {C.RASI[s]}")
    return out


def pointer_table(chx, chy):
    return {n: points_at(chx, n, chy) for n in C.ORDER}


def pointer_strength(reasons):
    """own / occupy = 1.0, drishti only = 0.5, nothing = 0 (rules §2)."""
    if any(" owns " in r or " sits in " in r for r in reasons):
        return 1.0
    return 0.5 if reasons else 0.0


def targets(ch):
    out = set()
    for ref in (ch["lag"], ch["moon_sign"]):
        for h in (5, 7, 11):
            out.add((ref + h - 1) % 12)
    return out


def transit_trigger(S, ta, tb):
    """Guru sitting in a 5/7/11 rasi of both = 1.0; Guru sitting in one person's and aspecting
    the other's = 0.5; Rahu sitting in a common 5/7/11 rasi = 0.5 (rules §3)."""
    g, r = S["Guruvu"], S["Rahuvu"]
    asp = {s for s in range(12) if C.aspects("Guruvu", g, s)}
    if g in ta and g in tb:
        return 1.0, "Guru iddari 5/7/11 rasi lo"
    if (g in ta and asp & tb) or (g in tb and asp & ta):
        return 0.5, "Guru okari 5/7/11 lo, marokari 5/7/11 meeda drishti"
    if r in ta and r in tb:
        return 0.5, "Rahu iddari 5/7/11 rasi lo"
    return 0.0, None


def medium(ch, lords):
    w, why = Counter(), {}
    P = ch["P"]

    def add(k, x, r):
        w[k] += x
        why.setdefault(k, []).append(r)
    for n in lords:
        h = P[n]["house"]
        for k, x in M.MEET_HOUSE[h].items():
            add(k, x, f"{n} {h} lo")
        if n in C.SEVEN:
            for oh in C.owned_houses(n, ch["lag"]):
                for k, x in M.MEET_HOUSE[oh].items():
                    add(k, 0.5 * x, f"{n} {oh}va adhipati")
        for k, x in M.MEET_PLANET[n].items():
            add(k, x, f"{n} karakatvam")
    return [{"channel": k, "score": round(v, 2), "why": why[k]} for k, v in w.most_common()]


# ---------- bond ----------
def cross_on(chx, g, sign, yuti_only=False):
    p = chx["P"][g]
    return p["sign"] == sign or (not yuti_only and C.aspects(g, p["sign"], sign))


def koota_summary(cha, chb, ga, gb):
    res = []
    for label, bk, gk in X.orientations(ga, gb):
        bl = (cha if bk == "A" else chb)["P"]["Chandrudu"]["lon"]
        gl = (cha if gk == "A" else chb)["P"]["Chandrudu"]["lon"]
        k = X.ashtakoota(bl, gl)
        res.append({"label": label, "total": k["total"], "band": k["band"],
                    "mahavaira": k["kootas"]["yoni"]["mahavaira"],
                    "gana0": k["kootas"]["gana"]["score"] == 0})
    lo = min(r["total"] for r in res)
    tied = [r for r in res if r["total"] == lo]
    used = {"label": " / ".join(r["label"] for r in tied), "total": lo, "band": tied[0]["band"],
            "mahavaira": any(r["mahavaira"] for r in tied), "gana0": any(r["gana0"] for r in tied)}
    return {"orientations": res, "used": used}


def bond(cha, chb, koota):
    score = Counter()
    ev = []

    def add(fam, cat, pts, why):
        score[cat] += pts
        ev.append({"family": fam, "category": cat, "points": pts, "why": why})
    for x, y, nx, ny in ((cha, chb, "A", "B"), (chb, cha, "B", "A")):
        for lab, s in (("Chandrudu", y["moon_sign"]), ("Lagnam", y["lag"])):
            h = C.house_from(s, x["lag"])
            for cat, p in HOUSE_BOND[h].items():
                add("house", cat, p * 0.5, f"{ny} {lab} {nx} jatakam lo {h}va bhavam")
    rel = moon_relation(cha["moon_sign"], chb["moon_sign"])
    for cat, p in MOON_BOND[rel].items():
        add("moon_moon", cat, p, f"Chandra-Chandra {rel[0]}/{rel[1]}")
    la, lb = cha["P"]["Chandrudu"], chb["P"]["Chandrudu"]
    gm = X.maitri(C.SIGN_LORD[cha["moon_sign"]], C.SIGN_LORD[chb["moon_sign"]])
    if gm >= 4:
        add("maitri", "snehitulu", 1, f"Graha Maitri {gm}/5")
    elif gm <= 0.5:
        add("maitri", "pratyarthulu", 1, f"Graha Maitri {gm}/5")
    l1a, l1b = C.lord_of(1, cha["lag"]), C.lord_of(1, chb["lag"])
    vv = X.view(l1a, l1b) + X.view(l1b, l1a)
    if l1a == l1b or vv == "FF":
        add("lagna_lords", "snehitulu", 1, f"lagnadhipatulu {l1a}-{l1b} {vv}")
    elif vv == "EE":
        add("lagna_lords", "pratyarthulu", 1, f"lagnadhipatulu {l1a}-{l1b} {vv}")
    for x, y, nx, ny in ((cha, chb, "A", "B"), (chb, cha, "B", "A")):
        ym, yl, ys = y["moon_sign"], y["lag"], y["P"]["Shukrudu"]["sign"]
        if cross_on(x, "Shukrudu", ym) or cross_on(x, "Shukrudu", yl):
            add("cross", "premikulu", 1, f"{nx} Shukrudu on {ny} Chandra/Lagna")
        if cross_on(x, "Kujudu", ys):
            add("cross", "premikulu", 1, f"{nx} Kujudu on {ny} Shukrudu")
        if cross_on(x, "Guruvu", ym) or cross_on(x, "Guruvu", yl):
            add("cross", "guru_shishya", 1, f"{nx} Guruvu on {ny} Chandra/Lagna")
            add("cross", "snehitulu", 0.5, f"{nx} Guruvu on {ny} Chandra/Lagna")
        if cross_on(x, "Budhudu", ym):
            add("cross", "snehitulu", 1, f"{nx} Budhudu on {ny} Chandrudu")
        if cross_on(x, "Chandrudu", ym, True) or cross_on(x, "Chandrudu", yl, True):
            add("cross", "atmiya", 1, f"{nx} Chandrudu yuti {ny} Chandra/Lagna")
        if cross_on(x, "Shani", ym, True):
            add("cross", "sahodyogulu", 0.5, f"{nx} Shani yuti {ny} Chandrudu")
            add("cross", "pratyarthulu", 0.5, f"{nx} Shani yuti {ny} Chandrudu")
        if cross_on(x, "Kujudu", ym, True):
            add("cross", "pratyarthulu", 1, f"{nx} Kujudu yuti {ny} Chandrudu")
        for nd in C.NODES:
            if any(cross_on(x, nd, s, True) for s in (ym, yl)):
                add("nodes", "atmiya", 1, f"{nx} {nd} on {ny} Chandra/Lagna (runanubandham)")
    u = koota["used"]
    if u["total"] >= 25:
        add("koota", "jeevita_bhagaswami", 2, f"koota {u['total']}/36")
    elif u["total"] >= 18:
        add("koota", "jeevita_bhagaswami", 1, f"koota {u['total']}/36")
    else:
        add("koota", "pratyarthulu", 0.5, f"koota {u['total']}/36")
    if u["mahavaira"]:
        add("koota", "pratyarthulu", 1, "Yoni Mahavaira")
    if u["gana0"]:
        add("koota", "pratyarthulu", 0.5, "Gana 0/6")
    scores = {c: round(score[c], 2) for c in CATEGORIES}
    return scores, ev


# Calibrated on 3,000 random chart pairs (rules §6.1): top-score percentiles
# 25th = 3.0, 50th = 4.0, 75th = 4.5.
STRANGER_BELOW = 3.0
STRONG_FROM = 4.5
BLEND_GAP = 1.0
ATMIYA_MIN, ATMIYA_FAMILIES = 5.0, 3


def strength_label(top):
    return "balaheenam" if top < STRANGER_BELOW else ("balamga" if top >= STRONG_FROM else "madhyamam")


def verdict(scores, ev=None):
    ranked = sorted(scores.items(), key=lambda kv: (-kv[1], CATEGORIES.index(kv[0])))
    if ev is not None and ranked[0][0] == "atmiya":
        fams = {e["family"] for e in ev if e["category"] == "atmiya"}
        if ranked[0][1] < ATMIYA_MIN or len(fams) < ATMIYA_FAMILIES:
            ranked = ranked[1:] + ranked[:1]
    (c1, s1), (c2, s2) = ranked[0], ranked[1]
    if s1 < STRANGER_BELOW:
        main, blend = "aparichitulu", []
    elif s1 - s2 < BLEND_GAP:
        main, blend = c1, [c2]
    else:
        main, blend = c1, []
    practical = None
    if main == "atmiya":
        practical = next((c for c, _ in ranked if c != "atmiya"), None)
    return {"main": main, "main_en": LABEL_EN[main], "strength": strength_label(s1), "blend": blend,
            "blend_en": [LABEL_EN[b] for b in blend], "practical_form": practical,
            "ranked": ranked}


# ---------- joint scan ----------
def runs(days, thr, need, min_len=10, gap=14):
    out = []
    for i, d in enumerate(days):
        if d["J"] >= thr and min(d["dasa_a"], d["dasa_b"]) >= need:
            if out and i - out[-1][1] - 1 <= gap:
                out[-1][1] = i
            else:
                out.append([i, i])
    return [r for r in out if r[1] - r[0] + 1 >= min_len]


# Daily joint score J calibrated on 60 random pairs x 730 days (rules §4.1):
# 70th pct 0.541, 85th 0.613, 95th 0.694.
J_MIXED, J_MADHYAMAM, J_BALAMGA = 0.541, 0.613, 0.694


def band(x):
    return ("balamga" if x >= J_BALAMGA else "madhyamam" if x >= J_MADHYAMAM
            else "mixed" if x >= J_MIXED else "balaheenam")


def joint_scan(cha, chb, t0, t1, yd):
    eph = M.ephem_days(t0, t1)
    rows = {}
    for k, ch in (("A", cha), ("B", chb)):
        mahas, _ = C.vim_mahas(ch["P"]["Chandrudu"]["lon"], ch["birth"], yd, 12)
        rows[k] = C.flatten_pd(mahas, t0, t1, yd)
    da, _ = M.scan_event(cha, rows["A"], eph, "meet")
    db, _ = M.scan_event(chb, rows["B"], eph, "meet")
    pa, pb = pointer_table(cha, chb), pointer_table(chb, cha)
    ta, tb = targets(cha), targets(chb)
    days = []
    for e, x, y in zip(eph, da, db):
        ra, rb = rows["A"][x["row"]], rows["B"][y["row"]]
        a_pts = max(pointer_strength(pa[ra["ad"]["lord"]]), pointer_strength(pa[ra["pd"]["lord"]]))
        b_pts = max(pointer_strength(pb[rb["ad"]["lord"]]), pointer_strength(pb[rb["pd"]["lord"]]))
        res = (a_pts + b_pts) / 2
        tr, trw = transit_trigger(e["S"], ta, tb)
        J = 0.45 * min(x["comb"], y["comb"]) + 0.35 * res + 0.20 * tr
        days.append({"date": e["date"], "J": J, "res": res, "a_pts": a_pts, "b_pts": b_pts,
                     "tr": tr, "tr_why": trw, "comb_a": x["comb"], "comb_b": y["comb"],
                     "dasa_a": x["dasa"], "dasa_b": y["dasa"], "ra": ra, "rb": rb})
    return days, pa, pb


def chain(r):
    return f'{r["md"]["lord"]}-{r["ad"]["lord"]}-{r["pd"]["lord"]}'


def describe(days, run, cha, chb, pa, pb):
    s, e = run
    seg = days[s:e + 1]
    vals = [d["J"] for d in seg]
    mx = max(vals)
    pk = s + vals.index(mx)
    p = days[pk]
    lords_a = [p["ra"]["ad"]["lord"], p["ra"]["pd"]["lord"]]
    lords_b = [p["rb"]["ad"]["lord"], p["rb"]["pd"]["lord"]]
    ma, mb = medium(cha, lords_a), medium(chb, lords_b)
    top_a = [m["channel"] for m in ma[:3]]
    top_b = [m["channel"] for m in mb[:3]]
    common = [c for c in top_a if c in top_b]
    mean = sum(vals) / len(vals)
    return {"from": C.iso(seg[0]["date"]), "to": C.iso(seg[-1]["date"]),
            "mean": round(mean, 3), "max": round(mx, 3), "band": band(mean),
            "peak": C.iso(p["date"]),
            "A_dasa": chain(p["ra"]), "B_dasa": chain(p["rb"]),
            "resonance_at_peak": p["res"],
            "A_points_at_B": [r for n in lords_a for r in pa[n]],
            "B_points_at_A": [r for n in lords_b for r in pb[n]],
            "transit_at_peak": p["tr_why"],
            "transit_days": sum(1 for d in seg if d["tr"] > 0),
            "comb_at_peak": {"A": round(p["comb_a"], 3), "B": round(p["comb_b"], 3)},
            "medium": {"common": common, "A": ma[:4], "B": mb[:4]}}


def windows(days, cha, chb, pa, pb, top=8):
    if not days:
        return [], 0
    vals = sorted(d["J"] for d in days)
    thr = max(J_MIXED, vals[int(0.80 * (len(vals) - 1))])
    ws = [describe(days, r, cha, chb, pa, pb) for r in runs(days, thr, 0.30)]
    ws.sort(key=lambda w: -w["mean"])
    return sorted(ws[:top], key=lambda w: w["from"]), round(thr, 3)


# ---------- confidence ----------
def meeting_confidence(best, bond_v, scores, koota, cha, chb, D):
    sup, con = [], []
    top = max(scores.values())
    if top >= STRONG_FROM:
        sup.append(f"F1 bandham score {top} (balamga)")
    if bond_v["main"] == "aparichitulu":
        con.append("F1 bandham soochana balaheenam")
    if best:
        ca, cb = best["comb_at_peak"]["A"], best["comb_at_peak"]["B"]
        if min(ca, cb) >= 0.5:
            sup.append("F2 iddari receptivity >= 0.5")
        elif min(ca, cb) < 0.35:
            con.append("F2 okari receptivity < 0.35")
        if best["resonance_at_peak"] >= 0.75:
            sup.append("F4 paraspara dasa resonance")
        elif best["resonance_at_peak"] <= 0.25:
            con.append("F4 dasa resonance ledu")
        if best["transit_at_peak"]:
            sup.append(f"F5 {best['transit_at_peak']}")
        elif best["transit_days"] == 0:
            con.append("F5 window lo joint gochara trigger ledu")
    else:
        con.append("F4 future joint window ledu")
    if not cha["d9_sensitive"] and not chb["d9_sensitive"]:
        a9, b9 = C.SIGN_LORD[cha["lag9"]], C.SIGN_LORD[chb["lag9"]]
        v9 = X.view(a9, b9) + X.view(b9, a9)
        if a9 == b9 or v9 == "FF":
            sup.append("F3 D9 lagnadhipatulu mitrulu")
        elif v9 == "EE":
            con.append("F3 D9 lagnadhipatulu shatruvulu")
    kt = koota["used"]["total"]
    if kt >= 18 or top >= STRONG_FROM + 1:
        sup.append(f"F6 koota {kt} / bandham {top}")
    elif kt < 12:
        con.append(f"F6 koota {kt} < 12")
    E = max(10, min(85, 40 + 8 * len(sup) - 8 * len(con)))
    final = min(E, D)
    return {"supports": sup, "contradictions": con, "E": E, "D": D, "final": final,
            "band": "strong" if final >= 70 else "moderate" if final >= 55
            else "mixed" if final >= 40 else "weak"}


def bond_confidence(ev, bond_v, D_moon, D):
    main = bond_v["main"]
    fams = {}
    for e in ev:
        fams.setdefault(e["family"], Counter())[e["category"]] += e["points"]
    sup, con = [], []
    for fam, cnt in fams.items():
        best = max(cnt.items(), key=lambda kv: kv[1])[0]
        if main != "aparichitulu" and cnt.get(main, 0) > 0:
            sup.append(f"{fam} -> {main}")
        elif main != "aparichitulu" and best != main:
            con.append(f"{fam} -> {best}")
    sup = sup[:6]
    E = max(10, min(85, 40 + 8 * len(sup) - 8 * len(con)))
    Dx = D if any(e["family"] in ("house", "lagna_lords") and e["category"] == main for e in ev) else D_moon
    return {"supports": sup, "contradictions": con, "E": E, "D": Dx, "final": min(E, Dx)}


# ---------- report ----------
def add_years(d, n):
    try:
        return d.replace(year=d.year + n)
    except ValueError:
        return d.replace(year=d.year + n, day=28)


def error_minutes(quality, given):
    if given is not None:
        return given
    return {"record": 2, "unknown": 2, "round": 15, "range": 45, "none": 60}[quality]


def scan_report(a):
    today = dt.datetime.strptime(a.today, "%Y-%m-%d")
    people = {}
    for p in ("a", "b"):
        ns = X.partner_ns(a, p)
        ch = M.build_chart(ns)
        if (today - ch["birth"]).days / 365.25 < ADULT:
            return {"refused": "a person is under 18; meeting/bond reading not produced"}
        q = X.time_quality(ns, getattr(a, f"{p}_time_source"))
        mahas, _ = C.vim_mahas(ch["P"]["Chandrudu"]["lon"], ch["birth"], a.year_days, 12)
        per_min = ch["moon_speed"] / 1440.0 / C.NAK_LEN
        shift = C.DASHA_YEARS[mahas[0]["lord"]] * per_min * a.year_days
        err = error_minutes(q, getattr(a, f"{p}_time_error"))
        people[p.upper()] = {"ch": ch, "ns": ns, "quality": q, "D": X.chart_d(ch, q),
                             "flags": M.data_flags(ch, ns), "shift_per_min": round(shift, 2),
                             "error_days": round(shift * err), "gender": ns.gender}
    A, B = people["A"], people["B"]
    cha, chb = A["ch"], B["ch"]
    D = min(A["D"], B["D"])
    D_moon = min(X.D_UP[X.D_TABLE[A["quality"]]], X.D_UP[X.D_TABLE[B["quality"]]])
    koota = koota_summary(cha, chb, A["gender"], B["gender"])
    scores, ev = bond(cha, chb, koota)
    bv = verdict(scores, ev)
    adult = max(add_years(cha["birth"], ADULT), add_years(chb["birth"], ADULT))
    out = {"method": {"ayanamsa": "Lahiri", "node": a.node, "rules": "references/meeting_rules.md"},
           "people": {k: {"quality": v["quality"], "D": v["D"], "gender": v["gender"],
                          "lagna": C.RASI[v["ch"]["lag"]],
                          "moon": X.moon_info(v["ch"]["P"]["Chandrudu"]["lon"]),
                          "flags": v["flags"], "dasa_shift_days_per_min": v["shift_per_min"],
                          "window_error_days": v["error_days"],
                          "natal_meeting_profile": M.meeting(v["ch"])[:4]}
                      for k, v in people.items()},
           "koota": koota, "bond": {"scores": scores, "evidence": ev, "verdict": bv}}
    past_days = []
    if not a.no_past and (today - adult).days > 30:
        past_days, pa, pb = joint_scan(cha, chb, adult, today, a.year_days)
        pw, pthr = windows(past_days, cha, chb, pa, pb)
        out["past_windows"] = {"note": "jarigi undochu — verify", "threshold": pthr, "windows": pw}
    t1 = today + dt.timedelta(days=int(365.25 * a.years))
    fut, pa, pb = joint_scan(cha, chb, today, t1, a.year_days)
    fw, fthr = windows(fut, cha, chb, pa, pb)
    out["future_windows"] = {"threshold": fthr, "windows": fw,
                             "range": {"from": C.iso(today), "to": C.iso(t1)}}
    best = max(fw, key=lambda w: w["mean"]) if fw else None
    out["best_future_window"] = best
    out["confidence"] = {
        "meeting": meeting_confidence(best, bv, scores, koota, cha, chb, D),
        "bond": bond_confidence(ev, bv, D_moon, D)}
    out["static"] = {"A_lords_pointing_at_B": {n: r for n, r in pa.items() if r},
                     "B_lords_pointing_at_A": {n: r for n, r in pb.items() if r}}
    return out


# ---------- selftest ----------
def selftest():
    ns = argparse.Namespace(date="1999-07-23", time="11:08:00", tz=5.5, lat=16.5062, lon=80.648,
                            gender="male", node="mean", node_aspects="7")
    ch = M.build_chart(ns)
    checks = []

    def ok(n, c, g):
        checks.append({"check": n, "pass": bool(c), "got": g})
    ok("Lagna Kanya, Chandra Vruschikam", ch["lag"] == 5 and ch["moon_sign"] == 7,
       (C.RASI[ch["lag"]], C.RASI[ch["moon_sign"]]))
    pt = pointer_table(ch, ch)
    ok("Self: Budhudu (lagna lord) points at own Lagnam", any("owns partner Lagnam" in r for r in pt["Budhudu"]),
       pt["Budhudu"])
    ok("Self: Kujudu owns own Moon rasi", any("owns partner Chandrudu" in r for r in pt["Kujudu"]),
       pt["Kujudu"])
    ok("moon_relation symmetric", moon_relation(3, 9) == moon_relation(9, 3) == (7, 7),
       moon_relation(3, 9))
    s = {c: 0 for c in CATEGORIES}
    ok("all-zero scores -> aparichitulu", verdict(s)["main"] == "aparichitulu", verdict(s)["main"])
    print(json.dumps({"all_pass": all(c["pass"] for c in checks), "checks": checks},
                     indent=2, ensure_ascii=False, default=str))


def main():
    ap = argparse.ArgumentParser(description="Andhra Parashari /meeting calculator")
    sub = ap.add_subparsers(dest="cmd", required=True)
    ps = sub.add_parser("scan")
    for p in ("a", "b"):
        ps.add_argument(f"--{p}-date", required=True)
        ps.add_argument(f"--{p}-time", required=True)
        ps.add_argument(f"--{p}-tz", type=float, default=5.5)
        ps.add_argument(f"--{p}-lat", type=float, required=True)
        ps.add_argument(f"--{p}-lon", type=float, required=True)
        ps.add_argument(f"--{p}-gender", choices=["male", "female", "other"], required=True)
        ps.add_argument(f"--{p}-time-source", choices=["auto", "record", "unknown", "round", "range"],
                        default="auto")
        ps.add_argument(f"--{p}-time-error", type=float, default=None,
                        help="assumed birth-time error in minutes (default from time quality)")
        ps.add_argument(f"--{p}-moon", default=None, help=argparse.SUPPRESS)
    ps.add_argument("--node", choices=["mean", "true"], default="mean")
    ps.add_argument("--node-aspects", dest="node_aspects", choices=["7", "579"], default="7")
    ps.add_argument("--year-days", dest="year_days", type=float, default=365.25)
    ps.add_argument("--today", default=dt.date.today().isoformat())
    ps.add_argument("--years", type=float, default=5.0)
    ps.add_argument("--no-past", action="store_true")
    sub.add_parser("selftest")
    a = ap.parse_args()
    C.init(getattr(a, "node", "mean"), getattr(a, "node_aspects", "7"))
    if a.cmd == "selftest":
        selftest()
        return
    print(json.dumps(scan_report(a), indent=2, ensure_ascii=False, default=str))


if __name__ == "__main__":
    main()
