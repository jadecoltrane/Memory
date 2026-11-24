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

    def test_separate_callout_blocks_pass(self):
        body = (
            "标题\n\n"
            "> [!draw] 🎴 今日抽卡\n> 摘要\n\n"
            "> [!seed] 🌱 今日延伸\n> 证据\n\n"
            "> [!read] 📖 今日一读 · 复核\n> 正文\n"
        )
        self.assertEqual(self.check(body), [])

    def test_adjacent_quote_callouts_fail(self):
        body = (
            "标题\n\n"
            "> [!draw] 🎴 今日抽卡\n> 摘要\n"
            "> [!seed] 🌱 今日延伸\n> 证据\n"
            "> [!read] 📖 今日一读 · 复核\n> 正文\n"
        )
        errors = self.check(body)
        self.assertEqual(len(errors), 2)
        self.assertIn("[!seed]", errors[0])
        self.assertIn("[!read]", errors[1])

    def test_does_not_count_callouts_inside_code_fences(self):
        body = (
            "```markdown\n> [!draw] 示例\n```\n\n"
            "> [!draw] 🎴 今日抽卡\n> 摘要\n\n"
            "> [!seed] 🌱 今日延伸\n> 证据\n\n"
            "> [!read] 📖 今日一读 · 复核\n> 正文\n"
        )
        self.assertEqual(self.check(body), [])

if __name__ == "__main__":
    unittest.main()
