"""What the running dasas mean for an area, and its dated periods."""

from __future__ import annotations

import datetime as dt

from jyotish import dasa_phala as dp
from jyotish.dasa_phala import NODES, SIGN_LORD
from jyotish.predictions import library as lib
from jyotish.predictions.areas import AREAS, moon_sign_count
from jyotish.predictions.combos import clean_pairs
from jyotish.predictions.facts import Facts, gname, nth, stmt
from jyotish.predictions.sky import shani_phases, spans

LEVELS = ("light", "good", "strong")
_BAND = {"balamga": 2, "madhyamam": 1, "mixed": 0, "balaheenam": 0}
_NAMES = {"maha": "Main period", "antar": "Sub-period", "pratyantara": "Current phase"}


def touches(f: Facts, g: str) -> list[int]:
    """Houses a dasa lord brings forward (R§10); Rahuvu and Ketuvu act through their sign lord."""
    return sorted({f.house(g), *f.owns(SIGN_LORD[f.rasi(g)] if g in NODES else g)})


def _join(parts: list[str]) -> str:
    return parts[0] if len(parts) == 1 else "; ".join(parts)


def _hits(area: str, f: Facts) -> list[tuple[str, str, dict, list[int]]]:
    """(key, label, period, houses) for each running dasa lord that touches the area; a repeated lord counts once."""
    cur, out = f.chart["vimshottari"].get("current") or {}, []
    for key, label in _NAMES.items():
        p = cur.get(key)
        hit = [h for h in touches(f, p["lord"]) if h in AREAS[area].houses] if p else []
        if hit and not any(o[2]["lord"] == p["lord"] for o in out):
            out.append((key, label, p, hit))
    return out


def _dasa_item(f: Facts, label: str, p: dict, hit: list[int]) -> dict:
    return {"level": label, "lord": gname(p["lord"]), "from": p["start"], "until": p["end"], "why": f.role(p["lord"]),
            "text": f"Brings forward {_join([lib.HOUSE[h] for h in hit])}.", "flavour": lib.FLAVOUR[p["lord"]]}


_SEES = {"Guruvu": (1, 5, 7, 9), "Shani": (1, 3, 7, 10)}
_SHANI_GOOD = (3, 6, 11)


def _sky(area: str, f: Facts, today: str) -> list[dict]:
    """Guruvu and Shani now, when one of them is in the area's houses or looks at them."""
    t0, a, out = dt.date.fromisoformat(today), AREAS[area], []
    for g, sees in _SEES.items():
        at = f.chart["gochara_today"][g]["house_from_lagna"]
        hit = sorted((h for h in {a.house, *a.houses} if (h - at) % 12 + 1 in sees), key=lambda h: (h != a.house, h != at, h))
        if not hit:
            continue
        h = hit[0]
        first, last = next((x, y) for _, x, y in spans(g, t0 - dt.timedelta(days=1200), t0 + dt.timedelta(days=1200)) if x <= t0 <= y)
        out.append({"level": "Transit", "lord": gname(g), "from": first.isoformat(), "until": last.isoformat(), "text": lib.TRANSIT_FOR.get((area, g, h), lib.TRANSIT_ON[g][h]),
                    "tone": "favourable" if h in _SHANI_GOOD or g == "Guruvu" else "mixed",
                    "why": f"{gname(g)} is in your {nth(at)} house, counted from your lagnam{'' if h == at else f', and looks at the {nth(h)} house'} ({lib.HOUSE[h]}). Rule: R§12."})
    return out


def now(area: str, f: Facts, phala: dict | None, today: str) -> dict:
    """How an area stands today: a one-line answer, the running dasas and the slow planets that touch it."""
    x = lib.NOUN[area]
    tones = {} if not phala else {"maha": phala["maha"]["tone"], "antar": phala["antar"]["tone"],
                                  "pratyantara": next((p["tone"] for p in phala["pratyantaras"] if p["current"]), "mixed")}
    hits, sky = _hits(area, f), _sky(area, f, today)
    items = [{**_dasa_item(f, label, p, hit), "tone": tones.get(key, "mixed")} for key, label, p, hit in hits]
    if hits:
        # The sub-period decides most; Guruvu and Shani tip the balance (rules.md §10, §12).
        value = {"favourable": 1, "mixed": 0, "effort": -1}
        score = sum({"maha": 2, "antar": 3, "pratyantara": 1}[key] * value[tones.get(key, "mixed")] for key, *_ in hits)
        score += sum(1 if s["tone"] == "favourable" else -1 for s in sky)
        lead = "favourable" if score >= 2 else "effort" if score <= -2 else "mixed"
    else:
        cur = (f.chart["vimshottari"].get("current") or {}).get("antar")
        if cur:
            focus = _join([lib.HOUSE[h] for h in touches(f, cur["lord"])])
            items.append({"level": "Sub-period", "lord": gname(cur["lord"]), "from": cur["start"], "until": cur["end"], "why": f.role(cur["lord"]),
                          "text": lib.NOW_OTHER.format(focus=focus, x=x)})
        lead = "quiet_good" if any(s["lord"].startswith("Guruvu") for s in sky) else "quiet_slow" if sky else "quiet"
    return {"now": items + sky, "now_lead": lib.NOW_LEAD[lead].format(x=x), "now_tone": lead if hits else None}


def _focus(f: Facts, g: str, note: str) -> dict:
    """The houses as a list and the rest as a note for the page, and both as one text for Ask."""
    focus = [lib.HOUSE[h] for h in touches(f, g)]
    return {"focus": focus, "note": note, "text": f"In focus: {_join(focus)}. {note}"}


def current_period(f: Facts, phala: dict | None) -> dict | None:
    """The "Current period" area: running dasas, the next antar dasa and slow transits."""
    if not phala:
        return None
    v = f.chart["vimshottari"]
    items = [("Main period", phala["maha"]), ("Sub-period", phala["antar"])]
    items += [("Current phase", p) for p in phala["pratyantaras"] if p["current"]]
    later = [p for p in (v.get("antar_dasas_of_current_maha") or []) if p["start"] >= phala["antar"]["end"]]
    maha = phala["maha"]["lord"]
    if not later and v.get("antar_dasas_of_next_maha"):
        later = v["antar_dasas_of_next_maha"][:1]
        maha = later[0]["lord"]
    if later:
        items.append(("Next sub-period", dp._judge(f.chart, later[0], maha, "ad")))
    out = []
    for label, j in items:
        out.append({"level": label, "lord": gname(j["lord"]), "from": j["start"], "until": j["end"], "tone": j["tone"],
                    **_focus(f, j["lord"], f"{lib.TONE_NOW[j['tone']]} {lib.FLAVOUR[j['lord']]}"), "why": f.role(j["lord"])})
    g = f.chart["gochara_today"]
    n, s = moon_sign_count(f, g["Guruvu"]["rasi"]), moon_sign_count(f, g["Shani"]["rasi"])
    transit = [
        stmt("guru", lib.GURU_FROM_MOON[n], f"Guruvu is now in house {n} counted from your birth Moon.", "R§12", "F5", 1 if n in (2, 5, 7, 9, 11) else -1 if n in (8, 12) else 0, 5),
        stmt("shani", lib.SHANI_FROM_MOON[s], f"Shani is now in house {s} counted from your birth Moon.", "R§12", "F5", 1 if s in (3, 6, 11) else -1 if s in (12, 1, 2, 4, 8) else 0, 5),
    ]
    r = moon_sign_count(f, g["Rahuvu"]["rasi"])
    transit.append(stmt("rahu", lib.RAHU_FROM_MOON[r], f"Rahuvu is now in house {r} counted from your birth Moon.", "R§12", "F5", 1 if r in (3, 6, 11) else 0, 4))
    return {"id": "now", "title": "Current period", "headline": lib.TONE_NOW[phala["antar"]["tone"]], "now": out, "statements": _joint(f) + _yoga_now(f, phala) + transit}


_GOOD_FROM_MOON = {"Guruvu": (2, 5, 7, 9, 11), "Shani": (3, 6, 11)}
_FROM_MOON = {"Guruvu": lib.GURU_FROM_MOON, "Shani": lib.SHANI_FROM_MOON}


def _joint(f: Facts) -> list[dict]:
    """Guruvu and Shani on the same house of the birth chart (rules.md §12): the two houses that matter most."""
    g = f.chart["gochara_today"]
    at = {n: g[n]["house_from_lagna"] for n in ("Guruvu", "Shani")}
    both = [h for h in range(1, 13) if all((h - at[n]) % 12 + 1 in _SEES[n] for n in at)]
    both.sort(key=lambda h: (h not in at.values(), h not in (10, 7, 5, 9, 4, 11, 2, 1), h))
    return [stmt(f"joint{h}", lib.JOINT.format(h=nth(h), x=lib.HOUSE[h]), f"Counted from your lagnam, Guruvu is in the {nth(at['Guruvu'])} house and Shani in the {nth(at['Shani'])}.",
                 "R§12", "F5", 1, 6) for h in both[:2]]


def _yoga_now(f: Facts, phala: dict) -> list[dict]:
    """A Raja or Dhana yoga gives its results in the dasas of the grahas that make it (rules.md §9)."""
    out: list[dict] = []
    for label, j in (("sub-period", phala["antar"]), ("main period", phala["maha"])):
        for name in ("Raja", "Dhana"):
            pair = next((p for p in clean_pairs(f, name) if j["lord"] in p), None)
            if pair and not any(o["kind"] == f"yoganow.{name}" for o in out):
                out.append(stmt(f"yoganow.{name}", lib.YOGA_NOW.format(g=gname(j["lord"]), y=name), f"{gname(pair[0])} and {gname(pair[1])} make this yoga, and the {label} of {gname(j['lord'])} is running.",
                                "R§9", "F4", 1, 5.5))
    return out


def _my(d: dt.date) -> str:
    return f"{d:%b %Y}"


def _phase(k: str, a: dt.date, b: dt.date) -> dict:
    return {"level": "Saturn phase", "lord": lib.SHANI_PHASE[k][0], "from": a.isoformat(), "until": b.isoformat(), "text": lib.SHANI_PHASE[k][1],
            "why": f"Shani is in house {_HOUSES[k]} from your birth Moon. Rule: R§12."}


_HOUSES = {"elinati": "12, 1 or 2", "ardhashtama": "4", "ashtama": "8"}


def ahead(f: Facts, born: str, today: str) -> dict:
    """Later life stages (main periods), Shani's phases from the Moon, and the next moves of Guruvu and Shani."""
    t0, moon = dt.date.fromisoformat(today), f.rasi("Chandrudu")
    v = f.chart["vimshottari"]
    maha = (v.get("current") or {}).get("maha")
    later = []
    for p in [m for m in v["maha_dasas"] if maha and m["start"] >= maha["end"]][:2]:
        j = dp._judge(f.chart, p, None, "ad")
        later.append({"level": "Life stage", "lord": gname(p["lord"]), "from": p["start"], "until": p["end"], "tone": j["tone"], "why": f.role(p["lord"]),
                      "text": f"{lib.STAGE[p['lord']]} In focus: {_join([lib.HOUSE[h] for h in touches(f, p['lord'])])}. {lib.TONE_NOW[j['tone']].replace('This period', 'It')}"})
    found = shani_phases(moon, t0, t0 + dt.timedelta(days=30 * 365))
    before = [p for p in shani_phases(moon, dt.date.fromisoformat(born), t0) if p[2] < t0]
    sade = next(((a, b) for k, a, b in found if k == "elinati"), None)
    fact = "Not in the next 30 years" if not sade else f"Running now, until {_my(sade[1])}" if sade[0] <= t0 else f"Not running now. Next: {_my(sade[0])} to {_my(sade[1])}"
    moves = []
    for g, days in (("Guruvu", 800), ("Shani", 1800)):
        for sign, a, b in [s for s in spans(g, t0, t0 + dt.timedelta(days=days))[1:-1] if (s[2] - s[1]).days >= 60][:2 if g == "Guruvu" else 1]:
            moves.append(_move(g, (sign - moon) % 12 + 1, a, b, False))
    return {"later": later, "phases": [_phase(*p) for p in found[:4]], "past_phases": [_phase(*p) for p in before[-6:]], "moves": sorted(moves, key=lambda m: m["from"]), "facts": [{"label": "Sade Sati", "value": fact}]}


def _move(g: str, n: int, a: dt.date, b: dt.date, past: bool) -> dict:
    good = n in _GOOD_FROM_MOON[g]
    text = (lib.PAST_TRANSIT.format(g=gname(g), n=n, tone="a supportive position for" if good else "a position that asks for patience with", x=lib.HOUSE[n]) if past
            else _FROM_MOON[g][n].replace(" now", ""))
    return {"level": "Transit", "lord": gname(g), "from": a.isoformat(), "until": b.isoformat(), "text": text, "why": f"{gname(g)} is in house {n} counted from your birth Moon. Rule: R§12."}


def moves_in(f: Facts, start: dt.date, end: dt.date, past: bool) -> list[dict]:
    """Where Guruvu and Shani are during a time the person asked about; brief turn-backs are left out."""
    moon, out = f.rasi("Chandrudu"), []
    for g in ("Guruvu", "Shani"):
        sky = spans(g, start - dt.timedelta(days=1200), end + dt.timedelta(days=1200))
        out += [_move(g, (s - moon) % 12 + 1, a, b, past) for s, a, b in sky if a <= end and b >= start and (b - a).days >= 60]
    return out[:7]


def then(area: str, charts: list[Facts], start: str, end: str, today: str) -> list[dict]:
    """The dasas running at another time: those that touch the area, or all of them for "Current period".

    Phases are listed only when the time is short enough for ``charts`` to cover all of them.
    """
    days = (dt.date.fromisoformat(end) - dt.date.fromisoformat(start)).days
    out: list[dict] = []
    for f in charts:
        if area == "now":
            r = current_period(f, dp.dasa_phala(f.chart))
            items = [n for n in (r or {"now": []})["now"] if n["level"] in ("Main period", "Sub-period")]
            phala = dp.dasa_phala(f.chart) or {"pratyantaras": []}
            for p in phala["pratyantaras"]:
                if p["start"] <= end and p["end"] >= start:
                    items.append({"level": "Phase", "lord": gname(p["lord"]), "from": p["start"], "until": p["end"], "tone": p["tone"],
                                  **_focus(f, p["lord"], lib.TONE_NOW[p["tone"]]), "why": f.role(p["lord"])})
        else:
            items = [{**_dasa_item(f, "Phase" if key == "pratyantara" else label, p, hit), "flavour": ""} for key, label, p, hit in _hits(area, f)]
        for n in items:
            if n["from"] <= end and n["until"] >= start and not any((o["level"], o["lord"], o["from"]) == (n["level"], n["lord"], n["from"]) for o in out):
                out.append(n)
    if days > (400 if area == "now" else 45):
        out = [n for n in out if n["level"] != "Phase"]
    def was(text: str) -> str:
        return text.replace("This period is", "That period was").replace("This period asks", "That period asked").replace("Brings forward", "Brought forward")

    # A dasa that started in the past but is still running keeps the present tense.
    out = [{**n, **{k: was(n[k]) for k in ("text", "note") if k in n}} if n["until"] < today else n for n in out]
    order = ("Main period", "Sub-period", "Phase")
    return sorted(out, key=lambda n: (order.index(n["level"]), n["from"]))


def _why(f: Facts, chain: str) -> str:
    md, ad, pd = chain.split("-")
    return f"Dasa: {gname(md)}, {gname(ad)}, {gname(pd)}. {f.role(pd)}"


def _entry(event: str, level: int, start: str, end: str, peak: str | None, chain: str) -> dict:
    return {"events": [event], "level": level, "from": start, "to": end, "peak": peak, "chain": chain}


def _word(f: Facts, e: dict, past: bool = False) -> dict:
    pd = e["chain"].split("-")[2]
    if e["events"] == ["care"]:
        label, text = "Go carefully at work", lib.CARE_WORK
    else:
        words = {**lib.EVENT, "breakup": lib.STRAIN}
        label = " · ".join(words[x][0] for x in e["events"])
        text = (lib.PAST_TEXT if past else lib.PERIOD_TEXT).format(
            what="; ".join(words[x][1] for x in e["events"]), focus="; ".join(lib.HOUSE[h] for h in touches(f, pd)))
    flavour = "" if past else f" {lib.FLAVOUR[pd]}"
    return {"events": e["events"], "label": label, "level": LEVELS[e["level"]], "from": e["from"], "to": e["to"], "peak": e["peak"],
            "care": e["events"][0] in ("care", "breakup", *lib.CARE_EVENTS), "text": text + flavour, "why": _why(f, e["chain"])}


def _ceiling(score: int) -> int:
    """A period never gets more support than the birth chart gives (R§13)."""
    return 2 if score >= 70 else 1 if score >= 55 else 0


def _window(event: str, w: dict, ceiling: int) -> dict:
    peak = w["peak"].split(" -> ")[0]
    chain = next((c["dasa"] for c in w["dasa_chains"] if c["from"] <= peak <= c["to"]), w["dasa_chains"][0]["dasa"])
    level = min(ceiling, _BAND[w["band"]]) - ("contradiction" in (w.get("f4_hint"), w.get("f5_hint")))
    return _entry(event, max(0, level), w["from"], w["to"], peak, chain)


def _lighter(event: str, ev: dict, start: str) -> list[dict]:
    """The two best pratyantaras, used when no period passes the skill's threshold."""
    if ev["windows"] or not isinstance(ev.get("pd_table"), list):
        return []
    best = sorted((p for p in ev["pd_table"] if p["to"] > start), key=lambda p: (-p["combined"], p["from"]))[:2]
    return [_entry(event, 0, max(p["from"], start), p["to"], None, p["dasa"]) for p in best]


def dated(f: Facts, raw: dict, score: int, today: str, adult: bool) -> list[dict]:
    """Coming periods for an area. Events that share dates are joined."""
    out: list[dict] = []
    for event, ev in raw["events"].items():
        if event not in lib.EVENT or (event == "children" and not adult):
            continue  # break-up periods are left out on purpose
        found = [_window(event, w, _ceiling(score)) for w in sorted(ev["windows"], key=lambda w: -w["mean"])[:3]]
        for e in found or _lighter(event, ev, today):
            same = next((o for o in out if (o["from"], o["to"], o["chain"]) == (e["from"], e["to"], e["chain"])), None)
            if same:
                same["events"].append(event)
                same["level"] = min(same["level"], e["level"])
            else:
                out.append(e)
    out += [_entry("care", 0, w["from"], w["to"], None, w["dasa_chains"][0]["dasa"]) for w in raw["care"][:2]]
    return [_word(f, e) for e in sorted(out, key=lambda p: (p["from"], p["events"]))]


# ------------------------------------------------------------------ a question about one time, past or coming
def birthday(birth: str, age: int) -> dt.date:
    b = dt.date.fromisoformat(birth)
    try:
        return b.replace(year=b.year + age)
    except ValueError:  # 29 February
        return dt.date(b.year + age, 3, 1)


def blocks(today: str, years: int, start: dt.date, end: dt.date, earliest: dt.date) -> list[tuple[dt.date, float]]:
    """Fixed scan blocks counted from today that cover start..end, as (first day, years).

    The skills compare each day with the rest of its scan, so the block must not depend on how the question
    is put: "2021" and "June 2021" get the same periods, and block 0 is the usual coming-periods scan.
    """
    t0, size = dt.date.fromisoformat(today), int(365.25 * years)
    out = []
    for k in range((start - t0).days // size, (end - t0).days // size + 1):
        first = t0 + dt.timedelta(days=k * size)
        last = first + dt.timedelta(days=size)
        first = max(first, earliest)
        if (last - first).days >= 60:
            out.append((first, years if first == last - dt.timedelta(days=size) else (last - first).days / 365.25))
    return out


def asked(f: Facts, raws: list[tuple[str, dict]], score: int, start: str, end: str, past: bool, adult: bool) -> list[dict]:
    """For each event: is the time asked about marked, and if not, which marked periods are nearest?"""
    out = []
    names = [e for e in raws[0][1]["events"] if (e in lib.EVENT or (e == "breakup" and past)) and (e != "children" or adult)]
    for event in names:
        marked, light = [], []
        for first, raw in raws:
            ev = raw["events"][event]
            marked += [_window(event, w, _ceiling(score)) for w in ev["windows"]]
            light += _lighter(event, ev, first)

        def hits(items: list[dict]) -> list[dict]:
            return [e for e in items if e["from"] <= end and e["to"] >= start]

        def gap(e: dict) -> int:
            days = dt.date.fromisoformat
            return max((days(e["from"]) - days(end)).days, (days(start) - days(e["to"])).days)

        mark = "marked" if hits(marked) else "light" if hits(light) else "none"
        near = [] if mark == "marked" else sorted(marked, key=lambda e: (gap(e), e["from"]))[:2]
        label = lib.STRAIN[0] if event == "breakup" else lib.EVENT[event][0]
        out.append({"event": event, "label": label, "mark": mark, "periods": [_word(f, e, past) for e in hits(marked) or hits(light)],
                    "nearest": [_word(f, e, past) for e in sorted(near, key=lambda e: e["from"])]})
    return out


def age_on(birth: str, today: dt.date) -> int:
    b = dt.date.fromisoformat(birth)
    return today.year - b.year - ((today.month, today.day) < (b.month, b.day))
