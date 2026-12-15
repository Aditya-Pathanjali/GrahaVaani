#!/usr/bin/env python3
"""
compute_chart.py - chart calculator for the andhra-jyotisham skill.

Lahiri (Chitrapaksha) sidereal zodiac, whole-sign houses, Parashari drishti.
Outputs JSON: D1/D9/D10, dignity, astangatvam, vakram, vargottamam, house
lords, RAW yoga conditions, Kuja dosham check, Vimshottari Maha/Antar/
Pratyantara, today's gochara of Shani/Guruvu/Rahuvu/Ketuvu, upcoming sign
ingresses, and birth-time sensitivity of Lagna and Moon.

Yogas here are raw conditions only; strength and cancellations are judged in
the reading with references/rules.md.

Install : pip install pyswisseph --break-system-packages
Example : python compute_chart.py --date 1999-07-23 --time 11:08:00 --tz 5.5 \
              --lat 16.5062 --lon 80.648 --today 2026-11-06
Lat/lon are decimal degrees, North and East positive (17°43'N = 17.7167).
"""
import argparse
import datetime as dt
import itertools
import json

import swisseph as swe

RASI = ["Mesham", "Vrushabham", "Mithunam", "Karkatakam", "Simham", "Kanya",
        "Tula", "Vruschikam", "Dhanussu", "Makaram", "Kumbham", "Meenam"]
SIGN_LORD = ["Kujudu", "Shukrudu", "Budhudu", "Chandrudu", "Ravi", "Budhudu",
             "Shukrudu", "Kujudu", "Guruvu", "Shani", "Shani", "Guruvu"]
NAK = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrugasira", "Arudra",
       "Punarvasu", "Pushyami", "Aslesha", "Makha", "Pubba", "Uttara", "Hasta",
       "Chitta", "Swati", "Visakha", "Anuradha", "Jyeshta", "Moola",
       "Purvashadha", "Uttarashadha", "Shravanam", "Dhanishta", "Satabhisham",
       "Purvabhadra", "Uttarabhadra", "Revati"]
ABBR = {"Lagnam": "La", "Ravi": "Rv", "Chandrudu": "Ch", "Kujudu": "Ku",
        "Budhudu": "Bu", "Guruvu": "Gu", "Shukrudu": "Sk", "Shani": "Sn",
        "Rahuvu": "Rh", "Ketuvu": "Ke"}
GRAHAS = [("Ravi", swe.SUN), ("Chandrudu", swe.MOON), ("Kujudu", swe.MARS),
          ("Budhudu", swe.MERCURY), ("Guruvu", swe.JUPITER),
          ("Shukrudu", swe.VENUS), ("Shani", swe.SATURN)]
SEVEN = [g[0] for g in GRAHAS]
ORDER = SEVEN + ["Rahuvu", "Ketuvu"]
EXALT = {"Ravi": 0, "Chandrudu": 1, "Kujudu": 9, "Budhudu": 5, "Guruvu": 3,
         "Shukrudu": 11, "Shani": 6}
OWN = {"Ravi": [4], "Chandrudu": [3], "Kujudu": [0, 7], "Budhudu": [2, 5],
       "Guruvu": [8, 11], "Shukrudu": [1, 6], "Shani": [9, 10]}
MOOLA = {"Ravi": (4, 0, 20), "Chandrudu": (1, 3, 30), "Kujudu": (0, 0, 12),
         "Budhudu": (5, 15, 20), "Guruvu": (8, 0, 10), "Shukrudu": (6, 0, 15),
         "Shani": (10, 0, 20)}
FRIENDS = {"Ravi": ["Chandrudu", "Kujudu", "Guruvu"],
           "Chandrudu": ["Ravi", "Budhudu"],
           "Kujudu": ["Ravi", "Chandrudu", "Guruvu"],
           "Budhudu": ["Ravi", "Shukrudu"],
           "Guruvu": ["Ravi", "Chandrudu", "Kujudu"],
           "Shukrudu": ["Budhudu", "Shani"],
           "Shani": ["Budhudu", "Shukrudu"]}
ENEMIES = {"Ravi": ["Shukrudu", "Shani"], "Chandrudu": [],
           "Kujudu": ["Budhudu"], "Budhudu": ["Chandrudu"],
           "Guruvu": ["Budhudu", "Shukrudu"],
           "Shukrudu": ["Ravi", "Chandrudu"],
           "Shani": ["Ravi", "Chandrudu", "Kujudu"]}
COMBUST = {"Chandrudu": 12, "Kujudu": 17, "Budhudu": 14, "Guruvu": 11,
           "Shukrudu": 10, "Shani": 15}
COMBUST_VAKRA = {"Budhudu": 12, "Shukrudu": 8}
SPECIAL_DRISHTI = {"Kujudu": [4, 8], "Guruvu": [5, 9], "Shani": [3, 10]}
DASHA = [("Ketuvu", 7), ("Shukrudu", 20), ("Ravi", 6), ("Chandrudu", 10),
         ("Kujudu", 7), ("Rahuvu", 18), ("Guruvu", 16), ("Shani", 19),
         ("Budhudu", 17)]
DASHA_LORDS = [d[0] for d in DASHA]
YEAR_DAYS = 365.25
NAK_LEN = 360.0 / 27.0
MAHAPURUSHA = {"Kujudu": "Ruchaka", "Budhudu": "Bhadra", "Guruvu": "Hamsa",
               "Shukrudu": "Malavya", "Shani": "Sasa"}


# ---------- basic helpers ----------
def norm(x):
    return x % 360.0


def sign_of(lon):
    return int(norm(lon) // 30) % 12


def dms(lon):
    d = norm(lon) % 30
    deg = int(d)
    mins_f = (d - deg) * 60
    mins = int(mins_f)
    secs = int(round((mins_f - mins) * 60))
    if secs == 60:
        secs, mins = 0, mins + 1
    if mins == 60:
        mins, deg = 0, deg + 1
    return f"{deg:02d}°{mins:02d}'{secs:02d}\""


def d9_sign(lon):
    return int(norm(lon) // (30.0 / 9.0)) % 12


def d10_sign(lon):
    s = sign_of(lon)
    part = int((norm(lon) % 30) // 3)
    start = s if s % 2 == 0 else (s + 8) % 12   # odd rasi: itself; even: 9th
    return (start + part) % 12


def nakshatra(lon):
    i = int(norm(lon) // NAK_LEN)
    pada = int((norm(lon) % NAK_LEN) // (NAK_LEN / 4)) + 1
    return NAK[i], pada, DASHA_LORDS[i % 9]


def dignity(name, sign, deg):
    if name not in EXALT:
        return "n/a (chaya graham)"
    if name == "Chandrudu" and sign == 1:
        return "Uchcha" if deg < 3 else "Moolatrikonam"
    if name == "Budhudu" and sign == 5:
        if deg < 15:
            return "Uchcha"
        return "Moolatrikonam" if deg < 20 else "Swakshetram"
    if sign == EXALT[name]:
        return "Uchcha"
    if sign == (EXALT[name] + 6) % 12:
        return "Neecha"
    ms, a, b = MOOLA[name]
    if sign == ms and a <= deg < b:
        return "Moolatrikonam"
    if sign in OWN[name]:
        return "Swakshetram"
    lord = SIGN_LORD[sign]
    if lord in FRIENDS[name]:
        return "Mitra kshetram"
    if lord in ENEMIES[name]:
        return "Shatru kshetram"
    return "Sama kshetram"


def drishti_offsets(name):
    return [7] + SPECIAL_DRISHTI.get(name, [])


def aspects(name, from_sign, to_sign):
    return ((to_sign - from_sign) % 12 + 1) in drishti_offsets(name)


# ---------- ephemeris ----------
def calc(jd, pid, flags):
    res = swe.calc_ut(jd, pid, flags)
    xx = res[0] if isinstance(res[0], (tuple, list)) else res
    return norm(xx[0]), xx[3]


def positions(jd, node_id, flags):
    out = {name: calc(jd, pid, flags) for name, pid in GRAHAS}
    lon, spd = calc(jd, node_id, flags)
    out["Rahuvu"] = (lon, spd)
    out["Ketuvu"] = (norm(lon + 180.0), spd)
    return out


def ascendant(jd, lat, lon):
    _, ascmc = swe.houses_ex(jd, lat, lon, b"W", swe.FLG_SIDEREAL)
    return norm(ascmc[0])


def minutes_to_boundary(jd, lat, lon, width):
    """Approx. minutes of birth-time change before the lagna leaves its division."""
    a0 = ascendant(jd, lat, lon)
    a1 = ascendant(jd + 1.0 / 1440.0, lat, lon)
    rate = (a1 - a0) % 360.0              # degrees per minute
    pos = a0 % width
    return {"if_birth_earlier_by_min": round(pos / rate, 1),
            "if_birth_later_by_min": round((width - pos) / rate, 1)}


def jd_from_local(local, tz):
    ut = local - dt.timedelta(hours=tz)
    return swe.julday(ut.year, ut.month, ut.day,
                      ut.hour + ut.minute / 60.0 + ut.second / 3600.0)


def jd_to_date(jd):
    y, m, d, _ = swe.revjul(jd)
    return f"{int(y):04d}-{int(m):02d}-{int(d):02d}"


def iso(t):
    return t.strftime("%Y-%m-%d")


# ---------- Vimshottari ----------
def periods(lord, years, start):
    i = DASHA_LORDS.index(lord)
    out, t = [], start
    for k in range(9):
        l, y = DASHA[(i + k) % 9]
        span = years * y / 120.0
        end = t + dt.timedelta(days=span * YEAR_DAYS)
        out.append({"lord": l, "years": span, "start": t, "end": end})
        t = end
    return out


def find(plist, when):
    for p in plist:
        if p["start"] <= when < p["end"]:
            return p
    return None


def ser(p):
    return {"lord": p["lord"], "years": round(p["years"], 4),
            "start": iso(p["start"]), "end": iso(p["end"])}


def vimshottari(moon_lon, birth):
    i = int(moon_lon // NAK_LEN)
    frac = (moon_lon % NAK_LEN) / NAK_LEN
    first, yrs = DASHA[i % 9]
    start = birth - dt.timedelta(days=yrs * frac * YEAR_DAYS)
    mds, t = [], start
    for k in range(10):
        l, y = DASHA[(i % 9 + k) % 9]
        end = t + dt.timedelta(days=y * YEAR_DAYS)
        mds.append({"lord": l, "years": float(y), "start": t, "end": end})
        t = end
    bal = yrs * (1 - frac)
    yy = int(bal)
    mm_f = (bal - yy) * 12
    mm = int(mm_f)
    dd = int(round((mm_f - mm) * 30))
    return mds, {"lord": first, "years": yy, "months": mm, "days_approx": dd}


# ---------- yogas (raw conditions) ----------
def connected(sign, a, b):
    if sign[a] == sign[b]:
        return "yuti (same rasi)"
    if sign[a] in OWN[b] and sign[b] in OWN[a]:
        return "parivartana"
    if aspects(a, sign[a], sign[b]) and aspects(b, sign[b], sign[a]):
        return "paraspara drishti"
    return None


def pair_yogas(label, group_a, group_b, sign, owns):
    out, seen = [], set()
    for a in sorted(group_a):
        for b in sorted(group_b):
            key = frozenset((a, b))
            if a == b or key in seen:
                continue
            seen.add(key)
            how = connected(sign, a, b)
            if how:
                out.append({"yoga": label, "grahas": [a, b],
                            "owns": {a: owns[a], b: owns[b]},
                            "connection": how})
    return out


def raw_yogas(pl, lag):
    sign = {n: pl[n]["sign_index"] for n in pl}
    house = {n: pl[n]["house"] for n in pl}
    lord_of = {h: SIGN_LORD[(lag + h - 1) % 12] for h in range(1, 13)}
    owns = {n: [h for h in range(1, 13) if lord_of[h] == n] for n in SEVEN}
    moon = sign["Chandrudu"]
    y = []

    gh = (sign["Guruvu"] - moon) % 12 + 1
    if gh in (1, 4, 7, 10):
        y.append({"yoga": "Gajakesari",
                  "basis": f"Guruvu {gh}va sthanam Chandrudu nunchi"})
    for n, name in MAHAPURUSHA.items():
        if (sign[n] in OWN[n] or sign[n] == EXALT[n]) and house[n] in (1, 4, 7, 10):
            y.append({"yoga": f"{name} (Pancha Mahapurusha)",
                      "basis": f"{n} {RASI[sign[n]]} lo, {house[n]}va bhavam"})
    if sign["Ravi"] == sign["Budhudu"]:
        y.append({"yoga": "Budhaditya", "basis": "Ravi + Budhudu same rasi",
                  "note": "check astangatvam; very common, low weight"})
    c = connected(sign, "Chandrudu", "Kujudu")
    if c:
        y.append({"yoga": "Chandra-Mangala", "basis": c})
    for a, b in itertools.combinations(SEVEN, 2):
        if sign[a] in OWN[b] and sign[b] in OWN[a]:
            y.append({"yoga": "Parivartana",
                      "basis": f"{a} <-> {b} (bhavas {house[a]} & {house[b]})"})
    kendra = {lord_of[h] for h in (1, 4, 7, 10)}
    trikona = {lord_of[h] for h in (1, 5, 9)}
    y += pair_yogas("Raja yoga (kendra-trikona)", kendra, trikona, sign, owns)
    for n in SEVEN:
        hs = set(owns[n])
        if hs & {4, 7, 10} and hs & {5, 9}:
            y.append({"yoga": "Yogakaraka graham", "basis": f"{n} owns {sorted(hs)}"})
    y += pair_yogas("Dhana yoga", {lord_of[2], lord_of[11]},
                    {lord_of[1], lord_of[5], lord_of[9]}, sign, owns)
    y += pair_yogas("Dhana yoga (5-9 lords)", {lord_of[5]}, {lord_of[9]}, sign, owns)
    for h, nm in ((6, "Harsha"), (8, "Sarala"), (12, "Vimala")):
        l = lord_of[h]
        if house[l] in (6, 8, 12):
            y.append({"yoga": f"Viparita Raja ({nm})",
                      "basis": f"{h}va adhipati {l} {house[l]}va bhavam lo"})
    others = [n for n in SEVEN if n not in ("Ravi", "Chandrudu")]
    if not [n for n in others if (sign[n] - moon) % 12 in (0, 1, 11)]:
        y.append({"yoga": "Kemadruma (raw)",
                  "basis": "Chandrudu ki 2/12 lo, yuti lo graham ledu",
                  "note": "check cancellation (graham kendra lo from Lagna/Chandra)"})
    sh = (moon - sign["Guruvu"]) % 12 + 1
    if sh in (6, 8, 12):
        y.append({"yoga": "Shakata (raw)",
                  "basis": f"Chandrudu Guruvu nunchi {sh}va sthanam",
                  "note": "cancelled if Chandrudu in kendra from Lagna"})
    for n in SEVEN:
        if sign[n] == (EXALT[n] + 6) % 12:
            y.append({"yoga": "Neecha graham", "basis": f"{n} {RASI[sign[n]]} lo",
                      "note": "check neecha bhanga rules"})
    r = pl["Rahuvu"]["lon"]
    side = [((pl[n]["lon"] - r) % 360) < 180 for n in SEVEN]
    if all(side) or not any(side):
        y.append({"yoga": "Kalasarpa (non-classical, low weight)",
                  "basis": "all 7 grahas on one side of Rahu-Ketu axis"})

    kuja = {}
    for ref, rs in (("Lagnam", lag), ("Chandrudu", moon), ("Shukrudu", sign["Shukrudu"])):
        h = (sign["Kujudu"] - rs) % 12 + 1
        kuja[ref] = {"kuja_house": h, "dosha_house": h in (2, 4, 7, 8, 12)}
    kuja["note"] = "apply South Indian exceptions from references/rules.md"

    lords = {}
    for h in range(1, 13):
        l = lord_of[h]
        lords[str(h)] = {"rasi": RASI[(lag + h - 1) % 12], "lord": l,
                         "lord_in_house": house[l],
                         "occupants": [n for n in ORDER if house[n] == h]}
    return y, kuja, lords


# ---------- South Indian chakram ----------
def south_indian(placements):
    W = 18
    pos = {11: (0, 0), 0: (0, 1), 1: (0, 2), 2: (0, 3), 10: (1, 0), 3: (1, 3),
           9: (2, 0), 4: (2, 3), 8: (3, 0), 7: (3, 1), 6: (3, 2), 5: (3, 3)}
    grid = [[" " * W for _ in range(4)] for _ in range(4)]
    for s, (r, c) in pos.items():
        grid[r][c] = " ".join(placements.get(s, []))[:W].center(W)
    full = "+" + "+".join(["-" * W] * 4) + "+"
    side = "+" + "-" * W + "+" + " " * (2 * W + 1) + "+" + "-" * W + "+"
    lines = [full]
    for r in range(4):
        if r in (1, 2):
            lines.append("|" + grid[r][0] + "|" + " " * (2 * W + 1) + "|" + grid[r][3] + "|")
        else:
            lines.append("|" + "|".join(grid[r]) + "|")
        lines.append(side if r == 1 else full)
    return lines


def chakram(lagna_sign, sign_map, vakra_map):
    pl = {lagna_sign: ["La"]}
    for n in ORDER:
        tag = ABBR[n] + ("(V)" if vakra_map.get(n) and n not in ("Rahuvu", "Ketuvu") else "")
        pl.setdefault(sign_map[n], []).append(tag)
    return south_indian(pl)


# ---------- gochara ----------
def gochara(jd, node_id, flags, lag, moon_sign):
    pos = positions(jd, node_id, flags)
    out = {}
    for name in ("Shani", "Guruvu", "Rahuvu", "Ketuvu"):
        lon, spd = pos[name]
        s = sign_of(lon)
        out[name] = {"rasi": RASI[s], "deg": dms(lon), "vakram": spd < 0,
                     "house_from_lagna": (s - lag) % 12 + 1,
                     "house_from_janma_rasi": (s - moon_sign) % 12 + 1}
    h = out["Shani"]["house_from_janma_rasi"]
    out["shani_status"] = {12: "Elinati Shani - 1st phase", 1: "Elinati Shani - 2nd phase (peak)",
                           2: "Elinati Shani - 3rd phase", 4: "Ardhashtama Shani",
                           8: "Ashtama Shani"}.get(h, "None")
    return out


def ingresses(jd0, days, node_id, flags):
    bodies = [("Shani", swe.SATURN), ("Guruvu", swe.JUPITER), ("Rahuvu", node_id)]
    prev, events = {}, []
    for k in range(days + 1):
        jd = jd0 + k
        for name, pid in bodies:
            lon, spd = calc(jd, pid, flags)
            s = sign_of(lon)
            if name in prev and s != prev[name]:
                events.append({"graha": name, "date": jd_to_date(jd),
                               "enters": RASI[s], "vakram": spd < 0})
            prev[name] = s
    return events


# ---------- main ----------
def main():
    ap = argparse.ArgumentParser(description="Andhra Parashari chart calculator")
    ap.add_argument("--date", required=True, help="YYYY-MM-DD")
    ap.add_argument("--time", required=True, help="HH:MM or HH:MM:SS (local)")
    ap.add_argument("--tz", type=float, required=True, help="hours east of UTC, e.g. 5.5")
    ap.add_argument("--lat", type=float, required=True)
    ap.add_argument("--lon", type=float, required=True)
    ap.add_argument("--today", default=dt.date.today().isoformat(), help="YYYY-MM-DD")
    ap.add_argument("--node", choices=["mean", "true"], default="mean")
    ap.add_argument("--scan-days", type=int, default=1095)
    a = ap.parse_args()

    swe.set_sid_mode(swe.SIDM_LAHIRI, 0, 0)
    flags = swe.FLG_SIDEREAL | swe.FLG_MOSEPH | swe.FLG_SPEED
    node_id = swe.MEAN_NODE if a.node == "mean" else swe.TRUE_NODE

    y, m, d = map(int, a.date.split("-"))
    tp = [int(x) for x in a.time.split(":")] + [0, 0]
    birth = dt.datetime(y, m, d, tp[0], tp[1], tp[2])
    jd = jd_from_local(birth, a.tz)

    asc = ascendant(jd, a.lat, a.lon)
    lag = sign_of(asc)
    raw = positions(jd, node_id, flags)
    sun = raw["Ravi"][0]

    planets = {}
    for name in ORDER:
        lon, spd = raw[name]
        s, deg = sign_of(lon), lon % 30
        nk, pada, nl = nakshatra(lon)
        vakra = spd < 0
        e = {"rasi": RASI[s], "sign_index": s, "deg": dms(lon), "lon": round(lon, 4),
             "nakshatra": nk, "pada": pada, "nakshatra_lord": nl,
             "house": (s - lag) % 12 + 1, "vakram": vakra,
             "dignity": dignity(name, s, deg),
             "d9": RASI[d9_sign(lon)], "d10": RASI[d10_sign(lon)],
             "vargottamam": d9_sign(lon) == s,
             "drishti_on_houses": [((s + o - 1) % 12 - lag) % 12 + 1 for o in drishti_offsets(name)]}
        if name in COMBUST:
            sep = abs((lon - sun + 180) % 360 - 180)
            lim = COMBUST_VAKRA.get(name, COMBUST[name]) if vakra else COMBUST[name]
            e["astangatvam"] = sep < lim
            e["sep_from_ravi"] = round(sep, 2)
        planets[name] = e

    yogas, kuja, lords = raw_yogas(planets, lag)

    lag9, lag10 = d9_sign(asc), d10_sign(asc)
    d9 = {n: {"rasi": RASI[d9_sign(planets[n]["lon"])],
              "house": (d9_sign(planets[n]["lon"]) - lag9) % 12 + 1} for n in ORDER}
    d10 = {n: {"rasi": RASI[d10_sign(planets[n]["lon"])],
               "house": (d10_sign(planets[n]["lon"]) - lag10) % 12 + 1} for n in ORDER}

    moon = planets["Chandrudu"]["lon"]
    today = dt.datetime.strptime(a.today, "%Y-%m-%d")
    mds, balance = vimshottari(moon, birth)
    cur_md = find(mds, today)
    dasa = {"balance_at_birth": balance, "maha_dasas": [ser(p) for p in mds]}
    if cur_md:
        ads = periods(cur_md["lord"], cur_md["years"], cur_md["start"])
        cur_ad = find(ads, today)
        pds = periods(cur_ad["lord"], cur_ad["years"], cur_ad["start"])
        cur_pd = find(pds, today)
        nxt_i = mds.index(cur_md) + 1
        nxt = mds[nxt_i] if nxt_i < len(mds) else None
        dasa.update({
            "current": {"maha": ser(cur_md), "antar": ser(cur_ad),
                        "pratyantara": ser(cur_pd) if cur_pd else None},
            "antar_dasas_of_current_maha": [ser(p) for p in ads],
            "pratyantaras_of_current_antar": [ser(p) for p in pds],
            "antar_dasas_of_next_maha": [ser(p) for p in periods(nxt["lord"], nxt["years"], nxt["start"])] if nxt else []})

    jd_today = swe.julday(today.year, today.month, today.day, 12.0)
    moon_sign = planets["Chandrudu"]["sign_index"]

    sens = {"d1_lagna": minutes_to_boundary(jd, a.lat, a.lon, 30.0),
            "d9_lagna": minutes_to_boundary(jd, a.lat, a.lon, 30.0 / 9.0),
            "d10_lagna": minutes_to_boundary(jd, a.lat, a.lon, 3.0)}
    flags_out = []
    if asc % 30 < 1 or asc % 30 > 29:
        flags_out.append("Lagna within 1° of a rasi boundary: D1 lagna is time-sensitive")
    if min(sens["d9_lagna"].values()) < 5:
        flags_out.append("D9 lagna changes within 5 min of birth-time error")
    if min(sens["d10_lagna"].values()) < 5:
        flags_out.append("D10 lagna changes within 5 min of birth-time error")
    mn = moon % NAK_LEN
    if mn < 0.6 or NAK_LEN - mn < 0.6:
        flags_out.append("Moon within ~0.6° of a nakshatra boundary: dasa lord could change with ~1 h time error")
    if tp[1] % 15 == 0 and tp[2] == 0:
        flags_out.append("Birth time is a round figure: may be approximate")

    sign_map = {n: planets[n]["sign_index"] for n in ORDER}
    vakra_map = {n: planets[n]["vakram"] for n in ORDER}
    d9_map = {n: d9_sign(planets[n]["lon"]) for n in ORDER}

    result = {
        "method": {"ayanamsa": "Lahiri (SIDM_LAHIRI)", "houses": "whole sign",
                   "node": a.node, "ephemeris": "Swiss Ephemeris (Moshier)",
                   "dasa_year_days": YEAR_DAYS},
        "input": {"date": a.date, "time": a.time, "tz": a.tz, "lat": a.lat,
                  "lon": a.lon, "today": a.today},
        "flags": flags_out,
        "sensitivity_minutes_approx": sens,
        "lagna": {"rasi": RASI[lag], "deg": dms(asc), "lon": round(asc, 4),
                  "nakshatra": nakshatra(asc)[0], "pada": nakshatra(asc)[1],
                  "d9": RASI[lag9], "d10": RASI[lag10], "lord": SIGN_LORD[lag]},
        "janma": {"rasi": planets["Chandrudu"]["rasi"],
                  "nakshatra": planets["Chandrudu"]["nakshatra"],
                  "pada": planets["Chandrudu"]["pada"]},
        "planets": planets,
        "house_lords": lords,
        "d9": {"lagna": RASI[lag9], "grahas": d9},
        "d10": {"lagna": RASI[lag10], "grahas": d10},
        "yogas_raw": yogas,
        "kuja_dosham_raw": kuja,
        "vimshottari": dasa,
        "gochara_today": gochara(jd_today, node_id, flags, lag, moon_sign),
        "ingresses_next": ingresses(jd_today, a.scan_days, node_id, flags),
        "d1_south_indian": chakram(lag, sign_map, vakra_map),
        "d9_south_indian": chakram(lag9, d9_map, vakra_map),
        "legend": "La Lagnam, Rv Ravi, Ch Chandrudu, Ku Kujudu, Bu Budhudu, Gu Guruvu, "
                  "Sk Shukrudu, Sn Shani, Rh Rahuvu, Ke Ketuvu, (V) vakram; "
                  "top row left-to-right: Meenam, Mesham, Vrushabham, Mithunam",
    }
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()