#!/usr/bin/env python3
"""简讯体检：Home 中文标题不带媒体来源，正文末尾必须有可点击的原报道链接。

固定 RSS 候选清单保存 URL，用(原文标题, 原报道 URL)匹配候选行，
核验中国组与跨日去重；网页实际可打开与文章匹配的检查在发布前执行，
同时校验新闻位置、版式、影响段和汽车内容上限。

用法：python3 Meta/scripts/check_news_brief.py
"""

from __future__ import annotations

import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
HOME = ROOT / "Home.md"
CANDIDATES = ROOT / ".news-candidates.md"

TITLE_RE = re.compile(r"^> \[!feed\][+-]? 简讯\s*$")
DV_BLOCK_RE = re.compile(r"^```dataviewjs[ \t]*\n(.*?)^```[ \t]*$", re.M | re.S)
RHYTHM_MARK = "// 🌿 生活节奏："
ART_MARK = 'const artHeading = dv.container.createEl("div", { cls: "wb-life-editorial-heading wb-art-editorial-heading", text: "DAILY ART" });'
REUNION_MARK = "// 随机重逢:"
ARTICLE_LINK_RE = re.compile(r"^原文：\[查看原文\]\((https://[^)\s]+)\)$")
LINK_RE = re.compile(r"https?://|www\.|\[[^\]]+\]\([^)]+\)")
EMPTY_MARK = "今日未抓到"
MAX_ITEMS = 4
CAR_RE = re.compile(r"汽车|车企|车市|车机|车型|电动车|新能源车|中国车|买车|座舱|HMI|智驾|出海")  # 行业词;「打车」这类日常出行不算


def candidate_entries(pool: str) -> tuple[set[tuple[str, str]], set[tuple[str, str]]]:
    """读取固定 RSS 候选清单，返回 (全部候选, 中国组) 的标题与文章 URL 组合。"""
    all_entries: set[tuple[str, str]] = set()
    china_entries: set[tuple[str, str]] = set()
    group = ""
    for line in pool.splitlines():
        heading = re.match(r"^##\s+(.+?)\s*$", line)
        if heading:
            group = heading.group(1)
            continue
        if not line.startswith("- "):
            continue
        fields = line[2:].split(" | ", 4)
        if len(fields) < 5:
            continue
        source, title, url = (part.strip() for part in fields[1:4])
        if not source or not title or not url.startswith(("https://", "http://")):
            continue
        entry = (title, url)
        all_entries.add(entry)
        if group == "中国":
            china_entries.add(entry)
    return all_entries, china_entries


def feed_block(text: str) -> tuple[int, int, list[str]] | None:
    """返回 (起始行号, 结束行号, 去掉 '> ' 前缀的正文行)。"""
    lines = text.split("\n")
    starts = [i for i, l in enumerate(lines) if TITLE_RE.match(l)]
    if len(starts) != 1:
        return None
    s = starts[0]
    e = s + 1
    while e < len(lines) and lines[e].startswith(">"):
        e += 1
    body = [re.sub(r"^> ?", "", l) for l in lines[s + 1 : e]]
    return s, e, body


def split_items(body: list[str]) -> list[list[str]]:
    items, cur = [], []
    for l in body:
        if l.strip() == "---":
            items.append(cur)
            cur = []
        else:
            cur.append(l)
    items.append(cur)
    return [[l for l in it] for it in items if any(x.strip() for x in it)]


def check_item(n: int, item: list[str]) -> list[str]:
    errs = []
    lines = list(item)
    while lines and not lines[0].strip():
        lines.pop(0)
    if len(lines) < 4:
        return [f"第 {n} 条太短:须有原文标题、中文标题、正文和原文链接"]
    if not re.fullmatch(r"\*\*[^*].*\*\*\s*", lines[0]):
        errs.append(f"第 {n} 条第一行不是 **粗体原文标题**:{lines[0][:40]}")
    if not lines[1].strip() or "来源：" in lines[1] or "来源:" in lines[1] or LINK_RE.search(lines[1]):
        errs.append(f"第 {n} 条第二行必须是中文标题，不得附来源或网址:{lines[1][:60]}")
    meaningful = [line.strip() for line in lines[2:] if line.strip()]
    if not meaningful:
        errs.append(f"第 {n} 条没有正文和原文链接")
        return errs
    match = ARTICLE_LINK_RE.fullmatch(meaningful[-1])
    if not match:
        errs.append(f"第 {n} 条末行须为「原文：[查看原文](https://对应文章网址)」")
    else:
        url = match.group(1)
        if not re.match(r"^https://[^/]+\.[^/]+/.+", url):
            errs.append(f"第 {n} 条链接不是具体文章页面:{url[:75]}")
    body_end = lines.index(meaningful[-1]) if match else len(lines)
    other = "\n".join(lines[:body_end])
    if LINK_RE.search(other):
        errs.append(f"第 {n} 条在正文末行以外还有外链：每条只能有一个原文链接")
    body = "\n".join(lines[2:body_end]).strip()
    if not body:
        errs.append(f"第 {n} 条没有正文")
    else:
        if any(p.strip().startswith("**") for p in body.split("\n\n") if p.strip()):
            errs.append(f"第 {n} 条正文不能以粗体开头（CSS 会将其识别为标题）")
        if not re.search(r"影响[::]", body):
            errs.append(f"第 {n} 条正文缺少「影响:」")
    return errs


def links_to_car(item: list[str]) -> bool:
    """这条的「影响:」那句有没有往车上扯。"""
    m = re.search(r"影响[::]([^\n]*)", "\n".join(item))
    return bool(m and CAR_RE.search(m.group(1)))


def original_title(item: list[str]) -> str:
    lines = [line.strip() for line in item if line.strip()]
    if not lines:
        return ""
    match = re.fullmatch(r"\*\*(.+)\*\*", lines[0])
    return match.group(1).strip() if match else ""


def item_url(item: list[str]) -> str:
    lines = [line.strip() for line in item if line.strip()]
    if not lines:
        return ""
    match = ARTICLE_LINK_RE.fullmatch(lines[-1])
    return match.group(1) if match else ""


def previous_titles(text: str) -> set[str]:
    """跨日以原文标题去重；当天同日期反复生成不与自己比较。"""
    try:
        old = subprocess.run(
            ["git", "-c", "core.quotepath=false", "show", "HEAD:Home.md"],
            cwd=ROOT, capture_output=True, text=True, check=True
        ).stdout
    except (subprocess.CalledProcessError, FileNotFoundError):
        return set()
    generated = lambda t: (re.search(r"^generated:\s*(\S+)", t, re.M) or [None, None])[1]
    if generated(old) == generated(text):
        return set()
    old_block = feed_block(old)
    return {original_title(it) for it in split_items(old_block[2]) if original_title(it)} if old_block else set()


def main() -> int:
    text = HOME.read_text(encoding="utf-8")
    blk = feed_block(text)
    if blk is None:
        n = sum(1 for l in text.split("\n") if TITLE_RE.match(l))
        print(f"✗ Home.md 里 `> [!feed] 简讯` 应该正好一张,现在 {n} 张", file=sys.stderr)
        return 1
    s, e, body = blk
    errs = []

    before = "\n".join(text.split("\n")[:s]).rstrip("\n")
    after = "\n".join(text.split("\n")[e:]).lstrip("\n")
    # 块内允许已有防双击前导代码；以完整代码块与独立业务标记验证真实顺序。
    before_blocks = list(DV_BLOCK_RE.finditer(before))
    if (
        len(before_blocks) < 2
        or RHYTHM_MARK not in before_blocks[-2].group(1)
        or ART_MARK not in before_blocks[-1].group(1)
        or before[before_blocks[-2].end():before_blocks[-1].start()].strip()
        or before[before_blocks[-1].end():].strip()
    ):
        errs.append("简讯前必须依次紧接生活节奏、画作 DataviewJS 块(只许空行)")
    following = DV_BLOCK_RE.match(after)
    if not following or REUNION_MARK not in following.group(1):
        errs.append("简讯后必须紧接随机重逢 DataviewJS 块(只许空行)")

    items = split_items(body)
    joined = "\n".join(body)
    if EMPTY_MARK in joined and len(items) == 1 and not LINK_RE.search(joined):
        print(f"⚠ 简讯今天是空的(写了「{EMPTY_MARK}」),放行")
    else:
        if not 1 <= len(items) <= MAX_ITEMS:
            errs.append(f"简讯应为 1–{MAX_ITEMS} 条(平时正好 4 条),现在 {len(items)} 条")
        for i, it in enumerate(items, 1):
            errs += check_item(i, it)
        car = [i for i, it in enumerate(items, 1) if links_to_car(it)]
        if len(car) > 1:
            errs.append(f"第 {car} 条的「影响」都扯到了车——「影响」讲这事本身带来的变化,别往车上扯(用户:不要强行关联)")
        if len(items) < MAX_ITEMS:
            print(f"⚠ 简讯只有 {len(items)} 条(平时 4 条);搜不到就少写是对的,别硬凑")

        titles = [original_title(it) for it in items]
        entries = {(original_title(it), item_url(it)) for it in items}
        duplicates = sorted({title for title in titles if title and titles.count(title) > 1})
        if duplicates:
            errs.append(f"重复的新闻原文标题:{duplicates}")
        if CANDIDATES.exists():
            all_candidates, china = candidate_entries(CANDIDATES.read_text(encoding="utf-8"))
            outside = sorted(entry for entry in entries if entry not in all_candidates)
            if outside:
                errs.append(f"新闻原文标题或文章 URL 不在候选清单中:{outside}")
            if china and not (china & entries):
                errs.append("没有中国的新闻:候选清单「## 中国」有候选,须选至少一条")
        elif os.environ.get("GITHUB_ACTIONS") == "true":
            errs.append("CI 找不到 .news-candidates.md，无法核对新闻出处")
        else:
            print("⚠ 本地没有 .news-candidates.md，跳过候选对账(先跑 fetch_news.py)")
        stale = set(titles) & previous_titles(text)
        if stale:
            errs.append(f"和上一期简讯撞了原文标题:{sorted(stale)}")

    if errs:
        for x in errs:
            print("✗ " + x, file=sys.stderr)
        return 1
    print(f"✓ 简讯 {len(items)} 条,版式和位置都对")
    return 0


if __name__ == "__main__":
    sys.exit(main())
