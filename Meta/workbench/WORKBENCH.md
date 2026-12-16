# WORKBENCH — 工作台功能与数据源规范

> 只在处理工作台、`Home.md` 或年度地图时读取。视觉规则唯一维护于 `Meta/workbench/HOME_DESIGN_SYSTEM.md`，历史变更只记 Git，跨任务调度见 `Meta/automations/common.md`。**维护原则**：修改规范直接原位覆盖对应段落，不打补丁。周期任务不得更改布局、CSS 或 `Meta/dataview/*.js`。

## 一、首页结构

| 顺序 | 入口 | 职责 |
| --- | --- | --- |
| 1 | `Meta/dataview/home-diagnostics.js` | 索引完整性提醒、手机阅读范围控制 |
| 2 | `Meta/dataview/home-header.js` | 刊头问候、日期、笔记/概念/图谱纯文本统计及分类/概念面板 |
| 3 | `Meta/dataview/home-everyday.js` | 顶部三枚轻文字抽屉（最新笔记／最近浏览／今日编辑，默认全收起，点击原位展开，各最多 8 条）＋独立本周纸卡（本周事项，上限 6 条，直达每周计划）＋当月主卡（卡头左直达当月日记、右「年度地图 ›」；含本月主线、最近留痕近 2 天） |
| 4 | `Meta/dataview/home-explore.js` | 随机重逢（单张双层纸卡，点击或横滑换篇） |

`Home.md` 只保留 4 行 `await dv.view(...)` 入口，脚本维护于 `Meta/dataview/home-*.js`（防双击逻辑共用 `Meta/dataview/home-doubletap.js`）。frontmatter 只保留 `cssclasses: workbench`，日常运行不改 `Home.md`。

## 二、唯一数据源契约

所有生活时间均按 Asia/Shanghai（北京时间）计算。

| 内容 | 唯一数据源 |
| --- | --- |
| 本月主线与月度总结 | `Diary/YYYY/YYYY-MM.md` 顶部（单一事实源；Home 只读当月本月主线，年度生活地图只读聚合全年月度总结，均不写回不复制） |
| 每日日记与真实经历 | `Diary/YYYY/YYYY-MM.md` 下半部（聊天告诉 Muse 或在 Obsidian 手写，自然人话，无打卡前缀） |
| 这周在做什么 | `Profile/规划/每周计划.md`（`## 周重点` 与 `## 确定日期`；Home 与 iOS 小组件只读本周，不跨月搬运） |
| 书影音 | 书影音空间（看完改状态补完成日期，不删除，不自动进愿望池） |
| 财务 | `Profile/数据/生活费周账.md`（周账）、`Profile/画像/财务.md`（存款） |
| 年度地图 | `Profile/规划/年度生活地图.md`（年度主题、年度方向、年度愿望、季度观察、年度回望、精选足迹；并只读聚合 `Diary/YYYY/YYYY-MM.md` 顶部月度总结呈现手风琴区；顶部 `.wb-board-nav` 返 Home 与打开本月日记） |
| 成长档案 | `Profile/数据/成长轨迹.md`（冻结只读历史档案，保留既有数据，不再自动写入，不放 Home 展示） |

## 三、iOS 主屏幕小组件

安装方式见 [iOS 小组件](IOS_WEEK_WIDGET.md)。Scriptable 只读同一份每周计划，按北京时间周一至周日筛选；不修改计划、不新增同步任务、不复制到其他服务。网络失败使用本地缓存并标注，缓存跨周时仅显示当前周匹配的条目。
