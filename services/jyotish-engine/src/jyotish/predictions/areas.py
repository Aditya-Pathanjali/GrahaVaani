"""Statements for each life area. Each one is a chart fact matched to a library sentence and a rule."""

from __future__ import annotations

import re
from dataclasses import dataclass, field

from jyotish.dasa_phala import NODES
from jyotish.predictions import library as lib
from jyotish.predictions.combos import combos
from jyotish.predictions.facts import Facts, gname, nth, rname, stmt
from jyotish.panchang import RASIS

BENEFIC = ("Guruvu", "Shukrudu", "Budhudu", "Chandrudu")


@dataclass(frozen=True)
class Area:
    title: str
    house: int                                   # the house the strength score is about
    lords: tuple[tuple[str, int], ...]           # (library table, house)
    inside: tuple[tuple[str, int], ...]
    varga: str = "d9"
    rule_lord: str = "R§8 (combined)"
    rule_in: str = "R§7, R§8 (combined)"
    houses: tuple[int, ...] = field(default=())  # houses that make a running dasa relevant


AREAS: dict[str, Area] = {
    "character": Area("Character", 1, (("char1", 1),), (("char1", 1),), houses=(1,)),
    "career": Area("Career", 10, (("career10", 10),), (("career10", 10),), "d10", "C§2", "C§3", (10, 6, 11)),
    "money": Area("Money", 11, (("money2", 2), ("money11", 11)), (("money2", 2), ("money11", 11)), houses=(2, 11)),
    "education": Area("Education", 5, (("edu5", 5), ("edu9", 9)), (("edu5", 5), ("edu4", 4)), houses=(4, 5, 9)),
    "love": Area("Love", 5, (("love5", 5),), (("love5", 5),), rule_lord="L§2", rule_in="L§4", houses=(5, 7, 11)),
    "marriage": Area("Marriage", 7, (("marriage7", 7),), (("marriage7", 7),), rule_lord="M§2", rule_in="M§3", houses=(7, 2, 11)),
    "family": Area("Family and children", 2, (("family2", 2), ("children5", 5)), (("family2", 2),), houses=(2, 4, 5)),
    "home": Area("Home and property", 4, (("home4", 4),), (("home4", 4),), houses=(4, 11)),
    "health": Area("Health habits", 1, (("health1", 1),), (("health1", 1), ("health6", 6)), houses=(1, 6)),
    "travel": Area("Travel and abroad", 9, (("travel9", 9), ("travel12", 12)), (("travel9", 9), ("travel12", 12)), houses=(9, 12, 3)),
    "parents": Area("Parents and elders", 9, (("father9", 9), ("mother4", 4)), (("father9", 9), ("mother4", 4)), houses=(9, 4)),
    "friends": Area("Siblings and friends", 11, (("friend11", 11), ("sib3", 3)), (("friend11", 11), ("sib3", 3)), houses=(11, 3)),
    "rivals": Area("Rivals and debts", 6, (("rival6", 6),), (("rival6", 6),), houses=(6,)),
    "change": Area("Change and shared money", 8, (("change8", 8),), (("change8", 8),), houses=(8,)),
    "luck": Area("Luck and faith", 9, (("luck9", 9), ("faith12", 12)), (("luck9", 9), ("faith12", 12)), houses=(9, 5, 12)),
}
# Where the lord of a house helps. The 6th, 8th and 12th lords do better in difficult houses (Viparita, rules.md §9).
LORD_GOOD = {"travel": (1, 3, 7, 9, 10, 12), "rivals": (3, 6, 8, 10, 11, 12), "change": (6, 8, 9, 11, 12)}
ADULT_ONLY = ("love", "marriage")
SIGN_USE = {"character": (("lagna", "Lagnam"), ("moon", "Chandrudu")), "career": (("tenth", 10),),
            "love": (("venus", "Shukrudu"),), "education": (("mercury", "Budhudu"),),
            "home": (("fourth", 4),), "money": (("second", 2),), "health": (("body", 1),), "travel": (("ninth", 9),)}


def _lord_tone(table: str, h: int) -> int:
    if table.startswith("travel"):
        return 1 if h in LORD_GOOD["travel"] else 0
    if table in ("rival6", "change8"):
        return 1 if h in LORD_GOOD["rivals" if table == "rival6" else "change"] else -1 if h in (1, 2, 7) else 0
    if table == "faith12":
        return -1 if h == 2 else 1 if h in (5, 6, 8, 9, 12) else 0
    return -1 if h in (6, 8, 12) else 0 if h == 3 else 1


def _in_tone(f: Facts, g: str, h: int) -> int:
    if f.state(g) in ("uchcha", "own"):
        return 1
    if g in BENEFIC:
        return 0 if f.state(g) == "neecha" else 1
    return 1 if h in (3, 6, 10, 11) else 0 if g == "Ravi" else -1


def _state_text(f: Facts, g: str, area: str) -> str:
    s = f.state(g)
    if area in ("character", "health"):
        return lib.STATE_SELF.get(s, "")
    if s in ("uchcha", "own", "neecha", "bhanga"):
        return lib.STATE[s]
    if f.combust(g):
        return lib.STATE["combust"]
    if f.P[g].get("vakram"):
        return lib.STATE["retro"]
    return lib.STATE[s] if s == "enemy" else ""  # friend and neutral are ordinary; "why" still names them


def _edge(f: Facts, g: str) -> float:
    """How far a graha is from ordinary: very strong and very weak ones say more about this chart."""
    return min(3.0, abs(f.strength(g) - 2) * 0.5) + (0.8 if f.combust(g) else 0)


def _common(area: str, a: Area, f: Facts, karakas: dict) -> list[dict]:
    out = []
    noun, aspect = lib.NOUN[area], lib.ASPECT_FOR.get(area, lib.ASPECT)
    for table, h in a.lords:
        g, at = f.lord(h), f.house(f.lord(h))
        tone = _lord_tone(table, at)
        if f.state(g) in ("uchcha", "own") and tone < 0:
            tone = 0
        state = "" if area in ("rivals", "change") else _state_text(f, g, area)
        out.append(stmt(f"lord{h}", f"{lib.LORD[table][at]} {state}", f.role(g), a.rule_lord, "F1", tone, 5 + _edge(f, g)))
    if area == "character":
        for g, table in (("Chandrudu", "charmoon"), ("Ravi", "charsun")):
            out.append(stmt(table, lib.LORD[table][f.house(g)], f.role(g), a.rule_lord, "F2", 0, 4.4 + _edge(f, g)))
    for table, h in a.inside:
        for g in f.occupants(h):
            out.append(stmt(f"in{h}.{g}", lib.IN[table][g], f.role(g), a.rule_in, "F1", _in_tone(f, g, h), 5.8 + _edge(f, g) * 0.7))
    for table, who in SIGN_USE.get(area, ()):
        if table == "lagna":
            continue  # it is the headline
        sign = f.lag if who == "Lagnam" else f.sign(who) if isinstance(who, int) else f.rasi(who)
        label = "Your lagnam" if who == "Lagnam" else f"Your {nth(who)} house" if isinstance(who, int) else gname(who)
        out.append(stmt(f"sign.{table}", lib.SIGN[table][sign], f"{label} is in {rname(sign)}.", "C§4 (sign element and quality)", "F1", 0, 4.6))
    if area == "character":
        star = f.P["Chandrudu"]
        lord = star["nakshatra_lord"]
        out.append(stmt("star", lib.STAR[int(star["lon"] // (360 / 27))], f"Your birth star is {star['nakshatra']}, pada {star['pada']}.", "Birth star nature (Brihat Jataka)", "F2", 0, 5.0))
        out.append(stmt("starlord", lib.STAR_LORD[lord], f"Your birth star {star['nakshatra']} is ruled by {gname(lord)}.", "R§7", "F2", 0, 3.8))
    for g in f.aspecting(a.house):
        tone, text = aspect[g]
        if tone < 0 and f.state(g) in ("uchcha", "own"):
            tone = 0
        out.append(stmt(f"aspect.{g}", text.format(x=noun), f"{gname(g)} looks at your {nth(a.house)} house from the {nth(f.house(g))}.",
                        "R§6", "F1", tone, 3.6 + (0.8 if g in ("Guruvu", "Shani") else 0) + _edge(f, g) * 0.4))
    main = f.lord(a.house)
    for g in f.occupants(f.house(main)):
        if g != main:  # R§10: a lord also gives the results of the grahas it sits with
            tone, text = aspect[g]
            out.append(stmt(f"with.{g}", text.format(x=noun), f"{gname(g)} sits with {gname(main)}, lord of your {nth(a.house)} house.",
                            "R§10", "F1", 0 if f.state(g) in ("uchcha", "own") and tone < 0 else tone, 3.4 + _edge(f, g) * 0.4))
    for g, (good, weak) in karakas.items():
        s = f.strength(g)
        if any(f.house(g) == h for _, h in a.inside):
            continue  # its place in this house is described already
        if s >= 4 or s <= 0:
            out.append(stmt(f"karaka.{g}", good if s >= 4 else weak, f.role(g), "R§7", "F2", 1 if s >= 4 else -1, 4 + _edge(f, g)))
    lord = f.lord(a.house)
    d1 = "strong" if f.strength(lord) >= 4 else "weak" if f.strength(lord) <= 0 else None
    v = f.varga(lord, a.varga)
    d2 = "strong" if v in ("uchcha", "own", "friend") else "weak" if v in ("neecha", "enemy") else None
    if d1 and d2:
        tone, text = lib.VARGA[(d1, d2)]
        chart_name = "D10 (career) chart" if a.varga == "d10" else "D9 (Navamsa) chart"
        out.append(stmt("varga", text.format(x=noun, X=noun[0].upper() + noun[1:], d=chart_name),
                        f"{gname(lord)}, lord of your {nth(a.house)} house, is {d1} in the birth chart and {d2} in the {chart_name}.",
                        "C§7" if a.varga == "d10" else "R§11, R§13", "F3", tone, 3.9))
    n = f.sav(a.house)
    if area not in ("rivals", "change") and (n >= 30 or n < 25):  # points there do not mean "good"
        t = 1 if n >= 30 else -1
        text = lib.SAV_SELF[t] if area == "character" else lib.SAV[t]
        out.append(stmt("sav", text.format(n=n, x=noun), f"Your {nth(a.house)} house has {n} points in Ashtakavarga (28 is average).",
                        "R§12, C§6", "F1", t, 3.2 + abs(n - 28) * 0.12))
    for (x, y), text in lib.LINK.get(area, {}).items():
        gx, gy = f.lord(x), f.lord(y)
        how = f.link(gx, gy)
        if how:
            out.append(stmt(f"link{x}-{y}", text, f"{gname(gx)} (lord of your {nth(x)} house) and {gname(gy)} (lord of your {nth(y)} house): {how}.",
                            "R§9", "F6", 1, 5.6 + (0.8 if a.house in (x, y) else 0) + (_edge(f, gx) + _edge(f, gy)) * 0.2))
    return out


def _yogas(area: str, f: Facts) -> list[dict]:
    out = []
    for y in f.chart.get("yogas_raw", []):
        name = y["yoga"]
        key = next((k for k in lib.YOGA if name.startswith(k)), None)
        if key and lib.YOGA[key][0] == area:
            if key == "Shakata" and f.house("Chandrudu") in (1, 4, 7, 10):
                continue  # cancelled (R§9)
            if key == "Gajakesari" and (f.state("Guruvu") in ("neecha", "enemy") or f.combust("Guruvu") or f.house("Guruvu") in (6, 8, 12)):
                continue  # weakened (R§9): not worth a promise
            if key == "Budhaditya" and f.house("Budhudu") in (6, 8, 12):
                continue
            if key == "Kemadruma" and any((f.house(g) - r) % 12 + 1 in (1, 4, 7, 10) for r in (1, f.house("Chandrudu"))
                                          for g in f.P if g not in ("Chandrudu", *NODES)):
                continue  # cancelled (R§9)
            _, tone, text = lib.YOGA[key]
            out.append(stmt(f"yoga.{key}", text, f"{key} yoga is present in your chart.", "R§9", "F6", tone, 4.0 if key == "Budhaditya" else 6.0))
        for k, text in lib.MAHAPURUSHA.items():
            if area == "character" and name.startswith(k):
                out.append(stmt(f"yoga.{k}", text, f"{k} yoga: a planet in its own or exalted sign in a main house.", "R§9", "F6", 1, 7.5))
        for k, text in lib.VIPARITA.items():
            if name.startswith("Viparita") and k in name and area == {"Harsha": "career", "Sarala": "character", "Vimala": "money"}[k]:
                out.append(stmt(f"yoga.{k}", text, f"{k} yoga: the lord of a difficult house sits in a difficult house.", "R§9", "F6", 1, 6.2))
    return out


def _career(c: dict) -> tuple[list[dict], list[dict], list[dict]]:
    ranked = [r for r in c["field_ranking"] if r["score"] > 0][:3]
    tags = {k: v["count"] for k, v in c["career_tags"].items()}
    diff = tags["service"] - tags["business"]
    # A one-sign difference is too thin to call (owner feedback, 2026-12-22).
    lean = "service" if diff >= 2 else "business" if diff <= -2 else "both"
    facts = [{"label": "Work that suits you", "value": "; ".join(lib.FIELDS[r["graha"]] for r in ranked)},
             {"label": "Job or business", "value": lib.LEAN[lean]}]
    out = []
    if ranked:
        out.append(stmt("field", f"Work in {lib.FIELDS[ranked[0]['graha']]} suits you most.",
                        f"{gname(ranked[0]['graha'])} has the strongest link to your career houses.", "C§4", "F2", 1, 5.4))
    for k, text in lib.TAGS.items():
        if tags[k] >= 2:
            out.append(stmt(f"tag.{k}", text, f"{tags[k]} separate signs in your chart point to this.", "C§5", "F1",
                            -1 if k == "instability" else 1, 4.2 + 0.5 * tags[k]))
    return out, facts, []


def _money(f: Facts) -> list[dict]:
    s = {h: f.sav(h) for h in (1, 10, 11, 12)}
    if s[11] > s[10] and s[12] < s[11] and s[1] > s[12]:
        return [stmt("savrule", "You are likely to earn more than you spend.", f"Income house {s[11]} points, spending house {s[12]}.", "C§6", "F1", 1, 5.6)]
    if s[12] > s[11]:
        return [stmt("savrule", "Spending can overtake income, so keep a budget.", f"Income house {s[11]} points, spending house {s[12]}.", "C§6", "F1", -1, 5.6)]
    return []


def _meters(dims: dict, words: dict) -> list[dict]:
    out = []
    for k, (label, high, low) in words.items():
        n = dims[k]["score"]
        out.append({"label": label, "score": n, "text": high if n >= 7 else low if n <= 4 else "This is about average for you."})
    return out


def _love(l: dict) -> tuple[list[dict], list[dict], list[dict]]:
    meters = _meters(l["dimensions"], lib.LOVE_DIM)
    out = [stmt(f"dim.{m['label']}", m["text"], f"{m['label']} scores {m['score']} out of 10 in your chart.", "L§6", "F2",
                1 if m["score"] >= 7 else -1, 4 + abs(m["score"] - 5) * 0.5) for m in meters if m["score"] >= 7 or m["score"] <= 3]
    for k, text in lib.LOVE_PATTERN.items():
        n = l["patterns"][k]["count"]
        if n >= 2:
            out.append(stmt(f"pattern.{k}", text, f"{n} separate signs in your chart point to this.", "L§7", "F1", 0, 4 + 0.4 * n))
    return out, [], meters


def _age(hints: list[dict]) -> str:
    """The lean most of the signs share; a tie is not called."""
    votes = [lib.AGE_LEAN[h["graha"]] for h in hints]
    ranked = sorted(set(votes), key=lambda v: -votes.count(v))
    if not ranked or (len(ranked) > 1 and votes.count(ranked[0]) == votes.count(ranked[1])):
        return "mixed"
    return ranked[0]


def _marriage(m: dict) -> tuple[list[dict], list[dict], list[dict]]:
    p, mt = m["portrait"], m["marriage_type"]
    cat, cat_text = lib.CATEGORY[mt["category"]]
    traits = list(dict.fromkeys(t for x in p["themes"] if (t := lib.THEME.get(x["theme"], x["theme"]))))[:5]
    meets = [lib.CHANNEL[c["channel"]] for c in m["meeting"][:2]]
    tempo = m["promise"]["tempo"]
    facts = [{"label": "Timing", "value": lib.TEMPO[tempo][0].upper() + lib.TEMPO[tempo][1:]}, {"label": "Love or arranged", "value": cat},
             {"label": "Partner's nature", "value": ", ".join(traits)}, {"label": "Likely to meet through", "value": " or ".join(meets)}]
    if p["profession_4th"]:
        facts.append({"label": "Partner's work may be in", "value": lib.FIELDS[p["profession_4th"][0]["graha"]]})
    facts.append({"label": "Partner may come from", "value": f"{lib.DISTANCE[p['distance_top']]}, towards the {p['direction_top'].lower()}"})
    age = _age(p["age_hints"])
    facts.append({"label": "Partner's age", "value": lib.AGE[age][0].upper() + lib.AGE[age][1:]})
    if p["interests"]:
        facts.append({"label": "Partner may enjoy", "value": ", ".join(i["interest"] for i in p["interests"][:3])})
    out = [stmt("type", cat_text, f"Love signs {mt['love_score']} out of 10, arranged signs {mt['arranged_score']}.", "M§6", "F1", 0,
                3.0 if mt["category"] == "UNCLEAR" else 5.6),
           stmt("tempo", f"Marriage is likely {lib.TEMPO[tempo]}.", f"{len(m['promise']['delay'])} delaying and {len(m['promise']['early'])} early signs.",
                "M§5", "F1", {"early": 1, "normal": 0, "late": -1}[tempo], 5.4),
           stmt("partner", f"Your partner is likely to be {', '.join(traits[:3])}.", "From your 7th house, its lord and the planet of marriage.", "M§3, M§4", "F1", 0, 5.2),
           stmt("meeting", f"You are likely to meet through {' or '.join(meets)}.", "From where the lord of your 7th house sits and what joins it.", "M§2", "F1", 0, 4.8)]
    if age != "mixed":
        seen = list(dict.fromkeys(h["graha"] for h in p["age_hints"]))
        out.append(stmt("age", f"Your partner may be {lib.AGE[age]}.", f"Planets linked to your 7th house: {', '.join(gname(g) for g in seen)}.", "M§4", "F1", 0, 3.0))
    k = m["kuja_dosham"]
    state = "net" if k["net_dosham"] else "cancelled" if any(v["dosha_sthiti"] for v in k.values() if isinstance(v, dict)) else "none"
    tone, text = lib.KUJA[state]
    out.append(stmt("kuja", text, "Kujudu (Mars) is checked from your lagnam, Moon and Venus.", "R§9", "F6", tone, 5.0 if state == "net" else 2.5))
    return out, facts, _meters(m["married_life"]["dimensions"], lib.MARRIED_DIM)


def factors(area: str, a: Area, f: Facts, karakas: dict, statements: list[dict], net_kuja: bool) -> dict:
    """S Step 12 over F1, F2, F3 and F6: at most one support and one contradiction each."""
    g, sup, con = f.lord(a.house), set(), set()
    h, st = f.house(g), f.strength(g)
    good_houses = LORD_GOOD.get(area, (1, 2, 4, 5, 7, 9, 10, 11))
    points = 28 if area in ("rivals", "change") else f.sav(a.house)
    if (h in good_houses and st >= 2) or "Guruvu" in (*f.occupants(a.house), *f.aspecting(a.house)) or points >= 30:
        sup.add("F1")
    if h not in good_houses or st <= 0 or f.combust(g) or points < 25:
        con.add("F1")
    ks = [f.strength(k) for k in karakas]
    if max(ks) >= 4:
        sup.add("F2")
    if min(ks) <= 0:
        con.add("F2")
    v = f.varga(g, a.varga)
    if v in ("uchcha", "own"):
        sup.add("F3")
    elif v == "neecha":
        con.add("F3")
    if any(s["factor"] == "F6" and s["tone"] > 0 and s["kind"] != "kuja" for s in statements):
        sup.add("F6")
    if area == "marriage" and net_kuja:
        con.add("F6")
    strong = f.state(g) in ("uchcha", "own") or bool(f.P[g].get("vargottamam"))
    e = max(10, min(85, 40 + 8 * len(sup) - 8 * len(con) + (4 if strong else 0)))
    return {"supports": sorted(sup), "contradictions": sorted(con), "strong_lord": strong, "evidence": e}


def band(score: int) -> int:
    return 0 if score >= 70 else 1 if score >= 55 else 2 if score >= 40 else 3


def birth_cap(chart: dict) -> tuple[int, str]:
    """S Step 12 data ceiling. The site does not ask how exact the time is, so 75 is the most."""
    minute, deg = int(chart["input"]["time"].split(":")[1]), chart["lagna"]["lon"] % 30
    cap, note = (60, "The birth time looks rounded, so results are given less weight.") if minute % 15 == 0 else (75, "")
    if deg < 1 or deg > 29:
        cap, note = cap - 15, "Your lagnam is close to a sign edge. A small error in birth time could change these results."
    return cap, note


def read_area(area: str, f: Facts, natal: dict, gender: str | None, adult: bool) -> dict:
    a = AREAS[area]
    karakas = dict(lib.KARAKA[area])
    if area == "marriage" and gender in ("male", "female"):
        karakas = {k: v for k, v in karakas.items() if k == ("Shukrudu" if gender == "male" else "Guruvu")}
    out = _common(area, a, f, karakas) + _yogas(area, f) + combos(area, a.house, f, _edge)
    facts: list[dict] = []
    yogas: list[dict] = []
    meters: list[dict] = []
    if area == "career":
        extra, facts, meters = _career(natal["career"])
    elif area == "love":
        extra, facts, meters = _love(natal["love"])
    elif area == "marriage":
        extra, facts, meters = _marriage(natal["marriage"])
    else:
        extra = _money(f) if area == "money" else []
    if area == "character":
        every = [s for x in AREAS for s in (*_yogas(x, f), *combos(x, AREAS[x].house, f, _edge))]
        yogas = sorted((s for s in every if s["kind"].startswith("yoga.") and s["kind"] != "yoga.Kalasarpa" and (adult or not re.search(lib.ADULT_WORDS, s["text"], re.I))), key=lambda s: -s["weight"])
        # In the list of yogas each line starts with the name; inside its own area the plain sentence is enough.
        yogas = [s if s["text"].startswith("Your chart has") else {**s, "text": f"{s['kind'][5:]} yoga: {s['text']}"} for s in yogas]
        kala = any(s["kind"] == "yoga.Kalasarpa" for s in every)
        star = f.P["Chandrudu"]
        facts = [{"label": "Birth star", "value": f"{star['nakshatra']}, pada {star['pada']}"}, {"label": "Lagnam", "value": rname(f.lag)}, {"label": "Moon sign", "value": rname(f.rasi("Chandrudu"))},
                 {"label": "Kalasarpa", "value": "Present, with little weight" if kala else "Not present"}]
    out += extra
    if not adult:
        out = [s for s in out if not re.search(lib.ADULT_WORDS, s["text"], re.I)
               and not (area == "family" and s["kind"] in ("lord5", "link2-5", "link5-9"))]
    out.sort(key=lambda s: (-s["weight"], s["kind"]))
    seen: set[str] = set()
    out = [s for s in out if not (s["text"] in seen or seen.add(s["text"]))]
    fx = factors(area, a, f, karakas, out, area == "marriage" and natal["marriage"]["kuja_dosham"]["net_dosham"])
    cap, _ = birth_cap(f.chart)
    score = min(fx["evidence"], cap)
    return {"id": area, "title": a.title, "headline": lib.SIGN["lagna"][f.lag] if area == "character" else lib.HEADLINE[area][band(score)], "score": score,
            "band": ("strong", "moderate", "mixed", "light")[band(score)], "factors": {**fx, "cap": cap},
            "facts": facts, "meters": meters, "statements": out, **({"yogas": yogas} if area == "character" else {})}


def top(statements: list[dict], n: int = 3) -> list[dict]:
    """The most telling statements, each from a different kind of fact."""
    out, fams = [], set()
    for s in statements:
        fam = s["kind"].split(".")[0].rstrip("0123456789-")
        if fam not in fams:
            fams.add(fam)
            out.append(s)
        if len(out) == n:
            break
    return out


def moon_sign_count(f: Facts, rasi: str) -> int:
    return (RASIS.index(rasi) - f.rasi("Chandrudu")) % 12 + 1
