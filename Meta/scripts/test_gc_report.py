#!/usr/bin/env python3
"""gc_report 近义/同族启发式及留存边界的回归测试。"""

import contextlib
import datetime
import importlib.util
import io
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
SPEC = importlib.util.spec_from_file_location(
    "gc_report", Path(__file__).resolve().parent / "gc_report.py"
)
gc = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(gc)


class ConceptAliasHeuristicTests(unittest.TestCase):
    def test_shared_ke_xing_suffix_is_not_an_alias(self):
        # 2026-11-26 实测假阳性:只共享「可…性」
        self.assertFalse(gc.concept_labels_look_like_aliases("可逆性", "可塑性"))
        self.assertFalse(gc.concept_labels_look_like_aliases("可逆性", "可复述性"))
        self.assertFalse(gc.concept_labels_look_like_aliases("可塑性", "可复述性"))
        self.assertFalse(gc.is_near_synonym_pair(["可逆性"], ["神经可塑性", "可塑性"]))
        self.assertFalse(gc.is_near_synonym_pair(["可逆性"], ["记忆点", "可复述性"]))
        self.assertFalse(gc.is_near_synonym_pair(["神经可塑性", "可塑性"], ["记忆点", "可复述性"]))

    def test_containment_and_shared_stem_are_aliases(self):
        self.assertTrue(gc.concept_labels_look_like_aliases("享乐适应", "享乐适应效应"))
        self.assertTrue(gc.concept_labels_look_like_aliases("蔡格尼克", "蔡格尼克效应"))
        self.assertTrue(gc.concept_labels_look_like_aliases("默认模式网络", "默认网络"))
        self.assertTrue(gc.concept_labels_look_like_aliases("发散思维", "发散思维与聚敛思维"))
        self.assertTrue(gc.concept_labels_look_like_aliases("主体性", "主体性"))

    def test_unrelated_or_low_overlap_labels_are_not_aliases(self):
        self.assertFalse(gc.concept_labels_look_like_aliases("客服模式", "默认模式网络"))
        self.assertFalse(gc.concept_labels_look_like_aliases("自我客体化", "自我重养育"))
        self.assertFalse(gc.concept_labels_look_like_aliases("prior", "Deep Work"))


class SameFamilyHeuristicTests(unittest.TestCase):
    def test_thematic_companions_sharing_three_hubs_are_not_candidates(self):
        # 2026-11-26 实测假阳性:同主题下篇共享 3 个枢纽概念,标题并不相近
        idol = {
            "Concepts/主体性",
            "Concepts/水缸",
            "Concepts/自我聚焦注意",
            "Concepts/客服模式",
            "Concepts/含情注视",
        }
        alone = {"Concepts/主体性", "Concepts/水缸", "Concepts/自我聚焦注意"}
        cool = {"Concepts/主体性", "Concepts/客服模式", "Concepts/自我聚焦注意"}
        self.assertFalse(
            gc.is_same_family_candidate(
                idol,
                alone,
                "偶像谱系",
                "一个人就能做到是角色设计-要收回的是批准权不是帮忙",
            )
        )
        self.assertFalse(
            gc.is_same_family_candidate(
                idol,
                cool,
                "偶像谱系",
                "酷不是技能数量-选时间壁垒的技能并给每颗星挂一个事件",
            )
        )

    def test_four_shared_concepts_still_ticket_with_different_titles(self):
        a = {"Concepts/A", "Concepts/B", "Concepts/C", "Concepts/D"}
        b = {"Concepts/A", "Concepts/B", "Concepts/C", "Concepts/D", "Concepts/E"}
        self.assertTrue(
            gc.is_same_family_candidate(a, b, "完全不同的标题甲", "完全不同的标题乙")
        )

    def test_three_shared_concepts_ticket_only_when_titles_are_similar(self):
        a = {"Concepts/A", "Concepts/B", "Concepts/C"}
        b = {"Concepts/A", "Concepts/B", "Concepts/C", "Concepts/D"}
        self.assertTrue(
            gc.is_same_family_candidate(
                a,
                b,
                "家里怎么排-买大件先比较更换成本",
                "家里怎么排-换大件先看更换成本",
            )
        )
        self.assertFalse(
            gc.is_same_family_candidate(
                a,
                b,
                "家里怎么排-买大件先比较更换成本",
                "皮肤怎么管-目标先归口",
            )
        )

    def test_two_shared_concepts_are_not_candidates_even_with_similar_titles(self):
        a = {"Concepts/A", "Concepts/B"}
        b = {"Concepts/A", "Concepts/B", "Concepts/C"}
        self.assertFalse(
            gc.is_same_family_candidate(
                a,
                b,
                "家里怎么排-买大件先比较更换成本",
                "家里怎么排-换大件先看更换成本",
            )
        )


class LiveVaultFalsePositiveTests(unittest.TestCase):
    """对当前库跑同一套函数,确认 2026-11-26 那批假阳性不再出现。"""

    def test_current_vault_drops_known_false_positives(self):
        close = []
        names = {}
        for p in sorted((ROOT / "Concepts").glob("*.md")):
            text = p.read_text(encoding="utf-8")
            f = gc.fm(text)
            al = f.get("aliases", "")
            al = [a.strip() for a in al.strip("[]").split(",") if a.strip()] if al else []
            names[p.stem] = [p.stem] + al
        keys = sorted(names)
        for i in range(len(keys)):
            for j in range(i + 1, len(keys)):
                if gc.is_near_synonym_pair(names[keys[i]], names[keys[j]]):
                    close.append(f"{keys[i]} × {keys[j]}")
        self.assertNotIn("可逆性 × 神经可塑性", close)
        self.assertNotIn("可逆性 × 记忆点", close)
        self.assertNotIn("神经可塑性 × 记忆点", close)

        from collections import defaultdict

        by_folder = defaultdict(list)
        for p in (ROOT / "Notes").rglob("*.md"):
            cs = {
                t.strip().split("|")[0]
                for t in gc.WIKILINK.findall(p.read_text(encoding="utf-8"))
                if t.strip().startswith("Concepts/")
            }
            by_folder[p.parent.relative_to(ROOT).as_posix()].append((p, cs))
        pairs = []
        for items in by_folder.values():
            for i in range(len(items)):
                for j in range(i + 1, len(items)):
                    if gc.is_same_family_candidate(
                        items[i][1], items[j][1], items[i][0].stem, items[j][0].stem
                    ):
                        pairs.append(f"{items[i][0].stem} × {items[j][0].stem}")
        self.assertFalse(any("偶像谱系" in p and "一个人就能做到" in p for p in pairs))
        self.assertFalse(any("偶像谱系" in p and "酷不是技能数量" in p for p in pairs))


class RetentionPolicyTests(unittest.TestCase):
    def test_cold_unverified_reference_is_not_archive_candidate(self):
        # 两篇旧误报：未核实、入库超过60天、低入链、未露面/久未露面。
        # 到期的第三篇也仅进入时效复核；不产生淘汰名单。
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            notes = root / "Notes"
            notes.mkdir()
            for title, expires, seen in [
                ("AI机制", "2027-03-09", "last-surfaced: 2026-06-01\n"),
                ("天津历史", "2028-10-01", ""),
                ("到期知识", "2026-11-01", ""),
            ]:
                (notes / f"{title}.md").write_text(
                    f"---\ntype: note\ntier: 参考\nverified: false\n"
                    f"created: 2026-01-01\nexpires: {expires}\n{seen}---\n# {title}\n",
                    encoding="utf-8",
                )
            buf = io.StringIO()
            with patch.object(gc, "ROOT", root), patch.object(
                gc, "TODAY", datetime.date(2026, 11, 30)
            ), patch.object(gc.sys, "argv", ["gc_report.py"]), contextlib.redirect_stdout(buf):
                gc.main()
            report = buf.getvalue()
            self.assertNotIn("## 🗄 归档候选", report)
            self.assertNotIn("这条还要吗", report)
            self.assertIn("## 📖 参考层时效复核到期(1)", report)
            self.assertIn("Notes/到期知识.md(expires: 2026-11-01)", report)
            self.assertIn("## 久未在工作台露面(3)", report)
            self.assertIn("Notes/AI机制.md", report)
            self.assertIn("Notes/天津历史.md", report)


if __name__ == "__main__":
    unittest.main()
