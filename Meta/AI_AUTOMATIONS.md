# AI 自动化 · 索引

> 五项周期任务的调度、写入边界与专属执行步骤已按 AI 分工拆分。本文件只做索引，不重复抄内容。**维护原则**：修改规范直接原位覆盖对应段落，不打补丁，历史交由 Git。

| 谁读 | 读哪份 | 内容 |
| --- | --- | --- |
| 所有 AI | `Meta/automations/common.md` | 任务清单（5 个逻辑 ID、调度、独占写入范围）＋通用执行/并发/证据硬约束＋GitHub Actions 安全网 |
| Grok | `Meta/automations/grok.md` | 无定时任务，只做按需抓取与市场调研 |
| Gemini | `Meta/automations/gemini.md` | 每周 Memory GC（周一 04:00）、GC 裁决处理（周一 19:00） |
| Muse（小叽） | `Meta/automations/muse.md` | 每日成长回望（每日 00:00）、每周生活计划（周日 18:00）、三级回望（每月 1 日 10:00，含调用 Codex 起草季/年回望） |
| Codex | `Meta/automations/codex.md` | 只在 Muse 的 monthly-retrospective 任务调用时起草季/年回望 |

时区统一 **Asia/Shanghai（UTC+08:00）**。每个逻辑 ID 只允许**唯一**生产写入器，未经本人授权不得改调度、建重复任务或自动部署新工作流。**普通对话不自行启动周期任务、备份或 Actions**，不新增重复调度器。
