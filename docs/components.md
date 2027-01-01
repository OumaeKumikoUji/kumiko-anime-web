# 组件与工具 API 参考手册

所有模块均为原生 ES Modules（`.mjs`），零第三方运行时依赖。浏览器组件建议一并引入统一样式表 [components/widgets.css](../components/widgets.css)。

---

## 目录

- [UI 组件（`components/`）](#ui-组件components)
  - [`year-picker.mjs`](#1-year-pickermjs滚轮年份选择器)
  - [`rating-chart.mjs`](#2-rating-chartmjs110-星评分分布图)
  - [`bubble-chart.mjs`](#3-bubble-chartmjs口碑分布气泡图)
  - [`rating-trend.mjs`](#4-rating-trendmjs评分历史趋势图)
  - [`episode-grid.mjs`](#5-episode-gridmjs分集进度格子)
  - [`airing-calendar.mjs`](#6-airing-calendarmjs周放送日历)
  - [`series-timeline.mjs`](#7-series-timelinemjs系列作品时间轴)
  - [`tier-list.mjs`](#8-tier-listmjs分档排位与-svg-导出)
  - [`controls.mjs`](#9-controlsmjs环形评分与收藏胶囊)
  - [`dom.mjs`](#10-dommjs公共-domsvg-底座)
- [通用工具（`utils/`）](#通用工具utils)
  - [`airing-time.mjs`](#11-airing-timemjs深夜档时间换算)
  - [`calendar.mjs`](#12-calendarmjsrfc-5545-ics-日历生成)
  - [`library.mjs`](#13-librarymjs统计季度与别名检索)
  - [`snapshot.mjs`](#14-snapshotmjs快照合并与防回退保护)
  - [`rss.mjs`](#15-rssmjsrss-20-生成器)
- [辅助工具（`tools/`）](#辅助工具tools)
  - [`assets.mjs`](#16-assetsmjs静态资源体积预算检查)
  - [`resize.mjs`](#17-resizemjs浏览器本地图片缩放)

---

## UI 组件（`components/`）

### 1. `year-picker.mjs`（滚轮年份选择器）

```js
import { yearPicker } from './components/year-picker.mjs';

const picker = yearPicker(root, {
  min: 2000,
  max: 2030,
  value: 2026,
  onChange: year => console.log(year),
});
// picker.value -> 当前年份
// picker.destroy() -> 清理定时器并移除节点
```

- **参数校验**：`min`、`max`、`value` 须为安全整数，满足 `min <= value <= max` 且跨度不超过 1000 年（`max - min <= 999`），否则抛出 `RangeError`。
- **交互支持**：鼠标滚轮、触控吸附滚动、点击选项、键盘 `ArrowUp` / `ArrowDown` / `PageUp` / `PageDown` / `Home` / `End`。

### 2. `rating-chart.mjs`（1–10 星评分分布图）

```js
import { distribution, ratingChart } from './components/rating-chart.mjs';

const rows = distribution({ 1: 0, 7: 23, 8: 40, 9: 16, 10: 5 });
// => [{ score: 1, count: 0, percent: 0 }, ...]
ratingChart(root, { 7: 23, 8: 40, 9: 16, 10: 5 });
```

- 仅提取 `1..10` 星级键；负票数或非安全整数抛出 `RangeError`；空对象渲染「暂无评分」。

### 3. `bubble-chart.mjs`（口碑分布气泡图）

```js
import { bubbles, bubbleChart } from './components/bubble-chart.mjs';

const items = [
  { title: '星港夜班车', votes: 8400, score: 8.3, std: 0.92 },
  { title: '雨季电台', votes: 1200, score: 6.4, std: 1.75 },
];
const layout = bubbles(items); // 纯函数，可在 Node 中测试
bubbleChart(root, items, { onSelect: point => console.log(point.title) });
```

- **字段约束**：`title` 非空字符串、`votes` 正安全整数、`score` 在 `[0, 10]`、`std` 为非负有限数。
- **视觉编码**：横轴对数票数、纵轴 0–10 分、半径与 `sqrt(votes / max)` 成正比、颜色由标准差映射（蓝青色集中，橙色分散）。当气泡过于接近时会执行有限偏移避让，提示文本始终展示原始精确值。

### 4. `rating-trend.mjs`（评分历史趋势图）

```js
import { trendPoints, ratingTrend } from './components/rating-trend.mjs';

const samples = [
  { date: '2026-04-05', score: 7.6, votes: 420 },
  { date: '2026-04-19', score: 8.0, votes: 1260 },
  { date: '2026-05-03', score: 8.2, votes: 2380 },
];
ratingTrend(root, samples, { onSelect: p => console.log(p.date, p.score) });
```

- 自动按 `date` 升序排列；单日仅允许一条样本（重复日期抛出 `RangeError`）；单点时自动居中且不绘制多余折线。

### 5. `episode-grid.mjs`（分集进度格子）

```js
import { episodeGrid } from './components/episode-grid.mjs';

const getWatched = episodeGrid(root, {
  total: 12,
  aired: 6,
  watched: [1, 2, 3],
  onChange: list => console.log('已看集数:', list),
});
// getWatched() => [1, 2, 3]
```

- `total` 范围 `0..5000`；未播集数（`n > aired`）自动禁用；支持点击切换与左右方向键导航。

### 6. `airing-calendar.mjs`（周放送日历）

```js
import { weekOf, airingCalendar } from './components/airing-calendar.mjs';

const cal = airingCalendar(root, {
  date: '2026-12-31',
  events: [
    { date: '2026-12-31', time: '23:30', title: '星港夜班车' },
    { date: '2027-01-01', time: '00:30', title: '元旦特别篇' },
  ],
  onSelect: ev => console.log(ev),
});
// cal.date => '2026-12-31'
// cal.go('2027-01-07')
```

- `weekOf(date, events)` 严格按周一至周日切分，自动处理跨月、跨年与闰年；时间要求 `HH:mm`（`00:00–23:59`），当日多条按时间与标题稳定排序。

### 7. `series-timeline.mjs`（系列作品时间轴）

```js
import { chronology, seriesTimeline } from './components/series-timeline.mjs';

seriesTimeline(root, [
  { id: 's1', title: '星港夜班车 第一季', date: '2025-04-05', kind: 'TV' },
  { id: 's2', title: '星港夜班车 第二季', date: '2026-10-03', kind: 'TV' },
  { id: 'm1', title: '星港夜班车 剧场版', kind: '剧场版' },
], { current: 's2', onSelect: item => console.log(item.id) });
```

- 自动按 `date` 升序排列，缺少 `date` 的待定条目统一排在末尾并显示「待定」。

### 8. `tier-list.mjs`（分档排位与 SVG 导出）

```js
import { moveItem, tierList, tierSvg, tierImage } from './components/tier-list.mjs';

const readTiers = tierList(root, [
  { name: 'S', items: ['星港夜班车', '白鸽邮局'] },
  { name: 'A', items: ['雨季电台'] },
  { name: 'B', items: [] },
], { onChange: next => console.log(next) });

// 导出 SVG 字符串或 Blob（浏览器与 Node 均可用）
const svgString = tierSvg(readTiers(), { title: '我的年度分档', theme: 'light' });
const svgBlob = tierImage(readTiers(), { title: '我的年度分档', theme: 'dark' });
```

- 同时支持鼠标拖拽排序与点击条目弹出的键盘移动工具栏（支持跨档移动、同档前移/后移与 `Escape` 关闭）。
- `moveItem(tiers, [fromGroup, fromPos], toGroup, index?)` 返回全新数组，不修改原状态。
- `tierSvg()` 对所有文本进行完整 XML 转义，防止 SVG 导出注入。

### 9. `controls.mjs`（环形评分与收藏胶囊）

```js
import { ratingRing, collectionPill } from './components/controls.mjs';

ratingRing(scoreEl, 8.4, 2450);
collectionPill(favEl, {
  state: '在看',
  edit: () => console.log('打开状态编辑'),
  clear: () => console.log('取消收藏'),
});
```

### 10. `dom.mjs`（公共 DOM/SVG 底座）

导出 `assertElement`、`el`、`button`、`mount`、`day`、`svg`、`escapeXml`、`plot`，供上述组件共享，也可直接复用于轻量级无框架页面。

---

## 通用工具（`utils/`）

### 11. `airing-time.mjs`（深夜档时间换算）

```js
import { airingTime } from './utils/airing-time.mjs';

airingTime('2026-12-31', '25:30');
// => { start: Date, tokyo: '2027-01-01 01:30', beijing: '2027-01-01 00:30' }

airingTime('2026-12-31', '01:30', { broadcastDay: true });
// => 与 25:30 等价（00:00–05:59 按次日处理）
```

### 12. `calendar.mjs`（RFC 5545 ICS 日历生成）

```js
import { buildIcs } from './utils/calendar.mjs';

const ics = buildIcs([
  { uid: 'ep1@example.invalid', summary: '星港夜班车 第 1 集', start: new Date('2026-12-31T16:30:00Z'), duration: 30 },
], { name: '放送日历', remind: 10 });
```

- `remind` 支持 `0`（准点提醒）、正整数（提前 N 分钟）或 `null`（关闭 `VALARM`）。自动执行 RFC 5545 字符转义与 UTF-8 75 字节折行。

### 13. `library.mjs`（统计、季度与别名检索）

- `statistics(counts)`：返回 `{ n, mean, std }`（空输入时 `mean` 与 `std` 为 `null`）。
- `quarter(year, q, offset = 0)`：季度顺推/倒推，如 `quarter(2026, 1, -1)` → `{ year: 2025, q: 4 }`。
- `filterTitles(rows, { query, year, q, kind })`：支持全角/半角 NFKC、大小写与标点归一化的标题/别名检索。
- `pick(rows, random = Math.random)`：安全随机抽选（空数组返回 `null`）。

### 14. `snapshot.mjs`（快照合并与防回退保护）

```js
import { mergeSnapshot } from './utils/snapshot.mjs';

const next = mergeSnapshot(previousSnapshot, incomingPatch, {
  now: Date.now(),
  maxAgeMs: 86_400_000,
});
```

- 拒绝时间戳倒退、未来时间戳、超出 `maxAgeMs` 的过期更新、空更新以及缺失或重复的 `id`。

### 15. `rss.mjs`（RSS 2.0 生成器）

```js
import { rss } from './utils/rss.mjs';

const xml = rss(
  { title: '星港放送更新', link: 'https://example.invalid/feed' },
  [{ title: '第 1 集开播', link: 'https://example.invalid/ep/1', guid: 'ep-1', pubDate: new Date('2026-10-01T12:00:00Z') }],
);
```

- 仅接受 `http:` / `https:` 协议链接，自动转义 XML 特殊字符并剔除控制字符。

---

## 辅助工具（`tools/`）

### 16. `assets.mjs`（静态资源体积预算检查，Node.js）

```js
import { assetBudget } from './tools/assets.mjs';

const report = await assetBudget('./dist', {
  maxFiles: 200,
  maxBytes: 2 * 1024 * 1024,
  maxTotalBytes: 20 * 1024 * 1024,
  ignore: (_path, entry) => entry.name.startsWith('.'),
});
// => { files, bytes, oversized, ok }
```

### 17. `resize.mjs`（浏览器本地图片缩放）

```js
import { thumbnail } from './tools/resize.mjs';

const webpBlob = await thumbnail(fileInput.files[0], 320, 0.82, 'image/webp');
```

- 纯浏览器本地 Canvas 缩放，绝不上传文件；支持 `image/webp`、`image/jpeg`、`image/png`，自动保持原图宽高比且不会放大超出原图宽度。
