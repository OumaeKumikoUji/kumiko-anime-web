# 设计规范与交互原则

本文档说明「久美子的动画仓库」公开组件库在视觉风格、色彩适配、响应式布局与无障碍交互上的设计约定。

## 1. 视觉基调与色彩变量

公开组件样式集中在 [components/widgets.css](./components/widgets.css) 中，采用极简语义化设计，不强行覆盖宿主页面字体和背景，便于无缝嵌入各类站点：

- **主强调色 `--ka-accent`**：
  - 浅色模式默认 `#08796c`（偏克制的青绿墨色），保证在浅米/纯白背景上的文字与高亮对比度。
  - 深色模式默认 `#73dfcb`（高明度薄荷青），避免在深色背景下发暗难辨。
- **表面色 `--ka-surface`**：用于环形评分中心遮罩与散点描边，默认跟随系统 `Canvas`，在手动深色主题下回退为 `#161b1d`。
- **等宽数字**：所有含年份、分数、票数、日期、集数的容器统一启用 `font-variant-numeric: tabular-nums`，保证数字对齐且切换时不抖动。

宿主页面只需覆盖两个 CSS 变量即可完成换肤：

```css
:root {
  --ka-accent: #1d6f63;
  --ka-surface: #ffffff;
}
[data-theme="dark"] {
  --ka-accent: #73dfcb;
  --ka-surface: #161b1d;
}
```

## 2. 深浅色模式双轨适配

`widgets.css` 同时支持两种深色模式触发方式：
1. **自动跟随系统**：`@media (prefers-color-scheme: dark)`。
2. **手动主题切换**：宿主在根节点或容器上设置 `[data-theme="dark"]` 或 `.dark` 类名。

分档排位 SVG 导出（`tierSvg` / `tierImage`）同样支持 `{ theme: 'light' | 'dark' }` 选项，确保导出图片与当前界面观感一致。

## 3. 移动端与响应式约定

- **最小触控区域**：所有交互按钮保持 `min-height: 36px`，分集按钮设置 `min-width: 42px`，避免手指在手机屏幕上误触相邻集数。
- **无横向溢出**：所有面板启用 `overflow-wrap: anywhere`，SVG 图表采用 `viewBox` + `width: 100%; height: auto` 自适应缩放，在 `390px` 手机视口下不产生横向滚动条。
- **窄屏重排（`@media (max-width: 600px)`）**：
  - 评分分布图压缩左侧星级与右侧票数列宽，保留中间进度条可读空间。
  - 周放送日历导航栏将日期区间置顶独占一行，翻周按钮居中/并排更易点击。

## 4. 键盘与无障碍（A11y）

所有交互组件均考虑纯键盘与屏幕阅读器场景：

| 组件 | 语义角色 / 属性 | 键盘操作 |
| --- | --- | --- |
| `yearPicker` | `role="listbox"`、`role="option"`、`aria-activedescendant` | `ArrowUp` / `ArrowDown` / `PageUp` / `PageDown` / `Home` / `End` |
| `bubbleChart` / `ratingTrend` | `svg[role="group"]`、圆点 `tabindex="0"` + `title` + `output[aria-live="polite"]` | `ArrowLeft` / `ArrowRight` / `Home` / `End` / `Enter` / `Space` |
| `episodeGrid` | `role="group"`、`aria-pressed`、`aria-label`（区分已播/未播/已看） | `ArrowLeft` / `ArrowRight` / `Home` / `End` / `Enter` / `Space` |
| `airingCalendar` | `role="region"`、当日行 `aria-current="date"`、翻周后保持按钮焦点 | `Tab` / `Enter` |
| `seriesTimeline` | 有序列表 `<ol>`、当前作品 `aria-current="step"` | `Tab` / `Enter` |
| `tierList` | 每档 `role="region"`、点击条目弹出键盘移动工具栏 `role="toolbar"` | 拖拽 + 按钮跨档/前后移动 + `Escape` 关闭并恢复焦点 |
| `controls` | 环形评分 `role="img"` + `aria-label`、胶囊 `role="group"` + `aria-pressed` | `Tab` / `Enter` |

## 5. 图表避让与诚实标注原则

- 口碑气泡图横轴采用**对数刻度**（解决头部热门番与小众番票数相差百倍的问题），纵轴为 0–10 分线性刻度，气泡面积与评分数平方根正相关，颜色由标准差映射（蓝青色表示评价集中，橙色表示评价分化）。
- 当多部作品坐标接近时，布局算法会在不超过一个分数刻度区间内做有限偏移避让；但无论是否发生视觉避让，悬浮提示与底部 `<output>` 始终展示**未经偏移的原始精确分数、人数与标准差**。
