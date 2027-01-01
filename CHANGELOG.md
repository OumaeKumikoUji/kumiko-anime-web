# 更新日志（Changelog）

本文件记录 `kumiko-anime-web` 公开仓库的重要变更。

## [0.2.0] - 2027-01-01

### 新增组件（`components/`）
- `components/dom.mjs`：安全的 DOM/SVG 辅助函数、`YYYY-MM-DD` 严格日期校验、`escapeXml()` 与通用键盘无障碍散点/折线图底座 `plot()`。
- `components/bubble-chart.mjs`：口碑分布气泡图（对数横轴、标准差色相映射、有限半径重叠避让、坐标刻度与悬浮/键盘输出）。
- `components/rating-trend.mjs`：评分历史趋势折线图（自动按日排序、单点居中、重复日期校验、首尾/中位日期刻度）。
- `components/episode-grid.mjs`：分集观看进度格子（区分已播/未播状态、点击切换、`aria-pressed` 与方向键导航）。
- `components/airing-calendar.mjs`：周放送日历（周一至周日对齐、跨月/跨年/闰日处理、翻周焦点保持与「回到本周」快捷返回）。
- `components/series-timeline.mjs`：系列作品时间轴（按首播排序、待定条目顺延至末尾、当前步骤高亮）。
- `components/tier-list.mjs`：分档排位工坊（HTML5 拖拽、无障碍点击移动工具栏与 `Escape` 关闭、纯字符串安全转义 `tierSvg()` 与 `tierImage()` 导出，支持浅色/深色主题）。
- `components/controls.mjs`：环形评分指示器 `ratingRing()` 与收藏状态胶囊按钮 `collectionPill()`。

### 新增工具（`utils/` & `tools/`）
- `utils/library.mjs`：星级均值与总体标准差统计 `statistics()`、跨年季度推算 `quarter()`、NFKC 规范化别名检索 `filterTitles()`、边界安全随机抽选 `pick()`。
- `utils/snapshot.mjs`：增量快照合并与时间戳防回退保护 `mergeSnapshot()`。
- `utils/rss.mjs`：RSS 2.0 XML 生成器 `rss()`（强制 `http:`/`https:` 协议白名单、XML 控制符清洗与可选 `guid`/`pubDate`）。
- `tools/assets.mjs`：Node 侧静态资源文件数、单文件体积与总体积预算校验 `assetBudget()`。
- `tools/resize.mjs`：浏览器本地 Canvas 图片缩放与 WebP/JPEG/PNG 压缩 `thumbnail()`。

### 改进与移除
- 扩充 `components/widgets.css`，同时支持 `@media (prefers-color-scheme: dark)` 与 `[data-theme="dark"]` / `.dark`，补齐移动端 `≤ 600px` 响应式布局及拖拽态样式。
- 为 `yearPicker` 新增 `PageUp` / `PageDown` 快捷键，为原有 4 个模块补充更严格的非对象/非数组输入校验。
- 新增 `tests/components.test.mjs` 与 `tests/utils-tools.test.mjs`，Node 内置单元测试扩充至 **24 项**，并通过 **14 项**真实 Chromium 浏览器交互/移动端/深色模式测试。
- 永久移除在线演示页 `index.html`，关闭 GitHub Pages，改以静态截图、文档与本地测试说明用法。
- 新增中英文 README、完整组件 API 文档（`docs/components.md`）、架构/设计/数据源/FAQ/路线图/贡献指南/安全政策文档、正式站静态展示截图（`screenshots/`）以及 `docs/reports/2026-annual-report.md` 公开统计报告。

## [0.1.0] - 2026-12-31

- 初始公开版本发布。
- 开源首批 4 个零依赖通用模块：`components/year-picker.mjs`、`components/rating-chart.mjs`、`utils/airing-time.mjs`、`utils/calendar.mjs` 及基础样式 `components/widgets.css`。
- 提供 6 项 Node.js 内置单元测试与 MIT 协议。
