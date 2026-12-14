#!/usr/bin/env python3
"""回归测试：硬事实才进复核队列，核过（verified: true）即结案出队。"""

import datetime
import tempfile
import unittest
from pathlib import Path

import review_due


class ReviewDueTests(unittest.TestCase):
    def test_only_unverified_checkable_notes_older_than_30_days_are_due(self):
        today = datetime.date(2026, 12, 14)
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            notes = root / "Notes"
            notes.mkdir()

            # checkable: false → 永不进队
            (notes / "psych.md").write_text(
                "---\ntype: note\ntier: 核心\ncheckable: false\ncreated: 2026-01-01\n---\n正文\n",
                encoding="utf-8",
            )
            # checkable: true + verified: true → 核过即结案，不再 180 天重查
            (notes / "done.md").write_text(
                "---\ntype: note\ntier: 方法\ncheckable: true\nverified: true\ncreated: 2025-01-01\n---\n正文\n",
                encoding="utf-8",
            )
            # checkable: true + verified: false 但未满 30 天 → 暂不到期
            (notes / "fresh.md").write_text(
                "---\ntype: note\ntier: 方法\ncheckable: true\nverified: false\ncreated: 2026-12-01\n---\n正文\n",
                encoding="utf-8",
            )
            # checkable: true + verified: false 且已满 30 天 → 到期
            (notes / "due.md").write_text(
                "---\ntype: note\ntier: 方法\ncheckable: true\nverified: false\ncreated: 2026-11-01\n---\n正文\n",
                encoding="utf-8",
            )

            got = [p.name for p in review_due.due_notes(root=root, today=today)]
            self.assertEqual(got, ["due.md"])


if __name__ == "__main__":
    unittest.main()
