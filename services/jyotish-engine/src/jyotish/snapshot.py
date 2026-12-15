"""Integrity check for the vendored skill snapshot (vendor/SNAPSHOT.md5)."""

from __future__ import annotations

import hashlib
from pathlib import Path

VENDOR_DIR = Path(__file__).resolve().parents[2] / "vendor"
SKILLS_DIR = VENDOR_DIR / "skills"
MANIFEST = VENDOR_DIR / "SNAPSHOT.md5"


def _md5(path: Path) -> str:
    return hashlib.md5(path.read_bytes()).hexdigest()


def verify() -> list[str]:
    """Return a list of problems; empty means the snapshot is untouched."""
    problems: list[str] = []
    listed: set[str] = set()
    for line in MANIFEST.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        digest, name = line.split(maxsplit=1)
        rel = name.lstrip("*").removeprefix("./")
        listed.add(rel)
        target = SKILLS_DIR / rel
        if not target.is_file():
            problems.append(f"missing: {rel}")
        elif _md5(target) != digest:
            problems.append(f"modified: {rel}")
    for path in SKILLS_DIR.rglob("*"):
        if path.is_file() and "__pycache__" not in path.parts and ".pytest_cache" not in path.parts:
            rel = path.relative_to(SKILLS_DIR).as_posix()
            if rel not in listed:
                problems.append(f"unlisted: {rel}")
    return problems


def fingerprint() -> str:
    """Short hash of the manifest itself, reported by /v1/version."""
    return hashlib.sha256(MANIFEST.read_bytes()).hexdigest()[:12]
