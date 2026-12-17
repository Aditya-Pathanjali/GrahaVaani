"""Dasa pros and cons (decision D22). New code, not part of the vendored engine.

Turns the dasa rules of the master skill (rules.md §10, with §1 dignity, §2 friendship,
§3 combustion, §5 functional nature, §8 bhavas, §11 D9) into a list of factors for the
running maha dasa and antar dasa. It reads only the unmodified ``compute_chart.py`` output.

Every factor carries a weight of +1, -1 or 0, and the tone is their sum
(>= +2 favourable, <= -2 needs effort, otherwise mixed), so the arithmetic can be shown.
The weights are this module's choice (D22); the factors themselves are the rules' own.

It names areas of life and tendencies only. It never predicts events, and the bhava
wording on the page follows requirements §8 (no longevity, illness or divorce verdicts).
"""

from __future__ import annotations

from jyotish.panchang import RASIS

# Restated from compute_chart.py (rules.md §1, §2); tests/test_dasa_phala.py keeps them identical.
SIGN_LORD = ["Kujudu", "Shukrudu", "Budhudu", "Chandrudu", "Ravi", "Budhudu",
             "Shukrudu", "Kujudu", "Guruvu", "Shani", "Shani", "Guruvu"]
EXALT = {"Ravi": 0, "Chandrudu": 1, "Kujudu": 9, "Budhudu": 5, "Guruvu": 3, "Shukrudu": 11, "Shani": 6}
OWN = {"Ravi": [4], "Chandrudu": [3], "Kujudu": [0, 7], "Budhudu": [2, 5],
       "Guruvu": [8, 11], "Shukrudu": [1, 6], "Shani": [9, 10]}
FRIENDS = {"Ravi": ["Chandrudu", "Kujudu", "Guruvu"], "Chandrudu": ["Ravi", "Budhudu"],
           "Kujudu": ["Ravi", "Chandrudu", "Guruvu"], "Budhudu": ["Ravi", "Shukrudu"],
           "Guruvu": ["Ravi", "Chandrudu", "Kujudu"], "Shukrudu": ["Budhudu", "Shani"],
           "Shani": ["Budhudu", "Shukrudu"]}
ENEMIES = {"Ravi": ["Shukrudu", "Shani"], "Chandrudu": [],
           "Kujudu": ["Budhudu"], "Budhudu": ["Chandrudu"],
           "Guruvu": ["Budhudu", "Shukrudu"],
           "Shukrudu": ["Ravi", "Chandrudu"],
           "Shani": ["Ravi", "Chandrudu", "Kujudu"]}

NODES = ("Rahuvu", "Ketuvu")
NATURAL_BENEFICS = ("Guruvu", "Shukrudu", "Budhudu", "Chandrudu")
KENDRA, TRIKONA, DUSTHANA = (1, 4, 7, 10), (1, 5, 9), (6, 8, 12)
STRONG_D1 = ("Uchcha", "Moolatrikonam", "Swakshetram")


def _f(code: str, weight: int, **data) -> dict:
    return {"code": code, "weight": weight, **data}


def _owned(chart: dict, graha: str) -> list[int]:
    return sorted(int(h) for h, v in chart["house_lords"].items() if v["lord"] == graha)


def _viparita(chart: dict, graha: str) -> str | None:
    """The Viparita Raja yoga this graha forms as a 6/8/12 lord in 6/8/12, if any (rules.md §9)."""
    for y in chart.get("yogas_raw", []):
        name = y.get("yoga", "")
        if name.startswith("Viparita Raja") and graha in y.get("basis", ""):
            return name
    return None


def _d9_state(graha: str, d9_rasi: str) -> str | None:
    if graha not in EXALT:
        return None
    s = RASIS.index(d9_rasi)
    if s == EXALT[graha]:
        return "uchcha"
    if s == (EXALT[graha] + 6) % 12:
        return "neecha"
    return "own" if s in OWN[graha] else None


def judge_lord(chart: dict, graha: str) -> dict:
    """Factors for one dasa lord, following rules.md §10 bullet 1 and 3 (and 4 for the nodes)."""
    p = chart["planets"][graha]
    factors: list[dict] = []
    placed = p["house"]

    if graha in NODES:
        # Rahuvu and Ketuvu give the results of their dispositor and the house they occupy.
        disp = SIGN_LORD[RASIS.index(p["rasi"])]
        owns = _owned(chart, disp)
        factors.append(_f("node_dispositor", 0, graha=disp, houses=owns))
        areas = sorted(set(owns) | {placed})
        lordship_of = disp
    else:
        owns = _owned(chart, graha)
        areas = sorted(set(owns) | {placed})
        lordship_of = graha

    # Lordship (rules.md §5 functional nature, §10 bullet 3).
    lagna_lord = 1 in owns
    yogakaraka = bool(set(owns) & {4, 7, 10}) and bool(set(owns) & {5, 9})
    if lagna_lord:
        factors.append(_f("lagna_lord", 1, graha=lordship_of))
    if yogakaraka:
        factors.append(_f("yogakaraka", 1, graha=lordship_of, houses=owns))
    elif set(owns) & {5, 9}:
        factors.append(_f("trikona_lord", 1, graha=lordship_of, houses=sorted(set(owns) & {5, 9})))
    bad = sorted(h for h in set(owns) & set(DUSTHANA) if not (h == 8 and lagna_lord))
    if bad:
        vip = _viparita(chart, lordship_of)
        if vip:
            factors.append(_f("viparita_raja", 1, graha=lordship_of, houses=bad, yoga=vip))
        else:
            factors.append(_f("dusthana_lord", -1, graha=lordship_of, houses=bad))
    if lordship_of in NATURAL_BENEFICS and set(owns) & {4, 7, 10} and not set(owns) & set(TRIKONA):
        factors.append(_f("kendradhipatya", -1, graha=lordship_of, houses=sorted(set(owns) & {4, 7, 10})))

    # Placement (rules.md §8 groups, §10 bullet 1).
    if placed in KENDRA or placed in TRIKONA:
        factors.append(_f("in_kendra_trikona", 1, house=placed))
    elif placed == 11:
        factors.append(_f("in_11", 1, house=placed))
    elif placed in DUSTHANA:
        factors.append(_f("in_dusthana", -1, house=placed))

    # Strength (rules.md §1, §3, §4, §11). Node dignity is not used (texts differ).
    if graha not in NODES:
        dig = p["dignity"]
        if dig in STRONG_D1:
            factors.append(_f("strong_d1", 1, dignity=dig))
        elif dig == "Neecha":
            factors.append(_f("neecha_d1", -1, dignity=dig))
        elif dig.startswith("Shatru"):
            factors.append(_f("shatru_d1", -1, dignity=dig))
        if p.get("vargottamam"):
            factors.append(_f("vargottama", 1))
        d9 = _d9_state(graha, p["d9"])
        if d9 in ("uchcha", "own"):
            factors.append(_f("strong_d9", 1, rasi=p["d9"], state=d9))
        elif d9 == "neecha":
            factors.append(_f("neecha_d9", -1, rasi=p["d9"]))
        if p.get("astangatvam"):
            # Budhudu is nearly always close to Ravi: count it, but lightly (rules.md §3).
            factors.append(_f("combust", 0 if graha == "Budhudu" else -1))
        if p.get("vakram"):
            factors.append(_f("vakram", 0))

    return {"lord": graha, "areas": areas, "placed": placed, "owns": owns, "factors": factors}


def relation(chart: dict, maha: str, antar: str, level: str = "ad") -> list[dict]:
    """The sub-period lord's relation to the period lord (rules.md §10 bullet 2).

    level "ad": antar lord counted from the maha lord (the rule as written).
    level "pd": pratyantara lord counted from the antar lord (our extension, decision D23).
    """
    if maha == antar:
        return [_f("same_lord" if level == "ad" else "pd_same_lord", 0)]
    n = (chart["planets"][antar]["house"] - chart["planets"][maha]["house"]) % 12 + 1
    out = []
    if n in KENDRA or n in TRIKONA:
        out.append(_f(f"{level}_kendra_trikona", 1, count=n))
    elif n in DUSTHANA:
        out.append(_f(f"{level}_dusthana", -1, count=n))
    else:
        out.append(_f(f"{level}_other", 0, count=n))
    if maha in FRIENDS.get(antar, []) and antar in FRIENDS.get(maha, []):
        out.append(_f("natural_friends", 1))
    return out


def view(a: str, b: str) -> str | None:
    """How graha a regards graha b in the natural friendship table (rules.md §2); None for the nodes."""
    if a not in FRIENDS or b not in FRIENDS or a == b:
        return None
    return "friend" if b in FRIENDS[a] else "enemy" if b in ENEMIES[a] else "neutral"


def _tone(factors: list[dict]) -> tuple[int, str]:
    score = sum(f["weight"] for f in factors)
    return score, "favourable" if score >= 2 else "effort" if score <= -2 else "mixed"


def _judge(chart: dict, period: dict, parent: str | None, level: str) -> dict:
    j = judge_lord(chart, period["lord"])
    if parent:
        j["factors"] = j["factors"] + relation(chart, parent, period["lord"], level)
    j["score"], j["tone"] = _tone(j["factors"])
    return {"start": period["start"], "end": period["end"], **j}


def dasa_phala(chart: dict) -> dict | None:
    """Pros and cons of the running maha dasa, antar dasa and each pratyantara of the running antar.

    None if no period is running. Pratyantaras use the antar rule one level down (decision D23).
    """
    v = chart.get("vimshottari", {})
    cur = v.get("current")
    if not cur:
        return None
    maha, antar = cur["maha"]["lord"], cur["antar"]["lord"]
    now = (cur.get("pratyantara") or {}).get("start")
    return {
        "method": "rules.md §10 (decisions D22, D23)",
        "maha": _judge(chart, cur["maha"], None, "ad"),
        "antar": _judge(chart, cur["antar"], maha, "ad"),
        "friendship": {"maha_sees_antar": view(maha, antar), "antar_sees_maha": view(antar, maha)},
        "pratyantaras": [
            {**_judge(chart, p, antar, "pd"), "current": p["start"] == now}
            for p in v.get("pratyantaras_of_current_antar") or []
        ],
    }
