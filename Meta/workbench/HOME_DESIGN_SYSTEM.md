# Home 与阅读视觉规范

版本 2.313 · 2026-12-16

适用于 Obsidian 正式 Home、年度生活地图、每周计划与日记/月度总结阅读视图。以阅读模式验收视觉，实时预览保留编辑能力。设计与功能分别维护于本文和[工作台规范](WORKBENCH.md)。**规范维护原则**：直接原位覆盖对应正文，每个组件只保留一套当前有效规则，历史只记入 Git。

设计语言：**轻阶纸卡手账 · 90 / 8 / 2 克制配色**——90% 中性纸面（浅色画布 `--background-secondary`、卡片 `--background-primary`、1px 细描边 `--background-modifier-border`；深色炭黑灰 `#1a1b1f` / `#202124`，去扩散阴影）；8% 弱灰信息（日期、次级入口、标签、分割线统一 `--text-muted` / `--text-faint`）；2% 主题粉点缀（`--wb-accent`，源色混入 12% 白变淡）。主题粉全页只落 3 处：① 交互悬停/选中态；② 当月主卡「这周在做什么」单节 2px 左细标或月报 `[!summary]` 左细线；③ 随机重逢背纸与页末植物签名。禁止在正文、胶囊、大面积底块铺粉，禁止用高饱和彩色 Emoji 做标题装饰（改用 `·`、`›`、`—`）。年度愿望「✓ 已达成」保留低饱和鼠尾草墨绿语义徽章。

---

## 1. 页面结构与样式入口

私人杂志的排版、手账的纸面细节和原生 App 的响应。Home 收拢为 3 块主结构，手机约 1.5 屏扫完：

| 阅读顺序 | 栏目 | 显示内容 |
| --- | --- | --- |
| 1 | 顶部刊头 | 左：问候 + 日期；右：`笔记 · 概念 · 双链` 纯文本入口（点击展开分类/概念或打开图谱） |
| 2 | EVERYDAY | 一行 3 枚极轻文字抽屉（`最新笔记 / 最近浏览 / 今日编辑`，默认全收起，点击原位展开）＋单张当月主卡（卡头直达当月日记 / 年度地图；最多 3 个轻小节：本月主线、这周在做什么、最近留痕） |
| 3 | 随机重逢 + 页末签名 | 单张双层纸片重逢卡（点击/横滑换篇）＋随正文滚动的主题色植物签名 |

| 文件 | 维护内容 |
| --- | --- |
| `Home.md` | 官方 iOS 小组件用首段纯文本预览 + 原 4 行 `await dv.view(...)` 入口 |
| `Meta/dataview/home-{diagnostics,header,everyday,explore}.js` | 正式 Home 四块独立 DataviewJS 视图源码 |
| `Meta/dataview/home-doubletap.js` | 窗口级防双击逻辑，四块视图共享并按引用计数清理监听 |
| `.obsidian/snippets/workbench.css` | Home、年度生活地图、每周计划与共享控件样式 |
| `.obsidian/snippets/border-reading.css` | 普通笔记与日记/月度总结阅读字族、画布、链接与月报 Callout 样式 |
| `.obsidian/themes/Border/theme.css` | 上游主题，保持原样 |

---

## 2. 字体、颜色与共用控件

### 字族分工与 4 档字号

- **界面 / 计划 / 日期 / 数字**：无衬线 `--wb-sans`（`-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", sans-serif`），日期、统计与金额统一 `font-variant-numeric: lining-nums tabular-nums`。
- **叙事文字（问候、看板大标、月度总结正文、日记正文）**：沿用 `--jade-font-text`（`border-reading.css` 报刊阅读体），行高 `1.75–1.8`。

| 档位 | 令牌 / 范围 | 字号 / 字重 / 行高 |
| --- | --- | --- |
| 页面主标 | Home 问候 `--home-fs-hero` / 看板大标 / 日记 `# YYYY 年 M 月` | 22–26px / 600 / 1.3–1.35 |
| 二级小标 | 日记日期与总结 `##` / 卡头标题 `--home-fs-title` | 15–18px（日记 `1.16em`）/ 550–600 |
| 正文与计划 | `--home-fs-body` / 日记与周重点 | 14–15px / 400 / 1.6–1.8 |
| 辅助与元信息 | `--home-fs-meta` / 日期、来源、节标、次级链 | 12px / 400–500 / 1.4 |

### 配色令牌（90 / 8 / 2）

Home（`.workbench`）、年度地图（`.wb-yearmap`）与每周计划（`.wb-week-plan`）共享源色链路 `--wb-accent-source: var(--jade-tint, var(--interactive-accent, var(--color-accent, #ff8c82)))`：

| 令牌 | 浅色模式 | 深色模式 | 落点 |
| --- | --- | --- | --- |
| `--wb-canvas` | `var(--background-secondary)` | `var(--background-secondary)` | Home 与年度地图画布 |
| 卡片面 | `var(--background-primary)` | `var(--background-primary)` | 1px `var(--background-modifier-border)` 细描边主卡、重逢正面、年度卡片；无扩散阴影 |
| `--wb-drawer-bg` | `#f6f6f8` | `#1f2025` | 愿望内贴条 |
| `--wb-tint-soft` | 主色 5% 兑卡片面 | 主色 8% 兑主底色 | 本月主线有内容微条、年度页月度主线微条、愿望待实现标签 |
| `--wb-accent` | 源色 88% + 白 12% | 同左 | 选中抽屉文字、主卡单节 2px 左细标、年度页月度总结展开月标、足迹空心圆点、控件激活态 |
| `--home-accent-text` | 源色 70% + 正文色 | 同左 | 站内次级链接悬停文字（配下划线） |
| `--wb-reunion-paper` | 主色 16% 兑卡面 | 主色 16% 兑主底色 | 随机重逢背纸（偏移 `translate(3px, 5px)`） |
| `--wb-botanical-ink` | `--wb-mark-ink` 65% + 主色 35% | 同左 | 页末植物签名与年度地图日出徽标线稿 |
| `--wb-empty-ink` | `#686d76` | `#989da7` | 非链接空态文案 |
| `--wb-sage-ink` / `--wb-sage-bg` | `#4e745c` / `rgba(78,116,92,0.10)` | `#b0cbb7` / `rgba(176,203,183,0.14)` | 年度愿望「✓ 已达成」语义徽章 |

### 交互出口与共享控件

- **站内纯文字出口**：常态 `--text-muted`（次级链 400、主出口 500），无底色无边框，悬停切至 `--home-accent-text` 并出现下划线（`text-underline-offset: 3px`）。
- **共享胶囊控件（`.wb-control-pill` / `.wb-action-pill`）**：30px 高、999px 圆角、`5px 10px` 内距、1px 极淡边框与卡片底，用于年份选择器、愿望状态切换、重逢重试与每周计划操作；悬停/聚焦用 10% `--wb-accent` 微底与轻描边。
- **外置导航（`.wb-board-nav`）**：无边框透明底纯文本按钮，常态 `--text-muted`，悬停 `--wb-accent-ink`。

---

## 3. 布局、响应式与滚动

- **间距尺度**：刊头内距桌面 `32px 0 8px`、手机 `12px 0 8px`；手机阅读/编辑顶距 80px、桌面 8px；抽屉栏到当月主卡 10px，当月主卡到重逢卡 16px；卡内节距 14px，列表行距 7px。
- **底部空白与安全区**：所有阅读视图的 `.markdown-preview-pusher` 与非 Home/非看板的 `.markdown-preview-sizer` 归零底部估高；Home 在 `wb-full-range-ready`、年度地图在 `data-board-ready="true"` 后归零 sizer 并锁定阅读视图完整范围（防长页虚拟卸载顶部节点与 pusher 归零冲突导致滚动跳动）；手机阅读视图与 Home/看板底部固定保留 `calc(96px + env(safe-area-inset-bottom))` 防悬浮导航遮挡。
- **植物签名**：38×30px 遮罩（`--wb-botanical-ink`），居中于 Home 与年度地图正文之后，盒高 46px、上距 28px、下距 12px。
- **阅读入口**：全库默认阅读模式（`defaultViewMode: preview`）；`home-doubletap.js` 拦截 Home 阅读视图内 550ms/30px 二次短触。

---

## 4. Home 按栏目查阅

### 顶部刊头

左问候（26px/600 衬线）与日期（12px 无衬线等宽数字），右 `笔记 · 概念 · 双链` 12px `--text-faint` 纯文本（无图标），激活切 `--wb-accent-ink`。分类与概念面板原位展开并与 EVERYDAY 抽屉互斥。

### EVERYDAY

- **顶部抽屉栏**：3 枚纯文字按钮 `最新笔记 / 最近浏览 / 今日编辑`（窄屏缩为 `最新 / 最近 / 今日` 并保留无障碍全名），整排按枚数等宽自适应伸缩铺满内容宽度（电脑与手机同宽比例、不换行），默认全收起，点击原位展开（18px 圆角、1px 细描边白卡，最多 8 条），再点收起。
- **当月主卡**：单张 18px 圆角白卡（1px 细描边、无阴影、内距 16px，桌面 `20px 22px`）：
  - **卡头**：左 `M 月`（16px/600，点击直达当月 `Diary/YYYY/YYYY-MM.md`），右 `年度地图 ›`（12px `--text-muted` 纯文字链）。
  - **① 本月主线**：读当月日记顶部 `- **本月主线**：...`，有内容为 1 行 `--wb-tint-soft` 10px 圆角浅底条；留白时轻声显示 `--wb-empty-ink`「本月留白」。
  - **② 这周在做什么**：全卡唯一带 2px `--wb-accent-line` 左细标的节标；只读 `Profile/规划/每周计划.md` 本周周重点与本周确定日期，单行列表上限 6 条（周重点以 `·` 引导，确定日期以等宽 `MM-DD` 引导，无类型胶囊）；空态为轻链「这周留白，去每周计划写一点 ›」。
  - **③ 最近留痕**：以 1px 细水平分割线分隔（无嵌套底色卡、无左粉标）；本月有日记时展示最近 **2 天**（每条单行省略，左等宽日期、右衬线摘要），本月尚无日记时轻声显示「这个月还没留痕，想记什么直接跟 Muse 说。」；右下角主出口「打开本月日记 ›」。

### 随机重逢

单张双层便签，18px 圆角、1px 细描边白卡，背纸 `--wb-reunion-paper` 偏移 `translate(3px, 5px)`。眉题「随机重逢」、标题 15px/600、摘录 14px/1.6 最多 4 行；右下角纯文字出口「XX 天 · 去重逢 ›」；整卡点击/键盘/横滑 320ms 换篇。

---

## 5. 年度生活地图

`Profile/规划/年度生活地图.md`（`.wb-yearmap`）使用 `--wb-canvas` 画布、18px 1px 细描边白卡与 16px 纵向块距，隐藏重复 Markdown H1。顶部为 `.wb-board-nav`（返回主页 / 打开本月日记）与 72×32px 日出徽标，年份选择器与大标题同行右对齐。下方依次为「年度方向 + 年度愿望」（桌面两列、手机单列，愿望内贴条 `--wb-drawer-bg`、「✓ 已达成」鼠尾草绿徽章）、「季度回望」（手机 2×2、桌面 4×1，空态为浅底实色卡无虚线）、「月度总结」（单张 `.wb-board-card` 白卡 + `.wb-monthly-*` 轻手风琴，只读聚合所选年份各 `Diary/YYYY/YYYY-MM.md` 顶部，不复制正文；仅列已沉淀月份、倒序排列、互斥单开并做滚动锚点补偿；条间 1px 极淡分割线、不套卡不铺粉；收起态露 13px 等宽月标 + 14px 报刊体 2 行省略「本月一句话」+ 轻箭头；展开态切主题粉月标与上指箭头（标题行不重复写「收起」），内缩配左侧 2px 弱灰引导线，依次呈现非留白主线 `--wb-tint-soft` 微条、事件无序列表、报刊体观察、默认折叠的二级「本月切片」，底部横栏左置唯一「收起」纯文本按钮（收起后若标题已滚出视口则带回该月标题）、右置「打开 M 月日记 ›」；无总结年份轻声提示）、「这一年的真实足迹」（1.5px 时间线 + 7px 主题粉空心圆点 + 浅中性灰分类词 + 日记链）与「年度回望」（衬线体正文）。

---

## 6. 日记与月度总结阅读规范

样式维护于 `.obsidian/snippets/border-reading.css`，自动适配浅色/深色与手机端：

- **Callout（全篇最多 2 个，绝不嵌套）**：
  - `> [!summary] 本月一句话`：默认展开，4% 主题粉微底 + 2px 极细主题粉左线，隐藏大图标，标题 12px `--text-muted`、正文 15px 行高 1.75。
  - `> [!abstract]- 本月切片 · 书影音 / 消费 / 笔记`：默认折叠（`-`），`--background-secondary` 中性弱底 + 1px `--background-modifier-border` + 10px 圆角，隐藏大图标，标题最小高 28px，内部用 3–4 条短无序列表。
- **禁用表格**：日记正文与月度总结不使用表格，避免手机端横向滚动破坏叙事阅读。
- **分割线**：只在月度总结与每日日记之间放一条 `---`，每天 `## YYYY-MM-DD` 靠标题上边距留白。

---

## 7. 动效与维护

- 小按钮按压 150ms 轻反馈，重逢换篇 320ms 同步位置与高度过渡；尊重 `prefers-reduced-motion`，禁止自动轮播与持续装饰动画。
- 独立每周计划（`.wb-week-plan`）沿用同一套 15/14/12px 令牌与共享控件，移动端输入框保留 `max(16px, 1em)` 防缩放。
- 每次修改 Home 功能或样式，须在提交前通过 `lint_memory.py` 与 `test_lint_memory.py`，并区分静态检查与手机/桌面浅深色实机验收。

### 官方 iOS 查看笔记小组件

官方组件仍选择 `Home.md`。首段纯文本预览由每周计划生成，阅读模式仅隐藏该段，不改变 Home 的任何现有卡片、布局与设计令牌。官方组件字体、底色与截断由 Obsidian/iOS 控制。
