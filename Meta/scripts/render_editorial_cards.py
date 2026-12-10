#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""小红书白底长文书页风 3:4 渲染器（Playwright HTML -> 2x PNG）。

权威规范：Meta/collaboration/XHS_EDITORIAL_SYSTEM.md
特点：
- 纯净白底 #FFFFFF + 思源宋体长文自然分页（绝不跨页硬截断句子）
- 顶部预留 112px 安全区，避开小红书右上角自带页码浮标
- 每篇支持 accent="random" 从 6 个低饱和书卷点缀色中随机抽选 1 个（整篇统一）
- 支持模块：cover / section / p(支持 **加粗** 与 ==轻下划线==) / quote / list / image

用法：
  python3 Meta/scripts/render_editorial_cards.py deck.json --out out_dir
"""
from __future__ import annotations

import argparse
import html
import json
import pathlib
import random
import re
import sys
from typing import Any

from playwright.sync_api import sync_playwright

ACCENTS: dict[str, dict[str, str]] = {
    "clay": {"name": "陶褐", "hex": "#9A5B44", "rgba_u": "rgba(154, 91, 68, 0.42)", "slip": "#FAF9F7"},
    "slate": {"name": "黛青", "hex": "#516B7D", "rgba_u": "rgba(81, 107, 125, 0.42)", "slip": "#F7F9FA"},
    "moss": {"name": "苔绿", "hex": "#5A7260", "rgba_u": "rgba(90, 114, 96, 0.42)", "slip": "#F7FAF8"},
    "plum": {"name": "烟紫", "hex": "#7A5C70", "rgba_u": "rgba(122, 92, 112, 0.42)", "slip": "#FAF7F9"},
    "ochre": {"name": "枯茶", "hex": "#8F7046", "rgba_u": "rgba(143, 112, 70, 0.42)", "slip": "#FAF9F5"},
    "inkblue": {"name": "藏蓝", "hex": "#3F5878", "rgba_u": "rgba(63, 88, 120, 0.42)", "slip": "#F7F8FA"},
}


def format_inline(text: str) -> str:
    """转义 HTML 后解析 **加粗** 与 ==轻下划线==。"""
    escaped = html.escape(text, quote=True)
    escaped = re.sub(r"==(.+?)==", r'<span class="u">\1</span>', escaped)
    escaped = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", escaped)
    return escaped


def build_css(accent: dict[str, str]) -> str:
    return f"""
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: 1080px; height: 1440px; overflow: hidden;
  background: #FFFFFF; color: #242220;
  font-family: 'Noto Serif CJK SC', 'Songti SC', serif;
  -webkit-font-smoothing: antialiased;
}}
:root {{
  --accent: {accent["hex"]};
  --accent-u: {accent["rgba_u"]};
  --slip-bg: {accent["slip"]};
}}
.page {{
  width: 1080px; height: 1440px;
  padding: 112px 98px 66px;
  display: flex; flex-direction: column; justify-content: space-between;
  background: #FFFFFF;
}}
.prose {{ flex: 1; display: flex; flex-direction: column; }}

/* 封面扉页区 */
.cover-head {{ margin-bottom: 48px; }}
.kicker {{
  font-family: 'Noto Sans CJK SC', 'PingFang SC', sans-serif;
  font-size: 21px; letter-spacing: 0.16em; color: var(--accent);
  font-weight: 400; margin-bottom: 26px;
  display: flex; align-items: center; gap: 14px;
}}
.kicker::before {{ content: ""; width: 22px; height: 1.5px; background: var(--accent); opacity: 0.85; }}
.cover-title {{
  font-size: 56px; line-height: 1.38; font-weight: 700;
  color: #1A1816; letter-spacing: 0.01em; margin-bottom: 34px;
}}
.cover-rule {{ width: 48px; height: 1.5px; background: var(--accent); opacity: 0.72; }}

/* 正文段落 */
.prose p {{
  font-size: 35px; line-height: 1.82; color: #2B2825;
  margin-bottom: 30px; font-weight: 400;
}}
.prose p:last-child {{ margin-bottom: 0; }}
.prose strong {{ font-weight: 700; color: #191715; }}
.u {{
  text-decoration: none;
  border-bottom: 2px solid var(--accent-u);
  padding-bottom: 3px;
}}

/* 章节小标题 */
.sec-wrap {{ margin: 10px 0 32px; }}
.sec-wrap.first {{ margin-top: 2px; }}
.sec-num {{
  font-family: 'Noto Sans CJK SC', sans-serif;
  font-size: 19px; letter-spacing: 0.2em; color: var(--accent);
  margin-bottom: 10px; display: block;
}}
.sec-h {{ font-size: 42px; line-height: 1.4; font-weight: 700; color: #1A1816; }}

/* 纸条摘录 */
.note-slip {{
  background: var(--slip-bg);
  border-left: 2.5px solid var(--accent);
  padding: 20px 28px; margin: 2px 0 32px;
  font-size: 32px; line-height: 1.74; color: #433C36;
}}
.note-slip .label {{
  display: block;
  font-family: 'Noto Sans CJK SC', sans-serif;
  font-size: 20px; letter-spacing: 0.12em; color: var(--accent);
  margin-bottom: 8px;
}}

/* 极简无框分点 */
.essay-list {{
  list-style: none; margin: 2px 0 32px;
  display: flex; flex-direction: column; gap: 22px;
}}
.essay-list li {{
  position: relative; padding-left: 28px;
  font-size: 34px; line-height: 1.78; color: #2B2825;
}}
.essay-list li::before {{
  content: ""; position: absolute; left: 2px; top: 24px;
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--accent); opacity: 0.8;
}}

/* 居中插图块与极简线框示意图 */
.figure {{ margin: 8px 0 32px; text-align: center; }}
.figure img {{
  max-width: 100%; max-height: 520px; object-fit: contain;
  border: 1px solid #EAE6DF; display: block; margin: 0 auto;
}}
.diagram-box {{
  background: var(--slip-bg);
  border: 1px solid #EAE6DF;
  padding: 24px 26px;
  display: flex; justify-content: center; align-items: center;
}}
.diagram-box svg {{ width: 100%; height: auto; display: block; }}
.figure figcaption {{
  margin-top: 12px; font-family: 'Noto Sans CJK SC', sans-serif;
  font-size: 20px; color: #968E85; letter-spacing: 0.04em;
}}

/* 极简书页页脚 */
.folio {{
  display: flex; justify-content: space-between; align-items: center;
  padding-top: 22px; border-top: 1px solid #EFECE7;
  font-family: 'Noto Sans CJK SC', sans-serif;
  font-size: 20px; color: #AEA79E; letter-spacing: 0.12em;
}}
.folio .mark {{
  display: inline-block; width: 5px; height: 5px; border-radius: 50%;
  background: var(--accent); opacity: 0.8; margin-right: 12px; vertical-align: middle;
}}
.folio .num {{ font-variant-numeric: tabular-nums; color: #9B9389; }}
"""


def render_block(block: dict[str, Any], is_first: bool, base_dir: pathlib.Path) -> str:
    btype = block["type"]
    if btype == "cover":
        title_html = "<br/>".join(html.escape(line) for line in block["title_lines"])
        kicker_html = f'<div class="kicker">{html.escape(block["kicker"])}</div>' if block.get("kicker") else ""
        return (
            f'<div class="cover-head">{kicker_html}'
            f'<h1 class="cover-title">{title_html}</h1>'
            f'<div class="cover-rule"></div></div>'
        )
    if btype == "section":
        cls = "sec-wrap first" if is_first else "sec-wrap"
        num_html = f'<span class="sec-num">{html.escape(block["num"])}</span>' if block.get("num") else ""
        title_html = "<br/>".join(html.escape(line) for line in block.get("title_lines", [block.get("title", "")]))
        return f'<div class="{cls}">{num_html}<h2 class="sec-h">{title_html}</h2></div>'
    if btype == "p":
        return f'<p>{format_inline(block["text"])}</p>'
    if btype == "quote":
        label_html = f'<span class="label">{html.escape(block["label"])}</span>' if block.get("label") else ""
        return f'<div class="note-slip">{label_html}{format_inline(block["text"])}</div>'
    if btype == "list":
        items = "".join(f"<li>{format_inline(item)}</li>" for item in block["items"])
        return f'<ul class="essay-list">{items}</ul>'
    if btype == "image":
        src = pathlib.Path(block["src"])
        if not src.is_absolute():
            src = (base_dir / src).resolve()
        style = f' style="max-height:{int(block["max_height"])}px"' if block.get("max_height") else ""
        cap = f'<figcaption>{html.escape(block["caption"])}</figcaption>' if block.get("caption") else ""
        return f'<figure class="figure"><img src="{src.as_uri()}" alt=""{style}/>{cap}</figure>'
    if btype == "diagram":
        cap = f'<figcaption>{html.escape(block["caption"])}</figcaption>' if block.get("caption") else ""
        return f'<figure class="figure"><div class="diagram-box">{block["svg"]}</div>{cap}</figure>'
    raise ValueError(f"Unknown block type: {btype}")


def pick_accent(accent_spec: str) -> tuple[str, dict[str, str]]:
    if accent_spec == "random":
        key = random.choice(list(ACCENTS.keys()))
        return key, ACCENTS[key]
    if accent_spec not in ACCENTS:
        raise ValueError(f"Unknown accent '{accent_spec}'. Supported: random, {', '.join(ACCENTS)}")
    return accent_spec, ACCENTS[accent_spec]


def render_deck(deck_path: pathlib.Path, out_dir: pathlib.Path, accent_override: str | None = None) -> None:
    data = json.loads(deck_path.read_text(encoding="utf-8"))
    accent_spec = accent_override or data.get("accent", "random")
    accent_key, accent = pick_accent(accent_spec)
    column = data.get("column", "")
    pages = data["pages"]
    total = len(pages)
    css = build_css(accent)
    print(f"ACCENT: {accent_key} ({accent['name']} {accent['hex']})")

    out_dir.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1080, "height": 1440}, device_scale_factor=2)
        for idx, pg in enumerate(pages, start=1):
            blocks_html = "".join(
                render_block(b, i == 0, deck_path.parent) for i, b in enumerate(pg["blocks"])
            )
            page_no = f"{idx:02d} / {total:02d}"
            left_foot = (
                f'<span><i class="mark"></i>{html.escape(column)}</span>'
                if column
                else '<span><i class="mark"></i></span>'
            )
            doc = f"""<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>
<div class="page">
  <div class="prose">{blocks_html}</div>
  <div class="folio">{left_foot}<span class="num">{page_no}</span></div>
</div></body></html>"""
            page.set_content(doc)
            metrics = page.evaluate(
                """() => {
                  const prose = document.querySelector('.prose');
                  const folio = document.querySelector('.folio');
                  const last = prose.lastElementChild;
                  const gap = folio.getBoundingClientRect().top - last.getBoundingClientRect().bottom;
                  return {
                    scrollH: document.documentElement.scrollHeight,
                    clientH: document.documentElement.clientHeight,
                    scrollW: document.documentElement.scrollWidth,
                    clientW: document.documentElement.clientWidth,
                    bottomGap: Math.round(gap)
                  };
                }"""
            )
            fname = pg["file"]
            print(f"{fname} {metrics}")
            if metrics["scrollH"] > metrics["clientH"] + 2 or metrics["scrollW"] > metrics["clientW"] + 2:
                raise RuntimeError(f"Overflow detected on {fname}: {metrics}")
            if metrics["bottomGap"] < 28:
                raise RuntimeError(f"Bottom margin too tight on {fname}: bottomGap={metrics['bottomGap']}px (<28px)")
            page.screenshot(path=str(out_dir / fname))
        browser.close()
    print(f"RENDER_OK ({total} pages -> {out_dir})")


def main() -> int:
    parser = argparse.ArgumentParser(description="Render white-background 3:4 essay cards via Playwright.")
    parser.add_argument("deck", type=pathlib.Path, help="Path to JSON essay deck specification")
    parser.add_argument("--out", type=pathlib.Path, required=True, help="Output directory for 2x PNGs")
    parser.add_argument("--accent", type=str, default=None, help="Override accent: random or clay/slate/moss/plum/ochre/inkblue")
    args = parser.parse_args()
    render_deck(args.deck, args.out, args.accent)
    return 0


if __name__ == "__main__":
    sys.exit(main())
