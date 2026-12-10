# Grok 自动化 · Grok 读

> 谁读：Grok。读哪部分：每日工作台、每周 Memory GC、GC 裁决处理。先读 `common.md`（任务清单与硬约束）。

## 一、每日工作台（`daily-workbench` · 每日 00:00）

1. **核对基线**：读取最新 `Agent.md`、`Meta/index.md`、`Meta/workbench/WORKBENCH.md`、`Home.md`。
2. **成长笔记回望补齐**：从最近三个自然月的 `Notes/个人/`、`Notes/思考/`、`Notes/练习/`（`tier: 核心`、`source` 确认本人自述/提问/亲历/原话，按真实 `created` 倒序、同日按路径序）取最新 **2 篇**。已有记录一律保留不重写；缺摘要时阅读全文后向 `Profile/数据/成长轨迹.md ## 成长笔记回望` 幂等追加 `- Notes/完整路径.md | 35–90字来源核对过的AI回望 | 20–40字本人当时关注点短句`（禁止半角 `|`、换行与臆测；逐字保留 `## 成长瞬间` 等全部既有内容）。两篇均已有摘要则零写入。
3. **Home 写入与提交前校验**：`Home.md` 本体只剩 frontmatter 与 4 块 `await dv.view(...)` 入口（界面逻辑已外移至 `Meta/dataview/home-{diagnostics,header,everyday,explore}.js`）。每日只原位更新 frontmatter 的 `generated: YYYY-MM-DD`，不写任何探索 Callout；**逐字锁定 `cssclasses: workbench` 与全部 4 块 `await dv.view(...)`，严禁修改 `Meta/dataview/*.js`**。有 Python 时跑通 `lint_memory.py` 再原子提交并回读验证。

## 二、每周 Memory GC 与裁决处理（周一两段式）

- **`weekly-gc`（每周一 04:00）**：严格按 `Meta/governance/GC.md` 执行（结构全库查 → 分层深读 → 无损去重与时效复核 → 新增笔记归类 → 本周动过画像清理 → 到期事实联网核查与客观错误当场纠错 → 概念双链与出口/阅读均衡检查）。
  - 仅删除、归档、主观取舍或证据不足且改原意的候选进入 `每周 GC:待裁决` Issue，且须遵守 `Meta/governance/GC.md`「同一候选不要每周重问」；创建或更新 Issue 时必须将 `jadecoltrane` 设为 Assignee 并回读确认。
  - **04:00 绝不执行或关闭待裁决 Issue**；无实质变更且无到期复核时静默跳过。
- **`gc-adjudication`（每周一 19:00）**：仅读取 open 的 `每周 GC:待裁决` Issue 完整评论，严格只落实仓库主人 `jadecoltrane` 明确批准且尚未完成的裁决（不重跑完整 GC）；更改正文时在 `## 复核记录` 标明来源 Issue 与日期；核对 HEAD 原子提交、确认体检通过并回读后再关闭已完全落实的 Issue，未回复或含糊的保持 open。
