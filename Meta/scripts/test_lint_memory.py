#!/usr/bin/env python3
"""回归测试：真正的 Markdown 双链必须检查，代码里的方括号不得触发误报。"""

import tempfile
import unittest
from pathlib import Path
from unittest import mock

import lint_memory as lint


class MarkdownLinkDetectionTests(unittest.TestCase):
    @staticmethod
    def links(text: str) -> list[str]:
        return lint.WIKILINK.findall(lint.strip_markdown_code(text))

    def test_dataviewjs_nested_arrays_are_not_wikilinks(self):
        sample = (
            "[[Notes/真实笔记]]\n"
            "\x60\x60\x60dataviewjs\n"
            'const blocks = [["feed", enhanceFeed], ["explore", enhanceExplore]];\n'
            'const example = "[[Notes/不存在]]";\n'
            "\x60\x60\x60\n"
            "[[Concepts/真实概念]]\n"
        )
        self.assertEqual(self.links(sample), ["Notes/真实笔记", "Concepts/真实概念"])

    def test_actual_home_dataview_blocks_and_real_broken_link(self):
        # Use the checked-out Home.md, not just a synthetic Markdown fragment.
        # Home v2.195 不再带正文双链，补一个已知正文链接，免得断言本身变空。
        # Inject the exact historical false positive into every Dataview block.
        original = (lint.ROOT / "Home.md").read_text(encoding="utf-8")
        original += "\n[[Notes/真实笔记]]\n"
        import re

        opener = r"(?m)^\x60{3}dataviewjs[ \t]*\r?\n"
        code_block = r"(?ms)^\x60{3}dataviewjs[ \t]*\r?\n.*?^\x60{3}[ \t]*$"
        outside = re.sub(code_block, "\n", original)
        expected = self.links(outside)
        self.assertTrue(expected, "Home prose links must remain visible to lint")
        self.assertEqual(self.links(original), expected)

        probe = 'const lintProbe = [["feed",enhanceFeed],["explore",enhanceExplore]];\n'
        injected, count = re.subn(opener, lambda match: match.group(0) + probe, original)
        self.assertGreater(count, 0)
        self.assertEqual(self.links(injected), expected)

        broken = "Notes/__lint_regression_missing_home_link__"
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            page = root / "Home.md"
            page.write_text(injected + "\n\n[[" + broken + "]]\n", encoding="utf-8")
            known = {target.strip() for target in expected}
            with (
                mock.patch.object(lint, "ROOT", root),
                mock.patch.object(lint, "errors", []),
                mock.patch.object(lint, "warnings", []),
            ):
                lint.check_links(page, known, known, set())
                self.assertEqual(lint.errors, [f"Home.md: 断链 [[{broken}]]"])

    def test_tilde_fences_are_also_code(self):
        sample = (
            "~~~javascript\n"
            'const array = [["bogus", check]];\n'
            'const fake = "[[Notes/不存在]]";\n'
            "~~~\n"
            "[[Notes/可见]]\n"
        )
        self.assertEqual(self.links(sample), ["Notes/可见"])

    def test_inline_code_is_not_a_link(self):
        sample = (
            "这里的 \x60[[Notes/只是示例]]\x60 不该检查，"
            "\x60\x60[[Notes/双反引号示例]]\x60\x60 也不检查。\n"
            "但 [[Notes/真正链接]] 必须检查。\n"
        )
        self.assertEqual(self.links(sample), ["Notes/真正链接"])

    def test_true_broken_link_still_blocks(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            page = root / "Home.md"
            page.write_text(
                "\x60\x60\x60dataviewjs\n"
                'const blocks = [["feed", enhanceFeed]];\n'
                "\x60\x60\x60\n"
                "[[Notes/已存在]]\n"
                "[[Notes/确实断链]]\n",
                encoding="utf-8",
            )
            with (
                mock.patch.object(lint, "ROOT", root),
                mock.patch.object(lint, "errors", []),
                mock.patch.object(lint, "warnings", []),
            ):
                lint.check_links(page, {"Notes/已存在"}, {"已存在"}, set())
                self.assertEqual(len(lint.errors), 1)
                self.assertIn("断链 [[Notes/确实断链]]", lint.errors[0])

    def test_code_only_pseudo_links_do_not_block(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            page = root / "Home.md"
            page.write_text(
                "\x60\x60\x60dataviewjs\n"
                'const blocks = [["feed", enhanceFeed]];\n'
                'const example = "[[Notes/不存在]]";\n'
                "\x60\x60\x60\n"
                "本页真实链接：[[Notes/已存在]]\n",
                encoding="utf-8",
            )
            with (
                mock.patch.object(lint, "ROOT", root),
                mock.patch.object(lint, "errors", []),
                mock.patch.object(lint, "warnings", []),
            ):
                lint.check_links(page, {"Notes/已存在"}, {"已存在"}, set())
                self.assertEqual(lint.errors, [])

    def test_note_to_note_quota_ignores_code(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            page = root / "Notes" / "测试笔记.md"
            page.parent.mkdir()
            page.write_text(
                "\x60\x60\x60python\n"
                "links = ['[[Notes/代码一]]', '[[Notes/代码二]]',"
                " '[[Notes/代码三]]']\n"
                "\x60\x60\x60\n"
                "[[Notes/实际关联]]\n",
                encoding="utf-8",
            )
            with (
                mock.patch.object(lint, "ROOT", root),
                mock.patch.object(lint, "warnings", []),
            ):
                lint.check_note_links(page)
                self.assertEqual(lint.warnings, [])



class HomeExplorationCalloutTests(unittest.TestCase):
    def check(self, body: str) -> list[str]:
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            page = root / "Home.md"
            page.write_text(body, encoding="utf-8")
            with (
                mock.patch.object(lint, "ROOT", root),
                mock.patch.object(lint, "errors", []),
            ):
                lint.check_home_exploration_callouts(page)
                return list(lint.errors)

    def test_no_callouts_pass(self):
        body = (
            "---\ncssclasses: workbench\n---\n\n"
            "```dataviewjs\nawait dv.view(\"Meta/dataview/home-explore\");\n```\n"
        )
        self.assertEqual(self.check(body), [])

    def test_draw_and_read_callouts_forbidden(self):
        body = (
            "标题\n\n"
            "> [!draw] 🎴 今日抽卡\n> 摘要\n\n"
            "> [!read] 📖 今日一读 · 复核\n> 正文\n"
        )
        errors = self.check(body)
        self.assertEqual(len(errors), 2)
        self.assertIn("[!draw]", errors[0])
        self.assertIn("[!read]", errors[1])

    def test_seed_callout_forbidden(self):
        body = (
            "标题\n\n"
            "> [!seed] 🌱 今日延伸\n> 证据\n"
        )
        errors = self.check(body)
        self.assertEqual(len(errors), 1)
        self.assertIn("[!seed]", errors[0])

    def test_does_not_count_callouts_inside_code_fences(self):
        body = (
            "```markdown\n> [!draw] 示例\n> [!read] 示例\n```\n"
        )
        self.assertEqual(self.check(body), [])

class ConceptBacklinkIndexTests(unittest.TestCase):
    def test_single_scan_preserves_backlink_results(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "Notes" / "A").mkdir(parents=True)
            (root / "Notes" / "B").mkdir(parents=True)
            (root / "Concepts").mkdir()
            files = {
                "Notes/A/已收录.md": "[[Concepts/甲]]",
                "Notes/A/重复.md": "[[甲]] [[Concepts/甲]] [[乙]]",
                "Notes/B/重复.md": "[[Concepts/甲]]",
                "Notes/B/代码.md": "`[[甲]]`\n~~~javascript\n[[乙]]\n~~~",
                "Concepts/甲.md": "## 出现在\n- [[Notes/A/已收录]]\n",
                "Concepts/乙.md": "## 出现在\n",
            }
            for rel, body in files.items():
                (root / rel).write_text(body, encoding="utf-8")
            original_read = Path.read_text
            reads = []

            def counted_read(path, *args, **kwargs):
                if path.parent.parent == root / "Notes":
                    reads.append(path)
                return original_read(path, *args, **kwargs)

            with (
                mock.patch.object(lint, "ROOT", root),
                mock.patch.object(lint, "warnings", []),
                mock.patch.object(Path, "read_text", counted_read),
            ):
                lint.check_concept_backlinks({"Concepts/甲": ["甲"], "Concepts/乙": ["乙"]})
                self.assertEqual(lint.warnings, [
                    "Concepts/甲.md: 「出现在」漏收 2 篇 → 重复 等",
                    "Concepts/乙.md: 「出现在」漏收 1 篇 → 重复 等",
                ])
                self.assertEqual(len(reads), 4)
                self.assertEqual(len(set(reads)), 4)


class BareTermCountTests(unittest.TestCase):
    def test_prior_not_matched_inside_verify_compounds(self):
        sample = "先验证需求和准入，再后验证数据，最后后验收访客体验。先验本身只出现一次。"
        self.assertEqual(lint.count_bare_term(sample, "先验"), 1)
        self.assertEqual(lint.count_bare_term(sample, "后验"), 0)

    def test_ascii_alias_uses_word_boundary(self):
        self.assertEqual(lint.count_bare_term("priority and prior knowledge", "prior"), 1)

class CssCustomPropertyTests(unittest.TestCase):
    def test_repo_snippets_have_no_undefined_project_vars(self):
        with mock.patch.object(lint, "errors", []):
            lint.check_css_custom_properties()
            self.assertEqual(lint.errors, [])

    def test_undefined_project_var_triggers_error_and_ignores_comments_and_fallbacks(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            snippets = root / ".obsidian" / "snippets"
            snippets.mkdir(parents=True)
            (snippets / "workbench.css").write_text(
                "/* var(--wb-comment-only) */\n"
                ".workbench { --home-fs-body: 14px; color: var(--text-normal); }\n"
                ".a { font-size: var(--home-fs-body); color: var(--jade-tint, #8b5cf6); }\n"
                ".b { font-size: var(--wb-editorial-body-size); }\n",
                encoding="utf-8",
            )
            with (
                mock.patch.object(lint, "ROOT", root),
                mock.patch.object(lint, "errors", []),
            ):
                lint.check_css_custom_properties()
                self.assertEqual(len(lint.errors), 1)
                self.assertIn("--wb-editorial-body-size", lint.errors[0])


class PlaceholderAndHomeViewGuardTests(unittest.TestCase):
    def test_blocks_placeholder_and_truncation_markers(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            p1 = root / "Notes" / "a.md"
            p1.parent.mkdir(parents=True)
            p1.write_text("PLACEHOLDER_NOTE", encoding="utf-8")
            p2 = root / "Home.md"
            p2.write_text("// ... (为简短，实际上传时使用完整内容)\n", encoding="utf-8")
            with (
                mock.patch.object(lint, "ROOT", root),
                mock.patch.object(lint, "errors", []),
            ):
                lint.check_placeholder_corruption(p1)
                lint.check_placeholder_corruption(p2)
                self.assertEqual(len(lint.errors), 2)
                self.assertIn("PLACEHOLDER_NOTE", lint.errors[0])
                self.assertIn("为简短", lint.errors[1])

    def test_blocks_missing_home_views_or_trailing_js_comment(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            dv_dir = root / "Meta" / "dataview"
            dv_dir.mkdir(parents=True)
            (dv_dir / "home-diagnostics.js").write_text("await foo();\n// trailing\n", encoding="utf-8")
            home = root / "Home.md"
            home.write_text(
                '```dataviewjs\nawait dv.view("Meta/dataview/home-diagnostics");\n```\n',
                encoding="utf-8",
            )
            with (
                mock.patch.object(lint, "ROOT", root),
                mock.patch.object(lint, "errors", []),
            ):
                lint.check_home_dataview_views(home, lint.HOME_EXPECTED_VIEWS)
                lint.check_dataview_js_files()
                self.assertEqual(len(lint.errors), 2)
                self.assertIn("必须包含恰 4 个 dataviewjs 块", lint.errors[0])
                self.assertIn("以行注释结尾", lint.errors[1])


class PlanningLayoutAndRetiredRefTests(unittest.TestCase):
    def test_repo_planning_layout_and_refs_pass(self):
        with (
            mock.patch.object(lint, "errors", []),
            mock.patch.object(lint, "warnings", []),
        ):
            lint.check_planning_layout()
            lint.check_retired_path_refs()
            self.assertEqual(lint.errors, [])
            self.assertEqual(lint.warnings, [])

    def test_blocks_retired_files_sections_and_stale_refs(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "Profile" / "规划").mkdir(parents=True)
            (root / "Profile" / "数据").mkdir(parents=True)
            (root / "Meta" / "dataview").mkdir(parents=True)
            (root / "Meta" / "automations").mkdir(parents=True)
            (root / "Profile" / "规划" / "2027年度生活地图.md").write_text("# old\n", encoding="utf-8")
            (root / "Profile" / "规划" / "月度生活看板.md").write_text("# old\n", encoding="utf-8")
            (root / "Profile" / "规划" / "年度生活地图.md").write_text("## 月度目标\n", encoding="utf-8")
            (root / "Profile" / "数据" / "成长轨迹.md").write_text("# 成长轨迹\n", encoding="utf-8")
            (root / "Meta" / "dataview" / "home-everyday.js").write_text(
                'const X = "Profile/规划/月度生活看板.md";\n', encoding="utf-8"
            )
            (root / "Meta" / "automations" / "muse.md").write_text(
                "growth-retrospective 每日任务\n", encoding="utf-8"
            )
            with (
                mock.patch.object(lint, "ROOT", root),
                mock.patch.object(lint, "errors", []),
                mock.patch.object(lint, "warnings", []),
            ):
                lint.check_planning_layout()
                lint.check_retired_path_refs()
                self.assertEqual(len(lint.errors), 5)
                self.assertTrue(any("2027年度生活地图.md" in e for e in lint.errors))
                self.assertTrue(any("月度生活看板.md" in e for e in lint.errors))
                self.assertTrue(any("## 月度目标" in e for e in lint.errors))
                self.assertTrue(any("月度生活看板" in e for e in lint.errors))
                self.assertTrue(any("growth-retrospective" in e for e in lint.errors))
                self.assertEqual(len(lint.warnings), 1)
                self.assertIn("已冻结为只读历史档案", lint.warnings[0])


if __name__ == "__main__":
    unittest.main()
