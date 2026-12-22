"""Chart facts used by the predictions: a thin reader over compute_chart.py and the career natal output."""

from __future__ import annotations

from functools import cached_property

from jyotish.dasa_phala import ENEMIES, EXALT, FRIENDS, KENDRA, NODES, OWN, SIGN_LORD
from jyotish.panchang import RASIS

GRAHAS = ("Ravi", "Chandrudu", "Kujudu", "Budhudu", "Guruvu", "Shukrudu", "Shani", "Rahuvu", "Ketuvu")
GRAHA_EN = dict(zip(GRAHAS, ("Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu")))
RASI_EN = ("Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces")
_EXTRA = {"Kujudu": (4, 8), "Guruvu": (5, 9), "Shani": (3, 10)}  # rules.md §6
STATE_EN = {"uchcha": "exalted", "own": "in its own sign", "friend": "in a friend's sign", "neutral": "in a neutral sign",
            "enemy": "in an enemy's sign", "neecha": "debilitated", "bhanga": "debilitated, but cancelled"}


def gname(g: str) -> str:
    return g if g in NODES else f"{g} ({GRAHA_EN[g]})"


def rname(sign: int) -> str:
    return f"{RASIS[sign]} ({RASI_EN[sign]})"


def nth(n: int) -> str:
    return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def stmt(kind: str, text: str, why: str, rule: str, factor: str, tone: int, weight: float) -> dict:
    return {"kind": kind, "text": text.strip(), "why": why, "rule": rule, "factor": factor, "tone": tone, "weight": round(weight, 2)}


class Facts:
    def __init__(self, chart: dict, career: dict) -> None:
        self.chart, self.career = chart, career
        self.lag = RASIS.index(chart["lagna"]["rasi"])
        self.P = chart["planets"]

    # houses and signs
    def sign(self, house: int) -> int:
        return (self.lag + house - 1) % 12

    def lord(self, house: int) -> str:
        return SIGN_LORD[self.sign(house)]

    def owns(self, g: str) -> list[int]:
        return [h for h in range(1, 13) if self.lord(h) == g]

    def house(self, g: str) -> int:
        return self.P[g]["house"]

    def rasi(self, g: str) -> int:
        return RASIS.index(self.P[g]["rasi"])

    def occupants(self, house: int) -> list[str]:
        return [g for g in GRAHAS if self.house(g) == house]

    def aspects(self, g: str, house: int) -> bool:
        return (house - self.house(g)) % 12 + 1 in (7, *_EXTRA.get(g, ()))

    def aspecting(self, house: int) -> list[str]:
        return [g for g in GRAHAS if self.aspects(g, house)]

    def link(self, a: str, b: str) -> str | None:
        """rules.md §9 connection between two grahas (one-way drishti is not counted)."""
        if a == b:
            return None
        if self.house(a) == self.house(b):
            return "together in one sign"
        if SIGN_LORD[self.rasi(a)] == b and SIGN_LORD[self.rasi(b)] == a:
            return "exchange signs"
        if self.aspects(a, self.house(b)) and self.aspects(b, self.house(a)):
            return "aspect each other"
        return None

    # condition of a graha
    def strength(self, g: str) -> float:
        return float(self.career["grahas"][g]["strength"])

    def combust(self, g: str) -> bool:
        return bool(self.P[g].get("astangatvam"))

    @cached_property
    def bhanga(self) -> set[str]:
        """rules.md §9 Neecha bhanga: any one condition cancels."""
        out = set()
        moon = self.house("Chandrudu")
        for g, ex in EXALT.items():
            if self.rasi(g) != (ex + 6) % 12:
                continue
            disp = SIGN_LORD[self.rasi(g)]
            kendra = any((self.house(x) - ref) % 12 + 1 in KENDRA for x in (disp, SIGN_LORD[ex]) for ref in (1, moon))
            if kendra or self.aspects(disp, self.house(g)) or SIGN_LORD[self.rasi(disp)] == g or self.varga(g, "d9") in ("uchcha", "own"):
                out.add(g)
        return out

    def _sign_state(self, g: str, sign: int) -> str:
        if g in NODES:
            return "neutral"
        if sign == EXALT[g]:
            return "uchcha"
        if sign == (EXALT[g] + 6) % 12:
            return "neecha"
        if sign in OWN[g]:
            return "own"
        lord = SIGN_LORD[sign]
        return "friend" if lord in FRIENDS[g] else "enemy" if lord in ENEMIES[g] else "neutral"

    def state(self, g: str) -> str:
        dig = self.P[g]["dignity"]
        s = "own" if dig in ("Moolatrikonam", "Swakshetram") else self._sign_state(g, self.rasi(g))
        return "bhanga" if s == "neecha" and g in self.bhanga else s

    def varga(self, g: str, which: str) -> str:
        return self._sign_state(g, RASIS.index(self.P[g][which]))

    def sav(self, house: int) -> int:
        return int(self.career["ashtakavarga"]["sav_by_house"][str(house)])

    # plain sentences for "why"
    def where(self, g: str) -> str:
        bits = [f"is in your {nth(self.house(g))} house, {rname(self.rasi(g))}"]
        if g not in NODES:
            bits.append(STATE_EN[self.state(g)])
        if self.combust(g):
            bits.append("close to the Sun (combust)")
        if self.P[g].get("vakram") and g not in NODES:
            bits.append("retrograde")
        return ", ".join(bits)

    def role(self, g: str) -> str:
        own = self.owns(g)
        rules = f", lord of your {' and '.join(nth(h) for h in own)} house{'s' if len(own) > 1 else ''}," if own else ""
        return f"{gname(g)}{rules} {self.where(g)}."
