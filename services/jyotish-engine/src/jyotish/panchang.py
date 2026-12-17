"""Daily Telugu panchangam for a place (decision D15).

New code, not part of the vendored engine: the vendor scripts have no
panchangam. It uses the same settings as the vendor chart engine (Lahiri
ayanamsa, Moshier ephemeris) so the Moon and Sun here match the charts.

The panchangam day runs from sunrise to the next sunrise, and every element
is reported with the times it ends inside that window. Muhurtam tables
(Rahu kalam etc., Durmuhurtam, Varjyam, Amrita kalam) follow the common
Telugu panchangam conventions; see tests/test_panchang.py for the published
reference values they were checked against.
"""

from __future__ import annotations

import datetime as dt
import math
import zoneinfo
from collections.abc import Callable
from dataclasses import dataclass

import swisseph as swe

from jyotish.timezone import format_offset  # noqa: F401  (also loads the tzdata-only zone path)

FLAGS = swe.FLG_SIDEREAL | swe.FLG_MOSEPH | swe.FLG_SPEED
NAK_LEN = 360.0 / 27.0

RASIS = ("Mesham", "Vrushabham", "Mithunam", "Karkatakam", "Simham", "Kanya",
         "Tula", "Vruschikam", "Dhanussu", "Makaram", "Kumbham", "Meenam")
NAKSHATRAS = ("Ashwini", "Bharani", "Krittika", "Rohini", "Mrugasira", "Arudra",
              "Punarvasu", "Pushyami", "Aslesha", "Makha", "Pubba", "Uttara",
              "Hasta", "Chitta", "Swati", "Visakha", "Anuradha", "Jyeshta",
              "Moola", "Purvashadha", "Uttarashadha", "Shravanam", "Dhanishta",
              "Satabhisham", "Purvabhadra", "Uttarabhadra", "Revati")
TITHIS = ("Padyami", "Vidiya", "Tadiya", "Chavithi", "Panchami", "Shashti", "Saptami",
          "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi",
          "Chaturdashi")
YOGAS = ("Vishkambha", "Preeti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda",
         "Sukarma", "Dhruti", "Shoola", "Ganda", "Vruddhi", "Dhruva", "Vyaghata",
         "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyan", "Parigha", "Shiva",
         "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Aindra", "Vaidhruti")
MOVABLE_KARANAS = ("Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti")
VARAS = ("Somavaaram", "Mangalavaaram", "Budhavaaram", "Guruvaaram",
         "Shukravaaram", "Shanivaaram", "Aadivaaram")  # Python weekday order, Mon=0
MASAS = ("Chaitram", "Vaishakham", "Jyeshtham", "Ashadham", "Shravanam", "Bhadrapadam",
         "Ashwayujam", "Kartikam", "Margashiram", "Pushyam", "Maagham", "Phalgunam")
# Tamil solar months, named by the Sun's sidereal sign (Mesham = Chithirai). Decision D19.
TAMIL_MASAS = ("Chithirai", "Vaikasi", "Aani", "Aadi", "Aavani", "Purattasi", "Aippasi",
               "Karthigai", "Margazhi", "Thai", "Maasi", "Panguni")
RUTHUS = ("Vasanta", "Greeshma", "Varsha", "Sharad", "Hemanta", "Shishira")
SAMVATSARAS = (
    "Prabhava", "Vibhava", "Shukla", "Pramoduta", "Prajotpatti", "Angirasa", "Shrimukha",
    "Bhava", "Yuva", "Dhatu", "Eeshwara", "Bahudhanya", "Pramadi", "Vikrama", "Vrusha",
    "Chitrabhanu", "Swabhanu", "Tarana", "Parthiva", "Vyaya", "Sarvajit", "Sarvadhari",
    "Virodhi", "Vikruti", "Khara", "Nandana", "Vijaya", "Jaya", "Manmatha", "Durmukhi",
    "Hevilambi", "Vilambi", "Vikari", "Sharvari", "Plava", "Shubhakrut", "Shobhakrut",
    "Krodhi", "Vishwavasu", "Parabhava", "Plavanga", "Keelaka", "Saumya", "Sadharana",
    "Virodhikrut", "Paridhavi", "Pramadeecha", "Ananda", "Rakshasa", "Nala", "Pingala",
    "Kalayukti", "Siddharthi", "Raudri", "Durmati", "Dundubhi", "Rudhirodgari",
    "Raktakshi", "Krodhana", "Akshaya")

# Eighth of the daytime (1-based) by Python weekday (Mon=0 .. Sun=6).
RAHU = {0: 2, 1: 7, 2: 5, 3: 6, 4: 4, 5: 3, 6: 8}
YAMAGANDAM = {0: 4, 1: 3, 2: 2, 3: 1, 4: 7, 5: 6, 6: 5}
GULIKA = {0: 6, 1: 5, 2: 4, 3: 3, 4: 2, 5: 1, 6: 7}
# Durmuhurtam: 1-based muhurtam (of 15) in the day, and in the night.
DUR_DAY = {0: (9, 12), 1: (4,), 2: (8,), 3: (6, 12), 4: (4, 9), 5: (1, 2), 6: (14,)}
DUR_NIGHT = {1: (7,)}
# Ghatis (of 60) into each nakshatram where Varjyam / Amrita kalam begin; each lasts 4 ghatis.
VARJYAM = (50, 24, 30, 40, 14, 21, 30, 20, 32, 30, 20, 18, 21, 20, 14, 14, 10, 14,
           20, 24, 20, 10, 10, 18, 16, 24, 30)
AMRITA = (42, 48, 54, 52, 38, 35, 54, 44, 56, 54, 44, 42, 45, 44, 38, 38, 34, 38,
          44, 48, 44, 34, 34, 42, 40, 48, 54)


class PanchangError(Exception):
    def __init__(self, error: str, message: str) -> None:
        super().__init__(message)
        self.error, self.message = error, message


def _norm(x: float) -> float:
    return x % 360.0


def _body(jd: float, pid: int) -> tuple[float, float]:
    res = swe.calc_ut(jd, pid, FLAGS)
    xx = res[0] if isinstance(res[0], (tuple, list)) else res
    return _norm(xx[0]), xx[3]


def _sun(jd: float) -> tuple[float, float]:
    return _body(jd, swe.SUN)


def _moon(jd: float) -> tuple[float, float]:
    return _body(jd, swe.MOON)


def _tithi_angle(jd: float) -> tuple[float, float]:
    (s, ss), (m, ms) = _sun(jd), _moon(jd)
    return _norm(m - s), ms - ss


def _yoga_angle(jd: float) -> tuple[float, float]:
    (s, ss), (m, ms) = _sun(jd), _moon(jd)
    return _norm(m + s), ms + ss


Angle = Callable[[float], tuple[float, float]]


def _lagna_fn(lat: float, lon: float) -> Angle:
    """Sidereal ascendant (Lahiri) at the place, with its rate in degrees per day (decision D20)."""
    def asc(jd: float) -> float:
        return _norm(swe.houses_ex(jd, lat, lon, b"W", swe.FLG_SIDEREAL)[1][0])

    def fn(jd: float) -> tuple[float, float]:
        h = 1e-4  # about 9 seconds
        a = asc(jd)
        rate = ((asc(jd + h) - a + 180.0) % 360.0 - 180.0) / h
        return a, max(rate, 1.0)
    return fn


def _crossing(fn: Angle, target: float, jd: float) -> float:
    """Time near ``jd`` when the (always increasing) angle reaches ``target``."""
    for _ in range(60):
        a, rate = fn(jd)
        delta = (target - a + 180.0) % 360.0 - 180.0
        if abs(delta) < 1e-7:
            break
        jd += delta / rate
    return jd


@dataclass
class Segment:
    index: int
    start: float
    end: float


def _segments(fn: Angle, width: float, start: float, end: float) -> list[Segment]:
    """Consecutive divisions of ``width`` degrees covering [start, end)."""
    a, rate = fn(start)
    idx = math.floor(a / width + 1e-9)
    seg_start = _crossing(fn, idx * width % 360.0, start - (a - idx * width) / rate)
    out: list[Segment] = []
    t = start
    while True:
        a, rate = fn(t)
        boundary = (idx + 1) * width % 360.0
        t_end = _crossing(fn, boundary, t + ((boundary - a) % 360.0) / rate)
        n = round(360.0 / width)
        out.append(Segment(idx % n, seg_start, t_end))
        if t_end >= end:
            return out
        seg_start, t, idx = t_end, t_end, idx + 1


def _rise_set(jd: float, body: int, what: int, lat: float, lon: float) -> float | None:
    # Upper limb with standard refraction (1013.25 hPa, 15 °C), as most printed panchangams.
    res, tret = swe.rise_trans(jd, body, what, (lon, lat, 0.0), 1013.25, 15.0, swe.FLG_MOSEPH)
    return tret[0] if res == 0 else None


class _Clock:
    """Julian day <-> local time in one IANA zone."""

    def __init__(self, zone: str) -> None:
        try:
            self.zone = zoneinfo.ZoneInfo(zone)
        except (zoneinfo.ZoneInfoNotFoundError, ValueError) as exc:
            raise PanchangError("unknown_zone", f"Unknown time zone: {zone}") from exc

    def jd(self, local: dt.datetime) -> float:
        u = local.replace(tzinfo=self.zone).astimezone(dt.timezone.utc)
        return swe.julday(u.year, u.month, u.day,
                          u.hour + u.minute / 60 + (u.second + u.microsecond / 1e6) / 3600)

    def local(self, jd: float) -> dt.datetime:
        y, m, d, h = swe.revjul(jd)
        u = dt.datetime(y, m, d, tzinfo=dt.timezone.utc) + dt.timedelta(hours=h)
        return u.astimezone(self.zone)

    def iso(self, jd: float) -> str:
        return self.local(jd).replace(microsecond=0).isoformat()


def _span(c: _Clock, a: float, b: float) -> dict[str, str]:
    return {"start": c.iso(a), "end": c.iso(b)}


def panchang(date: dt.date, zone: str, lat: float, lon: float) -> dict:
    swe.set_sid_mode(swe.SIDM_LAHIRI, 0, 0)
    c = _Clock(zone)
    midnight = c.jd(dt.datetime.combine(date, dt.time()))

    sunrise = _rise_set(midnight, swe.SUN, swe.CALC_RISE, lat, lon)
    sunset = _rise_set(sunrise, swe.SUN, swe.CALC_SET, lat, lon) if sunrise is not None else None
    next_sunrise = _rise_set(sunrise + 0.1, swe.SUN, swe.CALC_RISE, lat, lon) if sunrise is not None else None
    if (sunrise is None or sunset is None or next_sunrise is None
            or sunrise - midnight > 1.0 or next_sunrise - sunrise > 1.5):
        # Inside a polar circle: the Sun stays up (declination on the place's side) or stays down.
        declination = swe.calc_ut(midnight + 0.5, swe.SUN, swe.FLG_MOSEPH | swe.FLG_EQUATORIAL)[0][1]
        if declination * lat > 0:
            raise PanchangError("no_sunrise", "The Sun does not set here on this date (midnight sun), so there is no panchangam day.")
        raise PanchangError("no_sunrise", "The Sun does not rise here on this date (polar night), so there is no panchangam day.")
    moonrise = _rise_set(midnight, swe.MOON, swe.CALC_RISE, lat, lon)
    moonset = _rise_set(midnight, swe.MOON, swe.CALC_SET, lat, lon)
    day_end = midnight + 1.0
    weekday = date.weekday()

    def ends(segs: list[Segment], name: Callable[[int], dict]) -> list[dict]:
        return [{**name(s.index), "start": c.iso(s.start), "end": c.iso(s.end)} for s in segs]

    def tithi_name(i: int) -> dict:
        paksha = "Shukla" if i < 15 else "Krishna"
        n = i % 15
        label = TITHIS[n] if n < 14 else ("Pournami" if i == 14 else "Amavasya")
        return {"number": i + 1, "name": label, "paksha": paksha}

    def karana_name(i: int) -> dict:
        if i == 0:
            label = "Kimstughna"
        elif i >= 57:
            label = ("Shakuni", "Chatushpada", "Nagava")[i - 57]
        else:
            label = MOVABLE_KARANAS[(i - 1) % 7]
        return {"name": label, "is_vishti": label == "Vishti"}

    tithis = _segments(_tithi_angle, 12.0, sunrise, next_sunrise)
    naks = _segments(_moon, NAK_LEN, sunrise, next_sunrise)
    padas = _segments(_moon, NAK_LEN / 4, sunrise, next_sunrise)
    yogas = _segments(_yoga_angle, NAK_LEN, sunrise, next_sunrise)
    karanas = _segments(_tithi_angle, 6.0, sunrise, next_sunrise)
    moon_signs = _segments(_moon, 30.0, sunrise, next_sunrise)
    sun_signs = _segments(_sun, 30.0, sunrise, next_sunrise)
    # Lagnam (rising sign) through the day. Far from the equator the ascendant stops rising
    # evenly, so the table is given only up to 60 degrees latitude.
    lagnas = _segments(_lagna_fn(lat, lon), 30.0, sunrise, next_sunrise) if abs(lat) <= 60.0 else []

    # Amanta month: named from the Sun's sign at the new moon that began it.
    t_angle = _tithi_angle(sunrise)[0]
    prev_nm = _crossing(_tithi_angle, 0.0, sunrise - t_angle / 12.19)
    next_nm = _crossing(_tithi_angle, 0.0, sunrise + (360.0 - t_angle) / 12.19)
    s_prev = math.floor(_sun(prev_nm)[0] / 30.0)
    s_next = math.floor(_sun(next_nm)[0] / 30.0)
    masa = (s_prev + 1) % 12
    adhika = s_prev == s_next

    # Telugu year (Shalivahana shaka) turns at Ugadi, the start of Chaitram.
    shaka = date.year - 78 if not (date.month <= 4 and masa >= 9) else date.year - 79
    sun_sign_now = math.floor(_sun(sunrise)[0] / 30.0)
    paksha_now = "Krishna" if t_angle >= 180.0 else "Shukla"

    # Purnimanta (North Indian): the dark half belongs to the next month, so in Krishna paksha
    # the month is named one ahead. An adhika month runs new moon to new moon in both systems.
    p_masa = masa if (adhika or paksha_now == "Shukla") else (masa + 1) % 12

    # Tamil solar calendar: the month is the Sun's sign; a month's day 1 is the day of the
    # sankranti if it falls before that day's sunset, otherwise the next day.
    t_sign = math.floor(_sun(sunset)[0] / 30.0)
    sankranti = _crossing(_sun, t_sign * 30.0, sunset - (_sun(sunset)[0] - t_sign * 30.0) / 0.9856)
    sk_date = c.local(sankranti).date()
    sk_sunset = _rise_set(c.jd(dt.datetime.combine(sk_date, dt.time())), swe.SUN, swe.CALC_SET, lat, lon)
    first_day = sk_date if sk_sunset is None or sankranti < sk_sunset else sk_date + dt.timedelta(days=1)
    tamil_day = (date - first_day).days + 1
    # The Tamil year (same 60 names) turns at Chithirai 1, not at Ugadi.
    tamil_shaka = date.year - 79 if (date.month <= 4 and t_sign in (8, 9, 10, 11)) else date.year - 78

    eighth = (sunset - sunrise) / 8.0
    day_m = (sunset - sunrise) / 15.0
    night_m = (next_sunrise - sunset) / 15.0

    def part(n: int) -> dict[str, str]:
        return _span(c, sunrise + (n - 1) * eighth, sunrise + n * eighth)

    durmuhurtam = [_span(c, sunrise + (n - 1) * day_m, sunrise + n * day_m) for n in DUR_DAY[weekday]]
    durmuhurtam += [_span(c, sunset + (n - 1) * night_m, sunset + n * night_m) for n in DUR_NIGHT.get(weekday, ())]

    # Varjyam and Amrita kalam of every nakshatram touching the day, kept if they begin inside it.
    varjyam, amrita = [], []
    for s in naks:
        length = s.end - s.start
        for table, bucket in ((VARJYAM, varjyam), (AMRITA, amrita)):
            a = s.start + table[s.index] / 60.0 * length
            if sunrise <= a < next_sunrise:
                bucket.append({**_span(c, a, a + 4 / 60.0 * length), "nakshatra": NAKSHATRAS[s.index]})

    abhijit = None if weekday == 2 else _span(c, sunrise + 7 * day_m, sunrise + 8 * day_m)

    return {
        "date": date.isoformat(),
        "place": {"lat": lat, "lon": lon, "zone": zone},
        "vara": {"name": VARAS[weekday], "weekday": date.strftime("%A")},
        "sun": {
            "sunrise": c.iso(sunrise), "sunset": c.iso(sunset), "next_sunrise": c.iso(next_sunrise),
            "day_length_minutes": round((sunset - sunrise) * 1440),
        },
        "moon": {
            "moonrise": c.iso(moonrise) if moonrise is not None and moonrise < day_end else None,
            "moonset": c.iso(moonset) if moonset is not None and moonset < day_end else None,
        },
        "year": {
            "samvatsara": SAMVATSARAS[(shaka + 11) % 60], "shaka": shaka,
            "ayana": "Uttarayanam" if sun_sign_now in (9, 10, 11, 0, 1, 2) else "Dakshinayanam",
            "ruthu": RUTHUS[masa // 2], "masa": MASAS[masa], "adhika": adhika,
            "masa_system": "amanta",
        },
        "calendars": {
            "amanta": {
                "masa": MASAS[masa], "adhika": adhika, "paksha": paksha_now,
                "samvatsara": SAMVATSARAS[(shaka + 11) % 60], "shaka": shaka,
            },
            "purnimanta": {
                "masa": MASAS[p_masa], "adhika": adhika, "paksha": paksha_now,
                "vikram_samvat": shaka + 135, "shaka": shaka,
            },
            "tamil": {
                "masa": TAMIL_MASAS[t_sign], "day": tamil_day, "month_began": c.iso(sankranti),
                "samvatsara": SAMVATSARAS[(tamil_shaka + 11) % 60],
            },
        },
        "tithi": ends(tithis, tithi_name),
        "nakshatra": ends(naks, lambda i: {"name": NAKSHATRAS[i], "lord_index": i % 9}),
        "nakshatra_pada": ends(padas, lambda i: {"name": NAKSHATRAS[i // 4], "pada": i % 4 + 1}),
        "yoga": ends(yogas, lambda i: {"name": YOGAS[i]}),
        "karana": ends(karanas, karana_name),
        "moon_rasi": ends(moon_signs, lambda i: {"name": RASIS[i]}),
        "sun_rasi": ends(sun_signs, lambda i: {"name": RASIS[i]}),
        "lagna": ends(lagnas, lambda i: {"name": RASIS[i]}),
        "good_times": {"abhijit": abhijit, "amrita_kalam": amrita},
        "avoid_times": {
            "rahu_kalam": part(RAHU[weekday]),
            "yamagandam": part(YAMAGANDAM[weekday]),
            "gulika_kalam": part(GULIKA[weekday]),
            "durmuhurtam": durmuhurtam,
            "varjyam": varjyam,
        },
        "ayanamsa_degrees": round(swe.get_ayanamsa_ut(sunrise), 6),
    }
