#!/usr/bin/env python3
"""
rectify_engine.py - birth-time estimation (janma samaya sodhana) for the /rectify
sub-skill of andhra-jyotisham.

  scan      : date + place (+ optional time window, lagna hint) + dated life events
              -> posterior over candidate birth minutes, ranked time bands,
              lagna-sign probabilities, per-event evidence, leave-one-out
              stability, Kunda check [T], and which events would best separate
              the top bands
  table     : the Lagna / D9-lagna timetable for a date and place (no events)
  calibrate : model-consistent synthetic test (hit rates vs reported mass)
  selftest  : quick checks on the synthetic sample chart

Method (references/rectify_rules.md):
  every candidate minute -> natal chart (Lahiri, whole sign) -> for each event,
  how strongly the running MD/AD/PD lords signify the event's houses from that
  candidate's Lagna (+ D9 / D10 for marriage / career) and whether Guru-Shani
  double transit touches the event house, MINUS that candidate's own average
  over reference dates (so no Lagna is favoured just for being "busy").
  posterior(c) ~ prior(c) * exp(beta * sum_e weight_e * evidence_e(c)).

Honest limit: date + place alone cannot fix the time. Without events or a hint
the posterior is flat and only the Lagna timetable is returned.
"""
import argparse
import datetime as dt
import json
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import jyotish_core as C  # noqa: E402
import swisseph as swe  # noqa: E402

YEAR_DAYS = 365.25
BETA = 3.0          # calibrated with `calibrate` (rules §6)
N_REF = 48
LAGNA_HINT_FACTOR = 3.0

# event -> primary houses, secondary houses, karaka, varga used
EVENTS = {
    "marriage":            ([7, 2], [11, 12], {"male": "Shukrudu", "female": "Guruvu"}, "d9"),
    "love_start":          ([5, 7], [11], "Shukrudu", "d9"),
    "separation":          ([6, 12], [8, 1], "Shukrudu", "d9"),
    "first_job":           ([10, 6], [2, 11], "Shani", "d10"),
    "promotion":           ([10, 11], [2], "Ravi", "d10"),
    "job_loss":            ([12, 9], [5, 8], "Shani", "d10"),
    "business_start":      ([7, 10], [3, 11], "Budhudu", "d10"),
    "child_birth":         ([5, 9], [2, 11], "Guruvu", None),
    "sibling_birth":       ([3, 11], [], "Kujudu", None),
    "education_milestone": ([4, 5], [9, 2], "Budhudu", None),
    "higher_studies":      ([9, 4], [5, 12], "Guruvu", None),
    "relocation_abroad":   ([12, 9], [3, 4], "Rahuvu", None),
    "property_vehicle":    ([4], [11, 2], "Kujudu", None),
    "financial_gain":      ([11, 2], [5, 9], "Guruvu", None),
    "financial_loss":      ([12, 8], [6], "Shani", None),
    "accident_surgery":    ([8, 6], [12, 1], "Kujudu", None),
    "major_illness":       ([6, 8], [12, 1], "Shani", None),
    # past events only, worded neutrally (pitru / matru viyogam)
    "father_passing":      ([10, 3], [9, 4], "Ravi", None),
    "mother_passing":      ([5, 10], [4, 11], "Chandrudu", None),
}
PRECISION_W = {"day": 1.0, "month": 0.8, "year": 0.4}
LORDS9 = C.DASHA_LORDS


# ---------------------------------------------------------------- parsing
def parse_event(s):
    """TYPE:DATE[:WEIGHT]   DATE = YYYY-MM-DD | YYYY-MM | YYYY"""
    parts = s.split(":")
    if len(parts) < 2:
        raise ValueError(f"event '{s}' must be TYPE:DATE")
    typ, date = parts[0].strip(), parts[1].strip()
    if typ not in EVENTS:
        raise ValueError(f"unknown event type '{typ}'. Known: {', '.join(EVENTS)}")
    w = float(parts[2]) if len(parts) > 2 else 1.0
    bits = date.split("-")
    if len(bits) == 3:
        prec, days = "day", [dt.date(*map(int, bits))]
    elif len(bits) == 2:
        y, m = map(int, bits)
        prec, days = "month", [dt.date(y, m, d) for d in (3, 10, 17, 24)]
    elif len(bits) == 1:
        y = int(bits[0])
        prec, days = "year", [dt.date(y, m, 15) for m in range(1, 13)]
    else:
        raise ValueError(f"bad date '{date}'")
    return {"type": typ, "date": date, "precision": prec, "samples": days,
            "weight": w * PRECISION_W[prec]}


def hm(minutes):
    minutes = int(round(minutes))
    return f"{minutes // 60:02d}:{minutes % 60:02d}"


def parse_hm(s):
    h, m = s.split(":")[:2]
    return int(h) * 60 + int(m)


def jd_local(day, minutes, tz):
    t = dt.datetime(day.year, day.month, day.day) + dt.timedelta(minutes=minutes)
    return C.jd_from_local(t, tz)


def jd_noon(day):
    return swe.julday(day.year, day.month, day.day, 6.5)


# ---------------------------------------------------------------- charts
def candidate_chart(day, minutes, tz, lat, lon):
    jd = jd_local(day, minutes, tz)
    asc, _ = C.asc_mc(jd, lat, lon)
    pos = C.positions(jd)
    lag = C.sign_of(asc)
    P = {}
    for n in C.ORDER:
        L = pos[n][0]
        P[n] = {"lon": L, "sign": C.sign_of(L), "d9": C.d9_sign(L), "d10": C.d10_sign(L)}
    moon = P["Chandrudu"]["lon"]
    nk, pada, nlord = C.nakshatra(moon)
    return {"min": minutes, "jd": jd, "asc": asc, "lag": lag, "deg": asc % 30,
            "d9": C.d9_sign(asc), "d10": C.d10_sign(asc), "P": P, "moon": moon,
            "nak": nk, "pada": pada, "nak_lord": nlord,
            "kunda": C.nakshatra((asc * 81.0) % 360.0)[2] == nlord}


def owns(lord, sign):
    return lord not in C.NODES and C.SIGN_LORD[sign] == lord


def house_signs(houses, ref):
    return [(ref + h - 1) % 12 for h in houses]


def d1_link(lord, ch, prim, sec, karaka):
    """How strongly a dasa lord signifies the event houses (0.1..1)."""
    s = ch["P"][lord]["sign"]
    if s in prim or any(owns(lord, x) for x in prim):
        return 1.0
    if s in sec or any(owns(lord, x) for x in sec):
        return 0.75
    if any(C.aspects(lord, s, x) for x in prim):
        return 0.6
    prim_lords = {C.SIGN_LORD[x] for x in prim}
    if lord == karaka or any(ch["P"][pl]["sign"] == s for pl in prim_lords if pl != lord):
        return 0.55
    if any(C.aspects(lord, s, x) for x in sec):
        return 0.4
    if lord in C.NODES:
        disp = C.SIGN_LORD[s]
        return max(0.1, 0.7 * d1_link(disp, ch, prim, sec, karaka))
    return 0.1


def varga_link(lord, ch, varga):
    key = "d9" if varga == "d9" else "d10"
    vl = ch[key]
    target = (vl + (6 if varga == "d9" else 9)) % 12
    s = ch["P"][lord][key]
    if s in (vl, target) or owns(lord, target) or owns(lord, vl):
        return 1.0
    if C.aspects(lord, s, target):
        return 0.5
    return 0.0


def link_vector(ch, typ, gender):
    prim_h, sec_h, kar, varga = EVENTS[typ]
    if isinstance(kar, dict):
        kar = kar.get(gender, "Shukrudu")
    prim, sec = house_signs(prim_h, ch["lag"]), house_signs(sec_h, ch["lag"])
    out = []
    for L in LORDS9:
        v = d1_link(L, ch, prim, sec, kar)
        if varga:
            v = 0.8 * v + 0.2 * varga_link(L, ch, varga)
        out.append(v)
    return out


def transit_targets(ch, typ):
    first = (ch["lag"] + EVENTS[typ][0][0] - 1) % 12
    lord = C.SIGN_LORD[first]
    return first, ch["P"][lord]["sign"]


def transit_score(gs, ss, targets):
    g = any(gs == t or C.aspects("Guruvu", gs, t) for t in targets)
    s = any(ss == t or C.aspects("Shani", ss, t) for t in targets)
    return 1.0 if (g and s) else 0.5 if g else 0.35 if s else 0.0


# ---------------------------------------------------------------- vimshottari (numeric)
def dasa_table(moon_lon, birth_jd):
    i = int(C.norm(moon_lon) // C.NAK_LEN) % 27
    frac = (C.norm(moon_lon) % C.NAK_LEN) / C.NAK_LEN
    k0 = i % 9
    start = birth_jd - frac * C.DASHA_YEARS[LORDS9[k0]] * YEAR_DAYS
    return start, k0


def lords_at(table, jd):
    start, k0 = table
    t = jd - start
    for k in range(9):
        md = (k0 + k) % 9
        span = C.DASHA_YEARS[LORDS9[md]] * YEAR_DAYS
        if t < span:
            break
        t -= span
    else:
        return None
    for a in range(9):
        ad = (md + a) % 9
        aspan = span * C.DASHA_YEARS[LORDS9[ad]] / 120.0
        if t < aspan:
            break
        t -= aspan
    for p in range(9):
        pd = (ad + p) % 9
        pspan = aspan * C.DASHA_YEARS[LORDS9[pd]] / 120.0
        if t < pspan:
            break
        t -= pspan
    return md, ad, pd


def dasa_score(links, lords):
    md, ad, pd = lords
    return 0.2 * links[md] + 0.35 * links[ad] + 0.45 * links[pd]


# ---------------------------------------------------------------- core
class Scan:
    def __init__(self, day, tz, lat, lon, gender, events, w0=0, w1=1439, step=2,
                 lagna_hint=None, known_lagna=None, beta=BETA, ref_span=None, seed=7):
        self.day, self.tz, self.lat, self.lon, self.gender = day, tz, lat, lon, gender
        self.events, self.beta = events, beta
        self.cands = [candidate_chart(day, m, tz, lat, lon) for m in range(w0, w1 + 1, step)]
        self.step = step
        prior = []
        for c in self.cands:
            p = 1.0
            if lagna_hint is not None and c["lag"] == lagna_hint:
                p *= LAGNA_HINT_FACTOR
            if known_lagna is not None and c["lag"] != known_lagna:
                p = 0.0
            prior.append(p)
        self.prior = prior
        # reference dates: spread over the life span the events cover
        rng = random.Random(seed)
        if ref_span:
            a, b = ref_span
        elif events:
            ds = [d for e in events for d in e["samples"]]
            a = max(day + dt.timedelta(days=int(5 * YEAR_DAYS)), min(ds) - dt.timedelta(days=int(5 * YEAR_DAYS)))
            b = max(ds) + dt.timedelta(days=int(5 * YEAR_DAYS))
        else:
            a = b = None
        self.ref = []
        if a is not None:
            span = (b - a).days
            self.ref = sorted(a + dt.timedelta(days=int(span * (k + rng.random()) / N_REF)) for k in range(N_REF))
        self._transit_cache = {}
        self.evidence = self._evidence()

    def gs(self, day):
        if day not in self._transit_cache:
            jd = jd_noon(day)
            self._transit_cache[day] = (C.sign_of(C._calc(jd, swe.JUPITER)[0]),
                                        C.sign_of(C._calc(jd, swe.SATURN)[0]))
        return self._transit_cache[day]

    def event_score(self, c, table, links, targets, day):
        lords = lords_at(table, jd_noon(day))
        if lords is None:
            return 0.0, None
        g, s = self.gs(day)
        tr = transit_score(g, s, targets)
        return 0.7 * dasa_score(links, lords) + 0.3 * tr, (lords, tr)

    def _evidence(self):
        types = sorted({e["type"] for e in self.events})
        ev = []      # ev[ci][ei] = evidence
        self.detail = []
        for c in self.cands:
            table = dasa_table(c["moon"], c["jd"])
            links = {t: link_vector(c, t, self.gender) for t in types}
            tgts = {t: transit_targets(c, t) for t in types}
            base = {}
            for t in types:
                vals = [self.event_score(c, table, links[t], tgts[t], d)[0] for d in self.ref]
                base[t] = sum(vals) / len(vals) if vals else 0.0
            row, drow = [], []
            for e in self.events:
                t = e["type"]
                sc = [self.event_score(c, table, links[t], tgts[t], d) for d in e["samples"]]
                val = sum(x[0] for x in sc) / len(sc)
                row.append(val - base[t])
                drow.append({"score": round(val, 3), "base": round(base[t], 3),
                             "first": sc[0][1], "links": links[t]})
            ev.append(row)
            self.detail.append(drow)
        return ev

    def posterior(self, skip=None):
        logs = []
        for ci, c in enumerate(self.cands):
            if self.prior[ci] <= 0:
                logs.append(None)
                continue
            s = sum(e["weight"] * self.evidence[ci][ei] for ei, e in enumerate(self.events) if ei != skip)
            logs.append(math.log(self.prior[ci]) + self.beta * s)
        mx = max(x for x in logs if x is not None)
        w = [0.0 if x is None else math.exp(x - mx) for x in logs]
        z = sum(w)
        return [x / z for x in w]

    # bands = contiguous runs of the same (Lagna, D9 lagna)
    def bands(self, post):
        out, cur = [], None
        for ci, c in enumerate(self.cands):
            key = (c["lag"], c["d9"])
            if cur and cur["key"] == key and ci == cur["idx"][-1] + 1:
                cur["idx"].append(ci)
            else:
                cur = {"key": key, "idx": [ci]}
                out.append(cur)
        res = []
        for b in out:
            mass = sum(post[i] for i in b["idx"])
            best = max(b["idx"], key=lambda i: post[i])
            res.append({"idx": b["idx"], "mass": mass, "best": best})
        return sorted(res, key=lambda r: -r["mass"])

    def lagna_mass(self, post):
        m = [0.0] * 12
        for p, c in zip(post, self.cands):
            m[c["lag"]] += p
        return m


def chain_names(lords):
    return "-".join(LORDS9[x] for x in lords) if lords else None


def why_links(c, typ, lords, gender):
    if not lords:
        return []
    prim_h, sec_h, kar, _ = EVENTS[typ]
    if isinstance(kar, dict):
        kar = kar.get(gender, "Shukrudu")
    out = []
    for lvl, k in zip(("MD", "AD", "PD"), lords):
        L = LORDS9[k]
        p = c["P"][L]
        h = C.house_from(p["sign"], c["lag"])
        own = [] if L in C.NODES else C.owned_houses(L, c["lag"])
        tag = []
        if h in prim_h + sec_h:
            tag.append(f"{h}va bhavam lo")
        hit = [x for x in own if x in prim_h + sec_h]
        if hit:
            tag.append(f"{'/'.join(map(str, hit))}va adhipati")
        if L == kar:
            tag.append("karaka")
        out.append(f"{lvl} {L}: " + (", ".join(tag) if tag else f"{h}va bhavam (weak link)"))
    return out


def summarize(sc, post, top=5):
    bands = sc.bands(post)
    cands = sc.cands
    res = []
    for b in bands[:top]:
        idx = b["idx"]
        c0, c1, cb = cands[idx[0]], cands[idx[-1]], cands[b["best"]]
        mass_in = sum(post[i] for i in idx)
        mean_min = sum(post[i] * cands[i]["min"] for i in idx) / mass_in if mass_in else cb["min"]
        evid = []
        for ei, e in enumerate(sc.events):
            d = sc.detail[b["best"]][ei]
            lords, tr = d["first"] if d["first"] else (None, None)
            evid.append({"event": e["type"], "date": e["date"], "dasa_at_event": chain_names(lords),
                         "transit": tr, "score": d["score"], "baseline": d["base"],
                         "evidence": round(sc.evidence[b["best"]][ei], 3),
                         "why": why_links(cb, e["type"], lords, sc.gender)})
        kunda = [hm(cands[i]["min"]) for i in idx if cands[i]["kunda"]]
        res.append({
            "from": hm(c0["min"]), "to": hm(c1["min"] + sc.step - 1),
            "estimate": hm(mean_min), "mass_pct": round(100 * b["mass"], 1),
            "lagna": C.RASI[c0["lag"]],
            "lagna_deg": f"{C.dms(c0['asc'])} - {C.dms(c1['asc'])}",
            "d9_lagna": C.RASI[c0["d9"]],
            "d10_lagna": sorted({C.RASI[cands[i]["d10"]] for i in idx}),
            "moon": f"{C.RASI[c0['P']['Chandrudu']['sign']]} {c0['nak']} {c0['pada']}",
            "kunda_match_minutes": kunda[:6] + (["..."] if len(kunda) > 6 else []),
            "events": evid})
    return res, bands


def hpd_span(sc, post, level=0.68):
    order = sorted(range(len(post)), key=lambda i: -post[i])
    acc, chosen = 0.0, []
    for i in order:
        chosen.append(i)
        acc += post[i]
        if acc >= level:
            break
    chosen.sort()
    spans, s = [], [chosen[0]]
    for i in chosen[1:]:
        if i == s[-1] + 1:
            s.append(i)
        else:
            spans.append(s)
            s = [i]
    spans.append(s)
    return [{"from": hm(sc.cands[x[0]]["min"]), "to": hm(sc.cands[x[-1]]["min"] + sc.step - 1),
             "mass_pct": round(100 * sum(post[i] for i in x), 1)} for x in spans]


def discriminators(sc, b1, b2, k=4):
    """Event types whose score differs most between two bands' best minutes."""
    c1, c2 = sc.cands[b1["best"]], sc.cands[b2["best"]]
    t1, t2 = dasa_table(c1["moon"], c1["jd"]), dasa_table(c2["moon"], c2["jd"])
    ref = sc.ref or [sc.day + dt.timedelta(days=int(YEAR_DAYS * y)) for y in range(16, 46)]
    out = []
    for t in EVENTS:
        l1, l2 = link_vector(c1, t, sc.gender), link_vector(c2, t, sc.gender)
        g1, g2 = transit_targets(c1, t), transit_targets(c2, t)
        diffs = []
        for d in ref:
            a = sc.event_score(c1, t1, l1, g1, d)[0]
            b = sc.event_score(c2, t2, l2, g2, d)[0]
            diffs.append(abs(a - b))
        out.append((sum(diffs) / len(diffs), t))
    out.sort(reverse=True)
    return [{"event": t, "separation": round(v, 3)} for v, t in out[:k]]


def lagna_table(day, tz, lat, lon, w0=0, w1=1439):
    rows, cur = [], None
    for m in range(w0, w1 + 1):
        jd = jd_local(day, m, tz)
        asc, _ = C.asc_mc(jd, lat, lon)
        key = (C.sign_of(asc), C.d9_sign(asc))
        if cur and cur["key"] == key:
            cur["to"] = m
        else:
            cur = {"key": key, "from": m, "to": m}
            rows.append(cur)
    signs = []
    for r in rows:
        if signs and signs[-1]["lagna"] == C.RASI[r["key"][0]]:
            signs[-1]["to"] = hm(r["to"])
            signs[-1]["d9"].append(f"{hm(r['from'])}-{hm(r['to'])} {C.RASI[r['key'][1]]}")
        else:
            signs.append({"lagna": C.RASI[r["key"][0]], "from": hm(r["from"]), "to": hm(r["to"]),
                          "d9": [f"{hm(r['from'])}-{hm(r['to'])} {C.RASI[r['key'][1]]}"]})
    return signs


def confidence(n_events, n_day, lag_top, band_top, stab_lag, stab_band):
    # data ceiling D from the amount / precision of evidence
    if n_events == 0:
        D = 0
    elif n_day >= 6:
        D = 75
    elif n_events >= 5:
        D = 65
    elif n_events >= 3:
        D = 55
    else:
        D = 35
    E_lag = round(100 * lag_top * (0.5 + 0.5 * stab_lag))
    E_band = round(100 * band_top * (0.5 + 0.5 * stab_band))
    return {"D": D, "lagna": {"E": E_lag, "final": min(D, E_lag)},
            "band": {"E": E_band, "final": min(D, E_band)}}


def run_scan(a):
    C.init()
    day = dt.date.fromisoformat(a.date)
    events = [parse_event(s) for s in (a.event or [])]
    w0, w1 = (0, 1439)
    if a.window:
        x, y = a.window.split("-")
        w0, w1 = parse_hm(x), parse_hm(y)
        if w1 < w0:
            return {"error": "window must not cross midnight; give the two parts separately"}
    rasi_idx = {r.lower(): i for i, r in enumerate(C.RASI)}
    hint = rasi_idx.get(a.lagna_hint.lower()) if a.lagna_hint else None
    known = rasi_idx.get(a.known_lagna.lower()) if a.known_lagna else None
    for e in events:
        if min(e["samples"]) <= day:
            return {"error": f"event {e['type']} {e['date']} is not after the birth date"}
    table = lagna_table(day, a.tz, a.lat, a.lon, w0, w1)
    out = {"method": {"ayanamsa": "Lahiri", "houses": "whole sign", "node": "mean",
                      "rules": "references/rectify_rules.md", "beta": a.beta, "step_min": a.step},
           "input": {"date": a.date, "window": f"{hm(w0)}-{hm(w1)}", "lat": a.lat, "lon": a.lon,
                     "tz": a.tz, "gender": a.gender, "lagna_hint": a.lagna_hint,
                     "known_lagna": a.known_lagna,
                     "events": [{k: e[k] for k in ("type", "date", "precision", "weight")} for e in events]},
           "lagna_table": table}
    if not events:
        out["insufficient_evidence"] = True
        out["note"] = ("Date + place alone cannot fix the birth time: every minute is equally "
                       "likely. Give dated life events (and any rough window / known Lagna).")
        return out
    sc = Scan(day, a.tz, a.lat, a.lon, a.gender, events, w0, w1, a.step,
              hint, known, a.beta)
    post = sc.posterior()
    top, bands = summarize(sc, post, a.top)
    lm = sc.lagna_mass(post)
    lag_rank = sorted(range(12), key=lambda i: -lm[i])
    # leave-one-out stability
    same_lag = same_band = 0
    top_lag = sc.cands[bands[0]["best"]]["lag"]
    top_key = set(bands[0]["idx"])
    for ei in range(len(events)):
        p2 = sc.posterior(skip=ei)
        b2 = sc.bands(p2)[0]
        same_lag += sc.cands[b2["best"]]["lag"] == top_lag
        same_band += bool(set(b2["idx"]) & top_key)
    n = len(events)
    stab_lag, stab_band = same_lag / n, same_band / n
    out["lagna_probability_pct"] = [{"lagna": C.RASI[i], "pct": round(100 * lm[i], 1)}
                                    for i in lag_rank if lm[i] >= 0.005]
    out["bands"] = top
    out["best_estimate"] = {"time": top[0]["estimate"], "band": f"{top[0]['from']}-{top[0]['to']}",
                            "lagna": top[0]["lagna"], "d9_lagna": top[0]["d9_lagna"]}
    out["hpd68"] = hpd_span(sc, post)
    out["stability"] = {"leave_one_out_same_lagna": round(stab_lag, 2),
                        "leave_one_out_same_band": round(stab_band, 2)}
    out["ask_next"] = discriminators(sc, bands[0], bands[1]) if len(bands) > 1 else []
    n_day = sum(1 for e in events if e["precision"] == "day")
    out["confidence"] = confidence(n, n_day, lm[top_lag], bands[0]["mass"], stab_lag, stab_band)
    return out


# ---------------------------------------------------------------- calibration
INDIA = [(17.7167, 83.2667), (17.385, 78.4867), (13.0827, 80.2707), (19.076, 72.8777),
         (28.6139, 77.209), (22.5726, 88.3639), (12.9716, 77.5946), (16.5062, 80.648)]
CAL_TYPES = [t for t in EVENTS if t not in ("father_passing", "mother_passing")]


def calibrate(a):
    C.init()
    rng = random.Random(a.seed)
    rows = []
    for k in range(a.n):
        day = dt.date(rng.randint(1975, 2004), rng.randint(1, 12), rng.randint(1, 28))
        lat, lon = rng.choice(INDIA)
        gender = rng.choice(["male", "female"])
        true_min = rng.randint(0, 1439)
        truth = candidate_chart(day, true_min, 5.5, lat, lon)
        table = dasa_table(truth["moon"], truth["jd"])
        types = rng.sample(CAL_TYPES, a.events)
        helper = Scan.__new__(Scan)
        helper._transit_cache = {}
        events = []
        for t in types:
            links = link_vector(truth, t, gender)
            tg = transit_targets(truth, t)
            pool = [day + dt.timedelta(days=int(YEAR_DAYS * rng.uniform(18, 45))) for _ in range(150)]
            if a.null:
                d = rng.choice(pool)
            else:
                sc = sorted(pool, key=lambda d: -helper.event_score(truth, table, links, tg, d)[0])
                d = rng.choice(sc[:max(1, int(len(sc) * a.quantile))])
            events.append(parse_event(f"{t}:{d.isoformat()}"))
        sc = Scan(day, 5.5, lat, lon, gender, events, 0, 1439, a.step, beta=a.beta)
        post = sc.posterior()
        bands = sc.bands(post)
        lm = sc.lagna_mass(post)
        top = bands[0]
        top_lag = sc.cands[top["best"]]["lag"]
        in_band = sc.cands[top["idx"][0]]["min"] <= true_min <= sc.cands[top["idx"][-1]]["min"] + a.step - 1
        rows.append({"lag_hit": top_lag == truth["lag"], "lag_mass": lm[top_lag],
                     "band_hit": in_band, "band_mass": top["mass"],
                     "true_lag_mass": lm[truth["lag"]],
                     "err_min": abs(sc.cands[top["best"]]["min"] - true_min)})
    n = len(rows)
    mean = lambda k: round(sum(float(r[k]) for r in rows) / n, 3)  # noqa: E731
    errs = sorted(r["err_min"] for r in rows)
    return {"n": n, "events_each": a.events, "beta": a.beta, "null": a.null,
            "lagna_hit_rate": mean("lag_hit"), "mean_reported_lagna_mass": mean("lag_mass"),
            "band_hit_rate": mean("band_hit"), "mean_reported_band_mass": mean("band_mass"),
            "mean_true_lagna_mass": mean("true_lag_mass"),
            "median_abs_error_min": errs[n // 2], "chance_lagna": round(1 / 12, 3)}


def selftest():
    C.init()
    day = dt.date(1999, 7, 23)
    c = candidate_chart(day, 11 * 60 + 8, 5.5, 16.5062, 80.648)
    assert C.RASI[c["lag"]] == "Kanya", c["lag"]
    assert abs(c["deg"] - (21 + 15 / 60)) < 0.2, c["deg"]          # engine 21-14-54
    assert c["nak"] == "Anuradha" and c["pada"] == 2
    tb = dasa_table(c["moon"], c["jd"])
    lords = lords_at(tb, jd_noon(dt.date(2026, 11, 21)))
    assert LORDS9[lords[0]] == "Budhudu" and LORDS9[lords[1]] == "Shani", lords
    tbl = lagna_table(day, 5.5, 16.5062, 80.648)
    assert len(tbl) in (12, 13), len(tbl)
    return "selftest ok"


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("scan")
    s.add_argument("--date", required=True)
    s.add_argument("--tz", type=float, default=5.5)
    s.add_argument("--lat", type=float, required=True)
    s.add_argument("--lon", type=float, required=True)
    s.add_argument("--gender", default="male", choices=["male", "female", "other"])
    s.add_argument("--window", help="HH:MM-HH:MM rough range, same day")
    s.add_argument("--lagna-hint", dest="lagna_hint", help="soft prior x3 (e.g. from a remembered chart)")
    s.add_argument("--known-lagna", dest="known_lagna", help="hard filter (only if surely known)")
    s.add_argument("--event", action="append", help="TYPE:YYYY-MM-DD[:weight] (also YYYY-MM, YYYY)")
    s.add_argument("--step", type=int, default=2)
    s.add_argument("--beta", type=float, default=BETA)
    s.add_argument("--top", type=int, default=5)
    t = sub.add_parser("table")
    t.add_argument("--date", required=True)
    t.add_argument("--tz", type=float, default=5.5)
    t.add_argument("--lat", type=float, required=True)
    t.add_argument("--lon", type=float, required=True)
    k = sub.add_parser("calibrate")
    k.add_argument("--n", type=int, default=40)
    k.add_argument("--events", type=int, default=6)
    k.add_argument("--quantile", type=float, default=0.15)
    k.add_argument("--step", type=int, default=4)
    k.add_argument("--beta", type=float, default=BETA)
    k.add_argument("--seed", type=int, default=1)
    k.add_argument("--null", action="store_true", help="random event dates (should give chance)")
    sub.add_parser("selftest")
    sub.add_parser("events")
    a = ap.parse_args(argv)
    if a.cmd == "scan":
        res = run_scan(a)
    elif a.cmd == "table":
        C.init()
        res = {"lagna_table": lagna_table(dt.date.fromisoformat(a.date), a.tz, a.lat, a.lon)}
    elif a.cmd == "calibrate":
        res = calibrate(a)
    elif a.cmd == "events":
        res = {t: {"primary_houses": v[0], "secondary_houses": v[1], "karaka": v[2], "varga": v[3]}
               for t, v in EVENTS.items()}
    else:
        res = selftest()
    print(json.dumps(res, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
