"""Printable panchangam for people to check against published almanacs (Telugu + English).

Uses the same panchang() the website uses, so the numbers are the site's numbers.
Cities are public places only; no personal birth data is involved.

Usage (from services/jyotish-engine):
  .venv/Scripts/python.exe tools/panchang_pdf.py NAMES_JSON OUT_HTML [START_DATE] [DAYS]

NAMES_JSON holds {"ENGINE": {...}, "te": {...}}, exported from apps/web/src/lib/i18n/names.ts
so the Telugu names match the site. Print OUT_HTML to PDF with a browser (A4).
"""
from __future__ import annotations

import datetime as dt
import html
import json
import sys

from jyotish.panchang import panchang

CITIES = [
    ("హైదరాబాద్", "Hyderabad, Telangana", 17.38405, 78.45636),
    ("విజయవాడ", "Vijayawada, Andhra Pradesh", 16.5062, 80.648),
    ("తిరుపతి", "Tirupati, Andhra Pradesh", 13.6288, 79.4192),
]
ZONE = "Asia/Kolkata"

L = {  # (Telugu, English) labels
    "tithi": ("తిథి", "Tithi"), "vara": ("వారం", "Weekday"), "nakshatra": ("నక్షత్రం", "Star"),
    "yoga": ("యోగం", "Yogam"), "karana": ("కరణం", "Karanam"), "moon_rasi": ("చంద్ర రాశి", "Moon sign"),
    "sun_rasi": ("సూర్య రాశి", "Sun sign"), "sunrise": ("సూర్యోదయం", "Sunrise"),
    "sunset": ("సూర్యాస్తమయం", "Sunset"), "moonrise": ("చంద్రోదయం", "Moonrise"),
    "moonset": ("చంద్రాస్తమయం", "Moonset"), "rahu_kalam": ("రాహు కాలం", "Rahu kalam"),
    "yamagandam": ("యమగండం", "Yamagandam"), "gulika_kalam": ("గుళిక కాలం", "Gulika kalam"),
    "durmuhurtam": ("దుర్ముహూర్తం", "Durmuhurtam"), "varjyam": ("వర్జ్యం", "Varjyam"),
    "abhijit": ("అభిజిత్ ముహూర్తం", "Abhijit muhurtam"), "amrita_kalam": ("అమృత కాలం", "Amrita kalam"),
    "lagna": ("లగ్నాలు", "Lagnams"),
}
PAKSHA = {"Shukla": ("శుక్ల", "Shukla"), "Krishna": ("కృష్ణ", "Krishna")}
UNTIL = "వరకు"


def main() -> None:
    names_path, out_path = sys.argv[1], sys.argv[2]
    start = dt.date.fromisoformat(sys.argv[3]) if len(sys.argv) > 3 else dt.date.today()
    days = int(sys.argv[4]) if len(sys.argv) > 4 else 7
    names = json.load(open(names_path, encoding="utf-8"))

    def te(kind: str, engine_name: str) -> str:
        try:
            return names["te"][kind][names["ENGINE"][kind].index(engine_name)]
        except (KeyError, ValueError):
            return engine_name

    def both(kind: str, engine_name: str) -> str:
        return f'{html.escape(te(kind, engine_name))} <span class="en">({html.escape(engine_name)})</span>'

    pages = [cover(start, days)]
    for te_city, en_city, lat, lon in CITIES:
        for i in range(days):
            day = start + dt.timedelta(days=i)
            pages.append(page(panchang(day, ZONE, lat, lon), te_city, en_city, lat, lon, both))
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(DOC.replace("{{pages}}", "\n".join(pages)))
    print(f"{len(pages)} pages -> {out_path}")


def clock(iso: str | None, day: str) -> str:
    if not iso:
        return "—"
    t = dt.datetime.fromisoformat(iso)
    s = t.strftime("%I:%M %p").lstrip("0")
    if t.date().isoformat() != day:
        s += t.strftime(", %d %b").replace(" 0", " ")
    return s


def span(x: dict, day: str) -> str:
    return f"{clock(x['start'], day)} – {clock(x['end'], day)}"


def row(key: str, value: str) -> str:
    t, e = L[key]
    return f'<tr><th>{t}<br><span class="en">{e}</span></th><td>{value}</td><td class="check"></td></tr>'


def chain(items: list[dict], day: str, label) -> str:
    return " → ".join(
        f"<b>{label(x)}</b> {UNTIL} {clock(x['end'], day)}" for x in items
    )


def page(p: dict, te_city: str, en_city: str, lat: float, lon: float, both) -> str:
    d = p["date"]
    cal = p.get("calendars", {}).get("amanta", {})
    yr = p["year"]
    date_en = dt.date.fromisoformat(d).strftime("%A, %d %B %Y")
    head = (
        f'<h2>{both("vara", p["vara"]["name"])} · {date_en}</h2>'
        f'<p class="place">{te_city} <span class="en">({en_city}, {lat:.4f}°, {lon:.4f}°, IST)</span></p>'
        f'<p class="year">{both("samvatsara", yr["samvatsara"])} నామ సంవత్సరం · {both("ayana", yr["ayana"])} · '
        f'{both("ruthu", yr["ruthu"])} ఋతువు · {both("masa", yr["masa"])} మాసం'
        f'{" (అధిక / Adhika)" if yr.get("adhika") else ""} · '
        f'{PAKSHA[cal.get("paksha", "Shukla")][0]} పక్షం <span class="en">({cal.get("paksha", "")} paksha, Amanta)</span></p>'
    )
    av, gd = p["avoid_times"], p["good_times"]
    multi = lambda xs: "; ".join(span(x, d) for x in xs) or "—"
    rows = [
        row("sunrise", clock(p["sun"]["sunrise"], d)),
        row("sunset", clock(p["sun"]["sunset"], d)),
        row("moonrise", clock(p["moon"]["moonrise"], d)),
        row("moonset", clock(p["moon"]["moonset"], d)),
        row("tithi", chain(p["tithi"], d, lambda x: f'{PAKSHA[x["paksha"]][0]} {both("tithi", x["name"])}')),
        row("nakshatra", chain(p["nakshatra"], d, lambda x: both("nakshatra", x["name"]))),
        row("yoga", chain(p["yoga"], d, lambda x: both("yoga", x["name"]))),
        row("karana", chain(p["karana"], d, lambda x: both("karana", x["name"]))),
        row("moon_rasi", chain(p["moon_rasi"], d, lambda x: both("rasi", x["name"]))),
        row("sun_rasi", chain(p["sun_rasi"], d, lambda x: both("rasi", x["name"]))),
        row("rahu_kalam", span(av["rahu_kalam"], d)),
        row("yamagandam", span(av["yamagandam"], d)),
        row("gulika_kalam", span(av["gulika_kalam"], d)),
        row("durmuhurtam", multi(av["durmuhurtam"])),
        row("varjyam", multi(av["varjyam"])),
        row("abhijit", span(gd["abhijit"], d) if gd.get("abhijit") else "—"),
        row("amrita_kalam", multi(gd["amrita_kalam"])),
    ]
    lag = " · ".join(f"{both('rasi', x['name'])} {clock(x['start'], d)}" for x in p.get("lagna", []))
    rows.append(row("lagna", f'<span class="small">{lag} <span class="en">(start times)</span></span>'))
    return (
        f'<section class="page">{head}<table><thead><tr><th>అంశం <span class="en">Item</span></th>'
        f'<th>Astromihira</th><th class="check">ప్రచురిత పంచాంగం <span class="en">Published value</span></th></tr></thead>'
        f'<tbody>{"".join(rows)}</tbody></table>'
        f'<p class="foot">Astromihira · Swiss Ephemeris · Lahiri ayanamsa · sunrise = upper limb of the Sun at the horizon, with refraction</p></section>'
    )


def cover(start: dt.date, days: int) -> str:
    end = start + dt.timedelta(days=days - 1)
    cities = ", ".join(c[1].split(",")[0] for c in CITIES)
    return f"""<section class="page cover">
<h1>Astromihira పంచాంగం — పరిశీలన ప్రతి<br><span class="en">Astromihira Panchangam — validation copy</span></h1>
<p><b>{start:%d %b %Y} – {end:%d %b %Y}</b> · {cities} · IST</p>
<h3>ఇది ఏమిటి <span class="en">What this is</span></h3>
<p>Astromihira వెబ్‌సైట్ లెక్కించిన పంచాంగం. ఇది ఏ ప్రచురిత పంచాంగం నుండి తీసుకున్నది కాదు.
దయచేసి మీరు నమ్మే పంచాంగంతో (TTD, ఇంటి పంచాంగం మొదలైనవి) పోల్చి, ఖాళీ నిలువు వరుసలో వారి విలువ రాయండి.</p>
<p class="en">The panchangam computed by the Astromihira website, not copied from any published almanac.
Please compare it with a panchangam you trust (TTD, your family almanac, Rashtriya Panchang) and write their value in the empty column where it differs.</p>
<h3>ఎలా లెక్కించాం <span class="en">How it is calculated</span></h3>
<ul class="en">
<li>Sun and Moon positions: Swiss Ephemeris. Sidereal zodiac with Lahiri (Chitrapaksha) ayanamsa, the Government of India standard.</li>
<li>Sunrise and sunset: the top edge of the Sun at the horizon, with atmospheric refraction.</li>
<li>Tithi, nakshatram, yogam, karanam: exact end times. Arrows show what follows within the day.</li>
<li>Rahu kalam, Yamagandam, Gulika: the daytime (sunrise to sunset) split into eight parts by weekday.</li>
<li>Month and year: Amanta (Telugu) style; the month ends at Amavasya.</li>
<li>All times are Indian Standard Time, 12-hour clock; a date is added when it is a later day.</li>
</ul>
<h3>తేడాలు <span class="en">Expected differences</span></h3>
<p class="en">One or two minutes is normal between almanacs: they use different sunrise rules and slightly different ayanamsa values.
Some traditional almanacs use older (vakya) methods, which can differ by much more, especially for nakshatram and tithi end times.
Please tell us about any difference bigger than about 5 minutes, or any different name.</p>
</section>"""


DOC = """<!DOCTYPE html><html lang="te"><head><meta charset="utf-8"><title>Astromihira Panchangam — validation copy</title>
<style>
@page { size: A4; margin: 10mm; }
body { font-family: "Nirmala UI", "Gautami", "Segoe UI", sans-serif; color: #2a1d14; font-size: 9.2pt; margin: 0; }
.page { page-break-after: always; }
.page:last-child { page-break-after: auto; }
h1 { font-size: 20pt; margin: 0 0 6mm; } h2 { font-size: 13pt; margin: 0 0 1mm; } h3 { font-size: 12pt; margin: 6mm 0 2mm; }
.en { color: #6b5a4c; font-size: 0.88em; }
.place { margin: 0 0 1mm; } .year { margin: 0 0 3mm; color: #8a3a12; font-weight: 600; }
table { width: 100%; border-collapse: collapse; }
th, td { border: 1px solid #d9cbb8; padding: 0.8mm 2mm; line-height: 1.3; text-align: left; vertical-align: top; }
thead th { background: #f3e7d6; }
tbody th { width: 27mm; background: #faf4ea; font-weight: 600; }
td.check, th.check { width: 42mm; }
.small { font-size: 0.92em; line-height: 1.5; }
.foot { color: #8b7b6c; font-size: 8pt; margin-top: 2mm; }
.cover p, .cover li { line-height: 1.55; }
</style></head><body>
{{pages}}
</body></html>"""

if __name__ == "__main__":
    main()
