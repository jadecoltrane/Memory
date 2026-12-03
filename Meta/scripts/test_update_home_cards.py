#!/usr/bin/env python3
"""回归测试：update_home_cards.py 锁死 DataviewJS、拦截占位符与错误格式。"""

import json
import tempfile
import unittest
from pathlib import Path

import update_home_cards as uhc


def make_fixture(root: Path) -> Path:
    dv_dir = root / "Meta" / "dataview"
    dv_dir.mkdir(parents=True)
    for view in uhc.EXPECTED_VIEWS:
        (root / f"{view}.js").write_text("console.log('ok');\n", encoding="utf-8")
    home = root / "Home.md"
    home.write_text(
        "---\n"
        "cssclasses: workbench\n"
        "generated: 2026-12-01\n"
        "---\n\n"
        '```dataviewjs\nawait dv.view("Meta/dataview/home-diagnostics");\n```\n\n'
        '```dataviewjs\nawait dv.view("Meta/dataview/home-header");\n```\n\n'
        '```dataviewjs\nawait dv.view("Meta/dataview/home-everyday");\n```\n\n'
        '```dataviewjs\nawait dv.view("Meta/dataview/home-explore");\n```\n\n'
        "> [!draw] 🎴 今日抽卡\n"
        "> #### 旧抽卡标题\n"
        "> 1. 问题一？\n\n"
        "> [!seed] 🌱 今日延伸\n"
        "> #### 旧延伸标题\n"
        "> 正文\n\n"
        "> [!read] 📖 今日一读 · 复核\n"
        "> #### 旧一读标题\n"
        "> **落点：** 结论\n",
        encoding="utf-8",
    )
    return home


VALID_DRAW = "> [!draw] 🎴 今日抽卡\n> #### 新抽卡标题\n> [[Notes/示例]]\n> 1. 问题一？"
VALID_SEED = "> [!seed] 🌱 今日延伸\n> #### 新延伸标题\n> [事实，已联网核查] 外部知识正文"
VALID_READ = "> [!read] 📖 今日一读 · 对撞\n> #### 新一读标题\n> 正文\n>\n> **落点：** 新落点"


class UpdateHomeCardsTests(unittest.TestCase):
    def test_live_home_passes_check(self):
        live_home = uhc.DEFAULT_HOME.read_text(encoding="utf-8")
        self.assertEqual(uhc.validate_home_structure(live_home, root=uhc.ROOT), [])

    def test_valid_update_preserves_dataviewjs_and_updates_date_and_cards(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            home = make_fixture(root)
            payload = root / "payload.json"
            payload.write_text(
                json.dumps(
                    {
                        "date": "2026-12-03",
                        "draw": VALID_DRAW,
                        "seed": VALID_SEED,
                        "read": VALID_READ,
                    },
                    ensure_ascii=False,
                ),
                encoding="utf-8",
            )
            rc = uhc.main(["--home", str(home), "--json", str(payload)])
            self.assertEqual(rc, 0)
            updated = home.read_text(encoding="utf-8")
            self.assertIn("generated: 2026-12-03", updated)
            self.assertIn("新抽卡标题", updated)
            self.assertIn("新延伸标题", updated)
            self.assertIn("新一读标题", updated)
            self.assertNotIn("旧抽卡标题", updated)
            self.assertEqual(uhc.validate_home_structure(updated, root=root), [])

    def test_rejects_placeholder_or_truncation_stub(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            home = make_fixture(root)
            original = home.read_text(encoding="utf-8")
            with self.assertRaises(ValueError):
                uhc.build_updated_home(
                    original,
                    "2026-12-03",
                    VALID_DRAW + "\n> PLACEHOLDER_NOTE",
                    VALID_SEED,
                    VALID_READ,
                    root=root,
                )
            with self.assertRaises(ValueError):
                uhc.build_updated_home(
                    original,
                    "2026-12-03",
                    VALID_DRAW,
                    VALID_SEED + "\n> // ... (为简短，实际上传时使用完整内容)",
                    VALID_READ,
                    root=root,
                )

    def test_rejects_wrong_emoji_and_invalid_genre(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            home = make_fixture(root)
            original = home.read_text(encoding="utf-8")
            bad_draw = VALID_DRAW.replace("🎴", "🃏")
            with self.assertRaises(ValueError):
                uhc.build_updated_home(original, "2026-12-03", bad_draw, VALID_SEED, VALID_READ, root=root)
            bad_read = VALID_READ.replace("对撞", "随感")
            with self.assertRaises(ValueError):
                uhc.build_updated_home(original, "2026-12-03", VALID_DRAW, VALID_SEED, bad_read, root=root)


if __name__ == "__main__":
    unittest.main()
