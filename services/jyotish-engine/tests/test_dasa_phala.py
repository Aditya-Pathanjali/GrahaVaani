"""Dasa pros and cons (decision D22): rules.md §10 turned into factors.

Synthetic charts only. Chart A is the vendor self-test sample used across the test suite.
"""

from __future__ import annotations

import importlib.util
import pathlib

from fastapi.testclient import TestClient

from jyotish import dasa_phala as dp
from jyotish.api.app import app
from jyotish.chart import run_chart

client = TestClient(app)
VENDOR = pathlib.Path(__file__).parents[1] / "vendor/skills/andhra-jyotisham/scripts/compute_chart.py"
A = dict(date="1999-07-23", time="11:08:00", tz_hours=5.5, lat=16.5062, lon=80.648, today="2026-12-17", node="mean")


def _codes(j: dict) -> dict[str, int]:
    return {f["code"]: f["weight"] for f in j["factors"]}


def test_tables_match_the_vendor_engine() -> None:
    spec = importlib.util.spec_from_file_location("vendor_compute_chart", VENDOR)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)  # read-only: the file is loaded, never changed
    assert dp.SIGN_LORD == mod.SIGN_LORD
    assert dp.EXALT == mod.EXALT
    assert dp.OWN == mod.OWN
    assert dp.FRIENDS == mod.FRIENDS
    assert dp.ENEMIES == mod.ENEMIES


def test_chart_a_hand_checked() -> None:
    """Kanya lagna. Budhudu MD (lagna and 10th lord, in 11, shatru, combust, vakra);
    Shani AD (5th and 6th lord, neecha in 8, uchcha in D9, Viparita Raja Harsha, 10th from Budhudu)."""
    out = dp.dasa_phala(run_chart(**A))
    md, ad = out["maha"], out["antar"]
    assert (md["lord"], ad["lord"]) == ("Budhudu", "Shani")

    assert md["owns"] == [1, 10] and md["placed"] == 11 and md["areas"] == [1, 10, 11]
    assert _codes(md) == {"lagna_lord": 1, "in_11": 1, "shatru_d1": -1, "combust": 0, "vakram": 0}
    assert (md["score"], md["tone"]) == (1, "mixed")

    assert ad["owns"] == [5, 6] and ad["placed"] == 8
    assert _codes(ad) == {
        "trikona_lord": 1, "viparita_raja": 1, "in_dusthana": -1, "neecha_d1": -1, "strong_d9": 1, "ad_kendra_trikona": 1,
    }
    assert "dusthana_lord" not in _codes(ad)  # Viparita Raja replaces it (rules.md §10 bullet 3)
    assert (ad["score"], ad["tone"]) == (2, "favourable")


def _chart(lagna_lord_house: dict[int, str], planets: dict[str, dict], yogas: list | None = None, maha="Guruvu", antar="Shukrudu") -> dict:
    period = {"years": 1.0, "start": "2026-01-01", "end": "2027-01-01"}
    return {
        "house_lords": {str(h): {"lord": g} for h, g in lagna_lord_house.items()},
        "planets": planets,
        "yogas_raw": yogas or [],
        "vimshottari": {"current": {"maha": {"lord": maha, **period}, "antar": {"lord": antar, **period}, "pratyantara": None}},
    }


# Mesham lagna: house h is rasi h-1.
MESHAM = {1: "Kujudu", 2: "Shukrudu", 3: "Budhudu", 4: "Chandrudu", 5: "Ravi", 6: "Budhudu",
          7: "Shukrudu", 8: "Kujudu", 9: "Guruvu", 10: "Shani", 11: "Shani", 12: "Guruvu"}


def _p(house: int, rasi: str, dignity: str = "Sama kshetram", d9: str = "Mesham", **kw) -> dict:
    return {"house": house, "rasi": rasi, "dignity": dignity, "d9": d9, "vargottamam": False,
            "astangatvam": False, "vakram": False, **kw}


def test_lordship_rules() -> None:
    # Guruvu for Mesham lagna: 9th (trikona) and 12th (dusthana) lord, in the 9th, own sign.
    ch = _chart(MESHAM, {"Guruvu": _p(9, "Dhanussu", "Moolatrikonam", d9="Karkatakam"),
                         "Shukrudu": _p(7, "Tula", "Swakshetram")})
    g = _codes(dp.judge_lord(ch, "Guruvu"))
    assert g == {"trikona_lord": 1, "dusthana_lord": -1, "in_kendra_trikona": 1, "strong_d1": 1, "strong_d9": 1}
    # Shukrudu for Mesham lagna owns 2 and 7 only: a natural benefic with kendra lordship (kendradhipatya).
    s = _codes(dp.judge_lord(ch, "Shukrudu"))
    assert s["kendradhipatya"] == -1 and "trikona_lord" not in s


def test_yogakaraka() -> None:
    # Tula lagna: Shani owns 4 and 5.
    tula = {h: dp.SIGN_LORD[(6 + h - 1) % 12] for h in range(1, 13)}
    ch = _chart(tula, {"Shani": _p(4, "Makaram", "Swakshetram", d9="Makaram")}, maha="Shani", antar="Shani")
    c = _codes(dp.judge_lord(ch, "Shani"))
    assert c["yogakaraka"] == 1 and "trikona_lord" not in c and "kendradhipatya" not in c


def test_eighth_lord_who_is_lagna_lord_is_not_a_dusthana_lord() -> None:
    ch = _chart(MESHAM, {"Kujudu": _p(1, "Mesham", "Moolatrikonam")}, maha="Kujudu", antar="Kujudu")
    c = _codes(dp.judge_lord(ch, "Kujudu"))
    assert c["lagna_lord"] == 1 and "dusthana_lord" not in c


def test_nodes_use_their_dispositor() -> None:
    ch = _chart(MESHAM, {"Rahuvu": _p(10, "Makaram", "n/a (chaya graham)"),
                         "Shani": _p(11, "Kumbham", "Moolatrikonam")}, maha="Rahuvu", antar="Shani")
    r = dp.judge_lord(ch, "Rahuvu")
    assert r["factors"][0] == {"code": "node_dispositor", "weight": 0, "graha": "Shani", "houses": [10, 11]}
    assert r["areas"] == [10, 11]
    assert "strong_d1" not in _codes(r) and "neecha_d1" not in _codes(r)  # node dignity is not used


def test_antar_relation_counts_from_the_maha_lord() -> None:
    ch = _chart(MESHAM, {"Guruvu": _p(2, "Vrushabham"), "Shukrudu": _p(7, "Tula")})
    assert _codes({"factors": dp.relation(ch, "Guruvu", "Shukrudu")}) == {"ad_dusthana": -1}  # 7 is 6th from 2
    ch["planets"]["Shukrudu"]["house"] = 5  # 4th from 2
    assert _codes({"factors": dp.relation(ch, "Guruvu", "Shukrudu")}) == {"ad_kendra_trikona": 1}
    ch["planets"]["Ravi"] = _p(6, "Kanya")
    assert _codes({"factors": dp.relation(ch, "Guruvu", "Ravi")}) == {"ad_kendra_trikona": 1, "natural_friends": 1}


def test_tone_thresholds() -> None:
    assert dp._tone([dp._f("x", 1), dp._f("y", 1)]) == (2, "favourable")
    assert dp._tone([dp._f("x", 1)]) == (1, "mixed")
    assert dp._tone([dp._f("x", -1), dp._f("y", -1)]) == (-2, "effort")


def test_api_chart_carries_dasa_phala() -> None:
    body = {"date": "1999-07-23", "time": "11:08:00", "zone": "Asia/Kolkata", "lat": 16.5062, "lon": 80.648, "today": "2026-12-17"}
    res = client.post("/v1/chart", json=body)
    assert res.status_code == 200, res.text
    out = res.json()["dasa_phala"]
    assert out["maha"]["lord"] == res.json()["chart"]["vimshottari"]["current"]["maha"]["lord"]
    assert out["antar"]["tone"] in ("favourable", "mixed", "effort")


def test_friendship_views_follow_the_table() -> None:
    # rules.md §2: Budhudu counts Guruvu as sama; Guruvu counts Budhudu as shatru.
    assert dp.view("Budhudu", "Guruvu") == "neutral"
    assert dp.view("Guruvu", "Budhudu") == "enemy"
    assert dp.view("Guruvu", "Ravi") == "friend"
    assert dp.view("Rahuvu", "Guruvu") is None


def test_pratyantaras_of_chart_a() -> None:
    c = run_chart(**A)
    out = dp.dasa_phala(c)
    pds = out["pratyantaras"]
    src = c["vimshottari"]["pratyantaras_of_current_antar"]
    assert [p["lord"] for p in pds] == [p["lord"] for p in src] and len(pds) == 9
    assert [p["current"] for p in pds].count(True) == 1
    assert next(p for p in pds if p["current"])["start"] == c["vimshottari"]["current"]["pratyantara"]["start"]
    assert out["friendship"] == {"maha_sees_antar": "neutral", "antar_sees_maha": "friend"}  # Budhudu / Shani
    for p in pds:
        codes = _codes(p)
        # Each pratyantara is counted from the antar lord (Shani), never from the maha lord.
        assert not any(k.startswith("ad_") for k in codes)
        assert p["lord"] == "Shani" or any(k.startswith("pd_") for k in codes)
        assert p["score"] == sum(f["weight"] for f in p["factors"])


def test_pratyantara_relation_counts_from_the_antar_lord() -> None:
    ch = _chart(MESHAM, {"Guruvu": _p(2, "Vrushabham"), "Shukrudu": _p(9, "Dhanussu")})
    assert _codes({"factors": dp.relation(ch, "Guruvu", "Shukrudu", "pd")}) == {"pd_dusthana": -1}  # 9 is 8th from 2


def test_same_lord_wording_per_level() -> None:
    ch = _chart(MESHAM, {"Guruvu": _p(2, "Vrushabham")})
    assert _codes({"factors": dp.relation(ch, "Guruvu", "Guruvu")}) == {"same_lord": 0}
    assert _codes({"factors": dp.relation(ch, "Guruvu", "Guruvu", "pd")}) == {"pd_same_lord": 0}
