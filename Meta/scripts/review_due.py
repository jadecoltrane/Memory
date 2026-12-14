#!/usr/bin/env python3
"""还有没有到期未做的硬事实 notes 复核?给 weekly-gc 的省成本闸门用。

新口径（Meta/governance/GC.md）：
- 仅 `checkable: true` 的硬事实笔记进入队列，`checkable: false` 一律跳过。
- 一次核完关键硬事实并收窄表述后改 `verified: true` 直接结案出队，不再每 180 天重查。
- 尚未核实（`verified != true`）的 `checkable: true` 笔记：建库满 30 天即到期；缺有效 `created` 立即到期。
- 时效会变的参考层内容交由 `expires`（gc_report.py）承接，不叠床架屋。

输出一行 `due=N`,退出码恒为 0。
"""
import datetime
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
TODAY = datetime.date.today()

FIRST_CHECK_DAYS = 30    # 从没核过的硬事实笔记,建库 30 天内查一次


def frontmatter(text: str) -> dict:
    m = re.match(r"^---\n(.*?)\n---", text, re.S)
    out = {}
    if m:
        for line in m.group(1).splitlines():
            if ":" in line and not line[:1].isspace():
                k, _, v = line.partition(":")
                out[k.strip()] = v.strip()
    return out


def due_notes(root: Path | None = None, today: datetime.date | None = None) -> list:
    base = root if root is not None else ROOT
    now = today if today is not None else TODAY
    notes_dir = base / "Notes"
    if not notes_dir.is_dir():
        return []
    out = []
    for p in sorted(notes_dir.rglob("*.md")):
        text = p.read_text(encoding="utf-8")
        fm = frontmatter(text)
        if str(fm.get("checkable", "")).lower() != "true":
            continue
        if str(fm.get("verified", "")).lower() == "true":
            continue  # 核过即结案，不再循环重查
        d = fm.get("created", "")
        try:
            start = datetime.date.fromisoformat(d)
        except ValueError:
            out.append(p)
            continue
        if (now - start).days >= FIRST_CHECK_DAYS:
            out.append(p)
    return out


if __name__ == "__main__":
    d = due_notes()
    print(f"due={len(d)}")
    for p in d:
        print(f"  {p.relative_to(ROOT).as_posix()}")
