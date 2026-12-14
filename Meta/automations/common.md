# 自动化公共部分 · 所有 AI 都读

> 谁读：Grok、Muse、Gemini——所有 AI 都读。读哪部分：任务清单、通用硬约束、GitHub Actions 安全网。各 AI 的专属执行步骤见同目录下对应文件（Grok 读 `grok.md`，Muse 读 `muse.md`，Gemini 读 `gemini.md`）。

本文件只管 **5 项周期任务的调度、写入边界、跨任务交接**；业务规则属于仓库，不属于任何单一厂商调度器（Muse 跑成长回望/周计划/年鉴，Gemini 跑 GC/裁决，Grok 只做按需抓取/市场调研）。领域细则只维护在各自权威文件（`Agent.md`、`Meta/workbench/WORKBENCH.md`、`Meta/governance/GC.md`、`Meta/governance/RESOLVER.md`、`Meta/governance/CONCEPTS.md`），不在此重复。**维护原则**：修改规范直接原位覆盖对应段落，不打补丁、不留退役旧说明，历史交由 Git。

---

## 一、任务清单、调度与零重叠写入边界

时区统一 **Asia/Shanghai（UTC+08:00）**；表内时刻为准点启动时间，任务 ID 为稳定逻辑名。每个逻辑 ID 只允许 **唯一** 生产写入器，未经本人授权不得改调度、建重复任务或自动部署新工作流。

| 逻辑 ID | 任务名称 | 绑定平台 | 调度（北京时间） | 独占例行写入范围 |
| --- | --- | --- | --- | --- |
| `growth-retrospective` | 每日成长回望 | Muse | 每日 00:00 | `Profile/数据/成长轨迹.md ## 成长笔记回望` |
| `weekly-life` | 每周生活计划 | Muse | 每周日 18:00 | `Profile/规划/每周计划.md`、`Profile/数据/生活费周账.md`（收输入才写）、`Profile/规划/2027年度生活地图.md ## 年度愿望`、书影音空间（published actions）、`Diary/YYYY/YYYY-MM.md`（当轮明确经历追加）、`Meta/automations/愿望提炼进度.md` |
| `weekly-gc` | 执行每周 Memory GC | Gemini | 每周一 04:00 | `Notes/`、`Concepts/`、`Profile/`（仅 `type: profile`）、`每周 GC:待裁决` Issue（仅提不关） |
| `gc-adjudication` | 每周 GC 裁决处理 | Gemini | 每周一 19:00 | 落实 `jadecoltrane` 明确批准的待裁决改动及对应 Issue 关闭 |
| `monthly-retrospective` | 每月生活年鉴整理 | Muse | 每月 1 日 10:00 | `Profile/规划/2027年度生活地图.md`（`## 月度回顾`、`## 季度回顾`、`## 年度回望`、`## 足迹`；收到回复才写 `## 月度目标`） |

**多 AI 分工边界**：
- **Grok**：在 Memory 仓库无定时写入任务（外部仅每日抓 X 新闻进 Feed），做按需抓取与市场调研。角色见 `grok.md`。
- **Muse**：承担随身生活轻推送（画作、简讯、三餐灵感、训练建议，不写仓库）+ 每日成长回望（`growth-retrospective`）+ 2 项交互任务（`weekly-life`、`monthly-retrospective`）；严禁修改 `Home.md`、`Notes/`、`Concepts/`、`Meta/dataview/` 或破坏年度地图的 DataviewJS 与 HTML 注释边界（成长回望只读 `Notes/`、只写 `Profile/数据/成长轨迹.md`）。步骤见 `muse.md`。
- **Gemini**：独占 2 项后台任务（`weekly-gc`、`gc-adjudication`）。步骤见 `gemini.md`。
- **Antigravity**：仅在本人主动开工时用于开发、界面与规则改造，不承担周期任务。

---

## 二、通用执行、并发与证据硬约束

1. **入口与通用指令**：每次触发按 `Asia/Shanghai` 算当期日期，先拉取/读取 `main` 最新 HEAD、`Agent.md`、本文件及任务引用的权威规范，不凭聊天记忆执行。平台侧任务正文只放逻辑 ID、入口与必要提醒，不固化细节。
2. **工具能力映射**：有本地 checkout/shell/Python 时优先跑原脚本；仅有 GitHub 连接器时做等价结构解析与校验，明确报告无法运行的检查，绝不假称已跑通。不得读取或复制密钥。
3. **原子提交与防截断**：互相关联改动须单次原子提交（读取最新 HEAD 与 `base_tree` → `create_tree` → `create_commit` → `update_ref(expected_sha, force=false)`，或本地 `git pull` 后原子 `git push`）；遇到 HEAD 变动重新读取计算，严禁覆盖并发修改。**严禁向任何文件写入 `PLACEHOLDER_*`、`// ... (为简短...)`、`（以下保持不变）` 等占位或截断内容**。修改 `Notes/`/`Concepts/` 后无需手改 `Meta/index.md`，由 `rebuild-index.yml` 自动重建。
4. **回读与诚实回执**：提交后回读核对内容与提交链接；明确区分「已触发 / 待用户输入 / 部分完成 / 已提交并回读 / 失败 / 无变更」。关键校验失败即停止提交，不得假装成功。
5. **复核交接**：仅对 `checkable: true` 且 `verified: false` 的硬事实笔记走 `review_due.py` 核查；关键硬事实核过并收窄表述后设 `verified: true` 直接结案，核查来源与更正说明统一记入 Git commit message，不在笔记正文维护 `## 复核记录`。
6. **行为完成证据口径**：
   - `Diary/` 中的 `- 实际推进：…` 仅证明持续周事项当天有推进，不代表项目完成；
   - `- 周事项完成：…`（一次性周事项）与 `- 今日完成：…`（本人在聊天里确认完成的具体安排）为对应具体事项完成的事实证据，但不得外推为更大项目完成；
   - 计划文件本身永不作为完成证据；本人撤销后对应 Diary 精确行被删除，后续回望以当前 Diary 为准，不保留已撤销事实。

---

## 三、GitHub Actions 事件安全网

仓库现行仅保留三项 GitHub Actions（均设 `timeout-minutes: 5`、保留 `workflow_dispatch`），不属于五项 AI 周期任务：
- `backup.yml`：定时备份。
- `rebuild-index.yml`：相关路径变更后自动重建 `Meta/index.md`（实际变更才提交，不制造空提交）。
- `lint.yml`：仅受检路径（`Home.md`、`Notes/**`、`Concepts/**`、`Profile/**`、`Archive/**`、`Meta/scripts/**`、`Meta/dataview/**`、`.github/workflows/lint.yml`）push 后触发回归测试与全库体检。若出现 `runner_id=0`、`steps=[]` 失败，属于 Actions 运行器/配额问题，先查账户状态，不得误报为内容错误。
