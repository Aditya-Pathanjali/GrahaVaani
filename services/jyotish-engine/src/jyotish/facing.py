"""Favourable house facing by janma rasi (decision D21). New code, not part of the vendored engine.

The common Telugu rule, chosen by the owner on 2026-12-17: each rasi has a direction
(fiery signs East, earthy South, airy West, watery North), and a house whose main door
faces the person's janma rasi direction is taken as favourable.

The same rasi-to-direction table appears in the vendored marriage rules
(marriage_rules.md, "Direction"), where it answers a different question; it is restated
here so the vendor files stay untouched.

This is a birth-chart rule only. It does not judge the plot, the measurements (Aayadi)
or the layout, which a Vastu expert checks on site.
"""

from __future__ import annotations

from jyotish.panchang import RASIS

DIRECTIONS = ("East", "South", "West", "North")


def house_facing(janma_rasi: str) -> dict:
    """The favourable facing for a janma rasi, with the rasis that share it."""
    i = RASIS.index(janma_rasi)
    direction = DIRECTIONS[i % 4]
    group = [r for k, r in enumerate(RASIS) if k % 4 == i % 4]
    return {"rasi": janma_rasi, "direction": direction, "rasis_with_this_direction": group, "rule": "janma_rasi"}
