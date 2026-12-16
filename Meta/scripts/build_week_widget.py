"""Generate the plain Markdown source for Obsidian's official View Note widget."""
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
import argparse

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "Profile/规划/每周计划.md"
TARGET = ROOT / "Meta/workbench/这周在做什么.md"


def rows(text, heading):
    active = False
    for line in text.splitlines():
        if line.strip() == "## " + heading:
            active = True
            continue
        if active and line.startswith("## "):
            break
        if active and line.lstrip().startswith("- "):
            yield [part.strip() for part in line.lstrip()[2:].split("|")]


def render(text, today):
    monday = today - timedelta(days=today.weekday())
    sunday = monday + timedelta(days=6)
    items = []
    for row in rows(text, "周重点"):
        if len(row) < 3 or row[0] != monday.isoformat():
            continue
        if row[1] in ("持续", "一次"):
            body = row[2] + ("（" + "／".join(row[3:]) + "）" if len(row) > 3 and row[3] else "")
        else:
            body = "／".join(row[2:])
        if body.strip():
            items.append(body.strip())
    for row in rows(text, "确定日期"):
        if len(row) < 2:
            continue
        try:
            day = date.fromisoformat(row[0])
        except ValueError:
            continue
        body = "／".join(row[1:]).strip()
        if row[0] == day.isoformat() and monday <= day <= sunday and body:
            items.append(day.strftime("%m-%d") + " " + body)
    lines = [monday.strftime("%m.%d") + " — " + sunday.strftime("%m.%d"), ""]
    lines.extend("- " + item for item in items[:6])
    if len(items) > 6:
        lines.append("另有 " + str(len(items) - 6) + " 项")
    if not items:
        lines.append("这周留白")
    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--date", type=date.fromisoformat)
    args = parser.parse_args()
    today = args.date or datetime.now(timezone(timedelta(hours=8))).date()
    result = render(SOURCE.read_text(encoding="utf-8"), today)
    if not TARGET.exists() or TARGET.read_text(encoding="utf-8") != result:
        TARGET.write_text(result, encoding="utf-8")


if __name__ == "__main__":
    main()
