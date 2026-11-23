#!/usr/bin/env python3
"""校验工作台每日私人小黄历：每天现写、字段完整、不误展示昨天的建议。"""

import json
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

HOME = Path("Home.md")
KEYS = ("almanac-day", "almanac-yi", "almanac-ji")


def frontmatter(text):
    match = re.match(r"\A---\r?\n([\s\S]*?)\r?\n---\r?\n", text)
    if not match:
        raise ValueError("Home.md 缺少完整 frontmatter")
    return match.group(1)


def field(meta, key):
    values = re.findall(r"^" + re.escape(key) + r":\s*(.*)$", meta, flags=re.M)
    if len(values) != 1:
        raise ValueError(f"{key} 应恰好出现一次")
    try:
        data = json.loads(values[0])
    except json.JSONDecodeError as exc:
        raise ValueError(f"{key} 必须是双引号包围的简短字符串") from exc
    if not isinstance(data, str):
        raise ValueError(f"{key} 必须是字符串")
    return data.strip()


def check():
    source = HOME.read_text(encoding="utf-8")
    meta = frontmatter(source)
    values = {key: field(meta, key) for key in KEYS}
    day, yi, ji = (values[key] for key in KEYS)
    today = datetime.now(ZoneInfo("Asia/Shanghai")).date().isoformat()
    if day != today:
        raise ValueError(f"小黄历日期 {day!r} 与今日北京时间 {today} 不一致")
    if not re.search(r"^generated:\s*" + re.escape(today) + r"\s*$", meta, re.M):
        raise ValueError("工作台 generated 不是今日北京时间")
    for label, value in (("宜", yi), ("忌", ji)):
        if not 4 <= len(value) <= 8:
            raise ValueError(f"{label} 必须为 4–8 字的简短生活建议")
        if any(ch in value for ch in "\r\n\t<>[]{}|") or value.startswith(("宜", "忌")):
            raise ValueError(f"{label} 含不合适的标记或重复前缀")
    if yi == ji:
        raise ValueError("宜与忌不能相同")
    if "wb-mini-almanac" not in source or "firePairs" in source:
        raise ValueError("Home 应为时钟下的每日文字，而非静态轮换数组")

    # 对比本次日更前的 HEAD：隔日不能整对复用；同日重试可以原文保留。
    old = subprocess.run(
        ["git", "-c", "core.quotepath=false", "show", "HEAD:Home.md"],
        capture_output=True, text=True, encoding="utf-8", check=False,
    )
    if old.returncode == 0:
        try:
            old_meta = frontmatter(old.stdout)
            old_values = {key: field(old_meta, key) for key in KEYS}
        except ValueError:
            old_values = None  # 首次迁移的旧版不含这些字段
        if old_values and old_values["almanac-day"] != today:
            if old_values["almanac-yi"] == yi and old_values["almanac-ji"] == ji:
                raise ValueError("与前一天的宜忌完全相同，请重新结合今日情况现写")
    print(f"私人小黄历 OK：{day} | 宜 {yi} | 忌 {ji}")


if __name__ == "__main__":
    try:
        check()
    except (OSError, ValueError) as exc:
        print(f"私人小黄历校验失败：{exc}", file=sys.stderr)
        sys.exit(1)
