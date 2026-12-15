#!/usr/bin/env python3
"""
jyotish_core.py - shared engine for the /career sub-skill of andhra-jyotisham.

Lahiri (Chitrapaksha) sidereal zodiac via Swiss Ephemeris, whole-sign houses,
Parashari drishti, Vimshottari down to sookshma, D9/D10, Ashtakavarga
(BAV/SAV) and kakshya. Imported by career_engine.py.

Install: pip install pyswisseph   (add --break-system-packages if pip asks)
"""
import datetime as dt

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
GRAHA_IDS = [("Ravi", swe.SUN), ("Chandrudu", swe.MOON), ("Kujudu", swe.MARS),
             ("Budhudu", swe.MERCURY), ("Guruvu", swe.JUPITER),
             ("Shukrudu", swe.VENUS), ("Shani", swe.SATURN)]
SEVEN = [g for g, _ in GRAHA_IDS]
NODES = ("Rahuvu", "Ketuvu")
ORDER = SEVEN + list(NODES)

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
DASHA_LORDS = [d for d, _ in DASHA]
DASHA_YEARS = dict(DASHA)
NAK_LEN = 360.0 / 27.0
KENDRA = (1, 4, 7, 10)
TRIKONA = (1, 5, 9)
DUSTHANA = (6, 8, 12)
UPACHAYA = (3, 6, 10, 11)
DIGNITY_POINTS = {"Uchcha": 5, "Moolatrikonam": 4, "Swakshetram": 3,
                  "Mitra kshetram": 2, "Sama kshetram": 1,
                  "Shatru kshetram": 0, "Neecha": -2, "n/a": 1}
ELEMENT = ["agni", "bhu", "vayu", "jala"] * 3
QUALITY = ["chara", "sthira", "dvisvabhava"] * 4
DIG_STRONG = {"Ravi": "mc", "Kujudu": "mc", "Guruvu": "asc", "Budhudu": "asc",
              "Shani": "desc", "Chandrudu": "ic", "Shukrudu": "ic"}

# Ashtakavarga (BPHS): for each graha's BAV, houses counted from each
# contributor (7 grahas + Lagnam) that give a bindu.
BAV_RULES = {
    "Ravi": {"Ravi": [1, 2, 4, 7, 8, 9, 10, 11], "Chandrudu": [3, 6, 10, 11],
             "Kujudu": [1, 2, 4, 7, 8, 9, 10, 11], "Budhudu": [3, 5, 6, 9, 10, 11, 12],
             "Guruvu": [5, 6, 9, 11], "Shukrudu": [6, 7, 12],
             "Shani": [1, 2, 4, 7, 8, 9, 10, 11], "Lagnam": [3, 4, 6, 10, 11, 12]},
    "Chandrudu": {"Ravi": [3, 6, 7, 8, 10, 11], "Chandrudu": [1, 3, 6, 7, 10, 11],
                  "Kujudu": [2, 3, 5, 6, 9, 10, 11], "Budhudu": [1, 3, 4, 5, 7, 8, 10, 11],
                  "Guruvu": [1, 4, 7, 8, 10, 11, 12], "Shukrudu": [3, 4, 5, 7, 9, 10, 11],
                  "Shani": [3, 5, 6, 11], "Lagnam": [3, 6, 10, 11]},
    "Kujudu": {"Ravi": [3, 5, 6, 10, 11], "Chandrudu": [3, 6, 11],
               "Kujudu": [1, 2, 4, 7, 8, 10, 11], "Budhudu": [3, 5, 6, 11],
               "Guruvu": [6, 10, 11, 12], "Shukrudu": [6, 8, 11, 12],
               "Shani": [1, 4, 7, 8, 9, 10, 11], "Lagnam": [1, 3, 6, 10, 11]},
    "Budhudu": {"Ravi": [5, 6, 9, 11, 12], "Chandrudu": [2, 4, 6, 8, 10, 11],
                "Kujudu": [1, 2, 4, 7, 8, 9, 10, 11], "Budhudu": [1, 3, 5, 6, 9, 10, 11, 12],
                "Guruvu": [6, 8, 11, 12], "Shukrudu": [1, 2, 3, 4, 5, 8, 9, 11],
                "Shani": [1, 2, 4, 7, 8, 9, 10, 11], "Lagnam": [1, 2, 4, 6, 8, 10, 11]},
    "Guruvu": {"Ravi": [1, 2, 3, 4, 7, 8, 9, 10, 11], "Chandrudu": [2, 5, 7, 9, 11],
               "Kujudu": [1, 2, 4, 7, 8, 10, 11], "Budhudu": [1, 2, 4, 5, 6, 9, 10, 11],
               "Guruvu": [1, 2, 3, 4, 7, 8, 10, 11], "Shukrudu": [2, 5, 6, 9, 10, 11],
               "Shani": [3, 5, 6, 12], "Lagnam": [1, 2, 4, 5, 6, 7, 9, 10, 11]},
    "Shukrudu": {"Ravi": [8, 11, 12], "Chandrudu": [1, 2, 3, 4, 5, 8, 9, 11, 12],
                 "Kujudu": [3, 5, 6, 9, 11, 12], "Budhudu": [3, 5, 6, 9, 11],
                 "Guruvu": [5, 8, 9, 10, 11], "Shukrudu": [1, 2, 3, 4, 5, 8, 9, 10, 11],
                 "Shani": [3, 4, 5, 8, 9, 10, 11], "Lagnam": [1, 2, 3, 4, 5, 8, 9, 11]},
    "Shani": {"Ravi": [1, 2, 4, 7, 8, 10, 11], "Chandrudu": [3, 6, 11],
              "Kujudu": [3, 5, 6, 10, 11, 12], "Budhudu": [6, 8, 9, 10, 11, 12],
              "Guruvu": [5, 6, 11, 12], "Shukrudu": [6, 11, 12],
              "Shani": [3, 5, 6, 11], "Lagnam": [1, 3, 4, 6, 10, 11]},
}
KAKSHYA_LORDS = ["Shani", "Guruvu", "Kujudu", "Ravi", "Shukrudu", "Budhudu",
                 "Chandrudu", "Lagnam"]

_STATE = {"flags": None, "node": swe.MEAN_NODE, "node_aspects": [7]}


def init(node="mean", node_aspects="7"):
    swe.set_sid_mode(swe.SIDM_LAHIRI, 0, 0)
    _STATE["flags"] = swe.FLG_SIDEREAL | swe.FLG_MOSEPH | swe.FLG_SPEED
    _STATE["node"] = swe.MEAN_NODE if node == "mean" else swe.TRUE_NODE
    _STATE["node_aspects"] = [5, 7, 9] if node_aspects == "579" else [7]


# ---------- basic helpers ----------
def clamp(x, lo, hi):
    return max(lo, min(hi, x))


def norm(x):
    return x % 360.0


def sign_of(lon):
    return int(norm(lon) // 30) % 12


def house_from(sign, ref):
    return (sign - ref) % 12 + 1


def lord_of(h, ref):
    return SIGN_LORD[(ref + h - 1) % 12]


def owned_houses(graha, ref):
    return [h for h in range(1, 13) if lord_of(h, ref) == graha]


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


def dignity(name, sign, deg=None):
    """deg=None gives a sign-only dignity (used for vargas)."""
    if name in NODES:
        return "n/a"
    if deg is not None:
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
    if deg is not None:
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
    if name in NODES:
        return list(_STATE["node_aspects"])
    return [7] + SPECIAL_DRISHTI.get(name, [])


def aspects(name, from_sign, to_sign):
    return house_from(to_sign, from_sign) in drishti_offsets(name)


# ---------- ephemeris ----------
def _calc(jd, pid):
    res = swe.calc_ut(jd, pid, _STATE["flags"])
    xx = res[0] if isinstance(res[0], (tuple, list)) else res
    return norm(xx[0]), xx[3]


def positions(jd):
    out = {n: _calc(jd, pid) for n, pid in GRAHA_IDS}
    lon, spd = _calc(jd, _STATE["node"])
    out["Rahuvu"] = (lon, spd)
    out["Ketuvu"] = (norm(lon + 180.0), spd)
    return out


def asc_mc(jd, lat, lon):
    _, ascmc = swe.houses_ex(jd, lat, lon, b"W", swe.FLG_SIDEREAL)
    return norm(ascmc[0]), norm(ascmc[1])


def minutes_to_boundary(jd, lat, lon, width):
    a0 = asc_mc(jd, lat, lon)[0]
    a1 = asc_mc(jd + 1.0 / 1440.0, lat, lon)[0]
    rate = (a1 - a0) % 360.0
    pos = a0 % width
    return {"if_birth_earlier_by_min": round(pos / rate, 1),
            "if_birth_later_by_min": round((width - pos) / rate, 1)}


def jd_from_local(local, tz):
    ut = local - dt.timedelta(hours=tz)
    return swe.julday(ut.year, ut.month, ut.day,
                      ut.hour + ut.minute / 60.0 + ut.second / 3600.0)


def jd_noon_ist(day):
    return swe.julday(day.year, day.month, day.day, 6.5)


def iso(t):
    return t.strftime("%Y-%m-%d")


def dig_bala(name, lon, asc, mc):
    pt = {"asc": asc, "desc": norm(asc + 180), "mc": mc,
          "ic": norm(mc + 180)}[DIG_STRONG[name]]
    d = abs((lon - pt + 180) % 360 - 180)
    return round((180 - d) / 3.0, 2)


def strength(name, chart):
    """Simple 0-10ish strength used for ranking (not Shadbala)."""
    p = chart["P"][name]
    if name in NODES:
        disp = SIGN_LORD[p["sign"]]
        s = 0.5 * strength(disp, chart)
        h = p["house"]
        s += 1.0 if h in (3, 6, 10, 11) else (-0.5 if h in (8, 12) else 0.0)
        return round(s, 2)
    s = DIGNITY_POINTS[p["dignity"]]
    h = p["house"]
    if h in (1, 4, 5, 7, 9, 10):
        s += 2
    elif h == 11:
        s += 1
    elif h in DUSTHANA:
        s -= 2
    if p.get("astangatvam"):
        s -= 2
    if p["vargottamam"]:
        s += 1
    d9d = dignity(name, p["d9"])
    if d9d in ("Uchcha", "Swakshetram"):
        s += 1
    elif d9d == "Neecha":
        s -= 1
    db = p.get("dig_bala", 30)
    if db >= 40:
        s += 1
    elif db < 15:
        s -= 1
    return round(s, 2)


# ---------- Ashtakavarga ----------
def ashtakavarga(chart):
    ref = {n: chart["P"][n]["sign"] for n in SEVEN}
    ref["Lagnam"] = chart["lag"]
    bav, contrib = {}, {}
    for p, rules in BAV_RULES.items():
        bav[p] = [0] * 12
        contrib[p] = [[] for _ in range(12)]
        for c, houses in rules.items():
            for s in range(12):
                if house_from(s, ref[c]) in houses:
                    bav[p][s] += 1
                    contrib[p][s].append(c)
    sav = [sum(bav[p][s] for p in BAV_RULES) for s in range(12)]
    return {"bav": bav, "sav": sav, "contrib": contrib}


def kakshya(lon):
    return KAKSHYA_LORDS[int((norm(lon) % 30) // 3.75)]


# ---------- Vimshottari ----------
def vim_mahas(moon_lon, birth, year_days, count=12):
    i = int(norm(moon_lon) // NAK_LEN) % 27
    frac = (norm(moon_lon) % NAK_LEN) / NAK_LEN
    k0 = i % 9
    first, yrs = DASHA[k0]
    start = birth - dt.timedelta(days=yrs * frac * year_days)
    out, t = [], start
    for k in range(count):
        lord, y = DASHA[(k0 + k) % 9]
        end = t + dt.timedelta(days=y * year_days)
        out.append({"lord": lord, "years": float(y), "start": t, "end": end})
        t = end
    return out, yrs * (1 - frac)


def sub_periods(lord, years, start, year_days):
    i = DASHA_LORDS.index(lord)
    out, t = [], start
    for k in range(9):
        lo = DASHA_LORDS[(i + k) % 9]
        span = years * DASHA_YEARS[lo] / 120.0
        end = t + dt.timedelta(days=span * year_days)
        out.append({"lord": lo, "years": span, "start": t, "end": end})
        t = end
    return out


def flatten_pd(mahas, t0, t1, year_days):
    rows = []
    for md in mahas:
        if md["end"] < t0 or md["start"] > t1:
            continue
        for ad in sub_periods(md["lord"], md["years"], md["start"], year_days):
            if ad["end"] < t0 or ad["start"] > t1:
                continue
            for pd in sub_periods(ad["lord"], ad["years"], ad["start"], year_days):
                if pd["end"] < t0 or pd["start"] > t1:
                    continue
                rows.append({"md": md, "ad": ad, "pd": pd})
    return rows


def chain_at(mahas, when, year_days):
    out, plist = [], mahas
    for level in ("maha", "antar", "pratyantara", "sookshma"):
        cur = next((p for p in plist if p["start"] <= when < p["end"]), None)
        if not cur:
            break
        out.append({"level": level, **ser(cur)})
        plist = sub_periods(cur["lord"], cur["years"], cur["start"], year_days)
    return out


def ser(p):
    return {"lord": p["lord"], "years": round(p["years"], 4),
            "start": iso(p["start"]), "end": iso(p["end"])}