#!/usr/bin/env python3
"""Check today's extension ledger, topic cooling, domain breadth, and cross-card overlap."""
import datetime
import re
import sys
from pathlib import Path
from reading_log import similarity, SIM_THRESHOLD

ROOT = Path(__file__).resolve().parents[2]
BREADTH_START = datetime.date(2026, 11, 27)
DOMAINS = [
    "自然科学与地球宇宙",
    "生命科学与医学",
    "工程技术与数学",
    "历史与考古",
    "艺术与设计",
    "社会制度与经济",
    "语言与文化",
    "心理与行为"
]

def rows(path, columns=4):
    result = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if not re.match(r"^-\s*\d{4}-", line):
            continue
        fields = [v.strip() for v in line[2:].split("|")]
        if len(fields) != columns or not all(fields):
            raise ValueError(f"{path.name}: invalid ledger row {line}")
        result.append((datetime.date.fromisoformat(fields[0]), *fields[1:]))
    return result

def check():
    home = (ROOT / "Home.md").read_text(encoding="utf-8")
    date = datetime.date.fromisoformat(re.search(r"^generated:\s*(\d{4}-\d{2}-\d{2})$", home, re.M)[1])
    entries = rows(ROOT / "Meta/延伸台账.md", 5)
    if len({r[0] for r in entries}) != len(entries):
        raise ValueError("duplicate extension dates")
    current = [r for r in entries if r[0] == date]
    if len(current) != 1:
        raise ValueError("missing current extension ledger row")
    _, concept, title, gist, domain = current[0]
    if any(r[4] not in DOMAINS for r in entries):
        raise ValueError("unknown primary domain")
    external = concept.startswith("外部:")
    if external:
        if not concept[3:].strip():
            raise ValueError("missing canonical external topic")
    elif not re.fullmatch(r"Concepts/[^/]+\.md", concept) or not (ROOT / concept).is_file():
        raise ValueError("invalid canonical concept path")
    if date >= BREADTH_START:
        recent = [r for r in entries if 0 <= (date - r[0]).days <= 6]
        if any(r[4] == domain and (date - r[0]).days == 1 for r in recent):
            raise ValueError("same primary domain on consecutive days")
        if sum(r[4] == domain for r in recent) > 2:
            raise ValueError("primary domain appears more than twice in seven days")
        if sum(r[0] >= BREADTH_START and r[1].startswith("Concepts/") for r in recent) > 3:
            raise ValueError("more than three library-anchored extensions in seven days")
    card = re.search(r"^> \[!seed\][^\n]*\n> #### ([^\n]+)\n((?:^>.*\n?)*)", home, re.M)
    if not card or card[1].strip() != title:
        raise ValueError("Home extension and ledger title disagree")
    if not external and not re.search(r"\[\[" + re.escape(concept[:-3]) + r"(?:\||\]\])", card[2]):
        raise ValueError("Home extension and ledger concept disagree")
    if date >= BREADTH_START and not re.search(r"\[[^\]\n]+\]\(https?://[^\s)]+\)", card[2]):
        raise ValueError("extension requires an original reading source")
    if date >= BREADTH_START and not re.search(r"\[事实[^\]\n]*\]", card[2]):
        raise ValueError("extension requires a labelled factual basis")
    reading = rows(ROOT / "Meta/阅读台账.md")
    now_read = [r for r in reading if r[0] == date]
    if len(now_read) != 1:
        raise ValueError("missing current reading ledger row")
    def overlap(x, y, label):
        if similarity(x, y) >= SIM_THRESHOLD:
            raise ValueError("extension/reading gist overlap: " + label)
    for day, path, old_title, old_gist, old_domain in entries:
        delta = (date - day).days
        if delta <= 0:
            continue
        if delta <= 14 and path == concept:
            raise ValueError(f"concept cooling: {path}, {day}")
        overlap(gist, old_gist, str(day))
        overlap(title, old_title, str(day))
        if delta <= 14:
            overlap(now_read[0][3], old_gist, f"reading vs extension {day}")
    for day, genre, source, old_gist in reading:
        if 0 <= (date - day).days <= 14:
            overlap(gist, old_gist, f"extension vs reading {day}")
            if not external and concept[:-3] in [v.strip().removesuffix(".md") for v in source.split(" + ")]:
                raise ValueError(f"extension concept also used in reading {day}")
    print("✓ Extension ledger, topic cooling, domain breadth and mechanical cross-card checks passed; source/semantic review still required.")

if __name__ == "__main__":
    try:
        if sys.argv[1:] != ["--check"]:
            raise ValueError("usage: seed_log.py --check")
        check()
    except (ValueError, OSError, TypeError) as exc:
        print(f"✗ {exc}", file=sys.stderr)
        sys.exit(1)
