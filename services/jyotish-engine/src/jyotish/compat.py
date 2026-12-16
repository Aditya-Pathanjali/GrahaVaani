"""Marriage matching: the unmodified vendor ``compat_engine.py match`` (decision D14).

Each partner is given either as full birth data (local time already resolved
to a UTC offset) or as Moon nakshatra-pada only, exactly as the script's own
flags allow.
"""

from __future__ import annotations

from dataclasses import dataclass

from jyotish.runner import run_script
from jyotish.snapshot import SKILLS_DIR

COMPAT_SCRIPT = SKILLS_DIR / "compatibility" / "scripts" / "compat_engine.py"

# Order and spelling as in the engine (jyotish_core.NAK).
NAKSHATRAS = (
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrugasira", "Arudra", "Punarvasu",
    "Pushyami", "Aslesha", "Makha", "Pubba", "Uttara", "Hasta", "Chitta", "Swati",
    "Visakha", "Anuradha", "Jyeshta", "Moola", "Purvashadha", "Uttarashadha",
    "Shravanam", "Dhanishta", "Satabhisham", "Purvabhadra", "Uttarabhadra", "Revati",
)


@dataclass(frozen=True)
class BirthPartner:
    gender: str
    date: str
    time: str
    tz_hours: float
    lat: float
    lon: float


@dataclass(frozen=True)
class MoonPartner:
    gender: str
    nakshatra: str
    pada: int


Partner = BirthPartner | MoonPartner


def partner_argv(prefix: str, p: Partner) -> list[str]:
    if isinstance(p, MoonPartner):
        return [f"--{prefix}-moon", f"{p.nakshatra}-{p.pada}", f"--{prefix}-gender", p.gender]
    return [
        f"--{prefix}-date", p.date, f"--{prefix}-time", p.time, f"--{prefix}-tz", repr(p.tz_hours),
        f"--{prefix}-lat", repr(p.lat), f"--{prefix}-lon", repr(p.lon), f"--{prefix}-gender", p.gender,
    ]


def compat_argv(a: Partner, b: Partner, *, today: str, node: str = "mean") -> list[str]:
    """The script's own CLI flags (kept identical for later parity tests)."""
    return ["match", *partner_argv("a", a), *partner_argv("b", b), "--today", today, "--node", node]


def run_match(a: Partner, b: Partner, *, today: str, node: str = "mean") -> dict:
    return run_script(COMPAT_SCRIPT, compat_argv(a, b, today=today, node=node))
