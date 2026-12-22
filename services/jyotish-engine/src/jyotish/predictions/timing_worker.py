"""Dated periods from the vendored career engine, run as a subprocess (decision D31).

Usage: python timing_worker.py <career scripts dir> <area> --from YYYY-MM-DD <birth flags>

- area "career": the vendor's own events and scoring. The only change is a guard for the crash logged in
  docs/engine-discrepancies.md (#1): describe() looks up link scores that caution periods do not have.
- any other area: OUR EXTENSION. The same daily scan, thresholds and weights, pointed at the area's houses.
  Link score follows the love and marriage engines (houses, Moon, karaka, D9); gochara follows the career
  engine with the area's first house in place of the 10th.

The vendored files are imported, never edited.
"""

from __future__ import annotations

import argparse
import json
import sys

AREAS: dict[str, dict[str, dict]] = {
    "money": {"money": {"pos": [11, 2, 9, 5], "neg": [8, 12], "karaka": {"Guruvu": 0.8}},
              "spending": {"pos": [12, 8, 6], "neg": [2, 11], "karaka": {"Shani": 0.4}}},
    "education": {"education": {"pos": [5, 4, 9, 2], "neg": [8, 12], "karaka": {"Budhudu": 0.8, "Guruvu": 0.8}}},
    "family": {"family": {"pos": [2, 4, 9, 11], "neg": [6, 8, 12], "karaka": {"Guruvu": 0.6, "Chandrudu": 0.6}},
               "children": {"pos": [5, 9, 2, 11], "neg": [6, 8, 12], "karaka": {"Guruvu": 1.0}}},
    "home": {"property": {"pos": [4, 11, 2, 9], "neg": [8, 12], "karaka": {"Kujudu": 0.8}},
             "vehicle": {"pos": [4, 11, 3], "neg": [8, 12], "karaka": {"Shukrudu": 1.0}}},
    "health": {"rest": {"pos": [6, 8, 12], "neg": [1, 9, 11], "karaka": {"Shani": 0.4}}},
    "travel": {"travel": {"pos": [9, 3, 7, 12], "neg": [4], "karaka": {"Rahuvu": 0.5, "Chandrudu": 0.5}},
               "abroad": {"pos": [12, 9, 7], "neg": [4], "karaka": {"Rahuvu": 1.0}}},
    "parents": {"elders": {"pos": [9, 4, 2, 11], "neg": [6, 8, 12], "karaka": {"Ravi": 0.6, "Chandrudu": 0.6}}},
    "friends": {"friends": {"pos": [11, 3, 5], "neg": [8, 12], "karaka": {"Guruvu": 0.5, "Kujudu": 0.5}}},
    "rivals": {"overcome": {"pos": [6, 11, 3, 10], "neg": [8, 12], "karaka": {"Kujudu": 0.6}},
               "debt": {"pos": [11, 6, 2], "neg": [8, 12], "karaka": {"Shani": 0.6}}},
    "change": {"turn": {"pos": [8, 12, 6], "neg": [9, 11], "karaka": {"Rahuvu": 0.6, "Ketuvu": 0.6}},
               "shared": {"pos": [8, 2, 11, 4], "neg": [6, 12], "karaka": {"Guruvu": 0.5}}},
    "luck": {"luck": {"pos": [9, 5, 1, 11], "neg": [6, 8, 12], "karaka": {"Guruvu": 1.0}},
             "pilgrimage": {"pos": [9, 12, 5, 4], "neg": [6, 8], "karaka": {"Guruvu": 0.6, "Ketuvu": 0.6}}},
}
PRESSURE = ("rest", "turn", "spending")  # these follow the vendor's risk measure of the day, not its support


def patch_crash(E) -> None:
    orig = E.describe

    class Zero(dict):
        def __missing__(self, _k):
            return {"score": 0}

    E.describe = lambda ch, rows, days, run, key, Lc, yd: orig(ch, rows, days, run, key, Lc or Zero(), yd)


def cache_ephemeris(E) -> None:
    orig, memo = E.ephem_days, {}

    def ephem_days(t0, t1):
        if (t0, t1) not in memo:
            memo[(t0, t1)] = orig(t0, t1)
        return memo[(t0, t1)]
    E.ephem_days = ephem_days


def use_area(E, specs: dict[str, dict]) -> None:
    C, vendor_link, vendor_goch = E.C, E.link_score, E.gochara_day
    for name, spec in specs.items():
        E.EVENTS[name] = {**spec, "label": name}

    def link_score(ch, n, ev, depth=0):
        if ev not in specs:
            return vendor_link(ch, n, ev, depth)
        P, lag, spec = ch["P"], ch["lag"], specs[ev]
        own, h, s = C.owned_houses(n, lag) if n in C.SEVEN else [], P[n]["house"], 0.0
        for i, b in enumerate(spec["pos"]):
            w = 1.0 if i == 0 else 0.6
            s += 2 * w * (b in own)
            s += 2 * w if h == b else w * bool(C.aspects(n, P[n]["sign"], (lag + b - 1) % 12))
            lb = C.lord_of(b, lag)
            s += w * (lb != n and P[lb]["sign"] == P[n]["sign"])
        nl = P[n]["nak_lord"]
        if nl != n:
            nl_own = C.owned_houses(nl, lag) if nl in C.SEVEN else []
            s += 0.5 * any(b in nl_own or P[nl]["house"] == b for b in spec["pos"])
        ms = (ch["moon_sign"] + spec["pos"][0] - 1) % 12
        s += 0.6 * (P[n]["sign"] == ms or (n in C.SEVEN and C.SIGN_LORD[ms] == n))
        s += 1.5 * spec["karaka"].get(n, 0)
        if n in C.SEVEN:
            d9 = C.dignity(n, P[n]["d9"])
            s += 0.5 * (d9 in ("Uchcha", "Swakshetram")) - 0.5 * (d9 == "Neecha")
        s -= sum(1.0 for b in spec["neg"] if b in own or h == b)
        if n in C.NODES and depth == 0:
            s += 0.6 * link_score(ch, C.SIGN_LORD[P[n]["sign"]], ev, 1)[0]
        return s * (0.7 + 0.06 * C.clamp(P[n]["strength"], 0, 10)), []

    def gochara_day(ch, day, ev):
        out = vendor_goch(ch, day, "job")
        if ev not in specs or ev in PRESSURE:
            return {**out, "score": out["risk"], "tags": []} if ev in PRESSURE else out
        S, moon, lag, av = day["S"], ch["moon_sign"], ch["lag"], ch["av"]
        h = specs[ev]["pos"][0]
        th, tm, ls = (lag + h - 1) % 12, (moon + h - 1) % 12, ch["P"][C.lord_of(h, lag)]["sign"]

        def on(g, x):
            return S[g] == x or C.aspects(g, S[g], x)
        sc, tags, g, s = 0.0, [], S["Guruvu"], S["Shani"]
        gm, sm = C.house_from(g, moon), C.house_from(s, moon)
        if gm in E.GURU_GOOD:
            sc += 0.12 if E.has_vedha(S, moon, E.GURU_GOOD[gm], "Guruvu") else 0.30
            tags.append("guru_moon")
        elif gm in (8, 12):
            sc -= 0.05
        gh, gl, sh, sl = on("Guruvu", th), on("Guruvu", ls), on("Shani", th), on("Shani", ls)
        sc += 0.12 * gh + 0.10 * gl + 0.05 * on("Guruvu", tm) + 0.06 * sh
        if gh or gl:
            tags.append("guru_house")
        if (gh or gl) and (sh or sl):
            sc += 0.12
            tags.append("guru_shani")
        gb, sb = av["bav"]["Guruvu"][g], av["bav"]["Shani"][s]
        sc += 0.08 if gb >= 5 else 0.03 if gb == 4 else -0.05
        if C.kakshya(day["pos"]["Guruvu"][0]) in av["contrib"]["Guruvu"][g]:
            sc += 0.04
        if sm in E.SHANI_GOOD:
            sc += 0.08 if E.has_vedha(S, moon, E.SHANI_GOOD[sm], "Shani") else 0.20
            tags.append("shani_moon")
        if sm in E.PHASES:
            soft = ch["shani_fb"] or s in C.OWN["Shani"] or s == C.EXALT["Shani"] or sb >= 4
            sc -= E.PHASE_PEN[sm] / (2 if soft else 1)
        sc += 0.04 * (C.house_from(S["Rahuvu"], moon) in (3, 6, 11)) + 0.02 * (av["sav"][g] >= 28)
        if ev in ("travel", "abroad", "pilgrimage") and (C.house_from(S["Rahuvu"], lag) in (9, 12) or C.house_from(s, lag) in (9, 12)):
            sc += 0.05
        return {**out, "score": C.clamp(sc, 0, 1), "tags": tags}

    E.link_score, E.gochara_day = link_score, gochara_day


def main() -> None:
    folder, area = sys.argv[1], sys.argv[2]
    sys.dont_write_bytecode = True
    sys.path.insert(0, folder)
    import career_engine as E  # noqa: PLC0415  (vendored, read-only)

    ap = argparse.ArgumentParser()
    for f in ("date", "time", "today", "node"):
        ap.add_argument(f"--{f}", required=True)
    for f in ("tz", "lat", "lon"):
        ap.add_argument(f"--{f}", type=float, required=True)
    ap.add_argument("--from", dest="from_", required=True)
    ap.add_argument("--years", type=float, default=4.0)
    a = ap.parse_args(sys.argv[3:])
    a.node_aspects, a.year_days, a.threshold = "7", 365.25, 0.50

    patch_crash(E)
    cache_ephemeris(E)
    if area == "career":
        names = [e for e in E.EVENTS if e != "risk"]
    else:
        use_area(E, AREAS[area])
        names = list(AREAS[area])
    ch = E.build_chart(a)
    out: dict = {}
    for name in names:
        a.event = name
        rep = E.timing_report(ch, a)
        if not out:
            out = {k: v for k, v in rep.items() if k != "events"} | {"events": {}}
        out["events"][name] = rep["events"][name]
    if area != "career":
        out["jagratta_windows"] = []
    print(json.dumps(out, ensure_ascii=False, default=str))


if __name__ == "__main__":
    main()
