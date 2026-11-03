# Clean Reading / Border Reading 的维护边界

这是项目维护说明，不是需要用户阅读的笔记。

## 个人 Obsidian：Border Reading

- 仓库：`jadecoltrane/memory`，主题仍为 **Border**。
- **日常启用**：`.obsidian/snippets/border-reading.css`；另备有 **默认关闭的测试片段** `.obsidian/snippets/clean-reading.css`，内容复制自公开发布仓库的同名文件。两者相互独立。
- **优先保留 Border 原生**的六级标题标记、浅色界面、代码、标签和任务组件；不要把通用版的全局浅色变量和标题伪元素叠加过来。
- 自用版继续保留个人列表缩进、阅读列、**极浅中性灰背景的引用与 Callout**（背景统一，点阵保留 Border 主题强调色并混入 15% 灰调降低饱和度）、暖黄橙警告色、黑灰夜间配色、私人滚动条。
- **内链颜色**优先采用 Border 的 `--text-accent` 与 `--text-accent-hover`，随主题强调色和明暗模式切换；**外链**尊重 Border 自身的 `--link-external-color`。细点线、悬停与键盘焦点保留。
- **个人版落实七项优化中的六项**：主题色链接及明暗适配、手机列表紧凑且轻微校正、Callout 中性灰加四色语义、保留 Border 原生浅色外观、链接交互、CSS 结构整理。**第六项代码与特殊组件由 Border 原生负责**，不导入公开版的组件样式。
- `workbench.css`、`file-tree.css`、`sidebar-graph.css` 等私人片段独立维护，勿从公开版导入相关样式。

## 对外发布：Clean Reading

- 仓库：`jadecoltrane/clean-reading`。
- 独立发布文件：`clean-reading.css`，面向 Obsidian 默认及其他第三方主题，不依赖 Border，也不含私人组件。
- **公开版和个人 Border CSS 不进行整文件合并**。公开版在个人仓库中留一份独立的测试副本，用于实机对比；对外发布的新变化可以刷新这份测试副本，但不得因此改写 `border-reading.css`，除非用户明确要求。
- 文档、展示图与公开测试笔记在公开仓库维护。私人其他样式与文件不进入公开仓库。

## 在自己的 Obsidian 中切换对比

1. 同步 Git，在「设置 → 外观 → CSS 代码片段」刷新列表，确认同时存在 `border-reading` 和 `clean-reading`。
2. **日常使用 Border**：开启 `border-reading`，关闭 `clean-reading`（仓库默认状态）。
3. **测试公开版**：先关闭 `border-reading`，再开启 `clean-reading`；可以继续使用 Border 主题，检验通用 CSS 对现有主题的覆盖效果。
4. 测试完恢复上一种开关组合。不要同时开启两份阅读片段，以免标题、间距和浅色配色叠加。

公开版 CSS 会改动浅色／深色的全局背景色，切换测试片段时的颜色变化是预期效果；个人工作台 CSS、文件树 CSS 等文件不会因此被修改。
