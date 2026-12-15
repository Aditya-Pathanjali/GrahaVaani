#!/usr/bin/env python3
"""
Tests for rectify_engine.py (/rectify).

Run:  python -m unittest discover -s tests -v      (from the rectify folder)
"""
import argparse
import datetime as dt
import json
import os
import random
import subprocess
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS = os.path.join(ROOT, "scripts")
sys.path.insert(0, SCRIPTS)
import rectify_engine as R  # noqa: E402
import jyotish_core as C  # noqa: E402

C.init()
CITY = dict(lat=16.5062, lon=80.648, tz=5.5)


def scan_args(**kw):
    base = dict(date="1999-07-23", tz=5.5, lat=CITY["lat"], lon=CITY["lon"], gender="male",
                window=None, lagna_hint=None, known_lagna=None, event=None, step=4,
                beta=R.BETA, top=5)
    base.update(kw)
    return argparse.Namespace(**base)


class Parsing(unittest.TestCase):
    def test_precisions(self):
        e = R.parse_event("marriage:2024-05-12")
        self.assertEqual((e["precision"], len(e["samples"]), e["weight"]), ("day", 1, 1.0))
        e = R.parse_event("first_job:2022-07")
        self.assertEqual((e["precision"], len(e["samples"])), ("month", 4))
        self.assertAlmostEqual(e["weight"], 0.8)
        e = R.parse_event("child_birth:2020:2")
        self.assertEqual((e["precision"], len(e["samples"])), ("year", 12))
        self.assertAlmostEqual(e["weight"], 0.8)

    def test_bad(self):
        for s in ("wedding:2020-01-01", "marriage", "marriage:2020-1-2-3"):
            with self.assertRaises(ValueError):
                R.parse_event(s)

    def test_event_table_complete(self):
        for t, (p, s, k, v) in R.EVENTS.items():
            self.assertTrue(p, t)
            self.assertTrue(all(1 <= h <= 12 for h in p + s), t)
            self.assertFalse(set(p) & set(s), t)
            self.assertIn(v, (None, "d9", "d10"))
            ks = k.values() if isinstance(k, dict) else [k]
            self.assertTrue(all(x in C.ORDER for x in ks), t)


class Dasa(unittest.TestCase):
    def test_numeric_matches_core(self):
        rng = random.Random(5)
        for _ in range(60):
            day = dt.date(rng.randint(1960, 2010), rng.randint(1, 12), rng.randint(1, 28))
            c = R.candidate_chart(day, rng.randint(0, 1439), 5.5, **{k: CITY[k] for k in ("lat", "lon")})
            tb = R.dasa_table(c["moon"], c["jd"])
            birth = dt.datetime(day.year, day.month, day.day) + dt.timedelta(minutes=c["min"] - 330)
            mahas, _ = C.vim_mahas(c["moon"], birth, R.YEAR_DAYS, 12)
            when = birth + dt.timedelta(days=rng.uniform(1, 60 * 365))
            ch = C.chain_at(mahas, when, R.YEAR_DAYS)
            jd = c["jd"] + (when - birth).total_seconds() / 86400.0
            got = R.lords_at(tb, jd)
            exp = [x["lord"] for x in ch[:3]]
            # allow boundary disagreement only within a minute of a PD edge
            if [R.LORDS9[k] for k in got] != exp:
                near = R.lords_at(tb, jd + 1 / 1440.0), R.lords_at(tb, jd - 1 / 1440.0)
                self.assertIn(exp, [[R.LORDS9[k] for k in n] for n in near])

    def test_sample_now(self):
        self.assertEqual(R.selftest(), "selftest ok")


class Scoring(unittest.TestCase):
    def test_links_in_range(self):
        c = R.candidate_chart(dt.date(1999, 7, 23), 668, 5.5, CITY["lat"], CITY["lon"])
        for t in R.EVENTS:
            v = R.link_vector(c, t, "male")
            self.assertEqual(len(v), 9)
            self.assertTrue(all(0.0 <= x <= 1.0 for x in v), (t, v))

    def test_transit_scores(self):
        self.assertEqual(R.transit_score(0, 0, (0, 0)), 1.0)
        self.assertEqual(R.transit_score(0, 1, (0, 0)), 0.5)
        self.assertEqual(R.transit_score(1, 0, (0, 0)), 0.35)
        self.assertEqual(R.transit_score(1, 1, (0, 0)), 0.0)

    def test_primary_house_lord_scores_one(self):
        c = R.candidate_chart(dt.date(1999, 7, 23), 668, 5.5, CITY["lat"], CITY["lon"])
        lord7 = C.lord_of(7, c["lag"])
        v = R.link_vector(c, "child_birth", "male")  # no varga
        prim = R.house_signs([5, 9], c["lag"])
        for i, L in enumerate(R.LORDS9):
            if any(R.owns(L, s) for s in prim):
                self.assertEqual(v[i], 1.0)
        self.assertIsNotNone(lord7)


class Scan(unittest.TestCase):
    def test_no_events_is_flat(self):
        out = R.run_scan(scan_args())
        self.assertTrue(out["insufficient_evidence"])
        self.assertNotIn("bands", out)
        self.assertGreaterEqual(len(out["lagna_table"]), 12)

    def test_errors(self):
        self.assertIn("error", R.run_scan(scan_args(window="23:00-01:00", event=["marriage:2025-01-01"])))
        self.assertIn("error", R.run_scan(scan_args(event=["marriage:1999-01-01"])))

    def test_posterior_and_filters(self):
        ev = ["marriage:2026-03", "first_job:2023-07-15", "higher_studies:2019-08"]
        out = R.run_scan(scan_args(event=ev))
        tot = sum(x["pct"] for x in out["lagna_probability_pct"])
        self.assertGreater(tot, 98.0)
        self.assertLessEqual(tot, 100.5)
        k = R.run_scan(scan_args(event=ev, known_lagna="Dhanussu"))
        self.assertEqual(k["lagna_probability_pct"][0], {"lagna": "Dhanussu", "pct": 100.0})
        self.assertTrue(all(b["lagna"] == "Dhanussu" for b in k["bands"]))
        h = R.run_scan(scan_args(event=ev, lagna_hint="Dhanussu"))
        p0 = next(x["pct"] for x in out["lagna_probability_pct"] if x["lagna"] == "Dhanussu")
        p1 = next(x["pct"] for x in h["lagna_probability_pct"] if x["lagna"] == "Dhanussu")
        self.assertGreater(p1, p0)
        w = R.run_scan(scan_args(event=ev, window="05:30-07:00"))
        self.assertTrue(all("05:30" <= b["from"] <= "07:00" for b in w["bands"]))
        for key in ("best_estimate", "hpd68", "stability", "ask_next", "confidence"):
            self.assertIn(key, out)
        c = out["confidence"]
        self.assertEqual(c["D"], 55)
        self.assertLessEqual(c["lagna"]["final"], 55)

    def test_recovers_planted_time(self):
        """Events planted on the true chart's best days should recover its Lagna."""
        rng = random.Random(11)
        day, true_min = dt.date(1990, 6, 10), 9 * 60 + 20
        truth = R.candidate_chart(day, true_min, 5.5, CITY["lat"], CITY["lon"])
        tb = R.dasa_table(truth["moon"], truth["jd"])
        helper = R.Scan.__new__(R.Scan)
        helper._transit_cache = {}
        evs = []
        for t in ("marriage", "first_job", "child_birth", "higher_studies", "relocation_abroad",
                  "property_vehicle", "promotion"):
            links, tg = R.link_vector(truth, t, "male"), R.transit_targets(truth, t)
            pool = [day + dt.timedelta(days=int(R.YEAR_DAYS * rng.uniform(18, 40))) for _ in range(150)]
            pool.sort(key=lambda d: -helper.event_score(truth, tb, links, tg, d)[0])
            evs.append(f"{t}:{pool[rng.randint(0, 10)].isoformat()}")
        out = R.run_scan(scan_args(date=day.isoformat(), event=evs, step=2))
        self.assertEqual(out["lagna_probability_pct"][0]["lagna"], C.RASI[truth["lag"]])


class CLI(unittest.TestCase):
    def run_cli(self, *args):
        env = dict(os.environ, PYTHONIOENCODING="utf-8")
        p = subprocess.run([sys.executable, os.path.join(SCRIPTS, "rectify_engine.py"), *args],
                           capture_output=True, text=True, encoding="utf-8", env=env)
        self.assertEqual(p.returncode, 0, p.stderr)
        return json.loads(p.stdout)

    def test_events_and_table(self):
        self.assertIn("marriage", self.run_cli("events"))
        t = self.run_cli("table", "--date", "2000-02-11", "--lat", "16.5062", "--lon", "80.648")
        self.assertTrue(any(r["lagna"] == "Kanya" for r in t["lagna_table"]))

    def test_scan_cli(self):
        out = self.run_cli("scan", "--date", "1999-07-23", "--lat", "16.5062", "--lon", "80.648",
                           "--event", "marriage:2026-03", "--event", "first_job:2023-07-15",
                           "--step", "6")
        self.assertIn("bands", out)

    def test_ethics_wording(self):
        with open(os.path.join(ROOT, "SKILL.md"), encoding="utf-8") as f:
            text = f.read().lower()
        for phrase in ("never predict death", "estimate", "birth certificate"):
            self.assertIn(phrase, text)


if __name__ == "__main__":
    unittest.main()
