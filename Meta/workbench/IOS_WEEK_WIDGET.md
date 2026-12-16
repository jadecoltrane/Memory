# iOS 主屏幕 · 这周在做什么

与 Home 独立本周纸卡共用 `Profile/规划/每周计划.md`，不需要手工复制计划，不需要 GitHub token。小组件通过 GitHub 公开原始文件只读获取最近一次已推送的计划；未推送的本地改动不会显示。

## 安装（一次）

1. 在 iPhone 安装 [Scriptable](https://apps.apple.com/app/scriptable/id1405459188)。
2. 打开 [ios-week-widget.js 源码](https://raw.githubusercontent.com/jadecoltrane/Memory/main/Meta/workbench/ios-week-widget.js)，复制全部代码，在 Scriptable 新建脚本，命名「Memory · 本周」，粘贴后运行，预览中号组件。
3. 长按 iPhone 主屏幕 → 添加小组件 → Scriptable → 选择中号（推荐），添加后长按组件 → 编辑小组件 → Script 选「Memory · 本周」。
4. 如果 Obsidian vault 不叫 Memory，在组件 Parameter 填实际 vault 名；若有 When Interacting 设置，选择打开 URL。点击组件进入每周计划。

## 显示规则

- 北京时间周一到周日；只显示当周周重点及日期事项，顺序与 Home 一致。
- 小号 3 条，中号 4 条，大号 6 条；超出显示剩余项数。浅深色自动适配。
- 请求刷新间隔 30 分钟，实际刷新由 iOS 调度，不保证实时；联网失败读 Scriptable 本地缓存并标注离线，跨周按当前周重新筛选。
- 不写回仓库、不上传额外数据。源码有更新时需重新复制到 Scriptable。主屏幕可能被旁人看到，请自行选择是否显示私人计划。
