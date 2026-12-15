#!/usr/bin/env python3
"""
Tests for meeting_engine.py (/meeting).

Run:  python -m unittest discover -s tests -v      (from the meeting folder)
"""
import argparse
import datetime as dt
import itertools
import json
import os
import random
import re
import subprocess
import sys
import unittest
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS = os.path.join(ROOT, "scripts")
sys.path.insert(0, SCRIPTS)
import meeting_engine as E  # noqa: E402
import jyotish_core as C  # noqa: E402

M, X = E.M, E.X
C.init()
CHANNELS = {"known_circle", "family_elders", "online_messages", "education_romance", "workplace",
            "friends_social", "travel_distant", "religious_cultural", "abroad", "sudden_unexpected"}
BANNED = ["death", "die", "dies", "maranam", "widow", "divorce", "caste", "doomed", "curse",
          "destined", "guaranteed", "stalk", "address", "tappadu"]

SAMPLE_M = dict(date="1999-07-23", time="11:08:00", tz=5.5, lat=16.5062, lon=80.648, gender="male")
SAMPLE_F = dict(date="2000-02-11", time="17:52:00", tz=5.5, lat=17.385, lon=78.4867, gender="female")
KOLKATA = dict(date="2000-10-09", time="09:30:00", tz=5.5, lat=22.5726, lon=88.3639, gender="male")
CHILD = dict(date="2012-01-01", time="10:10:00", tz=5.5, lat=17.385, lon=78.4867, gender="female")


def chart(d):
    return M.build_chart(argparse.Namespace(**d, node="mean", node_aspects="7"))


def rnd_chart(r):
    d = dt.date(1980, 1, 1) + dt.timedelta(days=r.randrange(365 * 25))
    return chart(dict(date=d.isoformat(), time=f"{r.randrange(24):02d}:{r.randrange(60):02d}:00", tz=5.5,
                      lat=r.uniform(9, 30), lon=r.uniform(72, 89), gender=r.choice(["male", "female"])))


def fake(lag, moon, signs=None):
    P = {}
    for n in C.ORDER:
        s = (signs or {}).get(n, (lag + 5) % 12)
        P[n] = {"sign": s, "house": C.house_from(s, lag)}
    return {"lag": lag, "moon_sign": moon, "P": P}


class Tables(unittest.TestCase):
    def test_house_bond_complete(self):
        self.assertEqual(sorted(E.HOUSE_BOND), list(range(1, 13)))
        for h, d in E.HOUSE_BOND.items():
            self.assertTrue(set(d) <= set(E.CATEGORIES), h)
            self.assertTrue(all(v > 0 for v in d.values()))

    def test_moon_relation_all_144(self):
        seen = set()
        for a, b in itertools.product(range(12), repeat=2):
            r = E.moon_relation(a, b)
            self.assertEqual(r, E.moon_relation(b, a))
            self.assertIn(r, E.MOON_BOND, (a, b))
            self.assertEqual(sum(r) % 12, 2, "pair counts always sum to 14 or 2")
            seen.add(r)
        self.assertEqual(seen, set(E.MOON_BOND))

    def test_labels(self):
        self.assertEqual(set(E.LABEL_EN), set(E.CATEGORIES) | {"aparichitulu"})


class Pointers(unittest.TestCase):
    def test_points_at_definition_all(self):
        for lord, ls, ym, yl in itertools.product(C.ORDER, range(12), range(12), range(12)):
            x = fake(0, 0, {lord: ls})
            y = {"moon_sign": ym, "lag": yl}
            got = E.points_at(x, lord, y)
            want = 0
            for s in {ym, yl} if ym != yl else {ym}:
                own = lord in C.SEVEN and C.SIGN_LORD[s] == lord
                occ = ls == s
                asp = (not occ) and C.aspects(lord, ls, s)
                want += own + occ + asp
            if ym == yl:
                want *= 2
            self.assertEqual(len(got), want, (lord, ls, ym, yl, got))
            if lord in C.NODES:
                self.assertFalse(any(" owns " in r for r in got))
            st = E.pointer_strength(got)
            if any(" owns " in r or " sits in " in r for r in got):
                self.assertEqual(st, 1.0)
            else:
                self.assertEqual(st, 0.5 if got else 0.0)

    def test_transit_trigger_all(self):
        for la, ma, lb, mb in [(0, 0, 6, 3), (2, 9, 2, 9), (4, 7, 11, 1), (8, 3, 5, 0)]:
            ta, tb = E.targets(fake(la, ma)), E.targets(fake(lb, mb))
            for g, r in itertools.product(range(12), repeat=2):
                S = {n: 0 for n in C.ORDER}
                S["Guruvu"], S["Rahuvu"] = g, r
                v, why = E.transit_trigger(S, ta, tb)
                asp = {s for s in range(12) if C.aspects("Guruvu", g, s)}
                if g in ta and g in tb:
                    want = 1.0
                elif (g in ta and asp & tb) or (g in tb and asp & ta) or (r in ta and r in tb):
                    want = 0.5
                else:
                    want = 0.0
                self.assertEqual(v, want, (g, r))
                self.assertEqual(why is None, want == 0)
                v2, _ = E.transit_trigger(S, tb, ta)
                self.assertEqual(v, v2, "symmetric")

    def test_targets(self):
        for lag, moon in itertools.product(range(12), repeat=2):
            t = E.targets(fake(lag, moon))
            want = {(lag + 4) % 12, (lag + 6) % 12, (lag + 10) % 12,
                    (moon + 4) % 12, (moon + 6) % 12, (moon + 10) % 12}
            self.assertEqual(t, want)


class Verdict(unittest.TestCase):
    def s(self, **kw):
        d = {c: 0 for c in E.CATEGORIES}
        d.update(kw)
        return d

    def test_rules(self):
        self.assertEqual(E.verdict(self.s(snehitulu=2.9))["main"], "aparichitulu")
        v = E.verdict(self.s(snehitulu=4, premikulu=3.5))
        self.assertEqual((v["main"], v["blend"]), ("snehitulu", ["premikulu"]))
        v = E.verdict(self.s(pratyarthulu=5, snehitulu=3))
        self.assertEqual((v["main"], v["blend"], v["strength"]), ("pratyarthulu", [], "balamga"))
        self.assertEqual(E.verdict(self.s(guru_shishya=3.5))["strength"], "madhyamam")

    def test_atmiya_gate(self):
        ev3 = [{"family": f, "category": "atmiya", "points": 2} for f in ("nodes", "moon_moon", "cross")]
        ev2 = ev3[:2]
        sc = self.s(atmiya=5.5, snehitulu=3)
        self.assertEqual(E.verdict(sc, ev3)["main"], "atmiya")
        self.assertEqual(E.verdict(sc, ev3)["practical_form"], "snehitulu")
        self.assertEqual(E.verdict(sc, ev2)["main"], "snehitulu", "needs 3 families")
        self.assertEqual(E.verdict(self.s(atmiya=4.5, snehitulu=3), ev3)["main"], "snehitulu", "needs >= 5")

    def test_bond_symmetric_random_pairs(self):
        r = random.Random(11)
        for _ in range(150):
            a, b = rnd_chart(r), rnd_chart(r)
            ga, gb = a["gender"], b["gender"]
            s1, _ = E.bond(a, b, E.koota_summary(a, b, ga, gb))
            s2, _ = E.bond(b, a, E.koota_summary(b, a, gb, ga))
            self.assertEqual(s1, s2)

    def test_calibration_regression(self):
        r = random.Random(7)
        cnt, n = Counter(), 800
        for _ in range(n):
            a, b = rnd_chart(r), rnd_chart(r)
            sc, ev = E.bond(a, b, E.koota_summary(a, b, a["gender"], b["gender"]))
            cnt[E.verdict(sc, ev)["main"]] += 1
        self.assertLess(cnt["atmiya"] / n, 0.08, cnt)
        self.assertTrue(0.05 < cnt["aparichitulu"] / n < 0.25, cnt)
        self.assertLess(max(cnt.values()) / n, 0.45, "no category dominates")


class Windows(unittest.TestCase):
    def test_runs(self):
        def mk(js, dasa=0.5):
            return [{"J": j, "dasa_a": dasa, "dasa_b": dasa} for j in js]
        self.assertEqual(E.runs(mk([0.7] * 10), 0.6, 0.3), [[0, 9]])
        self.assertEqual(E.runs(mk([0.7] * 9), 0.6, 0.3), [], "min 10 days")
        self.assertEqual(E.runs(mk([0.7] * 10 + [0.1] * 14 + [0.7] * 10), 0.6, 0.3), [[0, 33]], "gap <=14 merges")
        self.assertEqual(len(E.runs(mk([0.7] * 10 + [0.1] * 15 + [0.7] * 10), 0.6, 0.3)), 2)
        self.assertEqual(E.runs(mk([0.7] * 20, dasa=0.29), 0.6, 0.3), [], "dasa gate")

    def test_band_cutoffs(self):
        self.assertEqual(E.band(E.J_BALAMGA), "balamga")
        self.assertEqual(E.band(E.J_MADHYAMAM), "madhyamam")
        self.assertEqual(E.band(E.J_MIXED), "mixed")
        self.assertEqual(E.band(E.J_MIXED - 0.001), "balaheenam")

    def test_joint_scan_formula_and_symmetry(self):
        a, b = chart(SAMPLE_M), chart(SAMPLE_F)
        t0, t1 = dt.datetime(2027, 1, 1), dt.datetime(2027, 3, 1)
        d1, pa, pb = E.joint_scan(a, b, t0, t1, 365.25)
        d2, _, _ = E.joint_scan(b, a, t0, t1, 365.25)
        self.assertEqual(len(d1), (t1 - t0).days + 1)
        for x, y in zip(d1, d2):
            self.assertAlmostEqual(x["J"], y["J"], places=9)
            self.assertTrue(0 <= x["J"] <= 1)
            self.assertAlmostEqual(x["J"], 0.45 * min(x["comb_a"], x["comb_b"]) + 0.35 * x["res"] + 0.20 * x["tr"])
            self.assertIn(x["res"], (0, 0.25, 0.5, 0.75, 1.0))

    def test_medium_channels(self):
        a = chart(SAMPLE_M)
        for lords in itertools.combinations(C.ORDER, 2):
            m = E.medium(a, list(lords))
            self.assertTrue(m)
            self.assertTrue({x["channel"] for x in m} <= CHANNELS)
            self.assertEqual([x["score"] for x in m], sorted((x["score"] for x in m), reverse=True))


def ns(a, b, **kw):
    d = {"node": "mean", "node_aspects": "7", "year_days": 365.25, "today": "2026-11-20",
         "years": 1.0, "no_past": True}
    for p, src in (("a", a), ("b", b)):
        for k in ("date", "time", "tz", "lat", "lon", "gender"):
            d[f"{p}_{k}"] = src[k]
        d[f"{p}_time_source"] = "auto"
        d[f"{p}_time_error"] = None
        d[f"{p}_moon"] = None
    d.update(kw)
    return argparse.Namespace(**d)


def strings(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        for k, v in o.items():
            yield str(k)
            yield from strings(v)
    elif isinstance(o, (list, tuple)):
        for v in o:
            yield from strings(v)


class EndToEnd(unittest.TestCase):
    def check(self, r):
        self.assertNotIn("refused", r)
        for w in r["future_windows"]["windows"]:
            self.assertEqual(w["band"], E.band(w["mean"]))
            self.assertLessEqual(w["from"], w["peak"])
            self.assertLessEqual(w["peak"], w["to"])
            self.assertTrue(set(w["medium"]["common"]) <= CHANNELS)
        for k in ("meeting", "bond"):
            c = r["confidence"][k]
            self.assertEqual(c["final"], min(c["E"], c["D"]))
            self.assertEqual(c["E"], max(10, min(85, 40 + 8 * len(c["supports"]) - 8 * len(c["contradictions"]))))
        self.assertIn(r["bond"]["verdict"]["main"], set(E.CATEGORIES) | {"aparichitulu"})
        text = " ".join(strings(r)).lower()
        for w in BANNED:
            self.assertIsNone(re.search(r"\b" + re.escape(w) + r"\b", text), f"ethics guard: {w}")

    def test_pair_future_and_past(self):
        r = E.scan_report(ns(SAMPLE_M, SAMPLE_F, no_past=False, b_time_source="range"))
        self.check(r)
        self.assertIn("past_windows", r)
        self.assertEqual(r["past_windows"]["note"], "jarigi undochu — verify")
        self.assertGreater(r["people"]["B"]["window_error_days"], r["people"]["A"]["window_error_days"])
        self.assertLessEqual(r["confidence"]["meeting"]["D"], 45)

    def test_order_independent(self):
        r1 = E.scan_report(ns(SAMPLE_M, SAMPLE_F))
        r2 = E.scan_report(ns(SAMPLE_F, SAMPLE_M))
        self.assertEqual(r1["bond"]["scores"], r2["bond"]["scores"])
        self.assertEqual([(w["from"], w["to"]) for w in r1["future_windows"]["windows"]],
                         [(w["from"], w["to"]) for w in r2["future_windows"]["windows"]])

    def test_same_gender(self):
        self.check(E.scan_report(ns(SAMPLE_M, KOLKATA)))

    def test_under_18(self):
        self.assertIn("refused", E.scan_report(ns(SAMPLE_M, CHILD)))


class CLI(unittest.TestCase):
    def run_cli(self, *a):
        env = {**os.environ, "PYTHONIOENCODING": "utf-8"}
        return subprocess.run([sys.executable, os.path.join(SCRIPTS, "meeting_engine.py"), *a],
                              capture_output=True, text=True, encoding="utf-8", env=env)

    def test_selftest(self):
        p = self.run_cli("selftest")
        self.assertEqual(p.returncode, 0, p.stderr)
        self.assertTrue(json.loads(p.stdout)["all_pass"])

    def test_missing_args(self):
        p = self.run_cli("scan", "--a-date", "1999-07-23")
        self.assertNotEqual(p.returncode, 0)

    def test_scan_cli(self):
        p = self.run_cli("scan", "--a-date", "1999-07-23", "--a-time", "11:08:00", "--a-lat", "16.5062",
                         "--a-lon", "80.648", "--a-gender", "male", "--b-date", "2000-02-11",
                         "--b-time", "17:52:00", "--b-lat", "17.385", "--b-lon", "78.4867",
                         "--b-gender", "female", "--today", "2026-11-20", "--years", "1", "--no-past")
        self.assertEqual(p.returncode, 0, p.stderr)
        self.assertIn("future_windows", json.loads(p.stdout))


if __name__ == "__main__":
    unittest.main(verbosity=2)
