# Gemini 自动化 · Gemini 读

> 谁读：Gemini。读哪部分：每周 Memory GC、GC 裁决处理。先读 `common.md`（任务清单与硬约束）。

## 一、每周 Memory GC（`weekly-gc` · 每周一 04:00）

严格按 `Meta/governance/GC.md` 执行（结构全库查 → 分层深读 → 无损去重与时效复核 → 新增笔记归类 → 本周动过画像清理 → 到期事实联网核查与客观错误当场纠错 → 概念双链与出口/阅读均衡检查）。

- 仅删除、归档、主观取舍或证据不足且改原意的候选进入 `每周 GC:待裁决` Issue，且须遵守 `Meta/governance/GC.md`「同一候选不要每周重问」；创建或更新 Issue 时必须将 `jadecoltrane` 设为 Assignee 并回读确认。
- **04:00 绝不执行或关闭待裁决 Issue**；无实质变更且无到期复核时静默跳过。

## 二、GC 裁决处理（`gc-adjudication` · 每周一 19:00）

仅读取 open 的 `每周 GC:待裁决` Issue 完整评论，严格只落实仓库主人 `jadecoltrane` 明确批准且尚未完成的裁决（不重跑完整 GC）；更改正文时在 Git commit message 标明来源 Issue 与依据；核对 HEAD 原子提交、确认体检通过并回读后再关闭已完全落实的 Issue，未回复或含糊的保持 open。
