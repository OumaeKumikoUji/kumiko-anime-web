# 久美子的动画仓库

[打开网站](https://kumiko-no-anime.space/) · [组件在线演示](https://oumaekumikouji.github.io/kumiko-anime-web/) · [今日播出](https://kumiko-no-anime.space/#/today) · [动画排行榜](https://kumiko-no-anime.space/#/rank) · [订阅日历](https://kumiko-no-anime.space/#/calendar) · [反馈问题](https://github.com/OumaeKumikoUji/kumiko-anime-web/issues)

今晚追的番几点播？上周看到第几集？想补一部往年的动画，从哪一季开始找？

**久美子的动画仓库**把播出日程、作品资料和个人追番进度放在同一个网站里。手机和电脑都能用浏览器打开，查日程、逛榜单无需登录。

## 从今天想做的事开始

| 想做什么 | 去哪里 |
| --- | --- |
| 看今晚更新哪一集 | 打开「今日播出」查时间和集数，切到「一周放送」安排整周追番计划。 |
| 挑几部下季新番 | 在「新番导视」按原作来源浏览，看看制作团队和声优阵容。 |
| 找一部往年的好番 | 在排行榜选择年份和季度，再打开作品详情查看评分分布、角色和制作人员。 |
| 接着上次的进度看 | 登录 Bangumi，进入[我正在看](https://kumiko-no-anime.space/#/watch)，点亮看过的集数，同步收藏、评分和进度。 |

## 让日历提醒你开播

1. 打开[订阅日历](https://kumiko-no-anime.space/#/calendar)，勾选想追的作品。
2. 复制生成的订阅链接，在常用日历里选择「通过网址订阅」。
3. 在日历中确认下一集的时间，按自己的习惯设置提醒。

选择「订阅」可以让日历定期获取排期变化。只导入一次文件，之后的改期就不会自动跟进。刷新频率由日历服务决定。

## 开源通用组件（MIT）

本仓库提取并开源了网站中可独立复用的 **4 个零依赖前端 / 工具模块**（原生 ES Modules），附带虚构数据演示页与单元测试，可直接用于其他追番工具或通用 Web 项目。

- **在线体验演示页**：[https://oumaekumikouji.github.io/kumiko-anime-web/](https://oumaekumikouji.github.io/kumiko-anime-web/)（免下载直接试用年份滚轮、评分分布、深夜跨日换算与 ICS 导出）

### 目录结构

```text
.
├── components/
│   ├── year-picker.mjs   # 滚轮年份选择器（滚轮 / 触控吸附 / 键盘无障碍）
│   ├── rating-chart.mjs  # 1–10 星评分分布计算与柱状图渲染
│   └── widgets.css       # 组件样式（自适应深浅色模式，支持 --ka-accent 换色）
├── utils/
│   ├── airing-time.mjs   # 日本深夜档 24:00–29:59 跨日与东京 / 北京时间换算
│   └── calendar.mjs      # RFC 5545 标准 ICS 日历生成器（UTF-8 75 字节折行与转义）
├── index.html            # 虚构数据交互演示页（《星港夜班车》）
├── test.mjs              # Node 内置单元测试（零第三方依赖）
└── LICENSE               # MIT License
```

### 快速上手

#### 1. 深夜放送时间换算（`utils/airing-time.mjs`）

区分自然日（`01:30`）与日本节目表跨日写法（`25:30` 或开启 `broadcastDay: true`），避免跨日、跨年和闰日算错：

```js
import { airingTime } from './utils/airing-time.mjs';

airingTime('2026-12-31', '25:30');
// => { start: Date(2026-12-31T16:30:00.000Z), tokyo: '2027-01-01 01:30', beijing: '2027-01-01 00:30' }

airingTime('2026-12-31', '01:30', { broadcastDay: true });
// => 与 25:30 相同（00:00–05:59 按次日处理）

airingTime('2026-12-31', '01:30');
// => 自然日凌晨：{ tokyo: '2026-12-31 01:30', beijing: '2026-12-31 00:30' }
```

#### 2. 标准 ICS 日历生成（`utils/calendar.mjs`）

自动处理字段转义、防换行注入、UTF-8 75 字节折行与 `VALARM` 提醒（`remind: 0` 开播提醒、`10` 提前 10 分钟、`null` 关闭提醒）：

```js
import { airingTime } from './utils/airing-time.mjs';
import { buildIcs } from './utils/calendar.mjs';

const { start } = airingTime('2026-12-31', '25:30');
const ics = buildIcs(
  [{ uid: 'ep1@example.invalid', summary: '星港夜班车 第 1 集', start, duration: 30 }],
  { name: '放送日历', remind: 10 },
);
```

#### 3. 滚轮年份选择器与评分分布图（`components/`）

引入 `components/widgets.css`（可通过 CSS 变量 `--ka-accent` 覆写强调色）：

```js
import { yearPicker } from './components/year-picker.mjs';
import { ratingChart } from './components/rating-chart.mjs';

const picker = yearPicker(document.getElementById('year'), {
  min: 2000,
  max: 2040,
  value: 2026,
  onChange: year => console.log('当前年份:', year),
});

ratingChart(document.getElementById('chart'), {
  1: 0, 2: 1, 3: 2, 4: 2, 5: 3, 6: 8, 7: 23, 8: 40, 9: 16, 10: 5,
});
```

### 运行演示与测试

需要 Node.js 18+（运行单元测试，无需安装任何依赖）：

```bash
# 运行单元测试
node --test test.mjs

# 本地启动静态服务器打开交互演示页（例如使用 Python）
python -m http.server 8080
# 然后在浏览器访问 http://localhost:8080/
```

### 开源边界与协议

- 本仓库中的 4 个通用组件、虚构示例与单元测试采用 **MIT License**（见 [LICENSE](./LICENSE)）。
- 站点完整源码、数据抓取与排期推断、评分预测模型、排行榜计算逻辑、账号及订阅服务保留在私有仓库，不包含在本仓库中。

## 发现排期有误，或有新想法？

欢迎先看看[已有反馈](https://github.com/OumaeKumikoUji/kumiko-anime-web/issues)，也可以[新建 Issue](https://github.com/OumaeKumikoUji/kumiko-anime-web/issues/new)。

- **播出时间有误**：请附上作品名、集数、页面显示的时间和所在时区。如果有官方改期公告，也欢迎贴上链接。
- **页面显示异常**：请写明设备、浏览器和出现问题的操作步骤。截图前请遮住个人信息和私人日历订阅链接。
- **功能建议**：说说你在什么场景下想用它，哪一步最不方便。

这里是网页版的公开介绍、组件开源与反馈仓库。喜欢这个网站，欢迎点一下右上角的 **Star**，方便以后找回来。
