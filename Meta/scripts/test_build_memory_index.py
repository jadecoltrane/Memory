#!/usr/bin/env python3
"""回归测试：索引重建仅在实质内容变更时写入，且按北京时间生成日期。"""

import datetime
import tempfile
import unittest
from pathlib import Path

import build_memory_index as bmi


class BuildMemoryIndexTests(unittest.TestCase):
    def _seed_vault(self, root: Path) -> None:
        (root / "Notes" / "思考").mkdir(parents=True)
        (root / "Notes" / "思考" / "第一条.md").write_text(
            "---\ntier: 核心\nconfidence: 高\n---\n正文\n",
            encoding="utf-8",
        )
        (root / "Diary" / "2026").mkdir(parents=True)
        (root / "Diary" / "2026" / "2026-11.md").write_text("# 2026-11\n", encoding="utf-8")

    def test_skip_rewrite_when_only_generated_date_changes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self._seed_vault(root)

            changed1, total1 = bmi.sync_index(root, generated_date=datetime.date(2026, 12, 1))
            self.assertTrue(changed1)
            self.assertEqual(total1, 2)
            first_text = (root / "Meta" / "index.md").read_text(encoding="utf-8")
            self.assertIn("> 自动生成于 2026-12-01,", first_text)

            # 修改日记正文但不新增文件：跨天后也不应只改生成日期制造空提交
            (root / "Diary" / "2026" / "2026-11.md").write_text(
                "# 2026-11\n- 新增一条记录\n",
                encoding="utf-8",
            )
            changed2, total2 = bmi.sync_index(root, generated_date=datetime.date(2026, 12, 2))
            self.assertFalse(changed2)
            self.assertEqual(total2, 2)
            self.assertEqual((root / "Meta" / "index.md").read_text(encoding="utf-8"), first_text)

    def test_rewrite_when_entries_or_metadata_change(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self._seed_vault(root)
            bmi.sync_index(root, generated_date=datetime.date(2026, 12, 1))

            (root / "Notes" / "思考" / "第二条.md").write_text(
                "---\ntier: 方法\n---\n正文\n",
                encoding="utf-8",
            )
            changed, total = bmi.sync_index(root, generated_date=datetime.date(2026, 12, 2))
            self.assertTrue(changed)
            self.assertEqual(total, 3)
            updated = (root / "Meta" / "index.md").read_text(encoding="utf-8")
            self.assertIn("> 自动生成于 2026-12-02,", updated)
            self.assertIn("[[Notes/思考/第二条|第二条]]", updated)

    def test_today_shanghai_uses_beijing_timezone(self):
        utc_evening = datetime.datetime(2026, 12, 1, 16, 30, tzinfo=datetime.timezone.utc)
        self.assertEqual(bmi.today_shanghai(utc_evening), datetime.date(2026, 12, 2))


    def test_home_widget_preserves_dataview_and_rolls_week(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            source = root / "Profile/规划/每周计划.md"
            source.parent.mkdir(parents=True)
            source.write_text("## 周重点\n- 2026-12-14 | 持续 | 本周\n- 2026-12-21 | 一次 | 下周\n## 确定日期\n- 2026-12-20 | 周日\n- 2026-12-21 | 周一\n", encoding="utf-8")
            home = root / "Home.md"
            code = "```dataviewjs\nawait dv.view(\"Meta/dataview/home-diagnostics\");\n```\n"
            home.write_text(bmi.HOME_FRONT + code, encoding="utf-8")
            self.assertTrue(bmi.sync_home_widget(root, datetime.date(2026, 12, 16)))
            self.assertEqual(home.read_text(encoding="utf-8"), bmi.HOME_FRONT + "这周在做什么 · 12.14 — 12.20\n· 本周\n· 12-20 周日\n\n" + code)
            self.assertFalse(bmi.sync_home_widget(root, datetime.date(2026, 12, 16)))
            self.assertTrue(bmi.sync_home_widget(root, datetime.date(2026, 12, 21)))
            self.assertIn("· 下周\n· 12-21 周一", home.read_text(encoding="utf-8"))
            self.assertTrue(home.read_text(encoding="utf-8").endswith(code))


if __name__ == "__main__":
    unittest.main()
