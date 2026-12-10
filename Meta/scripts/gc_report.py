#!/usr/bin/env python3
"""GC 的机械工单 —— lint 管不到的那些。

分工:
  lint_memory.py  管**结构正确性**(断链、frontmatter、图谱形状),会亮红灯
  gc_report.py    管**时效、结构线索和重逢调度**，只报数

设计原则和 lint 一样:便宜、机械、不靠人记得。**只报事实,不替用户做判断**——
不根据年龄、层级、核实状态、露面次数或入链推断任何笔记的留存价值。

用法:python3 Meta/scripts/gc_report.py
"""

import datetime
import difflib
import re
import sys
import urllib.request
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
TODAY = datetime.date.today()
WIKILINK = re.compile(r"\[\[([^\]|#^]+)")

PROFILE_STALE_DAYS = 90   # 画像页多久没动就提一句
# 这里曾经有 MAX_NOTE_LINES / MAX_PROFILE_LINES 两个行数阈值,2026-08-19 一起撤掉:
# 行数和"有没有 AI 铺陈"根本不相关——铺陈可能出现在 80 行的笔记里,300 行的清单
# 可能一句废话没有。拿长度当入口的实际效果是该压的漏掉、不该动的每周被点名一次。
# 瘦身的入口改成"这周动过的",判据改成"这段是不是 AI 的论证过程"(Meta/governance/GC.md 3d)
# 同族合并:共享概念多 ≠ 该合并,本脚本只出机械工单,读原文之后才能提名。
# 2026-11-26 收紧:阈值从 3 调到 4。同主题同伴笔记(如「偶像谱系」与其下篇)常共享
# 3 个枢纽概念,但并不是重复。共享恰好 3 个时,只有标题也明显相近才列入,以免漏掉
# 短篇、概念少、但标题几乎同一件事的真重复。
MERGE_SHARED_CONCEPTS = 4
MERGE_SHARED_WITH_SIMILAR_TITLE = 3
MERGE_TITLE_SIMILARITY = 0.5
OPEN_Q_BACKLOG = 4        # 单个概念页开放问题堆到这个数 → 提示挑一条推进
STALE_SURFACED_DAYS = 120 # 这么久没被工作台抽中过 → 列出来(不建议删,只是让它被看见)
# 概念名近义:2026-11-26 将阈值从 0.5 收到 0.8。0.5 会把只共享「可…性」这类后
# 缀的短名(可逆性 × 可塑性、可逆性 × 可复述性)报成 aliases 候选。真近义通常是
# 一方包含另一方,或去掉常见后缀后词干仍高度相近。短名另用更高阈值。
NAME_SIMILARITY = 0.8
NAME_SIMILARITY_SHORT = 0.85
SHORT_LABEL_LEN = 3
CONCEPT_AFFIXES = ("效应", "模式网络", "模式", "网络", "思维", "风格", "机制")
CONCEPT_SUFFIX_CHARS = ("性", "感", "化")

# profile 正文里的时间承诺。只认真正的截止表达——"(2026-07-25)"那种出处日期
# 满仓都是,当承诺抓会把这一节淹掉,不如不做。
DEADLINE = re.compile(
    r"(窗口|截止|deadline|之前完成|前完成|计划于|预计.{0,4}完成|目标日期)[^。;\n]{0,40}?"
    r"(20\d{2})[-年](\d{1,2})[-月](\d{1,2})?"
    r"|(20\d{2})[-年](\d{1,2})[-月](\d{1,2})?[^。;\n]{0,20}?(窗口|截止|之前完成|前完成)"
)


def fm(text: str) -> dict:
    m = re.match(r"^---\n(.*?)\n---", text, re.S)
    out = {}
    if m:
        for line in m.group(1).splitlines():
            if ":" in line and not line[:1].isspace():
                k, _, v = line.partition(":")
                out[k.strip()] = v.strip()
    return out


def date_of(s):
    try:
        return datetime.date.fromisoformat(s.strip()[:10])
    except Exception:
        return None



def strip_concept_affixes(label: str) -> str:
    """去掉常见后缀,再比词干。先匹配较长的复合后缀。"""
    s = label.strip()
    for affix in CONCEPT_AFFIXES:
        if s.endswith(affix) and len(s) > len(affix):
            s = s[: -len(affix)]
            break
    if s.endswith(CONCEPT_SUFFIX_CHARS) and len(s) > 1:
        s = s[:-1]
    return s


def concept_labels_look_like_aliases(a: str, b: str) -> bool:
    """两个称呼是否像同一概念的别名,而不是只共享一个常见后缀。"""
    a, b = a.strip(), b.strip()
    if not a or not b:
        return False
    if a == b:
        return True
    shorter, longer = (a, b) if len(a) <= len(b) else (b, a)
    if len(shorter) >= 2 and shorter in longer:
        return True
    ratio = difflib.SequenceMatcher(None, a, b).ratio()
    threshold = NAME_SIMILARITY_SHORT if min(len(a), len(b)) <= SHORT_LABEL_LEN else NAME_SIMILARITY
    if ratio >= threshold:
        return True
    sa, sb = strip_concept_affixes(a), strip_concept_affixes(b)
    if sa and sb and (sa, sb) != (a, b):
        if sa == sb:
            return True
        shorter, longer = (sa, sb) if len(sa) <= len(sb) else (sb, sa)
        if len(shorter) >= 2 and shorter in longer:
            return True
    return False


def best_label_ratio(names_a, names_b) -> float:
    return max(
        (difflib.SequenceMatcher(None, a, b).ratio() for a in names_a for b in names_b),
        default=0.0,
    )


def is_near_synonym_pair(names_a, names_b) -> bool:
    return any(
        concept_labels_look_like_aliases(a, b)
        for a in names_a
        for b in names_b
    )


def note_title_similarity(title_a: str, title_b: str) -> float:
    return difflib.SequenceMatcher(None, title_a, title_b).ratio()


def is_same_family_candidate(concepts_a, concepts_b, title_a: str, title_b: str) -> bool:
    """同文件夹两篇是否构成机械合并候选。共享概念多仍不等于该合并。"""
    shared = len(set(concepts_a) & set(concepts_b))
    if shared >= MERGE_SHARED_CONCEPTS:
        return True
    if (
        shared >= MERGE_SHARED_WITH_SIMILAR_TITLE
        and note_title_similarity(title_a, title_b) >= MERGE_TITLE_SIMILARITY
    ):
        return True
    return False


def section(title, rows, hint=""):
    print(f"\n## {title}({len(rows)})")
    if hint and rows:
        print(f"   {hint}")
    for r in rows:
        print(f"   - {r}")
    if not rows:
        print("   (无)")


def main():
    notes = sorted((ROOT / "Notes").rglob("*.md"))
    print(f"# GC 机械工单 · {TODAY}")

    # 1. 画像过期
    stale = []
    for p in sorted((ROOT / "Profile").rglob("*.md")):
        f = fm(p.read_text(encoding="utf-8"))
        if f.get("type") == "data":
            continue  # 数据文件(习惯打卡)天天被工作台写,updated 不是"这条结论多久没复核"
        d = date_of(f.get("updated", ""))
        if d and (TODAY - d).days > PROFILE_STALE_DAYS:
            stale.append(f"{p.name}:{(TODAY - d).days} 天没动(updated: {d})")
    section("画像页可能过期", stale, "只是提醒去看一眼,没变化就把 updated 往前挪,不用硬改内容")

    # 2. 参考层时效复核
    expired, no_exp = [], []
    for p in notes:
        f = fm(p.read_text(encoding="utf-8"))
        rel = p.relative_to(ROOT).as_posix()
        if f.get("tier") != "参考":
            continue
        d = date_of(f.get("expires", ""))
        if d is None:
            no_exp.append(rel)
        elif d <= TODAY:
            expired.append(f"{rel}(expires: {d})")
    section("📖 参考层时效复核到期", expired, "核对实际时效；仍有价值就保留并合理顺延 expires，能更新就修正，证据不足则保留并标待验。到期不是归档候选")
    section("📖 参考层还没设 expires", no_exp, "补下次时效复核日期，不改变留存资格")

    # 4. 同族合并候选
    by_folder = defaultdict(list)
    for p in notes:
        cs = {t.strip().split("|")[0] for t in WIKILINK.findall(p.read_text(encoding="utf-8"))
              if t.strip().startswith("Concepts/")}
        by_folder[p.parent.relative_to(ROOT).as_posix()].append((p, cs))
    pairs = []
    for folder, items in sorted(by_folder.items()):
        for i in range(len(items)):
            for j in range(i + 1, len(items)):
                shared = items[i][1] & items[j][1]
                if is_same_family_candidate(items[i][1], items[j][1], items[i][0].stem, items[j][0].stem):
                    pairs.append(f"{items[i][0].stem} × {items[j][0].stem} "
                                 f"(共享 {len(shared)} 个概念:{', '.join(sorted(x.split('/')[-1] for x in shared))})")
    section("同族合并候选", pairs,
            "默认共享 ≥4 个概念才列入;共享 3 个时还须标题明显相近。"
            "共享概念多 ≠ 该合并。先读一遍:真重复就合并成主笔记+差异点,只是同主题就别动。"
            "写入 Issue 前须按 Meta/governance/GC.md「同一候选不要每周重问」过滤")

    # 5. 开放问题积压
    backlog = []
    for p in sorted((ROOT / "Concepts").glob("*.md")):
        t = p.read_text(encoding="utf-8")
        m = re.search(r"^## 开放问题.*$", t, re.M)
        if not m:
            continue
        rest = t[m.end():]
        nxt = re.search(r"^## ", rest, re.M)
        n = len([l for l in (rest[:nxt.start()] if nxt else rest).splitlines() if l.startswith("- ")])
        if n >= OPEN_Q_BACKLOG:
            backlog.append(f"{p.stem}:{n} 条")
    section("概念页开放问题积压", backlog, "挑一条丢进工作台 📖 一读(对撞/反例都吃得下),不要一次清空——问题区本来就只增不减")

    # 5b. 画像正文里已经过期的时间承诺
    promises = []
    for p in sorted((ROOT / "Profile").rglob("*.md")):
        text = p.read_text(encoding="utf-8")
        if fm(text).get("type") == "data":
            continue  # 打卡记录里全是日期,逐行扫会把每一条流水都报成"过期承诺"
        for line in text.splitlines():
            m = DEADLINE.search(line)
            if not m:
                continue
            g = [x for x in m.groups() if x and x.isdigit()]
            if len(g) < 2:
                continue
            dt = date_of(f"{g[0]}-{int(g[1]):02d}-{int(g[2]) if len(g) > 2 else 1:02d}")
            if dt and dt < TODAY:
                promises.append(f"{p.name}:{line.strip()[:90]}…(锚点 {dt},已过)")
    section("画像里已经过期的时间承诺", promises,
            "updated 是新的不代表正文里写的窗口没过期。只问一句现在什么情况,不替用户改结论")

    # 5c. source 外链存活(默认跳过,--net 才真去访问)
    urls = {}
    for p in notes:
        f = fm(p.read_text(encoding="utf-8"))
        for v in (f.get("source", ""), f.get("原文位置", "")):
            # source 常用分号继续写说明；URL 必须在中英文标点前停下，否则 --net 会把说明吞进地址。
            for u in re.findall(r"https?://[^\s,，;；)]+", v):
                urls.setdefault(u, p.relative_to(ROOT).as_posix())
    if "--net" in sys.argv:
        dead = []
        for u, owner in urls.items():
            try:
                req = urllib.request.Request(u, method="HEAD", headers={"User-Agent": "memory-gc"})
                code = urllib.request.urlopen(req, timeout=10).status
                if code >= 400:
                    dead.append(f"{code} {u} ← {owner}")
            except Exception as e:
                dead.append(f"访问失败({type(e).__name__}) {u} ← {owner}")
        section("source 外链已失效", dead,
                "别删链接,在 source 后面标注「原链接已失效(日期)」——出处失效本身是要记录的事实")
    else:
        print(f"\n## source 外链({len(urls)} 条)")
        print("   加 --net 才真去访问(GC 里跑,平时别跑,慢)")

    # 5d. 久未被工作台抽中
    cold = []
    for p in notes:
        f = fm(p.read_text(encoding="utf-8"))
        d = date_of(f.get("last-surfaced", ""))
        if d is None or (TODAY - d).days > STALE_SURFACED_DAYS:
            cold.append((p.relative_to(ROOT).as_posix(), (TODAY - d).days if d else None))
    if all(n is None for _, n in cold) and len(cold) == len(notes):
        print(f"\n## 久未在工作台露面(—)")
        print("   last-surfaced 字段刚引入,工作台还没写过。等抽过几轮才有意义,本期跳过")
    else:
        shown = [f"{r}({n} 天没抽中)" if n else f"{r}(还没被抽中过)" for r, n in cold[:15]]
        if len(cold) > 15:
            shown.append(f"…还有 {len(cold) - 15} 篇")
        section("久未在工作台露面", shown,
                "只用于重逢调度：抽卡时优先从这里挑，不作为归档、删除或裁决依据")

    # 5e. 概念名近义
    names = {}
    for p in sorted((ROOT / "Concepts").glob("*.md")):
        f = fm(p.read_text(encoding="utf-8"))
        al = f.get("aliases", "")
        al = [a.strip() for a in al.strip("[]").split(",") if a.strip()] if al else []
        names[p.stem] = [p.stem] + al
    close = []
    keys = sorted(names)
    for i in range(len(keys)):
        for j in range(i + 1, len(keys)):
            if is_near_synonym_pair(names[keys[i]], names[keys[j]]):
                best = best_label_ratio(names[keys[i]], names[keys[j]])
                close.append(f"{keys[i]} × {keys[j]}(相似度 {best:.2f})")
    section("概念名近义,考虑 aliases 收编", close,
            "像 ≠ 是同一个。只共享「可…性」这类后缀不够。真是同义 → 合并进一页的 aliases 并改写旧链接;是对立面/子集 → 什么都不做,在「相关概念」互相指一下就够。"
            "写入 Issue 前须按 Meta/governance/GC.md「同一候选不要每周重问」过滤")

    # 7. 分层与出口
    tiers = defaultdict(int)
    published = 0
    for p in notes:
        f = fm(p.read_text(encoding="utf-8"))
        tiers[f.get("tier", "未分层")] += 1
        if f.get("published"):
            published += 1
    print(f"\n## 分层与出口")
    print(f"   🧠核心 {tiers['核心']} / 🔧方法 {tiers['方法']} / 📖参考 {tiers['参考']}"
          + (f" / ⚠️未分层 {tiers['未分层']}" if tiers["未分层"] else ""))
    print(f"   已发布 {published} 篇;可发候选跑 publish_candidates.py 看")
    arch = len([p for p in (ROOT / "Archive").glob("*.md") if p.stem != "README"]) if (ROOT / "Archive").is_dir() else 0
    print(f"   已归档 {arch} 篇")

    # 8. 杂物
    junk = [p.name for p in (ROOT / ".trash").glob("*") ] if (ROOT / ".trash").is_dir() else []
    section(".trash 残留", junk, "Obsidian 的回收站,清不清由用户定;conflict-files-* 是两端撞车的物证,别急着删")


if __name__ == "__main__":
    main()
