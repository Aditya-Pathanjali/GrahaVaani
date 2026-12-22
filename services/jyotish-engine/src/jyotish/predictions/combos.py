"""Combinations of several chart facts (decision D33): grahas together, yogas, exchanges, crowded houses, two-view checks.

Conditions follow rules.md §9 where it lists the yoga. Sunapha, Anapha, Durudhara, Vesi, Vosi, Ubhayachari, Amala,
Saraswati and Lakshmi are OUR ADDITION, with the usual Phaladeepika conditions.
"""

from __future__ import annotations

from itertools import combinations

from jyotish.dasa_phala import NODES, SIGN_LORD
from jyotish.predictions import library as lib
from jyotish.predictions.facts import GRAHAS, Facts, gname, nth, rname, stmt

STARRY = ("Kujudu", "Budhudu", "Guruvu", "Shukrudu", "Shani")  # neither luminary nor node
GOOD = ("Guruvu", "Shukrudu", "Budhudu")
BAD = ("Kujudu", "Shani", "Rahuvu", "Ketuvu")
NUMBER = {3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven"}


def _pressed(f: Facts, g: str) -> bool:
    """rules.md §9: judge a yoga by dignity, combustion and 6/8/12 placement. Most charts have some Raja yoga; few have a clean one."""
    return f.combust(g) or f.strength(g) < 2 or f.house(g) in (6, 8, 12)


def _from(f: Facts, g: str, ref: str) -> int:
    return (f.rasi(g) - f.rasi(ref)) % 12 + 1


def pair_yoga(f: Facts, name: str) -> list[tuple[str, str]]:
    """Graha pairs that make a Raja or Dhana yoga, from compute_chart's own list."""
    return [tuple(y["grahas"]) for y in f.chart.get("yogas_raw", []) if y["yoga"].startswith(f"{name} yoga")]


def clean_pairs(f: Facts, name: str) -> list[tuple[str, str]]:
    return [p for p in pair_yoga(f, name) if not any(_pressed(f, g) for g in p)]


def more_yogas(f: Facts) -> dict[str, str]:
    """name -> why, for the yogas worded in library_combos.MORE."""
    out: dict[str, str] = {}
    for name in ("Raja", "Dhana"):
        pairs = pair_yoga(f, name)
        if pairs:
            clean = clean_pairs(f, name)
            a, b = (clean or pairs)[0]
            how = f.link(a, b) or "connected"
            out[name if clean else f"{name} weak"] = f"{f.role(a)} {f.role(b)} They are linked: {how}."
    near = {k: [g for g in STARRY if _from(f, g, "Chandrudu") == n] for k, n in (("after", 2), ("before", 12))}
    said = ", ".join(gname(g) for g in near["after"] + near["before"])
    if near["after"] and near["before"]:
        out["Durudhara"] = f"{said} are on both sides of your Moon."
    elif near["after"]:
        out["Sunapha"] = f"{said} in the sign after your Moon."
    elif near["before"]:
        out["Anapha"] = f"{said} in the sign before your Moon."
    sun = {k: [g for g in STARRY if _from(f, g, "Ravi") == n] for k, n in (("after", 2), ("before", 12))}
    said = ", ".join(gname(g) for g in sun["after"] + sun["before"])
    if sun["after"] and sun["before"]:
        out["Ubhayachari"] = f"{said} are on both sides of the Sun."
    elif sun["after"]:
        out["Vesi"] = f"{said} in the sign after the Sun."
    elif sun["before"]:
        out["Vosi"] = f"{said} in the sign before the Sun."
    if {_from(f, g, "Chandrudu") for g in GOOD} <= {6, 7, 8}:
        out["Adhi"] = "Guruvu, Shukrudu (Venus) and Budhudu (Mercury) are in the 6th, 7th or 8th sign from your Moon."
    for ref, tenth in (("lagnam", f.sign(10)), ("Moon", (f.rasi("Chandrudu") + 9) % 12)):
        there = [g for g in GRAHAS if f.rasi(g) == tenth]
        if any(g in GOOD for g in there) and not any(g in (*BAD, "Ravi") for g in there):
            out["Amala"] = f"Only helpful planets ({', '.join(gname(g) for g in there)}) are in the 10th sign from your {ref}."
            break
    if all(f.house(g) in (1, 2, 4, 5, 7, 9, 10) for g in GOOD) and f.state("Guruvu") in ("uchcha", "own", "friend") and not f.combust("Guruvu"):
        out["Saraswati"] = "Guruvu, Shukrudu (Venus) and Budhudu (Mercury) are all in helpful houses, and Guruvu is well placed."
    ninth = f.lord(9)
    if f.state(ninth) in ("uchcha", "own") and f.house(ninth) in (1, 4, 5, 7, 9, 10) and f.strength(f.lord(1)) >= 3:
        out["Lakshmi"] = f"{f.role(ninth)} The lord of your lagnam is strong too."
    if any(y["yoga"].startswith("Kalasarpa") for y in f.chart.get("yogas_raw", [])):
        out["Kalasarpa"] = "All seven planets are on one side of the Rahuvu-Ketuvu line."
    return out


def swaps(f: Facts) -> list[tuple[int, int, str, str]]:
    """Exchanges of signs, as (house, house, graha, graha). rules.md §9 Parivartana."""
    seven = [g for g in GRAHAS if g not in NODES]
    return [(*sorted((f.house(a), f.house(b))), a, b) for a, b in combinations(seven, 2)
            if SIGN_LORD[f.rasi(a)] == b and SIGN_LORD[f.rasi(b)] == a]


def combos(area: str, house: int, f: Facts, edge) -> list[dict]:
    out = []
    for a, b in combinations(GRAHAS, 2):
        hit = lib.PAIR.get((a, b))
        if hit and hit[0] == area and f.house(a) == f.house(b):
            gap = abs(f.P[a]["lon"] - f.P[b]["lon"])
            close = gap <= 6
            out.append(stmt(f"pair.{a}-{b}", hit[2], f"{gname(a)} and {gname(b)} are together in your {nth(f.house(a))} house, {rname(f.rasi(a))}"
                            f"{f', only {gap:.0f} degrees apart' if close else ''}.", "R§7, R§9", "F2", hit[1], 4.9 + (0.9 if close else 0) + (edge(f, a) + edge(f, b)) * 0.2))
    for (x, y), (tone, text) in lib.LINK_CARE.get(area, {}).items():
        gx, gy = f.lord(x), f.lord(y)
        how = f.link(gx, gy)
        if how:
            out.append(stmt(f"tie{x}-{y}", text, f"{gname(gx)} (lord of your {nth(x)} house) and {gname(gy)} (lord of your {nth(y)} house): {how}.",
                            "R§9", "F1", tone, 5.0 + (edge(f, gx) + edge(f, gy)) * 0.2))
        elif gx == gy and house in (x, y):
            out.append(stmt(f"tie{x}-{y}", text, f"{gname(gx)} rules both your {nth(x)} and {nth(y)} houses.", "R§5", "F1", tone, 3.7 + edge(f, gx) * 0.3))
    for name, why in more_yogas(f).items():
        to, tone, weight, text = lib.MORE[name]
        if to == area:
            out.append(stmt(f"yoga.{name}", text, why, "R§9" if name.split()[0] in ("Raja", "Dhana", "Adhi", "Kalasarpa") else "Classical yoga (Phaladeepika)", "F6" if weight >= 5.5 else "F2", tone, weight))
    for x, y, a, b in swaps(f):
        kind = "dainya" if {x, y} & {6, 8, 12} else "khala" if 3 in (x, y) else "maha"
        if area in (lib.SWAP_AREA[x], lib.SWAP_AREA[y]):
            tone, text = lib.SWAP[kind]
            out.append(stmt(f"swap{x}-{y}", text.format(a=nth(x), b=nth(y), x=lib.HOUSE[x], y=lib.HOUSE[y]),
                            f"{gname(a)} and {gname(b)} sit in each other's signs (Parivartana).", "R§9", "F6", tone, 6.3))
    for h, (to, text) in lib.CROWD.items():
        n = len(f.occupants(h))
        if to == area and n >= 3:
            out.append(stmt(f"crowd{h}", text.format(n=NUMBER.get(n, "Many")), f"In your {nth(h)} house: {', '.join(gname(g) for g in f.occupants(h))}.", "R§8", "F1", 0, 3.6 + n * 0.6))
    if area == "character":
        seven = [f.rasi(g) for g in GRAHAS if g not in NODES]
        for key, table, size, label in (("element", lib.ELEMENT, 4, "element"), ("quality", lib.QUALITY, 3, "kind of sign")):
            best = max(range(size), key=lambda k: sum(s % size == k for s in seven))
            n = sum(s % size == best for s in seven)
            if n >= 4:
                out.append(stmt(key, table[best], f"{n} of your 7 planets share the same {label}.", "C§4 (sign element and quality)", "F1", 0, 2.6 + n * 0.35))
    main, noun = f.lord(house), lib.NOUN[area]
    if f.P[main].get("vargottamam"):
        out.append(stmt("stable", lib.STABLE.format(x=noun), f"{gname(main)}, lord of your {nth(house)} house, is in {rname(f.rasi(main))} in both charts (Vargottama).", "R§11", "F3", 1, 4.8))
    moon = SIGN_LORD[(f.rasi("Chandrudu") + house - 1) % 12]
    if moon != main:
        s = [f.strength(g) for g in (main, moon)]
        tone = 1 if min(s) >= 4 else -1 if max(s) <= 0 else 0
        if tone:
            out.append(stmt("twoviews", lib.BOTH_WAYS[tone].format(x=noun), f"{f.role(main)} Counted from the Moon, the {nth(house)} house belongs to {gname(moon)}, which is {'strong' if tone > 0 else 'weak'} too.",
                            "R§13", "F1", tone, 4.0))
    return out
