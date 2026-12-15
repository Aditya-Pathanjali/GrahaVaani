#!/usr/bin/env python3
"""
Exhaustive tests for compat_engine.py (/compatibility).

Run:  python -m unittest discover -s tests -v      (from the compatibility folder)

Reference tables below are transcribed INDEPENDENTLY from the source
(onlinejyotish.com, Andhra standard; rows = bride, cols = groom) so the engine's
own tables are checked against them, not against themselves.
"""
import argparse
import datetime as dt
import itertools
import json
import os
import re
import subprocess
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS = os.path.join(ROOT, "scripts")
sys.path.insert(0, SCRIPTS)
import compat_engine as E  # noqa: E402
import jyotish_core as C  # noqa: E402

M = E.M
C.init()

# ---------------- independent source transcriptions ----------------
GANA_SRC = {
    "Deva": ["Ashwini", "Mrugasira", "Punarvasu", "Pushyami", "Hasta", "Swati", "Anuradha",
             "Shravanam", "Revati"],
    "Manushya": ["Bharani", "Rohini", "Arudra", "Pubba", "Uttara", "Purvashadha",
                 "Uttarashadha", "Purvabhadra", "Uttarabhadra"],
    "Rakshasa": ["Krittika", "Aslesha", "Makha", "Chitta", "Visakha", "Jyeshta", "Moola",
                 "Dhanishta", "Satabhisham"],
}
NADI_SRC = {
    "Adi": ["Ashwini", "Arudra", "Punarvasu", "Uttara", "Hasta", "Jyeshta", "Moola",
            "Satabhisham", "Purvabhadra"],
    "Madhya": ["Bharani", "Mrugasira", "Pushyami", "Pubba", "Chitta", "Anuradha",
               "Purvashadha", "Dhanishta", "Uttarabhadra"],
    "Antya": ["Krittika", "Rohini", "Aslesha", "Makha", "Swati", "Visakha", "Uttarashadha",
              "Shravanam", "Revati"],
}
YONI_SRC = {
    "Ashwam": ["Ashwini", "Satabhisham"], "Gajam": ["Bharani", "Revati"],
    "Mesham": ["Krittika", "Pushyami"], "Sarpam": ["Rohini", "Mrugasira"],
    "Shwanam": ["Arudra", "Moola"], "Marjalam": ["Punarvasu", "Aslesha"],
    "Mushikam": ["Makha", "Pubba"], "Gow": ["Uttara", "Uttarabhadra"],
    "Mahisham": ["Hasta", "Swati"], "Vyaghram": ["Chitta", "Visakha"],
    "Mrugam": ["Anuradha", "Jyeshta"], "Vanaram": ["Purvashadha", "Shravanam"],
    "Nakulam": ["Uttarashadha"], "Simham": ["Dhanishta", "Purvabhadra"],
}
MAHAVAIRA_SRC = [("Ashwam", "Mahisham"), ("Gajam", "Simham"), ("Mesham", "Vanaram"),
                 ("Sarpam", "Nakulam"), ("Shwanam", "Mrugam"), ("Marjalam", "Mushikam"),
                 ("Gow", "Vyaghram")]
RAJJU_SRC = {
    "Paada": ["Ashwini", "Aslesha", "Makha", "Jyeshta", "Moola", "Revati"],
    "Kati": ["Bharani", "Pushyami", "Pubba", "Anuradha", "Purvashadha", "Uttarabhadra"],
    "Nabhi": ["Krittika", "Punarvasu", "Uttara", "Visakha", "Uttarashadha", "Purvabhadra"],
    "Kantha": ["Rohini", "Arudra", "Hasta", "Swati", "Shravanam", "Satabhisham"],
    "Siro": ["Mrugasira", "Chitta", "Dhanishta"],
}
VEDHA_SRC = [("Ashwini", "Jyeshta"), ("Bharani", "Anuradha"), ("Krittika", "Visakha"),
             ("Rohini", "Swati"), ("Arudra", "Shravanam"), ("Punarvasu", "Uttarashadha"),
             ("Pushyami", "Purvashadha"), ("Aslesha", "Moola"), ("Makha", "Revati"),
             ("Pubba", "Uttarabhadra"), ("Uttara", "Purvabhadra"), ("Hasta", "Satabhisham"),
             ("Mrugasira", "Chitta"), ("Chitta", "Dhanishta"), ("Mrugasira", "Dhanishta")]
LORDS = ["Ravi", "Chandrudu", "Kujudu", "Budhudu", "Guruvu", "Shukrudu", "Shani"]
GM_SRC = [  # bride Sun..Saturn x groom Sun..Saturn
    [5, 5, 5, 4, 5, 0, 0],
    [5, 5, 4, 1, 4, 0.5, 0.5],
    [5, 4, 5, 0.5, 5, 3, 0.5],
    [4, 1, 0.5, 5, 0.5, 5, 4],
    [5, 4, 5, 0.5, 5, 0.5, 3],
    [0, 0.5, 3, 5, 0.5, 5, 5],
    [0, 0.5, 0.5, 4, 3, 5, 5],
]
VASHYA_SRC = [[2, 1, 1, 0, 1], [1, 2, 0.5, 0, 1], [1, 0.5, 2, 1, 1], [0, 0, 1, 2, 0],
              [1, 0, 1, 0, 2]]
VASHYA_SIGN_SRC = {  # (sign, first/second half) -> group
    0: "Chatushpada", 1: "Chatushpada", 2: "Nara", 3: "Jalachara", 4: "Vanachara", 5: "Nara",
    6: "Nara", 7: "Keeta", (8, 0): "Nara", (8, 1): "Chatushpada", (9, 0): "Chatushpada",
    (9, 1): "Jalachara", 10: "Nara", 11: "Jalachara"}
GANA_GRID_SRC = [[6, 6, 0], [5, 6, 0], [1, 0, 6]]
VARNA_SIGNS_SRC = {"Brahmana": [3, 7, 11], "Kshatriya": [0, 4, 8], "Vaishya": [1, 5, 9],
                   "Shudra": [2, 6, 10]}
VARNA_GRID_SRC = [[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 1, 1]]  # B,K,V,S
VARNA_ORDER = ["Brahmana", "Kshatriya", "Vaishya", "Shudra"]
TARA_GRID_SRC = [[3 if (r not in (3, 5, 7) and c not in (3, 5, 7)) else
                  0 if (r in (3, 5, 7) and c in (3, 5, 7)) else 1.5
                  for c in range(1, 10)] for r in range(1, 10)]
TARA_GRID_PRINTED = [
    [3, 3, 1.5, 3, 1.5, 3, 1.5, 3, 3], [3, 3, 1.5, 3, 1.5, 3, 1.5, 3, 3],
    [1.5, 1.5, 0, 1.5, 0, 1.5, 0, 1.5, 1.5], [3, 3, 1.5, 3, 1.5, 3, 1.5, 3, 3],
    [1.5, 1.5, 0, 1.5, 0, 1.5, 0, 1.5, 1.5], [3, 3, 1.5, 3, 1.5, 3, 1.5, 3, 3],
    [1.5, 1.5, 0, 1.5, 0, 1.5, 0, 1.5, 1.5], [3, 3, 1.5, 3, 1.5, 3, 1.5, 3, 3],
    [3, 3, 1.5, 3, 1.5, 3, 1.5, 3, 3]]
ALLOWED = {"varna": {0, 1}, "vashya": {0, 0.5, 1, 2}, "tara": {0, 1.5, 3},
           "yoni": {0, 1, 2, 3, 4}, "graha_maitri": {0, 0.5, 1, 3, 4, 5},
           "gana": {0, 1, 5, 6}, "bhakoota": {0, 7}, "nadi": {0, 8}}
SYMMETRIC = ("tara", "yoni", "graha_maitri", "bhakoota", "nadi")
BANNED = ["death", "die ", "dies", "maranam", "widow", "vaidhavyam", "divorce", "caste",
          "kulam", "doomed", "curse", "shapam", "tappadu", "nashanam"]

NI = {n: i for i, n in enumerate(C.NAK)}
PADAS = [i * C.NAK_LEN + (p - 0.5) * C.NAK_LEN / 4 for i in range(27) for p in range(1, 5)]


def by_name(src):
    return {n: k for k, ns in src.items() for n in ns}


class TableIntegrity(unittest.TestCase):
    def test_gana_nadi_yoni_rajju_membership(self):
        for src, engine, names in ((GANA_SRC, E.GANA_OF, E.GANA_NAMES),
                                   (NADI_SRC, E.NADI_OF, E.NADI_NAMES),
                                   (YONI_SRC, E.YONI_OF, E.YONI_NAMES)):
            m = by_name(src)
            self.assertEqual(sorted(m), sorted(C.NAK), "every nakshatra exactly once")
            for i, n in enumerate(C.NAK):
                self.assertEqual(names[engine[i]], m[n], n)
        r = by_name(RAJJU_SRC)
        self.assertEqual(sorted(r), sorted(C.NAK))
        for i, n in enumerate(C.NAK):
            self.assertEqual(E.RAJJU_NAMES[E.rajju_of(i)], r[n], n)
        self.assertEqual([len(v) for v in GANA_SRC.values()], [9, 9, 9])
        self.assertEqual([len(v) for v in NADI_SRC.values()], [9, 9, 9])
        self.assertEqual(sorted(len(v) for v in RAJJU_SRC.values()), [3, 6, 6, 6, 6])

    def test_vedha(self):
        want = {i: set() for i in range(27)}
        for a, b in VEDHA_SRC:
            want[NI[a]].add(NI[b])
            want[NI[b]].add(NI[a])
        for i in range(27):
            self.assertEqual(E.vedha_partners(i), want[i], C.NAK[i])
            self.assertTrue(want[i], f"{C.NAK[i]} has a vedha partner")
            for j in want[i]:
                self.assertIn(i, E.vedha_partners(j), "symmetric")

    def test_yoni_matrix(self):
        Y = E.YONI
        zeros = set()
        for a in range(14):
            self.assertEqual(Y[a][a], 4)
            for b in range(14):
                self.assertEqual(Y[a][b], Y[b][a], f"symmetric {a},{b}")
                self.assertIn(Y[a][b], (0, 1, 2, 3, 4))
                if Y[a][b] == 0:
                    zeros.add(tuple(sorted((a, b))))
        src = {tuple(sorted((E.YONI_NAMES.index(x), E.YONI_NAMES.index(y))))
               for x, y in MAHAVAIRA_SRC}
        self.assertEqual(zeros, src, "zeros are exactly the 7 Mahavaira pairs")
        self.assertEqual(E.MAHAVAIRA, src)

    def test_graha_maitri_grid_equals_rule(self):
        for i, a in enumerate(LORDS):
            for j, b in enumerate(LORDS):
                self.assertEqual(E.maitri(a, b), GM_SRC[i][j], f"{a}/{b}")

    def test_vashya(self):
        self.assertEqual(E.VASHYA, VASHYA_SRC)
        for s in range(12):
            for d in (0.01, 7.5, 14.99, 15.0, 22.5, 29.99):
                key = (s, 0 if d < 15 else 1) if s in (8, 9) else s
                self.assertEqual(E.VASHYA_GROUPS[E.vashya_group(s * 30 + d)],
                                 VASHYA_SIGN_SRC[key], f"sign {s} deg {d}")

    def test_varna_and_gana_grids(self):
        for v, signs in VARNA_SIGNS_SRC.items():
            for s in signs:
                self.assertEqual(E.VARNA_NAME[E.VARNA_RANK[s]], v)
        for i, bv in enumerate(VARNA_ORDER):
            for j, gv in enumerate(VARNA_ORDER):
                bs, gs = VARNA_SIGNS_SRC[bv][0], VARNA_SIGNS_SRC[gv][0]
                k = E.ashtakoota(bs * 30 + 1, gs * 30 + 1)["kootas"]["varna"]["score"]
                self.assertEqual(k, VARNA_GRID_SRC[i][j], f"{bv}/{gv}")
        self.assertEqual(E.GANA, GANA_GRID_SRC)

    def test_tara_grid(self):
        self.assertEqual(TARA_GRID_SRC, TARA_GRID_PRINTED)


class ExhaustivePairs(unittest.TestCase):
    """All 108 x 108 pada pairs (both orientations are covered by the ordered loop)."""

    @classmethod
    def setUpClass(cls):
        cls.R = {}
        for x, bl in enumerate(PADAS):
            for y, gl in enumerate(PADAS):
                cls.R[(x, y)] = (E.ashtakoota(bl, gl), E.south_checks(bl, gl))

    def test_ranges_and_total(self):
        for (x, y), (k, _) in self.R.items():
            tot = 0
            for name, v in k["kootas"].items():
                self.assertIn(v["score"], ALLOWED[name], f"{name} {x},{y}")
                self.assertLessEqual(v["score"], v["max"])
                tot += v["score"]
            self.assertEqual(tot, k["total"])
            self.assertTrue(0 <= k["total"] <= 36)
            self.assertEqual(k["band"], E.band_of(k["total"], k["bhakoota_adverse"]))

    def test_symmetric_kootas(self):
        for (x, y), (k, s) in self.R.items():
            r, rs = self.R[(y, x)]
            for name in SYMMETRIC:
                self.assertEqual(k["kootas"][name]["score"], r["kootas"][name]["score"],
                                 f"{name} {x},{y}")
            self.assertEqual(s["rajju"]["dosha"], rs["rajju"]["dosha"])
            self.assertEqual(s["vedha"]["dosha"], rs["vedha"]["dosha"])

    def test_independent_recompute(self):
        gm = {(a, b): GM_SRC[i][j] for i, a in enumerate(LORDS) for j, b in enumerate(LORDS)}
        gana = by_name(GANA_SRC)
        nadi = by_name(NADI_SRC)
        for (x, y), (k, s) in self.R.items():
            b, g = k["bride"], k["groom"]
            bi, gi = NI[b["nakshatra"]], NI[g["nakshatra"]]
            K = k["kootas"]
            self.assertEqual(K["graha_maitri"]["score"], gm[(b["lord"], g["lord"])])
            gi_ = E.GANA_NAMES
            self.assertEqual(K["gana"]["score"],
                             GANA_GRID_SRC[gi_.index(gana[b["nakshatra"]])][gi_.index(gana[g["nakshatra"]])])
            self.assertEqual(K["nadi"]["score"], 0 if nadi[b["nakshatra"]] == nadi[g["nakshatra"]] else 8)
            r1 = ((gi - bi) % 27 + 1) % 9 or 9
            r2 = ((bi - gi) % 27 + 1) % 9 or 9
            self.assertEqual(K["tara"]["score"], TARA_GRID_PRINTED[r1 - 1][r2 - 1], f"tara {x},{y}")
            n = (g["sign"] - b["sign"]) % 12 + 1
            self.assertEqual(K["bhakoota"]["score"], 0 if n in (2, 12, 5, 9, 6, 8) else 7)
            vb = E.VASHYA_GROUPS.index(b["vashya"])
            vg = E.VASHYA_GROUPS.index(g["vashya"])
            self.assertEqual(K["vashya"]["score"], VASHYA_SRC[vb][vg])
            yb, yg = by_name(YONI_SRC)[b["nakshatra"]], by_name(YONI_SRC)[g["nakshatra"]]
            self.assertEqual(K["yoni"]["mahavaira"],
                             (yb, yg) in MAHAVAIRA_SRC or (yg, yb) in MAHAVAIRA_SRC)
            if K["yoni"]["mahavaira"]:
                self.assertEqual(K["yoni"]["score"], 0)
                self.assertEqual(K["yoni"]["parihara"], [], "no parihara for Mahavaira")

    def test_parihara_rules(self):
        for (x, y), (k, _) in self.R.items():
            b, g, K = k["bride"], k["groom"], k["kootas"]
            mf = E.mutual_friends(b["lord"], g["lord"])
            if K["bhakoota"]["score"] == 0:
                self.assertEqual(bool(K["bhakoota"]["parihara"]), mf, f"bhakoota parihara {x},{y}")
                self.assertEqual(k["bhakoota_adverse"], not mf)
            else:
                self.assertFalse(K["bhakoota"]["parihara"])
                self.assertFalse(k["bhakoota_adverse"])
            if K["nadi"]["score"] == 0:
                if b["nakshatra"] == g["nakshatra"] and b["pada"] == g["pada"]:
                    self.assertTrue(K["nadi"].get("parihara_void"))
                    self.assertEqual(len(K["nadi"]["parihara"]), 1)
                elif mf:
                    self.assertTrue(any("Muhurta Ganapati" in p for p in K["nadi"]["parihara"]))
            else:
                self.assertFalse(K["nadi"]["parihara"])
            if K["gana"]["score"] > 1:
                self.assertFalse(K["gana"]["parihara"])
            listed = {d["koota"] for d in k["doshas"]}
            for name, v in K.items():
                low = v["score"] / v["max"] <= 0.25
                self.assertEqual(name in listed, low, f"dosha listing {name} {x},{y}")

    def test_low_nonzero_scores_are_flaws(self):
        """Every partial-but-low score is listed, with kind 'takkuva marks'; zeros are 'dosham'."""
        lows = {"vashya": {0.5}, "yoni": {1}, "graha_maitri": {0.5, 1}, "gana": {1}}
        seen = set()
        for (x, y), (k, _) in self.R.items():
            by = {d["koota"]: d for d in k["doshas"]}
            for name, v in k["kootas"].items():
                if v["score"] == 0:
                    self.assertEqual(by[name]["kind"], "dosham")
                elif v["score"] in lows.get(name, ()):
                    self.assertEqual(by[name]["kind"], "takkuva marks", (name, x, y))
                    seen.add((name, v["score"]))
                else:
                    self.assertNotIn(name, by)
        self.assertEqual(seen, {(n, s) for n, ss in lows.items() for s in ss}, "every low value occurs")
        k = E.ashtakoota(E.parse_moon("Krittika-1"), E.parse_moon("Pushyami-1"))
        g = [d for d in k["doshas"] if d["koota"] == "gana"][0]
        self.assertEqual((g["score"], g["kind"], g["status"]), (1, "takkuva marks", "nilustundi"))

    def test_identical_moon_is_28(self):
        for x in range(108):
            k, s = self.R[(x, x)]
            self.assertEqual(k["total"], 28, x)
            self.assertTrue(s["rajju"]["dosha"])
            self.assertTrue(s["eka_nakshatra"])

    def test_south_checks(self):
        r = by_name(RAJJU_SRC)
        for (x, y), (k, s) in self.R.items():
            b, g = k["bride"]["nakshatra"], k["groom"]["nakshatra"]
            self.assertEqual(s["rajju"]["dosha"], r[b] == r[g])
            c = (NI[g] - NI[b]) % 27 + 1
            self.assertEqual(s["mahendra"]["ok"], c in (4, 7, 10, 13, 16, 19, 22, 25))
            self.assertEqual(s["stree_deergha"]["level"],
                             "uttamam" if c >= 13 else "madhyamam" if c >= 9 else "adhamam")

    def test_reference_cases(self):
        cases = [("Ashwini-1", "Bharani-1", 34), ("Rohini-2", "Moola-1", 14),
                 ("Rohini-2", "Rohini-2", 28)]
        for b, g, tot in cases:
            self.assertEqual(E.ashtakoota(E.parse_moon(b), E.parse_moon(g))["total"], tot, (b, g))

    def test_band_boundaries(self):
        self.assertEqual(E.band_of(16, False), "unsuitable (alpam)")
        self.assertEqual(E.band_of(17, False), "madhyamam")
        self.assertEqual(E.band_of(20.5, False), "uttamam")
        self.assertEqual(E.band_of(30, False), "uttamam")
        self.assertEqual(E.band_of(31, False), "ati uttamam")
        self.assertEqual(E.band_of(20, True), "unfavourable")
        self.assertEqual(E.band_of(25, True), "madhyamam")
        self.assertEqual(E.band_of(29.5, True), "uttamam")
        self.assertEqual(E.band_of(30, True), "ati uttamam")


class MoonParsing(unittest.TestCase):
    def test_parse_roundtrip_all_108(self):
        for i, n in enumerate(C.NAK):
            for p in range(1, 5):
                mi = E.moon_info(E.parse_moon(f"{n}-{p}"))
                self.assertEqual((mi["nakshatra"], mi["pada"]), (n, p))
                straddle = E.pada_vashya_ambiguous(E.parse_moon(f"{n}-{p}"))
                self.assertEqual(straddle, (n, p) in (("Purvashadha", 1), ("Shravanam", 2)), (n, p))
                self.assertFalse([f for f in mi["sensitive"] if "nakshatra anchu" in f],
                                 "pada midpoints are never nakshatra-edge-sensitive")
        self.assertEqual(E.moon_info(E.parse_moon("rohini - 2"))["nakshatra"], "Rohini")
        for bad in ("Rohini", "Foo-1", "Rohini-5", "Rohini-0"):
            with self.assertRaises(ValueError):
                E.parse_moon(bad)

    def test_sweep_and_edges(self):
        lon = 0.0
        while lon < 360:
            mi = E.moon_info(lon)
            self.assertEqual(mi["nak_i"], int(lon // C.NAK_LEN))
            into = lon % C.NAK_LEN
            near = into < 0.6 or C.NAK_LEN - into < 0.6
            self.assertEqual(any("nakshatra anchu" in f for f in mi["sensitive"]), near, lon)
            lon += 0.05
        self.assertEqual(E.moon_info(359.9999)["nakshatra"], "Revati")
        self.assertEqual(E.moon_info(360.0)["nakshatra"], "Ashwini")
        self.assertTrue(any("Vashya" in f for f in E.moon_info(8 * 30 + 15.2)["sensitive"]))


def fake_chart(lag, signs, guru=None):
    P = {}
    for n in C.ORDER:
        s = signs.get(n, (lag + 5) % 12)
        P[n] = {"sign": s, "house": C.house_from(s, lag)}
    if guru is not None:
        P["Guruvu"]["sign"] = guru
        P["Guruvu"]["house"] = C.house_from(guru, lag)
    return {"lag": lag, "P": P, "moon_sign": P["Chandrudu"]["sign"]}


class KujaDosham(unittest.TestCase):
    def test_all_configurations(self):
        """12 lagna x 12 Kuja x 12 Chandra x 12 Shukra x 12 Guru."""
        n = 0
        for lag, ku, mo, sk, gu in itertools.product(range(12), repeat=5):
            ch = fake_chart(lag, {"Kujudu": ku, "Chandrudu": mo, "Shukrudu": sk}, guru=gu)
            k = M.kuja_dosham(ch)
            general = (ku in (0, 7, 9) or lag in (3, 4) or ku == gu
                       or C.aspects("Guruvu", gu, ku) or ku == mo)
            for ref, rs in (("Lagnam", lag), ("Chandrudu", mo), ("Shukrudu", sk)):
                h = C.house_from(ku, rs)
                self.assertEqual(k[ref]["dosha_sthiti"], h in (2, 4, 7, 8, 12))
                if general:
                    self.assertFalse(k[ref]["net"])
                if k[ref]["dosha_sthiti"] and not general:
                    self.assertEqual(k[ref]["net"], ku not in M.KUJA_EXC.get(h, ()))
            self.assertEqual(k["net_dosham"], any(k[r]["net"] for r in ("Lagnam", "Chandrudu", "Shukrudu")))
            n += 1
        self.assertEqual(n, 12 ** 5)

    def test_samyam_truth_table(self):
        def ch_with(net, shani_house=6):
            lag = 0
            c = fake_chart(lag, {"Shani": (lag + shani_house - 1) % 12, "Rahuvu": 5, "Kujudu": 5})
            c["kuja"] = {r: {"net": net and r == "Lagnam"} for r in ("Lagnam", "Chandrudu", "Shukrudu")}
            c["kuja"]["net_dosham"] = net
            return c
        for na, nb in itertools.product((True, False), repeat=2):
            r = E.kuja_samyam(ch_with(na), ch_with(nb))
            self.assertEqual(r["mismatch"], na != nb)
            if na and nb:
                self.assertIn("samyam", r["verdict"])
            if not na and not nb:
                self.assertIn("ledu", r["verdict"])
        r = E.kuja_samyam(ch_with(True), ch_with(False, shani_house=7))
        self.assertIn("Shani", r["papa_samya"])
        r = E.kuja_samyam(ch_with(True), ch_with(False, shani_house=6))
        self.assertEqual(r["papa_samya"], [])


class CrossHelpers(unittest.TestCase):
    def test_seventh_fit_all_lagnas(self):
        for la, lb in itertools.product(range(12), repeat=2):
            a = fake_chart(la, {})
            b = fake_chart(lb, {"Chandrudu": (lb + 3) % 12})
            hits = E.seventh_fit(a, b)
            t7 = (la + 6) % 12
            if lb == t7:
                self.assertTrue(any("Lagnam = 7va rasi" in h for h in hits))
            if C.house_from(lb, t7) in (5, 9) and lb != a["P"][C.lord_of(7, la)]["sign"]:
                self.assertTrue(any("Lagnam 7va rasi ki trikonam" in h for h in hits))

    def test_on_yuti_and_drishti(self):
        for g, s in itertools.product(("Kujudu", "Guruvu", "Shani"), range(12)):
            c = fake_chart(0, {g: s})
            for t in range(12):
                self.assertEqual(E.on(c, g, t), s == t or C.aspects(g, s, t))

    def test_strain_lord_definition(self):
        for lag in range(12):
            c = fake_chart(lag, {})
            for lord in C.SEVEN:
                own = set(C.owned_houses(lord, lag))
                self.assertEqual(E.strain_lord(c, lord),
                                 bool(own & {6, 8, 12}) and not own & {1, 5, 9})
            for node in C.NODES:
                self.assertEqual(E.strain_lord(c, node), c["P"][node]["house"] in (6, 8, 12))

    def test_orientations(self):
        self.assertEqual(E.orientations("male", "female"), [("B vadhuvu", "B", "A")])
        self.assertEqual(E.orientations("female", "male"), [("A vadhuvu", "A", "B")])
        for ga, gb in (("male", "male"), ("female", "female"), ("other", "male"), ("other", "other")):
            self.assertEqual(len(E.orientations(ga, gb)), 2)


# ---------------- end to end ----------------
SAMPLE_M = dict(date="1999-07-23", time="11:08:00", tz=5.5, lat=16.5062, lon=80.648, gender="male")
KOLKATA = dict(date="2000-10-09", time="09:30:00", tz=5.5, lat=22.5726, lon=88.3639, gender="male")
FIXTURE_F = dict(date="2003-11-12", time="07:47:00", tz=5.5, lat=17.385, lon=78.4867, gender="female")
CHILD = dict(date="2012-01-01", time="10:10:00", tz=5.5, lat=17.385, lon=78.4867, gender="female")


def ns_for(a=None, b=None, amoon=None, bmoon=None, ga="male", gb="female", **kw):
    d = {"node": "mean", "node_aspects": "7", "year_days": 365.25, "today": "2026-11-20",
         "from_": None, "years": 1.0, "timing": False, "wedding": None}
    for p, src, moon, gen in (("a", a, amoon, ga), ("b", b, bmoon, gb)):
        src = src or {}
        for k in ("date", "time", "tz", "lat", "lon"):
            d[f"{p}_{k}"] = src.get(k)
        d[f"{p}_gender"] = src.get("gender", gen)
        d[f"{p}_moon"] = moon
        d[f"{p}_time_source"] = "auto"
    d.update(kw)
    return argparse.Namespace(**d)


def walk_strings(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        for k, v in o.items():
            yield str(k)
            yield from walk_strings(v)
    elif isinstance(o, (list, tuple)):
        for v in o:
            yield from walk_strings(v)


class EndToEnd(unittest.TestCase):
    def check_report(self, r, n_orient, full):
        self.assertNotIn("refused", r)
        self.assertEqual(len(r["orientations"]), n_orient)
        for o in r["orientations"]:
            c = o["confidence"]
            self.assertTrue(10 <= c["E"] <= 85)
            self.assertLessEqual(c["final"], c["D"])
            self.assertEqual(c["final"], min(c["E"], c["D"]))
            self.assertEqual(c["E"], max(10, min(85, 40 + 8 * len(c["supports"]) - 8 * len(c["contradictions"]))))
            self.assertIn(o["overall"], ("chala anukulam", "madhyamam — jagratta tho anukulam",
                                         "pandit tho vivaramga sampradinchandi — lopalu teevramainavi"))
            self.assertTrue(o["goods"] or o["flaws"])
        self.assertEqual("cross_chart" in r, full)
        self.assertEqual("kuja_dosham" in r, full)
        text = " ".join(walk_strings(r)).lower()
        for w in BANNED:
            self.assertIsNone(re.search(r"" + re.escape(w.strip()) + r"", text),
                              f"ethics guard: {w!r}")

    def test_full_male_female(self):
        r = E.match_report(ns_for(SAMPLE_M, FIXTURE_F))
        self.check_report(r, 1, True)
        self.assertEqual(r["orientations"][0]["bride"], "B")
        self.assertIsInstance(r["joint_strain_periods"], list)

    def test_order_independent(self):
        r1 = E.match_report(ns_for(SAMPLE_M, FIXTURE_F))
        r2 = E.match_report(ns_for(FIXTURE_F, SAMPLE_M, ga="female", gb="male"))
        self.assertEqual(r1["orientations"][0]["ashtakoota"]["total"],
                         r2["orientations"][0]["ashtakoota"]["total"])

    def test_same_gender_two_orientations(self):
        r = E.match_report(ns_for(SAMPLE_M, KOLKATA, gb="male"))
        self.check_report(r, 2, True)

    def test_moon_only_and_mixed(self):
        r = E.match_report(ns_for(amoon="Rohini-2", bmoon="Moola-1", ga="female", gb="male"))
        self.check_report(r, 1, False)
        self.assertEqual(r["orientations"][0]["ashtakoota"]["total"], 14)
        self.assertEqual(r["d"]["koota"], 45)
        r = E.match_report(ns_for(SAMPLE_M, None, bmoon="Hasta-3"))
        self.check_report(r, 1, False)
        r = E.match_report(ns_for(SAMPLE_M, None, bmoon="Purvashadha-1"))
        self.assertTrue(r["data"]["B"]["flags"], "pada-only Vashya ambiguity flagged")
        self.assertLessEqual(r["d"]["koota"], 50)

    def test_weak_parihara_is_not_f6_support(self):
        r = E.match_report(ns_for(amoon="Mrugasira-2", bmoon="Pushyami-2", ga="female", gb="male"))
        o = r["orientations"][0]
        nadi = [d for d in o["ashtakoota"]["doshas"] if d["koota"] == "nadi"][0]
        self.assertTrue(nadi["status"].startswith("parshvikamga"), nadi)
        c = o["confidence"]
        self.assertFalse(any(s.startswith("F6") for s in c["supports"] + c["contradictions"]),
                         "weakly cancelled Nadi leaves F6 neutral")

    def test_under_18_refused(self):
        r = E.match_report(ns_for(SAMPLE_M, CHILD))
        self.assertIn("refused", r)

    def test_round_time_ceiling(self):
        r = E.match_report(ns_for(KOLKATA, FIXTURE_F))
        self.assertEqual(r["data"]["A"]["quality"], "round")
        self.assertLessEqual(r["d"]["chart"], 60)
        self.assertLessEqual(r["d"]["koota"], 75)

    def test_wedding_check(self):
        r = E.match_report(ns_for(SAMPLE_M, FIXTURE_F, wedding="2027-02-14"))
        self.check_report(r, 1, True)
        for k in ("A", "B"):
            w = r["wedding_check"][k]
            ch = M.build_chart(argparse.Namespace(**{**(SAMPLE_M if k == "A" else FIXTURE_F),
                                                     "node": "mean", "node_aspects": "7"}))
            pos = C.positions(C.jd_noon_ist(dt.datetime(2027, 2, 14)))
            self.assertEqual(w["shani_from_moon"], C.house_from(C.sign_of(pos["Shani"][0]), ch["moon_sign"]))
            self.assertEqual(w["guru_good"], w["guru_from_moon"] in (2, 5, 7, 9, 11))

    def test_dasa_sandhi_detected(self):
        ch = M.build_chart(argparse.Namespace(**SAMPLE_M, node="mean", node_aspects="7"))
        mahas, _ = C.vim_mahas(ch["P"]["Chandrudu"]["lon"], ch["birth"], 365.25, 12)
        edge = next(m["end"] for m in mahas if m["end"] > dt.datetime(2026, 1, 1))
        nsx = argparse.Namespace(year_days=365.25, today="2026-11-20", node="mean",
                                 node_aspects="7", gender="male", min_age=None, **{
                                     k: v for k, v in SAMPLE_M.items() if k != "gender"})
        w = E.wedding_check(ch, nsx, edge + dt.timedelta(days=20))
        self.assertTrue(w["md_sandhi"])
        self.assertTrue(w["ad_sandhi"])
        w = E.wedding_check(ch, nsx, edge + dt.timedelta(days=400))
        self.assertFalse(w["md_sandhi"])

    def test_timing_joint_windows(self):
        r = E.match_report(ns_for(SAMPLE_M, FIXTURE_F, timing=True, years=1.0))
        self.check_report(r, 1, True)
        t = r["timing"]
        self.assertIn("joint_windows", t)
        for w in t["joint_windows"]:
            self.assertEqual(w["joint"], round(min(w["A_combined"], w["B_combined"]), 3))
            self.assertLess(w["from"], w["to"])


class CLI(unittest.TestCase):
    def run_cli(self, *args):
        env = {**os.environ, "PYTHONIOENCODING": "utf-8"}
        return subprocess.run([sys.executable, os.path.join(SCRIPTS, "compat_engine.py"), *args],
                              capture_output=True, text=True, encoding="utf-8", env=env)

    def test_selftest(self):
        p = self.run_cli("selftest")
        self.assertEqual(p.returncode, 0, p.stderr)
        self.assertTrue(json.loads(p.stdout)["all_pass"])

    def test_koota_cmd(self):
        p = self.run_cli("koota", "--bride-moon", "Ashwini-1", "--groom-moon", "Bharani-1")
        self.assertEqual(p.returncode, 0, p.stderr)
        self.assertEqual(json.loads(p.stdout)["ashtakoota"]["total"], 34)

    def test_match_missing_args(self):
        p = self.run_cli("match", "--a-gender", "male", "--b-gender", "female", "--a-date", "1999-07-23")
        self.assertNotEqual(p.returncode, 0)
        self.assertIn("--a-moon", p.stderr)

    def test_match_cli(self):
        p = self.run_cli("match", "--a-date", "1999-07-23", "--a-time", "11:08:00", "--a-lat", "16.5062",
                         "--a-lon", "80.648", "--a-gender", "male", "--b-moon", "Hasta-3",
                         "--b-gender", "female", "--today", "2026-11-20")
        self.assertEqual(p.returncode, 0, p.stderr)
        self.assertEqual(len(json.loads(p.stdout)["orientations"]), 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
