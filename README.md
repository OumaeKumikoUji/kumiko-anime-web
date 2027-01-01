# 久美子的动画仓库（Kumiko's Anime Warehouse）

**中文** | [English](./README_EN.md)

[访问正式网站](https://kumiko-no-anime.space/) · [今日播出](https://kumiko-no-anime.space/#/today) · [一周放送](https://kumiko-no-anime.space/#/week) · [动画排行榜](https://kumiko-no-anime.space/#/rank) · [订阅日历](https://kumiko-no-anime.space/#/calendar) · [组件 API 手册](./docs/components.md) · [2026 年度统计报告](./docs/reports/2026-annual-report.md) · [反馈问题](https://github.com/OumaeKumikoUji/kumiko-anime-web/issues)

今晚追的番几点播？上周看到第几集？想补一部往年的动画，从哪一季开始找？

**久美子的动画仓库**把播出日程、作品资料、口碑分布、分档排位与个人追番进度整合在同一个轻量化网页里。手机和电脑均可直接用浏览器打开，查排期、逛榜单、做分档无需登录。

本仓库是正式网站的**公开项目首页、零依赖开源组件库（MIT）、文档与问题反馈仓库**。

> **说明**：本仓库已永久取消独立在线演示页并停用 GitHub Pages，完整线上体验请直接访问正式网站 [kumiko-no-anime.space](https://kumiko-no-anime.space/)；开源组件用法请参考下方代码片段、[组件 API 手册](./docs/components.md) 与本地单元测试。

---

## 从今天想做的事开始

| 想做什么 | 去哪里 |
| --- | --- |
| 看今晚更新哪一集 | 打开[今日播出](https://kumiko-no-anime.space/#/today)查时间和集数，切到[一周放送](https://kumiko-no-anime.space/#/week)安排整周追番计划。 |
| 挑几部下季新番 | 在「新番导视」按原作来源（漫改/轻改/原创/游改）浏览制作团队与声优阵容。 |
| 找一部往年的好番 | 在[排行榜](https://kumiko-no-anime.space/#/rank)选择年份与季度，查看口碑分布气泡图与详情页的评分分布、分集进度与制作人员。 |
| 整理年度分档榜单 | 在「分档排位」里拖拽排位并导出分享图。 |
| 同步个人追番进度 | 可选登录 Bangumi，进入[我正在看](https://kumiko-no-anime.space/#/watch)点亮已看集数，同步收藏与评分。 |
| 让系统日历提醒开播 | 打开[订阅日历](https://kumiko-no-anime.space/#/calendar)勾选想追的作品，复制链接在常用日历里「通过网址订阅」，改期将随日历刷新自动跟进。 |

---

## 正式网站界面展示

### 桌面端深浅色模式

| 浅色模式（首页） | 深色模式（首页） |
| :---: | :---: |
| ![桌面端浅色模式](./screenshots/desktop-home-light.png) | ![桌面端深色模式](./screenshots/desktop-home-dark.png) |

### 核心功能视图

| 周放送日历 | 口碑分布气泡图 |
| :---: | :---: |
| ![周放送日历](./screenshots/week-calendar.png) | ![口碑分布气泡图](./screenshots/bubble-chart.png) |

| 新番导视 | 分档排位工坊 |
| :---: | :---: |
| ![新番导视](./screenshots/season-preview.png) | ![分档排位工坊](./screenshots/tier-workshop.png) |

| 动画详情页 | 手机端适配（390px） |
| :---: | :---: |
| ![动画详情页](./screenshots/anime-detail.png) | <img src="./screenshots/mobile-home.png" alt="手机端适配" width="260" /> |

---

## 开源通用组件与工具（MIT · 零依赖）

本仓库从网站中提取并开源了 **17 个原生 ES Modules 模块**（10 个 UI/图表组件模块 + 5 个通用工具 + 2 个资源/图片工具）与 **1 份深浅色响应式样式表**，零第三方运行时依赖，不依赖正式站接口，可直接复用于任意追番工具或通用 Web 项目。

### 完整模块清单

#### UI 与可视化组件（`components/`）

| 模块 | 导出能力 | 核心特性 |
| --- | --- | --- |
| [`components/year-picker.mjs`](./components/year-picker.mjs) | `yearPicker` | 滚轮年份选择器，支持滚轮、触控吸附、点击与键盘导航（含 `PageUp`/`PageDown`） |
| [`components/rating-chart.mjs`](./components/rating-chart.mjs) | `distribution`, `ratingChart` | 1–10 星评分分布计算与条形图渲染 |
| [`components/bubble-chart.mjs`](./components/bubble-chart.mjs) | `bubbles`, `bubbleChart` | 口碑分布气泡图（对数横轴、标准差色相映射、碰撞避让与键盘/悬浮输出） |
| [`components/rating-trend.mjs`](./components/rating-trend.mjs) | `trendPoints`, `ratingTrend` | 评分历史趋势折线图（日期排序、单点居中、重复日期校验） |
| [`components/episode-grid.mjs`](./components/episode-grid.mjs) | `episodeGrid` | 分集进度格子（已播/未播状态隔离、点亮切换、`aria-pressed` 与方向键导航） |
| [`components/airing-calendar.mjs`](./components/airing-calendar.mjs) | `weekOf`, `airingCalendar` | 周放送日历（周一至周日对齐、跨月/跨年/闰日处理、翻周焦点保持与「回到本周」） |
| [`components/series-timeline.mjs`](./components/series-timeline.mjs) | `chronology`, `seriesTimeline` | 系列作品时间轴（按首播排序、待定条目顺延至末尾、当前步高亮） |
| [`components/tier-list.mjs`](./components/tier-list.mjs) | `moveItem`, `tierList`, `tierSvg`, `tierImage` | 分档排位（拖拽 + 键盘移动工具栏 + `Escape` 关闭 + 安全转义 SVG 导出，支持深浅色） |
| [`components/controls.mjs`](./components/controls.mjs) | `ratingRing`, `collectionPill` | 环形评分指示器与收藏状态胶囊按钮 |
| [`components/dom.mjs`](./components/dom.mjs) | `el`, `button`, `mount`, `day`, `svg`, `escapeXml`, `plot` | 安全 DOM/SVG 构造、严格日期校验与图表底座 |
| [`components/widgets.css`](./components/widgets.css) | 统一样式表 | 支持 `--ka-accent` / `--ka-surface` 换肤、系统深色与 `[data-theme="dark"]`、移动端适配 |

#### 纯函数工具（`utils/`）

| 模块 | 导出能力 | 核心特性 |
| --- | --- | --- |
| [`utils/airing-time.mjs`](./utils/airing-time.mjs) | `airingTime` | 日本深夜档 `24:00–29:59` 跨日、跨年、闰日与东京/北京时间换算 |
| [`utils/calendar.mjs`](./utils/calendar.mjs) | `buildIcs` | RFC 5545 标准 ICS 生成器（转义、防注入、UTF-8 75 字节折行与 `VALARM` 提醒） |
| [`utils/library.mjs`](./utils/library.mjs) | `statistics`, `quarter`, `filterTitles`, `pick` | 评分均值/标准差、跨年季度推算、NFKC 别名检索与随机推荐 |
| [`utils/snapshot.mjs`](./utils/snapshot.mjs) | `mergeSnapshot` | 增量 JSON 快照合并与时间戳防回退保护 |
| [`utils/rss.mjs`](./utils/rss.mjs) | `rss` | RSS 2.0 XML 生成器（`http:`/`https:` 协议白名单、XML 控制符清洗与可选 `guid`/`pubDate`） |

#### 静态资源与图片工具（`tools/`）

| 模块 | 导出能力 | 核心特性 |
| --- | --- | --- |
| [`tools/assets.mjs`](./tools/assets.mjs) | `assetBudget` | Node.js 目录文件数、单文件体积与总体积预算检查 |
| [`tools/resize.mjs`](./tools/resize.mjs) | `thumbnail` | 浏览器本地 Canvas 图片等比缩放与 WebP/JPEG/PNG 压缩（绝不上传） |

详细参数、错误类型与边界行为请参阅 **[组件与工具 API 参考手册](./docs/components.md)**。

---

## 快速上手（零依赖可运行示例）

所有示例均使用虚构作品数据，无需安装任何 npm 包。

### 1. 深夜放送时间换算 + 标准 ICS 日历生成

```js
import { airingTime } from './utils/airing-time.mjs';
import { buildIcs } from './utils/calendar.mjs';

// 区分自然日与日本节目表深夜跨日（25:30 = 次日 01:30 JST / 00:30 北京时间）
const ep = airingTime('2026-12-31', '25:30');
// => { start: Date(2026-12-31T16:30:00.000Z), tokyo: '2027-01-01 01:30', beijing: '2027-01-01 00:30' }

const ics = buildIcs(
  [{ uid: 'ep1@example.invalid', summary: '星港夜班车 第 1 集', start: ep.start, duration: 30 }],
  { name: '放送日历', remind: 10 },
);
```

### 2. 口碑气泡图、分集进度与周放送日历（浏览器）

在页面中引入 `components/widgets.css`，通过 `--ka-accent` 自定义主题色：

```html
<link rel="stylesheet" href="./components/widgets.css">
<div id="bubble"></div>
<div id="episodes"></div>
<div id="calendar"></div>

<script type="module">
  import { bubbleChart } from './components/bubble-chart.mjs';
  import { episodeGrid } from './components/episode-grid.mjs';
  import { airingCalendar } from './components/airing-calendar.mjs';

  bubbleChart(document.getElementById('bubble'), [
    { title: '星港夜班车', votes: 8400, score: 8.3, std: 0.92 },
    { title: '白鸽邮局', votes: 3100, score: 7.5, std: 1.15 },
    { title: '雨季电台', votes: 1400, score: 6.2, std: 1.78 },
  ]);

  const readWatched = episodeGrid(document.getElementById('episodes'), {
    total: 12,
    aired: 6,
    watched: [1, 2, 3],
    onChange: watched => console.log('已看:', watched),
  });

  airingCalendar(document.getElementById('calendar'), {
    date: '2026-12-31',
    events: [
      { date: '2026-12-31', time: '23:30', title: '星港夜班车' },
      { date: '2027-01-01', time: '00:30', title: '白鸽邮局 特别篇' },
    ],
  });
</script>
```

### 3. 分档排位与 SVG 导出 / 数据防回退合并

```js
import { moveItem, tierSvg } from './components/tier-list.mjs';
import { mergeSnapshot } from './utils/snapshot.mjs';

const tiers = moveItem(
  [{ name: 'S', items: ['星港夜班车'] }, { name: 'A', items: ['白鸽邮局'] }],
  [1, 0],
  0,
);
const svgMarkup = tierSvg(tiers, { title: '虚构年度分档', theme: 'light' });

const next = mergeSnapshot(
  { time: 1_799_990_000_000, rows: [{ id: 'a1', score: 8.1 }] },
  { time: 1_800_000_000_000, rows: [{ id: 'a1', score: 8.3 }, { id: 'a2', score: 7.6 }] },
  { now: 1_800_000_000_000 },
);
```

---

## 目录结构

```text
.
├── components/              # 10 个原生 ESM 组件 + 统一样式表 widgets.css
├── utils/                   # 5 个纯函数工具（深夜时间、ICS、统计检索、快照保护、RSS）
├── tools/                   # 2 个辅助工具（资源体积检查、本地图片缩放）
├── tests/                   # 扩充单元测试（覆盖全部新增组件与工具）
├── test.mjs                 # 核心基础模块单元测试（原 4 个模块）
├── docs/
│   ├── components.md        # 组件与工具完整 API 文档
│   └── reports/
│       └── 2026-annual-report.md  # 2026 年度动画公开统计报告
├── screenshots/             # 正式站桌面/手机/深浅色及各核心页面静态展示图
├── ARCHITECTURE.md          # 公开技术架构说明（脱敏）
├── DESIGN.md                # 视觉规范、深浅色与无障碍设计原则
├── DATA_SOURCES.md          # 数据参考来源与统计口径说明
├── FAQ.md                   # 常见问题解答
├── ROADMAP.md               # 公开仓库演进路线图
├── CHANGELOG.md             # 版本更新日志
├── CONTRIBUTING.md          # 贡献指南与提交规范
├── SECURITY.md              # 安全政策与漏洞反馈指引
├── README_EN.md             # English README
└── LICENSE                  # MIT License
```

---

## 运行本地测试

需要 **Node.js 18+**（无需安装任何第三方包）：

```bash
# 运行全部 24 项 Node 内置单元测试（test.mjs + tests/*.test.mjs）
node --test

# 仅运行某组测试
node --test test.mjs
node --test tests/components.test.mjs
node --test tests/utils-tools.test.mjs
```

所有 DOM 交互组件与 `tools/resize.mjs` 的 Canvas WebP 缩放均已在真实 Chromium 环境中完成 14 项端到端验证（含 `390px` 移动端无横向溢出与系统/手动深色模式校验）。

---

## 更多公开文档

- [组件与工具 API 参考手册（`docs/components.md`）](./docs/components.md)
- [2026 年度动画公开统计报告（`docs/reports/2026-annual-report.md`）](./docs/reports/2026-annual-report.md)
- [技术架构说明（`ARCHITECTURE.md`）](./ARCHITECTURE.md) · [设计规范（`DESIGN.md`）](./DESIGN.md)
- [数据来源与口径（`DATA_SOURCES.md`）](./DATA_SOURCES.md) · [常见问题（`FAQ.md`）](./FAQ.md)
- [路线图（`ROADMAP.md`）](./ROADMAP.md) · [更新日志（`CHANGELOG.md`）](./CHANGELOG.md)
- [贡献指南（`CONTRIBUTING.md`）](./CONTRIBUTING.md) · [安全政策（`SECURITY.md`）](./SECURITY.md)

---

## 开源边界与许可协议

- 本仓库内全部公开组件、工具、测试代码与示例采用 **MIT License**（见 [LICENSE](./LICENSE)）。
- 正式网站的完整页面组装源码、外部数据抓取流水线、完整数据库、排期推断、评分预测模型参数与生产部署配置均保留在私有仓库中，不包含在本仓库内。

## 问题反馈与建议

欢迎先查看[已有 Issues](https://github.com/OumaeKumikoUji/kumiko-anime-web/issues)，或[提交新 Issue](https://github.com/OumaeKumikoUji/kumiko-anime-web/issues/new)：

- **播出时间有误**：请附上作品名、集数、页面显示时间与官方改期公告链接。
- **页面或组件异常**：请注明设备、浏览器版本和复现步骤；截图前请遮挡个人信息与私人日历订阅链接。
- **功能或组件建议**：说明使用场景与希望解决的问题。

如果这个项目对你有帮助，欢迎点一下右上角的 **Star** 支持。
