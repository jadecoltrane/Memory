#!/usr/bin/env python3
"""扫描仓库根目录的各类记忆,生成 Meta/index.md — 每条记忆一行,文件名即结论。"""
import datetime
import re
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent.parent
SHANGHAI_TZ = ZoneInfo("Asia/Shanghai")
GENERATED_LINE_RE = re.compile(r"^> 自动生成于 \d{4}-\d{2}-\d{2},", re.M)
SECTIONS = [
    ("Profile", "用户画像"),
    ("Concepts", "概念"),
    ("Notes", "我的收藏"),
    # 日记进索引是 2026-08-16 用户明确要的:让 AI 看得见、能据此了解和分析用户。
    # 一月一个文件所以一年只多 12 行。Works/ 和 Archive/ 不进(它们不是给 AI 读的)。
    ("Diary", "日记"),
]
SKIP_NAMES = {"README.md"}  # 目录说明文件不是记忆


# 分层(Meta/governance/RESOLVER.md 定义):核心=我自己的判断和立场,方法=可执行做法,
# 参考=外部知识,过时了换一份就行——只有参考层适合被淡出/折叠,核心层永不自动降级。
TIERS = {"核心": "🧠", "方法": "🔧", "参考": "📖"}


def today_shanghai(now: datetime.datetime | None = None) -> datetime.date:
    """按北京时间计算索引生成日期,避免 GitHub Actions (UTC) 跨日漂移。"""
    current = now if now is not None else datetime.datetime.now(SHANGHAI_TZ)
    if current.tzinfo is None:
        current = current.replace(tzinfo=datetime.timezone.utc)
    return current.astimezone(SHANGHAI_TZ).date()


def frontmatter(path: Path) -> dict:
    meta = {}
    m = re.match(r"^---\n(.*?)\n---", path.read_text(encoding="utf-8"), re.S)
    if m:
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip()
    return meta


def entry(f: Path, root: Path = ROOT) -> str:
    meta = frontmatter(f)
    extras = [
        f"{label}: {meta[key]}"
        for key, label in (
            ("confidence", "confidence"),
            ("last-verified", "verified"),
            ("verified", "verified"),
            ("last-checked", "checked"),
        )
        if meta.get(key)
    ]
    suffix = f" ({', '.join(extras)})" if extras else ""
    rel = f.relative_to(root).with_suffix("").as_posix()
    return f"[[{rel}|{f.stem}]]{suffix}"


def strip_generated_date(text: str) -> str:
    """屏蔽仅由生成日期变化造成的差异,避免制造空转提交。"""
    return GENERATED_LINE_RE.sub("> 自动生成于 <DATE>,", text, count=1)


def build_index_content(
    root: Path = ROOT,
    generated_date: datetime.date | None = None,
) -> tuple[str, int]:
    stamp = generated_date or today_shanghai()
    lines = [
        "# 记忆索引",
        "",
        f"> 自动生成于 {stamp},勿手改;运行 `python3 Meta/scripts/build_memory_index.py` 更新。",
        "",
    ]
    total = 0
    for dirname, title in SECTIONS:
        files = sorted((root / dirname).rglob("*.md")) if (root / dirname).exists() else []
        files = [f for f in files if f.name not in SKIP_NAMES]
        if not files:
            continue
        older = []
        if dirname == "Diary":
            # 2026-08-16 用户要求:索引里只列最近一个月。日记按 年/年-月.md 命名,
            # 文件名排序即时间序,取最后一个。更早的不列但要留一句话说明它们存在,
            # 否则"日记进索引"就退化成"只有这个月的日记存在过"。
            older, files = files[:-1], files[-1:]
        lines += [f"## {title}", ""]
        if dirname == "Notes":
            # 分层展示:🧠 核心先行,📖 参考垫底——想淡出参考层时,直接从最后一段往下看/折叠
            buckets = {t: [] for t in TIERS}
            for f in files:
                buckets.setdefault(frontmatter(f).get("tier", "未分层"), []).append(f)
            for tier in list(TIERS) + [t for t in buckets if t not in TIERS]:
                group = buckets.get(tier) or []
                if not group:
                    continue
                lines += [f"### {TIERS.get(tier, '❓')} {tier}({len(group)})", ""]
                for f in group:
                    lines.append(f"- {entry(f, root)}")
                    total += 1
                lines.append("")
            continue
        for f in files:
            lines.append(f"- {entry(f, root)}")
            total += 1
        if older:
            lines.append(
                f"- *更早的 {len(older)} 个月在 `Diary/` 下(最早 {older[0].stem}),"
                "刻意不列进索引;要看更早的自己去翻那个目录。*"
            )
        lines.append("")
    lines.append(f"共 {total} 条记忆。")
    return "\n".join(lines) + "\n", total


def sync_index(
    root: Path = ROOT,
    generated_date: datetime.date | None = None,
) -> tuple[bool, int]:
    index_path = root / "Meta" / "index.md"
    new_content, total = build_index_content(root=root, generated_date=generated_date)
    if index_path.exists():
        existing = index_path.read_text(encoding="utf-8")
        if strip_generated_date(existing) == strip_generated_date(new_content):
            return False, total
    index_path.parent.mkdir(parents=True, exist_ok=True)
    index_path.write_text(new_content, encoding="utf-8")
    return True, total


def week_plan_rows(text, heading):
    active = False
    for line in text.splitlines():
        if line.strip() == "## " + heading:
            active = True
            continue
        if active and line.startswith("## "):
            break
        if active and line.lstrip().startswith("- "):
            yield [part.strip() for part in line.lstrip()[2:].split("|")]


def render_home_widget_summary(text, today):
    monday = today - datetime.timedelta(days=today.weekday())
    sunday = monday + datetime.timedelta(days=6)
    items = []
    for row in week_plan_rows(text, "周重点"):
        if len(row) < 3 or row[0] != monday.isoformat():
            continue
        if row[1] in ("持续", "一次"):
            body = row[2] + ("（" + "／".join(row[3:]) + "）" if len(row) > 3 and row[3] else "")
        else:
            body = "／".join(row[2:])
        if body.strip():
            items.append(body.strip())
    for row in week_plan_rows(text, "确定日期"):
        if len(row) < 2:
            continue
        try:
            day = datetime.date.fromisoformat(row[0])
        except ValueError:
            continue
        body = "／".join(row[1:]).strip()
        if row[0] == day.isoformat() and monday <= day <= sunday and body:
            items.append(day.strftime("%m-%d") + " " + body)
    lines = ["这周在做什么 · " + monday.strftime("%m.%d") + " — " + sunday.strftime("%m.%d")]
    lines.extend("· " + item for item in items[:6])
    if len(items) > 6:
        lines.append("另有 " + str(len(items) - 6) + " 项")
    if not items:
        lines.append("这周留白")
    return "\n".join(lines)



HOME_FRONT = "---\ncssclasses: workbench\n---\n\n"
HOME_CODE = "```dataviewjs\n"

def sync_home_widget(root: Path = ROOT, generated_date: datetime.date | None = None) -> bool:
    """只替换 Home 的首段组件预览，完整保留四个 Dataview 入口。"""
    path = root / "Home.md"
    source = root / "Profile/规划/每周计划.md"
    old = path.read_text(encoding="utf-8")
    if not old.startswith(HOME_FRONT):
        raise ValueError("Unexpected Home frontmatter")
    body = old[len(HOME_FRONT):]
    if body.startswith(HOME_CODE):
        suffix = body
    elif body.startswith("这周在做什么 · "):
        _, sep, suffix = body.partition("\n\n" + HOME_CODE)
        if not sep:
            raise ValueError("Missing Home Dataview boundary")
        suffix = HOME_CODE + suffix
    else:
        raise ValueError("Unexpected Home preview boundary")
    plan = source.read_text(encoding="utf-8")
    if not all(re.search(r"^## " + name + r"\s*$", plan, re.M) for name in ("周重点", "确定日期")):
        raise ValueError("Missing weekly plan sections")
    summary = render_home_widget_summary(plan, generated_date or today_shanghai())
    new = HOME_FRONT + summary + "\n\n" + suffix
    if new == old:
        return False
    path.write_text(new, encoding="utf-8")
    return True

def main() -> None:
    changed, total = sync_index()
    if sync_home_widget():
        print("Home.md 本周组件预览已更新")
    if changed:
        print(f"Meta/index.md 已更新,共 {total} 条记忆")
    else:
        print(f"Meta/index.md 实质内容无变化,跳过写入(共 {total} 条记忆)")


if __name__ == "__main__":
    main()
