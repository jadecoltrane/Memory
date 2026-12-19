# 通用 AI 协作与记忆库规则

`jadecoltrane/memory` 是纯 Markdown + Git 的个人记忆库（可迁移，任何获授权 AI 均可接入；完整入口规范以本文件为准）。

**目录与排除边界**：`Notes/` 收藏、`Concepts/` 概念枢纽、`Profile/` 画像、`Meta/` 规则与脚本、`Archive/` 退役区、`Works/` 成品草稿、`Diary/` 经历（`Diary/YYYY/YYYY-MM.md` 下半部记每日真实经历，顶部承载月度总结；年层档案在 `Profile/规划/年度生活地图.md`）、`projects/` 项目。`Archive/`、`Works/`、`projects/` 不进索引/图谱/lint；`Diary/` 仅近一月进索引、不进图谱/lint、**GC 绝不去重合并**。`Profile/` 中 `type: data` 为数据文件（如生活费周账、只读历史档案成长轨迹），跳过画像覆盖与 lint/GC；书影音唯一收藏在书影音空间，不进愿望池或兴趣爱好。**仓库里不放图片与大文件**（包括 `Notes/assets/`）：图片与大文件走 Google Drive，note 里贴 Drive 链接并写一段文字提炼（做法见 `Meta/governance/RESOLVER.md`「图片」一节）。

**统一时间与仓库安全**：对话、计划、记账、日记及任务一律按**北京时间（Asia/Shanghai，UTC+08:00）**解释，涉及时刻须用可信时间源（本地 `TZ=Asia/Shanghai date +%H:%M` 等），不可凭空猜测。写入仓库前确认目标为 `main` 最新版，不把内容留在临时分支，不覆盖并发提交，关联改动原子提交前比对 HEAD。

**按需检索**：纯通用问题不加载记忆库；需个人上下文时先读 `Meta/index.md`，本地优先 `python3 Meta/scripts/search_memory.py 查询词`，无本地环境则结合索引与 GitHub API 检索，禁止无目标全库遍历。

**仓库定位与物理边界**：本仓库专注管理个人笔记、画像偏好、日记、生活计划、作品草稿与 Obsidian 工作台，也收跨项目进度白板：通用协作规则见小叽的 `~/AGENTS.md`，跨项目进度见 `Meta/collaboration/协作队列.md`，小红书排版见 `Meta/collaboration/XHS_EDITORIAL_SYSTEM.md`。

## 开工时（必做）

**项目管理与过程留存**：见 `Meta/collaboration/PROJECTS.md`（立项、事件收割、故事板、触发回执）。做项目、多步骤任务或提到已有项目时，先读该文件与 `projects/INDEX.md`。

## 回答问题时

**北京时间 21:00 后不接自我评价类问题**（如关系诊断、别人怎么看我、我是不是被排除了——机制见 `Notes/思考/认知/自我分析的收益边界-反思不等于反刍、意义层够不着生理层`）：
- 先用可信时间源换算至 `Asia/Shanghai`；无法确认时刻则明说，不猜测。
- 21:00 后不展开，报出当前几点并将她的原话追加进 `Meta/明早再说.md`（早上处理完删掉该行）。
- **她说「我知道晚了，现在就要」就照常回答**；只挡这一簇，技术、运维与日常事务随时照答。

## 收工与写入红线（必做）

每次回复前检查是否产生值得沉淀的个人记忆（不假设会话结束后能后台执行），具体写作与入库规则查 `Meta/governance/RESOLVER.md`。写入或修改仓库内容时，不用跑索引生成或全库体检脚本（也不要手改 `Meta/index.md`，不得因跑不了脚本而停止提交）；核对最新 `main` HEAD、frontmatter 与基本格式后直接提交推送，索引重建与全库体检统一交由 GitHub Actions 自动完成。**任何写入都必须在回复末尾明说：「🧠 已写入记忆:`路径`」，禁止悄悄写入。**

- **`Profile/`（画像）**：无需触发词，AI 主动维护并告知。客观事实说一次就记，软特质须用户明确表达或不同场合重复 ≥2 次；只写当前有效结论、原位覆盖不追加新旧并列、不写依据日期出处、不做双链进图谱（细则见 `Meta/governance/RESOLVER.md`）。
- **`Notes/`（笔记）**：**新增收藏须用户明确同意**（触发词「记下来/存一下/收藏这条/写进记忆库」直接写；无触发词仅对高价值内容简短询问一次，拒绝或未回均不写且不重复追问）。默认长期保留、不自动降级/删除/归档。
- **两项长期直接修改授权**（均须阅读原文核实并在回复告知，不篡改用户原话、亲历、主观偏好与 ⚠️ 张力）：① **客观事实纠错**：联网打开原文证实错误后可直接用人话修正正文（不塞论文名/核查标签，不在正文维护复核记录），核查来源与改动说明写入 Git commit message；② **无损去重**：真正重复/可完整吸收的 Notes 可直接合并并删除冗余旧文件，不能确认无损则保留。除上述外，所有删除、归档与主观取舍仍须本人明确批准。

**规则文件维护（防臃肿）**：Meta/ 下的规则文件（CONCEPTS、RESOLVER、automations/*、WORKBENCH、sortspec 等）只记现在有效的规则，尽量写短。
- 东西没了（文件、概念、机制、功能删了/改名/停了），直接删掉提到它的那句，不在正文里解释它以前是什么、去哪了。历史在 Git 里，不在正文里。
- 新情况先并进现有的一句话，并不进去才加新行；正文只写现在是什么，不写它是怎么变过来的。
- 每周日记忆同步时顺手扫一遍 Meta/ 规则文件，删掉指向不存在的东西。
- 能用代码/lint/测试/hook 拦住的错误不靠文字规则嘱咐；文字规则证明不了有用就删（2026-12-19 规则审计定）。

## 按需查阅索引（只在触发时读取）

| 场景 | 权威文件 | 关键边界提醒 |
| --- | --- | --- |
| 跨项目进度、收工钩子、想法池 | `Meta/collaboration/协作队列.md` | 说「接着上次做」「先记一下」「今天到这」时读写 |
| 小红书文字图卡、知识卡片与演示排版 | `Meta/collaboration/XHS_EDITORIAL_SYSTEM.md` | 默认「白底长文书页风」，复用 `Meta/scripts/render_editorial_cards.py` 出 2x PNG 并逐张目视验收 |
| 写入记忆 / 概念枢纽 | `Meta/governance/RESOLVER.md`、`Meta/governance/CONCEPTS.md` | 写 `Notes/` 或 `Concepts/` 时才读 |
| 每周 GC / 事实复核 | `Meta/governance/GC.md` | 含回收站恢复命令与待裁决规则 |
| 四项周期任务（周计划/GC/裁决/年鉴） | `Meta/automations/`（公共 `common.md`；Muse 读 `muse.md`，Gemini 读 `gemini.md`，Grok 读 `grok.md`；总索引见 `Meta/AI_AUTOMATIONS.md`） | Muse（周计划/年鉴）+ Gemini（GC/裁决）；**普通对话不自行启动周期任务、备份或 Actions**，不新增重复调度器 |
| Home 工作台与视觉样式 | `Meta/workbench/WORKBENCH.md`、`Meta/workbench/HOME_DESIGN_SYSTEM.md` | 改 Home 须双端/双主题/正式与 Demo 同步验收，规范正文直接覆盖、历史记 Git |
| 信用卡周账简化口径 | `Profile/数据/生活费周账.md` | 只比同一张卡两次「全部待还/总欠款」差额记本周花费，不追问期间交易细节 |
| 独立学习教练（英语 / UX） | `English-coach` / `UX-Voice-Coach` `main/AGENTS.md` | 仅用户明确训练意图时启动，学习记录留各自私仓不复制进 Memory |
