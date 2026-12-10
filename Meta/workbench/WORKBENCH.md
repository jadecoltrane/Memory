# WORKBENCH — 工作台功能、数据与日更规范

> 只在处理工作台、`Home.md`、关联看板或日更任务时读取。视觉规则唯一维护于 `Meta/workbench/HOME_DESIGN_SYSTEM.md`，历史变更只记 Git，跨任务调度见 `Meta/automations/common.md`。**维护原则**：修改规范直接原位覆盖对应段落，不打补丁。普通日更只生产内容，不得更改布局、CSS、`Meta/dataview/*.js` 或用户数据。

## 一、首页结构

| 顺序 | 入口 | 职责 |
| --- | --- | --- |
| 1 | `Meta/dataview/home-diagnostics.js` | 索引完整性提醒、手机阅读范围控制 |
| 2 | `Meta/dataview/home-header.js` | 刊头统计、问候、日期、分类及概念面板 |
| 3 | `Meta/dataview/home-everyday.js` | EVERYDAY 近期书签（最新笔记／最近浏览／今日编辑，各最多 8 条）；筛选项下面嵌当月看板单块（本月方向、本周重点、本月安排、月度回望摘要），年度只留当月区块右上角一行小链接 |
| 4 | `Meta/dataview/home-explore.js` | 随机重逢（仅此一张，不切换） |

`Home.md` 只保留 4 行 `await dv.view(...)` 入口，脚本维护于 `Meta/dataview/home-*.js`（防双击逻辑共用 `Meta/dataview/home-doubletap.js`）。frontmatter 保留 `cssclasses: workbench` 与 `generated: YYYY-MM-DD`（北京时间，超 48 小时页面告警）。日更只原位更新 `generated`，保持 4 个 `dv.view(...)` 块原样。

## 二、唯一数据源契约

所有生活时间均按 Asia/Shanghai（北京时间）计算。

| 内容 | 唯一数据源 |
| --- | --- |
| 本月方向 | `Profile/规划/2027年度生活地图.md ## 月度目标`（每月仅一条；Home 与月度看板只显示，不提供编辑入口） |
| 本周重点 | `Profile/规划/每周计划.md ## 周重点`（类型仅「持续」「一次」；长期持续事项由 Muse 记入追踪） |
| 确定日期 | `Profile/规划/每周计划.md ## 确定日期`（当日安排；完成情况由本人在聊天里说一声，Muse 按证据口径写入当日 Diary） |
| 日记 | `Diary/YYYY/YYYY-MM.md`（想写日记在聊天里告诉 Muse，Muse 当场追加，不重写既有日记） |
| 书影音 | 书影音空间（看完改状态补完成日期，不删除，不自动进愿望池） |
| 年度愿望 | `Profile/规划/2027年度生活地图.md ## 年度愿望`（已实现只改状态不删除） |
| 真实经历 | `Diary/YYYY/YYYY-MM.md`（已发生的真实经历） |
| 财务 | `Profile/数据/生活费周账.md`（周账）、`Profile/画像/财务.md`（存款）；月度看板只读，不放记账组件 |
| 成长档案 | `Profile/数据/成长轨迹.md`（原始成长数据库，只追加不删改旧记录，不放 Home 展示） |
| 年度回望 | `Profile/规划/2027年度生活地图.md`（年度主题、方向、愿望、足迹、月度/季度/年度回望的数据中心） |
| 月度看板 | `Profile/规划/月度生活看板.md`（日常只读看板，月→周→日：本月方向、跨月周安排、本月安排、月度回望、折叠的财务摘要；Home 嵌的是它当月那份） |

证据口径（推进／完成如何写入 Diary）见 `Meta/automations/common.md` 二、6。两份看板顶部共用 `.wb-board-nav` 互跳及返回 Home。

## 三、每日更新

每日只做两件事：`Home.md` 只原位更新 frontmatter 的 `generated`（北京时间 `YYYY-MM-DD`），保留 4 块 `await dv.view(...)` 原样；向 `Profile/数据/成长轨迹.md ## 成长笔记回望` 补齐近 3 自然月最新 2 篇个人核心笔记的回望（缺摘要才追加，已有不重写）。细则见 `Meta/automations/grok.md` 一。
