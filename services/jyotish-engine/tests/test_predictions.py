"""Predictions (decision D31). Synthetic charts only."""

from __future__ import annotations

import datetime as dt
import re

import pytest
from fastapi.testclient import TestClient

from jyotish.api.app import app
from jyotish.dasa_phala import NODES
from jyotish.predictions import build, scripts
from jyotish.predictions import library as lib
from jyotish.predictions.areas import AREAS, Facts, top
from jyotish.predictions.facts import GRAHAS
from jyotish.predictions.periods import LEVELS
from jyotish.runner import EngineRunError, run_script

client = TestClient(app)
A = {"date": "1999-07-23", "time": "11:08:00", "zone": "Asia/Kolkata", "lat": 16.5062, "lon": 80.648, "today": "2026-12-22", "gender": "male"}
B = {"date": "2000-02-11", "time": "17:52:00", "zone": "Asia/Kolkata", "lat": 17.385, "lon": 78.4867, "today": "2026-12-22", "gender": "female"}
BIRTH = {"date": A["date"], "time": A["time"], "tz_hours": 5.5, "lat": A["lat"], "lon": A["lon"], "today": A["today"], "node": "mean"}
BANNED = re.compile(r"\b(death|die|dies|dying|fatal|longevity|lifespan|divorce|(?-i:cancer)|diabetes|tumou?r|disease|accident|curse|doom|gemstone|"
                    r"infertil\w*|childless|affair|cheat\w*|caste|fair skin|dark skin|guarantee\w*|definitely|will die|widow\w*)\b", re.I)


def _strings(o):
    if isinstance(o, dict):
        for v in o.values():
            yield from _strings(v)
    elif isinstance(o, (list, tuple)):
        for v in o:
            yield from _strings(v)
    elif isinstance(o, str):
        yield o


@pytest.fixture(scope="module")
def page_a() -> dict:
    return client.post("/v1/predictions", json=A).json()


@pytest.fixture(scope="module")
def page_b() -> dict:
    return client.post("/v1/predictions", json=B).json()


# ---------------------------------------------------------------- the library
def test_library_is_complete() -> None:
    for table in lib.LORD.values():
        assert sorted(table) == list(range(1, 13))
    for table in (*lib.IN.values(), lib.ASPECT, lib.STAR_LORD, lib.FLAVOUR, lib.FIELDS):
        assert sorted(table) == sorted(GRAHAS)
    for signs in lib.SIGN.values():
        assert len(signs) == len(set(signs)) == 12
    for table in (lib.HOUSE, lib.GURU_FROM_MOON, lib.SHANI_FROM_MOON):
        assert sorted(table) == list(range(1, 13))
    for a in AREAS.values():
        assert all(t in lib.LORD for t, _ in a.lords) and all(t in lib.IN for t, _ in a.inside)
    assert set(lib.HEADLINE) == set(AREAS) - {"character"}


def test_library_has_no_banned_words() -> None:
    texts = [s for k, v in vars(lib).items() if not k.startswith("__") and isinstance(v, (dict, str, tuple)) for s in _strings(v)]
    assert len(texts) > 500
    assert [t for t in texts if BANNED.search(t)] == []


def test_library_covers_every_script_value() -> None:
    """The scripts' own vocabularies, so nothing they return is missing on the page."""
    src = (scripts.SKILLS_DIR / "marriage/scripts/marriage_engine.py").read_text(encoding="utf-8")
    labels = src[src.index("CATEGORY_LABEL = {"):]
    assert set(re.findall(r'^    "([A-Z_]+)":', labels[:labels.index("}")], re.M)) == set(lib.CATEGORY)
    meet = src[src.index("MEET_HOUSE = {"):src.index("EVENTS = {")]
    assert set(re.findall(r'"([a-z_]+)":', meet)) == set(lib.CHANNEL)
    ages = src[src.index("AGE_HINT = {"):src.index("MEET_HOUSE = {")]
    assert set(re.findall(r'"(\w+)": "', ages)) == set(lib.AGE_LEAN)
    assert [w for w in re.findall(r'"([^"]+)"', src[src.index("SIGN_INTERESTS = ["):src.index("def interests")].split("\n}")[0]) if BANNED.search(w)] == []
    dist = src[src.index("DIST_Q = {"):src.index("AGE_HINT = {")]
    assert set(re.findall(r': "([^"]+)"', dist)) | set(re.findall(r'ds\["([^"]+)"\]', src)) == set(lib.DISTANCE)


# ---------------------------------------------------------------- the overview
def test_overview_shape(page_a: dict) -> None:
    assert [a["id"] for a in page_a["areas"]] == ["now", *AREAS]
    assert "not always true" in page_a["notice"] and "check" in page_a["notice"]
    for a in page_a["areas"]:
        assert not a.get("unavailable"), a["id"]
        assert a["headline"] and a["statements"]
        for s in a["statements"]:
            assert s["text"] and s["why"] and s["rule"] and s["tone"] in (-1, 0, 1)
            assert "weight" not in s and "{" not in s["text"]


def test_two_people_get_different_pages(page_a: dict, page_b: dict) -> None:
    for a, b in zip(page_a["areas"][1:], page_b["areas"][1:]):
        assert {s["text"] for s in a["statements"]} != {s["text"] for s in b["statements"]}, a["id"]


def test_same_person_same_day_same_page(page_a: dict) -> None:
    assert client.post("/v1/predictions", json=A).json() == page_a


def test_a_later_day_changes_the_period_but_not_the_nature(page_a: dict) -> None:
    later = client.post("/v1/predictions", json={**A, "today": "2030-06-01"}).json()
    by = {a["id"]: a for a in later["areas"]}
    for a in page_a["areas"]:
        if a["id"] == "now":
            assert by["now"]["now"] != a["now"]
        else:
            assert by[a["id"]]["statements"] == a["statements"] and by[a["id"]]["score"] == a["score"]


def test_hand_checked_chart_a(page_a: dict) -> None:
    """Kanya lagna: Budhudu (1st and 10th lord) in 11, combust; Shani (5th lord) neecha in 8, cancelled."""
    career = next(a for a in page_a["areas"] if a["id"] == "career")
    assert career["statements"][0]["text"].startswith(lib.LORD["career10"][11])
    love = build.detail("love", BIRTH, "male")["area"]
    assert any(s["text"].startswith(lib.LORD["love5"][8]) for s in love["statements"])
    assert any(s["text"] == lib.IN["love5"]["Ketuvu"] for s in love["statements"])


def test_one_failed_area_does_not_break_the_page(monkeypatch: pytest.MonkeyPatch) -> None:
    real = build.read_area
    monkeypatch.setattr(build, "read_area", lambda area, *a: (_ for _ in ()).throw(KeyError("x")) if area == "home" else real(area, *a))
    areas = {a["id"]: a for a in client.post("/v1/predictions", json=A).json()["areas"]}
    assert areas["home"] == {"id": "home", "title": "Home and property", "unavailable": True}
    assert areas["career"]["statements"]


# ---------------------------------------------------------------- details and dates
@pytest.mark.parametrize("area", [a for a in AREAS if a != "character"])
def test_detail(area: str) -> None:
    d = client.post(f"/v1/predictions/{area}", json=B).json()
    r, f = d["area"], d["area"]["factors"]
    e = 40 + 8 * len(f["supports"]) - 8 * len(f["contradictions"]) + 4 * f["strong_lord"]
    assert f["evidence"] == max(10, min(85, e)) and r["score"] == min(f["evidence"], f["cap"])
    assert top(r["statements"]) and not d["periods_failed"] and d["periods"]
    ceiling = 2 if r["score"] >= 70 else 1 if r["score"] >= 55 else 0
    for p in d["periods"]:
        assert p["to"] >= p["from"] >= B["today"] and LEVELS.index(p["level"]) <= ceiling
        assert p["text"] and p["why"].startswith("Dasa: ")
    keys = [(p["from"], p["to"], p["label"]) for p in d["periods"]]
    assert keys == sorted(set(keys), key=lambda k: k[0]) or len(keys) == len(set(keys))
    assert [t for t in _strings(d) if BANNED.search(t)] == []


def test_break_up_and_intimacy_are_left_out() -> None:
    d = client.post("/v1/predictions/love", json=B).json()
    text = " ".join(_strings(d)).lower()
    assert "breakup" not in text and "break-up" not in text and "intima" not in text and "physical" not in text


def test_marriage_uses_the_gender_given_and_works_without() -> None:
    kinds = {}
    for g in ("male", "female", None):
        d = client.post("/v1/predictions/marriage", json={**B, "gender": g}).json()
        kinds[g] = {s["kind"] for s in d["area"]["statements"]}
    assert "karaka.Guruvu" not in kinds["male"] and "karaka.Shukrudu" not in kinds["female"] and kinds[None]


# ---------------------------------------------------------------- age
MINOR = {**A, "date": "2015-07-23"}


def test_under_18_hides_adult_areas() -> None:
    page = client.post("/v1/predictions", json=MINOR).json()
    assert page["adult"] is False and not {"love", "marriage"} & {a["id"] for a in page["areas"]}
    for a in page["areas"]:
        assert not [s for s in a["statements"] if a["id"] != "now" and re.search(lib.ADULT_WORDS, s["text"], re.I)]
    for area in ("love", "marriage"):
        assert client.post(f"/v1/predictions/{area}", json=MINOR).status_code == 403
    assert client.post("/v1/predictions/career", json=MINOR).json()["periods"] == []
    fam = client.post("/v1/predictions/family", json=MINOR).json()
    assert not any("children" in p["events"] for p in fam["periods"])


def test_a_false_future_date_does_not_unlock_adult_areas() -> None:
    born = (dt.date.today() - dt.timedelta(days=16 * 365)).isoformat()
    req = {**A, "date": born, "today": (dt.date.today() + dt.timedelta(days=5 * 365)).isoformat()}
    assert client.post("/v1/predictions/love", json=req).status_code == 403


# ---------------------------------------------------------------- the career timing worker
def _vendor_job(birth: dict) -> dict:
    argv = [*scripts.chart_argv(**birth), "--from", birth["today"]]
    return run_script(scripts._engine("career"), ["timing", "--event", "job", "--years", "4", *argv])


def test_worker_matches_the_vendor_script() -> None:
    ours = scripts.timing("career", BIRTH, None)
    theirs = _vendor_job(BIRTH)
    assert ours["events"]["job"] == theirs["events"]["job"]
    assert ours["care"] == theirs["jagratta_windows"]


def test_worker_survives_the_vendor_crash() -> None:
    """engine-discrepancies.md #1: the vendor script fails on any chart with a caution period."""
    for year in range(1970, 2000):
        birth = {**BIRTH, "date": f"{year}-03-14"}
        ours = scripts.timing("career", birth, None)
        if ours["care"]:
            with pytest.raises(EngineRunError):
                _vendor_job(birth)
            assert set(ours["events"]) == {"job", "promotion", "change", "business", "foreign", "govt"}
            return
    pytest.fail("no chart with a caution period found")


def test_node_links_go_through_the_sign_lord() -> None:
    from jyotish.predictions.periods import touches
    n = scripts.natal(BIRTH, None, False)
    f = Facts(n["chart"], n["career"])
    for g in NODES:
        assert f.house(g) in touches(f, g)


# ---------------------------------------------------------------- one time, past or coming (decision D32)
def _ask(area: str, start: str, end: str, **more) -> dict:
    return client.post(f"/v1/predictions/{area}", json={**A, "when_from": start, "when_to": end, **more}).json()


def test_no_time_asked_means_no_past_shown() -> None:
    d = client.post("/v1/predictions/career", json=A).json()
    assert d["asked"] is None and all(p["to"] >= A["today"] for p in d["periods"])


@pytest.mark.parametrize("area", ["career", "love", "marriage", "travel"])
def test_a_past_time_is_answered_yes_or_no(area: str) -> None:
    d = _ask(area, "2022-01-01", "2022-12-31")
    a = d["asked"]
    assert a["past"] and not a["too_young"] and not a["failed"] and d["periods"] == [] and a["events"]
    for e in a["events"]:
        assert (e["mark"] == "none") == (not e["periods"])
        for p in e["periods"]:
            assert p["from"] <= "2022-12-31" and p["to"] >= "2022-01-01" and "may have brought" in p["text"]
        for p in e["nearest"]:
            assert p["to"] < "2022-01-01" or p["from"] > "2022-12-31"
    assert [t for t in _strings(d) if BANNED.search(t)] == []


def test_the_answer_does_not_depend_on_how_the_time_is_put() -> None:
    """A month inside a year gets the same periods as the year (fixed scan blocks)."""
    year = {e["event"]: {(p["from"], p["to"]) for p in e["periods"]} for e in _ask("love", "2022-01-01", "2022-12-31")["asked"]["events"] if e["mark"] == "marked"}
    month = _ask("love", "2022-04-01", "2022-04-30")["asked"]["events"]
    hit = [(e["event"], (p["from"], p["to"])) for e in month if e["mark"] == "marked" for p in e["periods"]]
    assert hit and all(p in year[name] for name, p in hit)


def test_a_coming_time_agrees_with_the_coming_periods() -> None:
    for p in client.post("/v1/predictions/marriage", json=A).json()["periods"]:
        events = {e["event"]: e for e in _ask("marriage", p["from"], p["to"])["asked"]["events"]}
        assert all(events[name]["mark"] != "none" for name in p["events"])


def test_strain_only_for_a_past_question() -> None:
    assert "breakup" in {e["event"] for e in _ask("love", "2021-01-01", "2021-12-31")["asked"]["events"]}
    assert "breakup" not in {e["event"] for e in _ask("love", "2028-01-01", "2028-12-31")["asked"]["events"]}


def test_past_dasas_match_the_chart_of_that_day() -> None:
    then = [n for n in _ask("now", "2021-06-10", "2021-06-10")["asked"]["then"] if n["level"] != "Transit"]
    chart = scripts.run_chart(**{**BIRTH, "today": "2021-06-10"})["vimshottari"]["current"]
    assert [(n["level"], n["from"], n["until"]) for n in then] == [
        (label, chart[k]["start"], chart[k]["end"]) for label, k in (("Main period", "maha"), ("Sub-period", "antar"), ("Phase", "pratyantara"))]


def test_times_before_adult_age_are_not_read_for_love() -> None:
    assert _ask("love", "2015-01-01", "2015-12-31")["asked"]["too_young"] is True
    assert _ask("education", "2010-01-01", "2010-12-31")["asked"]["too_young"] is False


@pytest.mark.parametrize(("start", "end", "code"), [("1990-01-01", "1990-12-31", "before_birth"), ("2010-01-01", "2020-01-01", "range_too_long"),
                                                    ("2110-01-01", "2110-12-31", "too_far"), ("2022-05-01", "2022-01-01", "before_birth")])
def test_impossible_times_are_refused(start: str, end: str, code: str) -> None:
    r = client.post("/v1/predictions/career", json={**A, "when_from": start, "when_to": end})
    assert r.status_code == 400 and code in r.text


def test_scan_blocks_are_fixed_and_cover_the_time() -> None:
    from jyotish.predictions.periods import birthday, blocks
    early = dt.date(2017, 7, 23)
    b = blocks("2026-12-22", 4, dt.date(2021, 1, 1), dt.date(2021, 12, 31), early)
    assert b == blocks("2026-12-22", 4, dt.date(2021, 6, 1), dt.date(2021, 6, 2), early)
    assert blocks("2026-12-22", 4, dt.date(2027, 1, 1), dt.date(2027, 2, 1), early) == [(dt.date(2026, 12, 22), 4)]
    assert blocks("2026-12-22", 4, dt.date(2017, 8, 1), dt.date(2017, 9, 1), early)[0][0] == early
    assert birthday("2000-02-29", 21) == dt.date(2021, 3, 1)


# ---------------------------------------------------------------- more areas and combinations (decision D33)
def _facts(birth: dict = BIRTH) -> Facts:
    n = scripts.natal(birth, None, False)
    return Facts(n["chart"], n["career"])


def test_combination_tables_are_complete() -> None:
    from itertools import combinations
    assert set(lib.PAIR) == {p for p in combinations(GRAHAS, 2) if p != ("Rahuvu", "Ketuvu")}
    assert len(lib.STAR) == len(set(lib.STAR)) == 27
    for table in (lib.CROWD, lib.SWAP_AREA, lib.RAHU_FROM_MOON):
        assert sorted(table) == list(range(1, 13))
    for table in lib.ASPECT_FOR.values():
        assert sorted(table) == sorted(GRAHAS)
    assert sorted(lib.STAGE) == sorted(GRAHAS)
    named = [v[0] for v in (*lib.PAIR.values(), *lib.MORE.values(), *lib.CROWD.values())] + list(lib.SWAP_AREA.values())
    assert set(named) <= set(AREAS) and set(lib.LINK_CARE) <= set(AREAS)
    for area, table in lib.LINK_CARE.items():
        assert not set(table) & set(lib.LINK.get(area, {})), area  # one pair of houses, one meaning
    from jyotish.predictions import timing_worker
    events = [e for t in timing_worker.AREAS.values() for e in t]
    assert len(events) == len(set(events)) and set(events) <= set(lib.EVENT)


def test_labels_inside_the_reply_are_not_reworded() -> None:
    """Ask picks statements by kind, so kinds must keep the engine's own names."""
    kinds = {s["kind"] for area in ("character", "career", "change") for s in build.detail(area, BIRTH, "male")["area"]["statements"]}
    assert any("." in k for k in kinds) and not [k for k in kinds if "(" in k]


def test_yogas_by_hand_chart_a() -> None:
    """Vruschika Moon: Shukrudu and Kujudu are not beside it except Kujudu in Tula (12th): Anapha."""
    from jyotish.predictions.combos import more_yogas
    f = _facts()
    y = more_yogas(f)
    assert "Anapha" in y and "Sunapha" not in y and "Durudhara" not in y
    assert "Raja weak" in y and "Kalasarpa" not in y
    r = build.detail("character", BIRTH, "male")["area"]
    assert {"Anapha", "Raja weak"} <= {s["kind"].split(".")[1] for s in r["yogas"]}


@pytest.mark.parametrize("graha", ["Shani", "Guruvu", "Rahuvu"])
def test_transit_dates_agree_with_the_vendor_chart(graha: str) -> None:
    from jyotish.predictions.sky import spans
    got = spans(graha, dt.date(2024, 1, 1), dt.date(2030, 1, 1))
    assert all((b[1] - a[2]).days == 1 for a, b in zip(got, got[1:]))
    for day in ("2024-06-01", "2026-12-22", "2027-08-01", "2029-03-10"):
        sign = next(s for s, a, b in got if a <= dt.date.fromisoformat(day) <= b)
        assert scripts.run_chart(**{**BIRTH, "today": day})["gochara_today"][graha]["rasi"] == scripts_rasi(sign)


def scripts_rasi(sign: int) -> str:
    from jyotish.panchang import RASIS
    return RASIS[sign]


def test_sade_sati_agrees_with_the_vendor_chart() -> None:
    phases = build.detail("now", BIRTH, "male")["area"]["phases"]
    first = next(p for p in phases if p["lord"].startswith("Sade Sati"))
    year = int(first["from"][:4])
    on = scripts.run_chart(**{**BIRTH, "today": f"{year + 3}-06-01"})["gochara_today"]["Shani"]["house_from_janma_rasi"]
    off = scripts.run_chart(**{**BIRTH, "today": f"{year - 1}-06-01"})["gochara_today"]["Shani"]["house_from_janma_rasi"]
    assert on in (12, 1, 2) and off not in (12, 1, 2)
    assert 6.5 * 365 < (dt.date.fromisoformat(first["until"]) - dt.date.fromisoformat(first["from"])).days < 9.5 * 365


def test_overview_does_not_show_past_phases(page_a: dict) -> None:
    now = page_a["areas"][0]
    assert not {"later", "phases", "past_phases", "moves"} & set(now)
    d = build.detail("now", BIRTH, "male")["area"]
    assert d["later"] and d["moves"] and all(p["until"] < BIRTH["today"] for p in d["past_phases"]) and all(p["until"] >= BIRTH["today"] for p in d["phases"])


# ---------------------------------------------------------------- right now, for every area (decision D34)
def test_every_area_says_how_it_stands_today(page_a: dict, page_b: dict) -> None:
    for page in (page_a, page_b):
        for a in page["areas"][1:]:
            assert a["now_lead"] and "{" not in a["now_lead"] and a["now"], a["id"]
            assert (a["now_tone"] is None) == (not [n for n in a["now"] if n["text"].startswith("Brings forward")])
            for n in a["now"]:
                assert n["from"] <= A["today"] <= n["until"] and n["text"] and n["why"], (a["id"], n)
    assert [a["now_lead"] for a in page_a["areas"][1:]] != [a["now_lead"] for a in page_b["areas"][1:]]


def test_transit_texts_are_complete_and_only_name_the_areas_houses() -> None:
    assert all(sorted(t) == list(range(1, 13)) for t in lib.TRANSIT_ON.values()) and set(lib.TRANSIT_ON) == {"Guruvu", "Shani"}
    for area, graha, house in lib.TRANSIT_FOR:
        assert graha in lib.TRANSIT_ON and house in {AREAS[area].house, *AREAS[area].houses}, (area, house)


def test_focus_list_and_text_say_the_same(page_a: dict) -> None:
    for n in page_a["areas"][0]["now"]:
        assert n["focus"] and n["text"] == f"In focus: {'; '.join(n['focus'])}. {n['note']}"


def test_a_dasa_still_running_is_not_put_in_the_past() -> None:
    then = [n for n in _ask("now", "2022-12-22", "2026-12-21")["asked"]["then"] if n["level"] != "Transit"]
    assert {n["until"] < A["today"] for n in then} == {True, False}
    for n in then:
        assert ("That period" in n["text"]) == (n["until"] < A["today"])
