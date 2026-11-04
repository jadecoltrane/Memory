# Clean Reading / Border Reading 的维护边界

这是项目维护说明，不是需要用户阅读的笔记。

## 个人 Obsidian：Border Reading

- 仓库：`jadecoltrane/memory`，主题仍为 **Border**。
- **日常启用**：`.obsidian/snippets/border-reading.css`；另备有 **默认关闭的测试片段** `.obsidian/snippets/clean-reading.css`，内容复制自公开发布仓库的同名文件。两者相互独立。
- **优先保留 Border 原生**的六级标题标记、浅色界面、代码、标签和任务组件；不要把通用版的全局浅色变量和标题伪元素叠加过来。
- 自用版继续保留个人列表缩进、阅读列、**极浅中性灰点阵背景的普通引用**、黑灰夜间配色、私人滚动条；**Callout 不做单独覆写，交由 Border 主题原生样式管理**。
- **内链颜色**优先采用 Border 的 `--text-accent` 与 `--text-accent-hover`，随主题强调色和明暗模式切换；**外链**尊重 Border 自身的 `--link-external-color`。细点线、悬停与键盘焦点保留。
- **个人版与公开版的非正文界面字体都比正文小 1px**（侧栏、标签页、工具、设置等），图标尺寸保持不变。个人版由 `border-reading.css` 与 `file-tree.css` 维持统一的文件浏览器比例；正文中的标题、引用、表格和 Callout 字号不变。
- **个人版保留 Border 的原生浅色外观、Callout、代码与特殊组件**，不把公开版的组件覆盖规则导入私人主题。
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
