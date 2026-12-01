#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""通用电子杂志 × 电子墨水 3:4 文字图卡渲染器（Playwright HTML -> 2x PNG）。

权威规范：Memory/Meta/XHS_EDITORIAL_SYSTEM.md
默认锁定主题：A1 沙丘画廊（可选 A2 墨水经典 / A3 森林墨）
支持锁版版式：L01(封面深页) / L02(左右对照) / L03(三层架构) / L04(大序号目录)
            L05(流程节拍) / L06(2x2四象限) / L07(深页收束宣言)

用法：
  python3 Meta/scripts/render_editorial_cards.py deck.json --out out_dir
"""
from __future__ import annotations

import argparse
import html
import json
import pathlib
import sys
from typing import Any

from playwright.sync_api import sync_playwright

THEMES: dict[str, dict[str, dict[str, str]]] = {
    "A1": {
        "name": "A1 沙丘画廊",
        "en": "STYLE A1 · DUNE GALLERY",
        "dark": {
            "bg": "#1B1714",
            "ink": "#F2EBE0",
            "sub": "#C8BEB0",
            "muted": "#8E8275",
            "hairline": "rgba(242, 235, 224, 0.18)",
            "accent": "#D27B52",
            "accent_text": "#E1936D",
            "glow": "rgba(210, 123, 82, 0.18)",
            "glow2": "rgba(180, 145, 105, 0.10)",
            "soft_tint": "rgba(242, 235, 224, 0.04)",
        },
        "light": {
            "bg": "#F3EDE2",
            "ink": "#1F1A14",
            "body": "#3E362E",
            "muted": "#847768",
            "hairline": "rgba(31, 26, 20, 0.16)",
            "accent": "#A84F2D",
            "accent_text": "#944122",
            "soft_tint": "rgba(168, 79, 45, 0.055)",
        },
    },
    "A2": {
        "name": "A2 墨水经典",
        "en": "STYLE A2 · INK CLASSIC",
        "dark": {
            "bg": "#121214",
            "ink": "#F4F2EC",
            "sub": "#C7C5BE",
            "muted": "#888680",
            "hairline": "rgba(244, 242, 236, 0.18)",
            "accent": "#C84B3B",
            "accent_text": "#E06B5A",
            "glow": "rgba(200, 75, 59, 0.14)",
            "glow2": "rgba(255, 255, 255, 0.05)",
            "soft_tint": "rgba(244, 242, 236, 0.04)",
        },
        "light": {
            "bg": "#F1EFEA",
            "ink": "#0E0E10",
            "body": "#36363B",
            "muted": "#767572",
            "hairline": "rgba(14, 14, 16, 0.18)",
            "accent": "#B93829",
            "accent_text": "#9E2D20",
            "soft_tint": "rgba(14, 14, 16, 0.04)",
        },
    },
    "A3": {
        "name": "A3 森林墨",
        "en": "STYLE A3 · FOREST INK",
        "dark": {
            "bg": "#16241B",
            "ink": "#F5F1E8",
            "sub": "#C8D0C6",
            "muted": "#869689",
            "hairline": "rgba(245, 241, 232, 0.16)",
            "accent": "#C7A264",
            "accent_text": "#D7B67C",
            "glow": "rgba(199, 162, 100, 0.15)",
            "glow2": "rgba(74, 128, 92, 0.14)",
            "soft_tint": "rgba(245, 241, 232, 0.04)",
        },
        "light": {
            "bg": "#F2F1EA",
            "ink": "#16211A",
            "body": "#344239",
            "muted": "#6F7E74",
            "hairline": "rgba(22, 33, 26, 0.16)",
            "accent": "#8F6D34",
            "accent_text": "#785925",
            "soft_tint": "rgba(143, 109, 52, 0.055)",
        },
    },
}

COMMON_CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 1080px; height: 1440px; overflow: hidden;
  font-family: 'Noto Sans CJK SC', 'PingFang SC', sans-serif;
  -webkit-font-smoothing: antialiased;
}
.canvas {
  position: relative; width: 1080px; height: 1440px;
  padding: 64px 76px 56px;
  display: flex; flex-direction: column; justify-content: space-between;
}
.serif { font-family: 'Noto Serif CJK SC', 'Songti SC', serif; }
.mono { font-family: 'Noto Sans Mono CJK SC', monospace; }
.paper-grain::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0.042;
  background-image: radial-gradient(rgba(0,0,0,0.45) 0.7px, transparent 0.7px);
  background-size: 6px 6px;
}
.dark-glow::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse 80% 55% at 88% 12%, var(--glow) 0%, transparent 65%),
              radial-gradient(ellipse 65% 45% at 12% 92%, var(--glow2) 0%, transparent 70%);
}
.content-z { position: relative; z-index: 2; }
.masthead {
  display: flex; justify-content: space-between; align-items: baseline;
  padding-bottom: 18px; border-bottom: 1px solid var(--hairline);
  font-size: 19px; letter-spacing: 0.15em; text-transform: uppercase;
  color: var(--muted);
}
.masthead .issue { font-weight: 700; color: var(--accent-text); letter-spacing: 0.13em; }
.colophon {
  display: flex; justify-content: space-between; align-items: center;
  padding-top: 18px; border-top: 1px solid var(--hairline);
  font-size: 18px; letter-spacing: 0.11em; color: var(--muted);
}
.colophon .tag-dot {
  display: inline-block; width: 8px; height: 8px; border-radius: 50%;
  background: var(--accent); margin-right: 10px; vertical-align: middle;
}
.page-body { flex: 1; display: flex; flex-direction: column; padding: 36px 0 22px; }
.page-title { font-size: 56px; line-height: 1.24; font-weight: 700; color: var(--ink); margin-bottom: 22px; }
.page-lead {
  font-size: 26px; line-height: 1.62; color: var(--body);
  padding-bottom: 30px; border-bottom: 2px solid var(--ink);
}
.pull-note {
  margin-top: 14px; padding: 20px 0 4px;
  border-top: 2px solid var(--accent);
  display: flex; justify-content: space-between; align-items: baseline; gap: 24px;
}
.pull-note .k {
  font-size: 17px; letter-spacing: 0.16em; color: var(--accent-text);
  font-weight: 700; white-space: nowrap;
}
.pull-note .v { font-size: 24px; font-weight: 700; color: var(--ink); line-height: 1.48; }
"""


def esc(text: str) -> str:
    return html.escape(text, quote=True)


def lines_html(lines: list[str]) -> str:
    return "<br/>".join(esc(line) for line in lines)


def dark_vars(p: dict[str, str]) -> str:
    return (
        f"--bg:{p['bg']};--ink:{p['ink']};--sub:{p['sub']};--muted:{p['muted']};"
        f"--hairline:{p['hairline']};--accent:{p['accent']};--accent-text:{p['accent_text']};"
        f"--glow:{p['glow']};--glow2:{p['glow2']};--soft-tint:{p['soft_tint']};"
    )


def light_vars(p: dict[str, str]) -> str:
    return (
        f"--bg:{p['bg']};--ink:{p['ink']};--body:{p['body']};--muted:{p['muted']};"
        f"--hairline:{p['hairline']};--accent:{p['accent']};--accent-text:{p['accent_text']};"
        f"--soft-tint:{p['soft_tint']};"
    )


def render_l01(slide: dict[str, Any], theme: dict[str, Any], page_no: str, series: str) -> str:
    p = theme["dark"]
    title_lines = slide["title_lines"]
    accent_punct = slide.get("accent_punct", "")
    rendered_title = "<br/>".join(esc(line) for line in title_lines)
    if accent_punct:
        rendered_title += f'<span class="em">{esc(accent_punct)}</span>'
    meta_html = "".join(
        f'<div class="meta-item"><div class="label">{esc(m["label"])}</div>'
        f'<div class="val">{esc(m["value"])}</div></div>'
        for m in slide["meta"]
    )
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{COMMON_CSS}
:root {{ {dark_vars(p)} }}
body {{ background: var(--bg); color: var(--ink); }}
.hero-body {{ flex:1; display:flex; flex-direction:column; justify-content:center; padding: 18px 0 8px; }}
.kicker {{
  font-size: 22px; letter-spacing: 0.2em; color: var(--accent-text);
  margin-bottom: 40px; font-weight: 700; display:flex; align-items:center; gap: 16px;
}}
.kicker::before {{ content:""; width:44px; height:1.5px; background: var(--accent); }}
.hero-title {{
  font-size: {slide.get("title_size", 82)}px; line-height: 1.2; font-weight: 700;
  letter-spacing: -0.01em; color: var(--ink); margin-bottom: 42px;
}}
.hero-title .em {{ color: var(--accent-text); }}
.rule-accent {{ width:100%; height:1px; background: var(--hairline); position:relative; margin: 10px 0 42px; }}
.rule-accent::before {{ content:""; position:absolute; left:0; top:-1px; width:124px; height:3px; background: var(--accent); }}
.hero-quote {{
  font-size: 31px; line-height: 1.66; color: var(--sub);
  max-width: 890px; margin-bottom: 60px; font-weight: 400;
}}
.meta-strip {{
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px;
  padding-top: 28px; border-top: 1px solid var(--hairline);
}}
.meta-item .label {{ font-size: 17px; letter-spacing: 0.14em; color: var(--muted); text-transform: uppercase; margin-bottom: 10px; }}
.meta-item .val {{ font-size: 24px; color: var(--ink); font-weight: 700; line-height: 1.4; }}
</style></head><body>
<div class="canvas paper-grain dark-glow">
  <div class="masthead content-z">
    <span class="issue">{esc(slide.get("masthead", series))}</span>
    <span>{esc(page_no)}</span>
  </div>
  <div class="hero-body content-z">
    <div class="kicker">{esc(slide["kicker"])}</div>
    <h1 class="hero-title serif">{rendered_title}</h1>
    <div class="rule-accent"></div>
    <p class="hero-quote">{lines_html(slide["quote_lines"])}</p>
    <div class="meta-strip">{meta_html}</div>
  </div>
  <div class="colophon content-z">
    <span><i class="tag-dot"></i>{esc(slide.get("footer_left", series))}</span>
    <span>{esc(slide.get("footer_right", "SWIPE RIGHT →"))}</span>
  </div>
</div></body></html>"""


def render_l02(slide: dict[str, Any], theme: dict[str, Any], page_no: str, series: str) -> str:
    p = theme["light"]

    def col_items(items: list[dict[str, str]]) -> str:
        return "".join(
            f'<div class="cmp-item"><div class="cmp-h">{esc(it["title"])}</div>'
            f'<div class="cmp-p">{esc(it["desc"])}</div></div>'
            for it in items
        )

    left = slide["left"]
    right = slide["right"]
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{COMMON_CSS}
:root {{ {light_vars(p)} }}
body {{ background: var(--bg); color: var(--ink); }}
.cmp-grid {{
  flex: 1; display: grid; grid-template-columns: 1fr 1fr;
  margin-top: 8px;
}}
.cmp-col {{ display: flex; flex-direction: column; padding: 34px 36px 20px 0; }}
.cmp-col.right {{
  padding: 34px 0 20px 38px; border-left: 1px solid var(--hairline);
}}
.col-tag {{
  font-size: 18px; letter-spacing: 0.16em; font-weight: 700;
  color: var(--muted); padding-bottom: 18px;
  border-bottom: 1px solid var(--hairline); margin-bottom: 28px;
}}
.cmp-col.right .col-tag {{ color: var(--accent-text); border-bottom-color: var(--accent); }}
.cmp-list {{ flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 22px; }}
.cmp-item {{ padding-bottom: 22px; border-bottom: 1px solid var(--hairline); }}
.cmp-item:last-child {{ border-bottom: none; padding-bottom: 0; }}
.cmp-h {{ font-size: 28px; font-weight: 700; color: var(--ink); line-height: 1.38; margin-bottom: 10px; }}
.cmp-col.left .cmp-h {{ color: var(--body); }}
.cmp-p {{ font-size: 24px; line-height: 1.62; color: var(--body); }}
.cmp-col.left .cmp-p {{ color: var(--muted); }}
</style></head><body>
<div class="canvas paper-grain">
  <div class="masthead content-z">
    <span class="issue">{esc(slide.get("masthead", series))}</span>
    <span>{esc(page_no)}</span>
  </div>
  <div class="page-body content-z">
    <h2 class="page-title serif">{lines_html(slide["title_lines"])}</h2>
    <p class="page-lead">{esc(slide["lead"])}</p>
    <div class="cmp-grid">
      <div class="cmp-col left">
        <div class="col-tag">{esc(left["label"])}</div>
        <div class="cmp-list">{col_items(left["items"])}</div>
      </div>
      <div class="cmp-col right">
        <div class="col-tag">{esc(right["label"])}</div>
        <div class="cmp-list">{col_items(right["items"])}</div>
      </div>
    </div>
    <div class="pull-note">
      <span class="k">{esc(slide.get("takeaway_label", "TAKEAWAY"))}</span>
      <span class="v">{esc(slide["takeaway"])}</span>
    </div>
  </div>
  <div class="colophon content-z">
    <span><i class="tag-dot"></i>{esc(slide.get("footer_left", series))}</span>
    <span>{esc(slide.get("footer_right", theme["name"]))}</span>
  </div>
</div></body></html>"""


def render_l03(slide: dict[str, Any], theme: dict[str, Any], page_no: str, series: str) -> str:
    p = theme["light"]
    layers_html = "".join(
        f'<div class="layer-row">'
        f'<div class="layer-meta"><div class="layer-code mono">{esc(ly["code"])}</div>'
        f'<div class="layer-role">{esc(ly["role"])}</div></div>'
        f'<div class="layer-main"><div class="layer-h serif">{esc(ly["title"])}</div>'
        f'<div class="layer-p">{esc(ly["desc"])}</div>'
        f'<div class="layer-files mono">{esc(ly["files"])}</div></div>'
        f"</div>"
        for ly in slide["layers"]
    )
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{COMMON_CSS}
:root {{ {light_vars(p)} }}
body {{ background: var(--bg); color: var(--ink); }}
.layers {{ flex: 1; display: flex; flex-direction: column; justify-content: space-between; padding: 10px 0; }}
.layer-row {{
  display: grid; grid-template-columns: 205px 1fr; gap: 32px;
  padding: 32px 0; border-bottom: 1px solid var(--hairline); align-items: start;
}}
.layer-row:last-child {{ border-bottom: none; }}
.layer-code {{
  font-size: 20px; font-weight: 700; letter-spacing: 0.14em; color: var(--accent-text);
  margin-bottom: 10px;
}}
.layer-role {{
  font-size: 22px; font-weight: 700; color: var(--ink); line-height: 1.4;
  padding-left: 14px; border-left: 3px solid var(--accent);
}}
.layer-h {{ font-size: 33px; font-weight: 700; color: var(--ink); line-height: 1.32; margin-bottom: 12px; }}
.layer-p {{ font-size: 24px; line-height: 1.62; color: var(--body); margin-bottom: 14px; }}
.layer-files {{
  font-size: 19px; color: var(--muted); letter-spacing: 0.03em;
  padding-top: 10px; border-top: 1px dashed var(--hairline);
}}
</style></head><body>
<div class="canvas paper-grain">
  <div class="masthead content-z">
    <span class="issue">{esc(slide.get("masthead", series))}</span>
    <span>{esc(page_no)}</span>
  </div>
  <div class="page-body content-z">
    <h2 class="page-title serif">{lines_html(slide["title_lines"])}</h2>
    <p class="page-lead">{esc(slide["lead"])}</p>
    <div class="layers">{layers_html}</div>
    <div class="pull-note">
      <span class="k">{esc(slide.get("takeaway_label", "ARCHITECTURE"))}</span>
      <span class="v">{esc(slide["takeaway"])}</span>
    </div>
  </div>
  <div class="colophon content-z">
    <span><i class="tag-dot"></i>{esc(slide.get("footer_left", series))}</span>
    <span>{esc(slide.get("footer_right", theme["name"]))}</span>
  </div>
</div></body></html>"""


def render_l04(slide: dict[str, Any], theme: dict[str, Any], page_no: str, series: str) -> str:
    p = theme["light"]
    rows_html = "".join(
        f'<div class="ed-row"><div class="ed-num serif">{esc(it["num"])}'
        f'<small>{esc(it["tag"])}</small></div>'
        f'<div><div class="ed-h">{esc(it["title"])}</div>'
        f'<div class="ed-p">{esc(it["desc"])}</div></div></div>'
        for it in slide["items"]
    )
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{COMMON_CSS}
:root {{ {light_vars(p)} }}
body {{ background: var(--bg); color: var(--ink); }}
.ed-list {{ flex: 1; display: flex; flex-direction: column; justify-content: space-between; }}
.ed-row {{
  display: grid; grid-template-columns: 128px 1fr; gap: 28px;
  padding: 34px 0; border-bottom: 1px solid var(--hairline); align-items: start;
}}
.ed-row:last-child {{ border-bottom: none; }}
.ed-num {{ font-size: 64px; line-height: 1; font-weight: 700; color: var(--accent); letter-spacing: -0.03em; padding-top: 4px; }}
.ed-num small {{
  display: block; font-family: 'Noto Sans CJK SC', sans-serif;
  font-size: 16px; letter-spacing: 0.14em; color: var(--muted); margin-top: 10px; font-weight: 700;
}}
.ed-h {{ font-size: 32px; font-weight: 700; color: var(--ink); line-height: 1.35; margin-bottom: 14px; }}
.ed-p {{ font-size: 25px; line-height: 1.65; color: var(--body); }}
</style></head><body>
<div class="canvas paper-grain">
  <div class="masthead content-z">
    <span class="issue">{esc(slide.get("masthead", series))}</span>
    <span>{esc(page_no)}</span>
  </div>
  <div class="page-body content-z">
    <h2 class="page-title serif">{lines_html(slide["title_lines"])}</h2>
    <p class="page-lead">{esc(slide["lead"])}</p>
    <div class="ed-list">{rows_html}</div>
    <div class="pull-note">
      <span class="k">{esc(slide.get("takeaway_label", "TAKEAWAY"))}</span>
      <span class="v">{esc(slide["takeaway"])}</span>
    </div>
  </div>
  <div class="colophon content-z">
    <span><i class="tag-dot"></i>{esc(slide.get("footer_left", series))}</span>
    <span>{esc(slide.get("footer_right", theme["name"]))}</span>
  </div>
</div></body></html>"""


def render_l05(slide: dict[str, Any], theme: dict[str, Any], page_no: str, series: str) -> str:
    p = theme["light"]
    steps = slide["steps"]
    compact = len(steps) >= 4
    steps_html = "".join(
        f'<div class="step-row">'
        f'<div class="step-rail"><span class="step-idx mono">{esc(st["step"])}</span><span class="step-line"></span></div>'
        f'<div class="step-body">'
        f'<div class="step-head"><span class="step-h">{esc(st["title"])}</span>'
        f'<span class="step-tag">{esc(st["tag"])}</span></div>'
        f'<div class="step-p">{esc(st["desc"])}</div>'
        f"</div></div>"
        for st in steps
    )
    pad = "22px 0" if compact else "30px 0"
    h_size = 29 if compact else 32
    p_size = 24 if compact else 25
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{COMMON_CSS}
:root {{ {light_vars(p)} }}
body {{ background: var(--bg); color: var(--ink); }}
.steps {{ flex: 1; display: flex; flex-direction: column; justify-content: space-between; padding: 14px 0 8px; }}
.step-row {{ display: grid; grid-template-columns: 92px 1fr; gap: 24px; padding: {pad}; border-bottom: 1px solid var(--hairline); }}
.step-row:last-child {{ border-bottom: none; }}
.step-rail {{ display: flex; flex-direction: column; align-items: flex-start; padding-top: 6px; }}
.step-idx {{
  font-size: 20px; font-weight: 700; letter-spacing: 0.1em; color: var(--accent-text);
  padding-bottom: 8px; border-bottom: 2px solid var(--accent);
}}
.step-head {{ display: flex; justify-content: space-between; align-items: baseline; gap: 16px; margin-bottom: 10px; }}
.step-h {{ font-size: {h_size}px; font-weight: 700; color: var(--ink); line-height: 1.34; }}
.step-tag {{ font-size: 18px; letter-spacing: 0.1em; color: var(--accent-text); font-weight: 700; white-space: nowrap; }}
.step-p {{ font-size: {p_size}px; line-height: 1.62; color: var(--body); }}
</style></head><body>
<div class="canvas paper-grain">
  <div class="masthead content-z">
    <span class="issue">{esc(slide.get("masthead", series))}</span>
    <span>{esc(page_no)}</span>
  </div>
  <div class="page-body content-z">
    <h2 class="page-title serif">{lines_html(slide["title_lines"])}</h2>
    <p class="page-lead">{esc(slide["lead"])}</p>
    <div class="steps">{steps_html}</div>
    <div class="pull-note">
      <span class="k">{esc(slide.get("takeaway_label", "LOOP"))}</span>
      <span class="v">{esc(slide["takeaway"])}</span>
    </div>
  </div>
  <div class="colophon content-z">
    <span><i class="tag-dot"></i>{esc(slide.get("footer_left", series))}</span>
    <span>{esc(slide.get("footer_right", theme["name"]))}</span>
  </div>
</div></body></html>"""


def render_l06(slide: dict[str, Any], theme: dict[str, Any], page_no: str, series: str) -> str:
    p = theme["light"]
    cells_html = "".join(
        f'<div class="cell"><div>'
        f'<div class="say">{esc(c["kicker"])}</div>'
        f'<div class="cell-h serif">{lines_html(c["title_lines"])}</div>'
        f'<div class="cell-p">{esc(c["desc"])}</div>'
        f'</div><div class="cell-foot">{esc(c["foot"])}</div></div>'
        for c in slide["cells"]
    )
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{COMMON_CSS}
:root {{ {light_vars(p)} }}
body {{ background: var(--bg); color: var(--ink); }}
.top-head {{
  display: grid; grid-template-columns: 1fr 236px; gap: 24px; align-items: end;
  padding-bottom: 28px; border-bottom: 2px solid var(--ink);
}}
.page-title {{ margin-bottom: 0; font-size: 54px; }}
.top-note {{
  font-size: 20px; line-height: 1.55; color: var(--muted);
  border-left: 2px solid var(--accent); padding-left: 16px;
}}
.matrix {{
  flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr;
  margin-top: 6px;
}}
.cell {{
  padding: 38px 34px 34px 0;
  border-bottom: 1px solid var(--hairline); border-right: 1px solid var(--hairline);
  display: flex; flex-direction: column; justify-content: space-between;
}}
.cell:nth-child(2n) {{ padding-left: 38px; padding-right: 0; border-right: none; }}
.cell:nth-child(3), .cell:nth-child(4) {{ border-bottom: none; padding-top: 40px; }}
.say {{ display: inline-block; font-size: 20px; font-weight: 700; letter-spacing: 0.04em; color: var(--accent-text); margin-bottom: 18px; }}
.cell-h {{ font-size: 35px; line-height: 1.3; font-weight: 700; color: var(--ink); margin-bottom: 20px; }}
.cell-p {{ font-size: 25px; line-height: 1.65; color: var(--body); }}
.cell-foot {{
  margin-top: 22px; padding-top: 15px; border-top: 1px solid var(--hairline);
  font-size: 19px; color: var(--muted); letter-spacing: 0.05em;
}}
</style></head><body>
<div class="canvas paper-grain">
  <div class="masthead content-z">
    <span class="issue">{esc(slide.get("masthead", series))}</span>
    <span>{esc(page_no)}</span>
  </div>
  <div class="page-body content-z">
    <div class="top-head">
      <h2 class="page-title serif">{lines_html(slide["title_lines"])}</h2>
      <div class="top-note">{esc(slide["side_note"])}</div>
    </div>
    <div class="matrix">{cells_html}</div>
  </div>
  <div class="colophon content-z">
    <span><i class="tag-dot"></i>{esc(slide.get("footer_left", series))}</span>
    <span>{esc(slide.get("footer_right", theme["name"]))}</span>
  </div>
</div></body></html>"""


def render_l07(slide: dict[str, Any], theme: dict[str, Any], page_no: str, series: str) -> str:
    p = theme["dark"]
    bounds_html = "".join(
        f'<div class="b-row"><div class="b-idx">{esc(b["idx"])}</div>'
        f'<div><div class="b-title">{esc(b["title"])}</div>'
        f'<div class="b-desc">{esc(b["desc"])}</div></div></div>'
        for b in slide["points"]
    )
    title_top = esc(slide["title_top"])
    title_em_prefix = esc(slide.get("title_em_prefix", ""))
    title_em = esc(slide["title_em"])
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{COMMON_CSS}
:root {{ {dark_vars(p)} }}
body {{ background: var(--bg); color: var(--ink); }}
.page-body {{ justify-content: space-between; padding: 42px 0 30px; }}
.big-mark {{ font-size: 92px; line-height: 0.7; color: var(--accent); opacity: 0.78; margin-bottom: 18px; }}
.statement {{ font-size: 60px; line-height: 1.28; font-weight: 700; color: var(--ink); margin-bottom: 32px; }}
.statement .em {{ color: var(--accent-text); }}
.lead-line {{ font-size: 27px; line-height: 1.65; color: var(--sub); padding-bottom: 38px; border-bottom: 1px solid var(--hairline); }}
.bounds {{ display: flex; flex-direction: column; gap: 30px; padding: 34px 0; }}
.b-row {{ display: grid; grid-template-columns: 84px 1fr; gap: 20px; align-items: baseline; }}
.b-idx {{ font-size: 22px; font-weight: 700; color: var(--accent-text); letter-spacing: 0.12em; }}
.b-title {{ font-size: 28px; font-weight: 700; color: var(--ink); margin-bottom: 8px; }}
.b-desc {{ font-size: 24px; line-height: 1.62; color: var(--sub); }}
.closing-band {{
  padding-top: 26px; border-top: 2px solid var(--accent);
  font-size: 27px; line-height: 1.52; font-weight: 700; color: var(--ink);
}}
</style></head><body>
<div class="canvas paper-grain dark-glow">
  <div class="masthead content-z">
    <span class="issue">{esc(slide.get("masthead", series))}</span>
    <span>{esc(page_no)}</span>
  </div>
  <div class="page-body content-z">
    <div>
      <div class="big-mark serif">“</div>
      <h2 class="statement serif">{title_top}<br/>{title_em_prefix}<span class="em">{title_em}</span></h2>
      <p class="lead-line">{esc(slide["lead"])}</p>
    </div>
    <div class="bounds">{bounds_html}</div>
    <div class="closing-band serif">{esc(slide["closing"])}</div>
  </div>
  <div class="colophon content-z">
    <span><i class="tag-dot"></i>{esc(slide.get("footer_left", series))}</span>
    <span>{esc(slide.get("footer_right", theme["name"]))}</span>
  </div>
</div></body></html>"""


RENDERERS = {
    "L01": render_l01,
    "L02": render_l02,
    "L03": render_l03,
    "L04": render_l04,
    "L05": render_l05,
    "L06": render_l06,
    "L07": render_l07,
}


def render_deck(deck_path: pathlib.Path, out_dir: pathlib.Path) -> None:
    data = json.loads(deck_path.read_text(encoding="utf-8"))
    theme_id = data.get("theme", "A1")
    if theme_id not in THEMES:
        raise ValueError(f"Unknown theme: {theme_id}. Supported: {list(THEMES)}")
    theme = THEMES[theme_id]
    series = data.get("series", theme["en"])
    slides = data["slides"]
    total = len(slides)

    # 校验相邻两页不重复同一版式
    for i in range(1, total):
        if slides[i]["layout"] == slides[i - 1]["layout"]:
            raise ValueError(
                f"Consecutive slides {i} and {i + 1} reuse layout {slides[i]['layout']}"
            )

    out_dir.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1080, "height": 1440}, device_scale_factor=2)
        for idx, slide in enumerate(slides, start=1):
            layout = slide["layout"]
            if layout not in RENDERERS:
                raise ValueError(f"Unknown layout: {layout}. Supported: {list(RENDERERS)}")
            page_no = f"{idx:02d} / {total:02d}"
            doc = RENDERERS[layout](slide, theme, page_no, series)
            page.set_content(doc)
            metrics = page.evaluate(
                "() => ({scrollH: document.documentElement.scrollHeight, "
                "clientH: document.documentElement.clientHeight, "
                "scrollW: document.documentElement.scrollWidth, "
                "clientW: document.documentElement.clientWidth})"
            )
            fname = slide["file"]
            print(f"{fname} [{layout}] {metrics}")
            if metrics["scrollH"] > metrics["clientH"] + 2 or metrics["scrollW"] > metrics["clientW"] + 2:
                raise RuntimeError(f"Overflow detected on {fname}: {metrics}")
            page.screenshot(path=str(out_dir / fname))
        browser.close()
    print(f"RENDER_OK ({total} slides -> {out_dir})")


def main() -> int:
    parser = argparse.ArgumentParser(description="Render 3:4 editorial magazine cards via Playwright.")
    parser.add_argument("deck", type=pathlib.Path, help="Path to JSON deck specification")
    parser.add_argument("--out", type=pathlib.Path, required=True, help="Output directory for 2x PNGs")
    args = parser.parse_args()
    render_deck(args.deck, args.out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
