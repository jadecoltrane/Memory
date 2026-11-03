# Clean Reading / Border Reading 的维护边界

这是项目维护说明，不是需要用户阅读的笔记。

## 个人 Obsidian：Border Reading

- 仓库：`jadecoltrane/memory`，主题仍为 **Border**。
- 唯一启用的阅读片段：`.obsidian/snippets/border-reading.css`（原自用 `clean-reading.css` 已迁移，避免文件名混淆）。
- **优先保留 Border 原生**的六级标题标记、浅色界面、代码、标签和任务组件；不要把通用版的全局浅色变量和标题伪元素叠加过来。
- 自用版继续保留个人列表缩进、阅读列、引用与 Callout、暖黄橙警告色、黑灰夜间配色、私人滚动条。
- `workbench.css`、`file-tree.css`、`sidebar-graph.css` 等私人片段独立维护，勿从公开版导入相关样式。

## 对外发布：Clean Reading

- 仓库：`jadecoltrane/clean-reading`。
- 独立发布文件：`clean-reading.css`，面向 Obsidian 默认及其他第三方主题，不依赖 Border，也不含私人组件。
- **两个 CSS 不进行整文件同步**。以后仅在用户明确希望两边采用相同阅读行为时，选择性将相关规则分别适配并提交；一般的公开版改进不自动写回个人 Border CSS。
- 文档、展示图与公开测试笔记在公开仓库维护。私人其他样式与文件不进入公开仓库。
