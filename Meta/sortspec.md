---
sorting-spec: |
  target-folder: /
  /--hide: CLAUDE.md
  /folders Notes
  /folders Concepts
  /folders Diary
  /folders Works
  /folders projects
  /folders Archive
  /folders Meta
  /folders Profile
  /:files
---

# 文件栏排序

上面 frontmatter 是 Custom File Explorer sorting（插件 id `custom-sort`）读的排序规则，管仓库根目录那一层；每行一个条目，从上到下就是显示顺序。

- `/folders 名字` 只匹配文件夹，`/:files 名字` 只匹配文件；`/--hide: 文件名.md` 把条目从文件栏藏起来（要带扩展名，CLAUDE.md 是给 AI 读的所以藏了）。藏东西必须走这里，不要用 CSS 的 `display:none`（文件栏是虚拟滚动，CSS 藏行会让末尾几项不挂载）。
- 最后那行光秃秃的 `/:files` 是“其余的文件”兜底组。**这行别删**，删了没点名的文件会跑到最前面。
- 新建顶层文件夹没写进来会落到兜底组；想排指定位置就补一行。
- 插件默认挂起（`suspended: true`），第一次手动启用一次：命令面板搜 `Custom sort`，或点左侧栏排序图标。
