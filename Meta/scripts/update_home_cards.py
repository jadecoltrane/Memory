#!/usr/bin/env python3
"""安全更新 Home.md 日更内容卡的防呆脚本（只改 generated 与底部三张卡，锁死全部 DataviewJS）。

用法:
  python3 Meta/scripts/update_home_cards.py --check
  python3 Meta/scripts/update_home_cards.py --date 2026-12-03 \
      --draw-file draw.md --seed-file seed.md --read-file read.md [--dry-run]
  python3 Meta/scripts/update_home_cards.py --json payload.json [--dry-run]

payload.json 格式:
  {
    "date": "2026-12-03",
    "draw": "> [!draw] 🎴 今日抽卡\\n> #### 标题\\n...",
    "seed": "> [!seed] 🌱 今日延伸\\n> #### 标题\\n...",
    "read": "> [!read] 📖 今日一读 · 复核\\n> #### 标题\\n..."
  }
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
DEFAULT_HOME = ROOT / "Home.md"

EXPECTED_VIEWS = (
    "Meta/dataview/home-diagnostics",
    "Meta/dataview/home-header",
    "Meta/dataview/home-everyday",
    "Meta/dataview/home-explore",
)
VALID_READ_GENRES = ("对撞", "核查", "复核", "串线", "反例", "旧信")

PLACEHOLDER_PATTERNS = (
    re.compile(r"\bPLACEHOLDER_[A-Z0-9_]+\b"),
    re.compile(r"为简短[，,]?\s*实际上传时"),
    re.compile(r"//\s*\.\.\.\s*\(?为简短"),
    re.compile(r"其余代码省略|省略其余内容"),
)

DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
DATAVIEW_BLOCK_RE = re.compile(r"```dataviewjs\n(.*?)```", re.S)
VIEW_CALL_RE = re.compile(r'await\s+dv\.view\(\s*["\']([^"\']+)["\']')


def find_placeholder_hits(text: str) -> list[str]:
    hits: list[str] = []
    for pat in PLACEHOLDER_PATTERNS:
        m = pat.search(text)
        if m:
            hits.append(m.group(0))
    return hits


def validate_card(kind: str, card: str) -> list[str]:
    errs: list[str] = []
    cleaned = card.strip()
    if not cleaned:
        return [f"[{kind}] 内容为空"]
    hits = find_placeholder_hits(cleaned)
    if hits:
        errs.append(f"[{kind}] 检测到占位符或截断标记: {', '.join(hits)}")
    lines = cleaned.splitlines()
    if not all(ln.startswith(">") for ln in lines):
        errs.append(f"[{kind}] 卡片每一行都必须以 `>` 开头（空行请写 `>`）")
    first = lines[0].strip()
    if kind == "draw":
        if first != "> [!draw] 🎴 今日抽卡":
            errs.append(f"[draw] 首行必须是 `> [!draw] 🎴 今日抽卡`，实际为 `{first}`")
    elif kind == "seed":
        if first != "> [!seed] 🌱 今日延伸":
            errs.append(f"[seed] 首行必须是 `> [!seed] 🌱 今日延伸`，实际为 `{first}`")
    elif kind == "read":
        m = re.fullmatch(r"> \[!read\] 📖 今日一读 · (\S+)", first)
        if not m:
            errs.append(f"[read] 首行必须是 `> [!read] 📖 今日一读 · <体裁>`，实际为 `{first}`")
        elif m.group(1) not in VALID_READ_GENRES:
            errs.append(
                f"[read] 体裁 `{m.group(1)}` 不在闭集 {'/'.join(VALID_READ_GENRES)} 内"
            )
    if len(lines) < 3 or not re.match(r"^>\s*####\s+\S+", lines[1]):
        errs.append(f"[{kind}] 第二行必须是 `> #### <一句话小标题>` 且卡片正文不能为空")
    return errs


def split_home_prefix(home_text: str) -> tuple[str, str]:
    """返回 (frontmatter+全部DataviewJS前缀, 原探索卡片部分)。"""
    draw_match = re.search(r"(?m)^> \[!draw\]", home_text)
    if not draw_match:
        raise ValueError("Home.md 找不到 `> [!draw]` 起始位置，拒绝覆盖")
    prefix = home_text[: draw_match.start()].rstrip("\n")
    suffix = home_text[draw_match.start() :]
    return prefix, suffix


def validate_home_structure(home_text: str, root: Path = ROOT) -> list[str]:
    errs: list[str] = []
    hits = find_placeholder_hits(home_text)
    if hits:
        errs.append(f"Home.md 含占位符或截断标记: {', '.join(hits)}")

    fm_match = re.match(r"^---\n(.*?)\n---\n", home_text, re.S)
    if not fm_match:
        errs.append("Home.md 缺少合法 YAML frontmatter")
    else:
        fm = fm_match.group(1)
        if not re.search(r"(?m)^cssclasses:\s*workbench\s*$", fm):
            errs.append("Home.md frontmatter 缺少 `cssclasses: workbench`")
        gen_m = re.search(r"(?m)^generated:\s*(\S+)\s*$", fm)
        if not gen_m or not DATE_RE.match(gen_m.group(1)):
            errs.append("Home.md frontmatter 缺少合法 `generated: YYYY-MM-DD`")

    blocks = DATAVIEW_BLOCK_RE.findall(home_text)
    if len(blocks) != len(EXPECTED_VIEWS):
        errs.append(
            f"Home.md 必须包含恰 {len(EXPECTED_VIEWS)} 个 dataviewjs 块，实际为 {len(blocks)} 个"
        )
    else:
        for i, (block, expected) in enumerate(zip(blocks, EXPECTED_VIEWS), 1):
            lines = [ln for ln in block.rstrip().splitlines() if ln.strip()]
            if lines and lines[-1].lstrip().startswith("//"):
                errs.append(f"Home.md 第 {i} 个 dataviewjs 块以行注释结尾")
            m = VIEW_CALL_RE.search(block)
            if not m or m.group(1) != expected:
                errs.append(
                    f"Home.md 第 {i} 个 dataviewjs 块必须调用 `dv.view(\"{expected}\")`"
                )
            elif not (root / f"{expected}.js").is_file():
                errs.append(f"Home.md 引用的视图脚本不存在: {expected}.js")

    try:
        _, suffix = split_home_prefix(home_text)
    except ValueError as exc:
        errs.append(str(exc))
        return errs

    card_chunks = re.split(r"\n{2,}(?=> \[!(?:draw|seed|read)\])", suffix.strip())
    if len(card_chunks) != 3:
        errs.append(
            f"Home.md 探索区必须恰有 3 张以空行分隔的独立卡片（draw/seed/read），实际解析到 {len(card_chunks)} 段"
        )
    else:
        for kind, chunk in zip(("draw", "seed", "read"), card_chunks):
            errs.extend(validate_card(kind, chunk))
    return errs


def build_updated_home(
    original_text: str,
    date_str: str,
    draw_card: str,
    seed_card: str,
    read_card: str,
    root: Path = ROOT,
) -> str:
    if not DATE_RE.match(date_str):
        raise ValueError(f"日期格式必须是 YYYY-MM-DD，收到: {date_str!r}")

    pre_errs = validate_home_structure(original_text, root=root)
    if pre_errs:
        raise ValueError("原 Home.md 结构异常，拒绝更新:\n- " + "\n- ".join(pre_errs))

    card_errs: list[str] = []
    for kind, body in (("draw", draw_card), ("seed", seed_card), ("read", read_card)):
        card_errs.extend(validate_card(kind, body))
    if card_errs:
        raise ValueError("新卡片校验未通过:\n- " + "\n- ".join(card_errs))

    prefix, _ = split_home_prefix(original_text)
    orig_blocks = DATAVIEW_BLOCK_RE.findall(prefix)

    fm_match = re.match(r"^---\n(.*?)\n---(\n.*)", prefix, re.S)
    if not fm_match:
        raise ValueError("Home.md frontmatter 解析失败")
    fm_body, rest = fm_match.group(1), fm_match.group(2)
    new_fm_body, replaced = re.subn(
        r"(?m)^generated:\s*\S+\s*$", f"generated: {date_str}", fm_body, count=1
    )
    if replaced != 1:
        raise ValueError("未能唯一替换 frontmatter 的 generated 字段")
    new_prefix = f"---\n{new_fm_body}\n---{rest}"

    if DATAVIEW_BLOCK_RE.findall(new_prefix) != orig_blocks:
        raise ValueError("内部校验失败：DataviewJS 代码块发生变化")

    assembled = (
        new_prefix.rstrip("\n")
        + "\n\n"
        + draw_card.strip()
        + "\n\n"
        + seed_card.strip()
        + "\n\n"
        + read_card.strip()
        + "\n"
    )
    post_errs = validate_home_structure(assembled, root=root)
    if post_errs:
        raise ValueError("生成结果校验未通过:\n- " + "\n- ".join(post_errs))
    return assembled


def atomic_write(path: Path, content: str) -> None:
    fd, tmp_name = tempfile.mkstemp(prefix=".home_update_", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(content)
        os.replace(tmp_name, path)
    except Exception:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="安全更新或校验 Home.md 每日三张内容卡")
    parser.add_argument("--home", type=Path, default=DEFAULT_HOME, help="Home.md 路径")
    parser.add_argument("--check", action="store_true", help="仅校验当前 Home.md 结构")
    parser.add_argument("--json", dest="json_file", type=Path, help="含 date/draw/seed/read 的 JSON 文件")
    parser.add_argument("--date", help="北京时间日期 YYYY-MM-DD")
    parser.add_argument("--draw-file", type=Path, help="[!draw] 卡片文件路径")
    parser.add_argument("--seed-file", type=Path, help="[!seed] 卡片文件路径")
    parser.add_argument("--read-file", type=Path, help="[!read] 卡片文件路径")
    parser.add_argument("--dry-run", action="store_true", help="只校验不写入文件")
    args = parser.parse_args(argv)

    home_path: Path = args.home.resolve()
    root = home_path.parent
    original = home_path.read_text(encoding="utf-8")

    if args.check:
        errs = validate_home_structure(original, root=root)
        if errs:
            for err in errs:
                print(f"❌ {err}", file=sys.stderr)
            return 1
        print(f"✓ {home_path.name} 结构校验通过（4 块 DataviewJS + 3 张探索卡完好）")
        return 0

    if args.json_file:
        data = json.loads(args.json_file.read_text(encoding="utf-8"))
        date_str = str(data.get("date", "")).strip()
        draw_card = str(data.get("draw", ""))
        seed_card = str(data.get("seed", ""))
        read_card = str(data.get("read", ""))
    else:
        if not (args.date and args.draw_file and args.seed_file and args.read_file):
            parser.error("更新模式必须提供 --json，或同时提供 --date / --draw-file / --seed-file / --read-file")
        date_str = args.date.strip()
        draw_card = args.draw_file.read_text(encoding="utf-8")
        seed_card = args.seed_file.read_text(encoding="utf-8")
        read_card = args.read_file.read_text(encoding="utf-8")

    try:
        updated = build_updated_home(original, date_str, draw_card, seed_card, read_card, root=root)
    except ValueError as exc:
        print(f"❌ {exc}", file=sys.stderr)
        return 1

    if args.dry_run:
        print(f"✓ dry-run 校验通过（{date_str}，未写入）")
        return 0

    atomic_write(home_path, updated)
    print(f"✓ 已安全更新 {home_path.name}（generated: {date_str}，4 块 DataviewJS 原样锁定）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
