# Kumiko's Anime Warehouse (`kumiko-anime-web`)

[中文](./README.md) | **English**

[Visit Official Site](https://kumiko-no-anime.space/) · [Today Airing](https://kumiko-no-anime.space/#/today) · [Weekly Schedule](https://kumiko-no-anime.space/#/week) · [Rankings](https://kumiko-no-anime.space/#/rank) · [Calendar Sync](https://kumiko-no-anime.space/#/calendar) · [API Reference (ZH)](./docs/components.md) · [2026 Data Report (ZH)](./docs/reports/2026-annual-report.md) · [Issues](https://github.com/OumaeKumikoUji/kumiko-anime-web/issues)

**Kumiko's Anime Warehouse** brings airing schedules, anime metadata, community rating dispersion, seasonal previews, tier-list ranking, and personal watch tracking together in one lightweight web app — usable on both desktop and mobile without mandatory sign-in.

This repository serves as the **public landing page, zero-dependency MIT component & utility library, documentation hub, and issue tracker** for the project.

> **Note**: Standalone online demo pages and GitHub Pages have been permanently disabled. Visit the live production site at [kumiko-no-anime.space](https://kumiko-no-anime.space/) for the full interactive experience. For the open-source modules below, refer to the runnable snippets, API docs, and local test suite.

---

## Live Site Screenshots

| Light Mode (Desktop) | Dark Mode (Desktop) |
| :---: | :---: |
| ![Desktop Light](./screenshots/desktop-home-light.png) | ![Desktop Dark](./screenshots/desktop-home-dark.png) |

| Weekly Airing Calendar | Rating Dispersion Bubble Chart |
| :---: | :---: |
| ![Weekly Calendar](./screenshots/week-calendar.png) | ![Bubble Chart](./screenshots/bubble-chart.png) |

| Seasonal Preview | Tier List Workshop |
| :---: | :---: |
| ![Seasonal Preview](./screenshots/season-preview.png) | ![Tier Workshop](./screenshots/tier-workshop.png) |

| Anime Detail Page | Mobile Responsive (`390px`) |
| :---: | :---: |
| ![Anime Detail](./screenshots/anime-detail.png) | <img src="./screenshots/mobile-home.png" alt="Mobile View" width="260" /> |

---

## Open-Source Modules (MIT · Zero Dependencies)

All **17 ES Modules** and the shared stylesheet (`components/widgets.css`) have **zero third-party runtime dependencies**, work directly in modern browsers and/or Node.js 18+, and consume caller-supplied data without calling any production API.

### UI & Visualization (`components/`)

- `components/year-picker.mjs` — Scroll-snap wheel year picker with mouse wheel, touch, click, and full keyboard support (`ArrowUp`/`ArrowDown`/`PageUp`/`PageDown`/`Home`/`End`).
- `components/rating-chart.mjs` — 1–10 star vote distribution calculator (`distribution`) and horizontal bar chart (`ratingChart`).
- `components/bubble-chart.mjs` — Log-scale vote count vs. rating bubble chart with standard-deviation hue mapping, bounded overlap avoidance, and keyboard-accessible readout.
- `components/rating-trend.mjs` — Historical rating trend SVG line chart with date sorting, single-point centering, and duplicate-day validation.
- `components/episode-grid.mjs` — Episode progress toggle grid separating aired vs. unaired episodes with `aria-pressed` and arrow-key navigation.
- `components/airing-calendar.mjs` — Monday–Sunday weekly airing schedule with cross-month, cross-year, and leap-day handling, focus preservation, and quick reset.
- `components/series-timeline.mjs` — Chronological franchise timeline placing TBA entries at the end and highlighting the active installment.
- `components/tier-list.mjs` — Drag-and-drop plus keyboard-accessible tier list (`tierList`), immutable reordering (`moveItem`), and XSS-safe light/dark SVG export (`tierSvg`, `tierImage`).
- `components/controls.mjs` — Circular score ring (`ratingRing`) and collection status pill (`collectionPill`).
- `components/dom.mjs` — Safe DOM/SVG builders (`textContent` only), strict `YYYY-MM-DD` validation, XML escaping, and shared keyboard-accessible SVG plot base.
- `components/widgets.css` — Themeable stylesheet (`--ka-accent`, `--ka-surface`) supporting `prefers-color-scheme: dark`, `[data-theme="dark"]` / `.dark`, and narrow mobile viewports.

### Pure Utilities (`utils/`)

- `utils/airing-time.mjs` — Japanese late-night broadcast notation (`24:00–29:59` or `{ broadcastDay: true }`) conversion to UTC, Tokyo (JST), and Beijing (CST).
- `utils/calendar.mjs` — RFC 5545 ICS calendar builder with escaping, newline-injection guards, UTF-8 75-octet line folding, and configurable `VALARM` reminders.
- `utils/library.mjs` — Mean & population standard deviation (`statistics`), cross-year quarter math (`quarter`), NFKC alias-normalized search (`filterTitles`), and bounds-checked random picker (`pick`).
- `utils/snapshot.mjs` — Partial JSON snapshot merger (`mergeSnapshot`) with timestamp monotonicity and freshness anti-regression guards.
- `utils/rss.mjs` — RSS 2.0 XML generator (`rss`) enforcing `http:`/`https:` URLs, XML control-char stripping, and optional `guid`/`pubDate`.

### Asset & Image Tools (`tools/`)

- `tools/assets.mjs` — Node.js static asset file-count, per-file byte, and total-byte budget checker (`assetBudget`).
- `tools/resize.mjs` — Local browser-only Canvas image resizer & WebP/JPEG/PNG compressor (`thumbnail`, zero uploads).

---

## Quick Example (Fictional Data)

```js
import { airingTime } from './utils/airing-time.mjs';
import { buildIcs } from './utils/calendar.mjs';
import { tierSvg } from './components/tier-list.mjs';

const ep = airingTime('2026-12-31', '25:30');
// { start: 2026-12-31T16:30:00.000Z, tokyo: '2027-01-01 01:30', beijing: '2027-01-01 00:30' }

const ics = buildIcs(
  [{ uid: 'ep1@example.invalid', summary: 'Starport Night Train Ep.1', start: ep.start, duration: 30 }],
  { name: 'Anime Schedule', remind: 10 },
);

const svg = tierSvg(
  [{ name: 'S', items: ['Starport Night Train'] }, { name: 'A', items: ['Pigeon Post'] }],
  { title: 'Fictional Annual Tier List', theme: 'dark' },
);
```

---

## Running Tests Locally

Requires **Node.js 18+** (no `npm install` needed):

```bash
node --test
```

The built-in Node test suite includes **24 unit tests** covering `test.mjs`, `tests/components.test.mjs`, and `tests/utils-tools.test.mjs`, supplemented by 14 local headless Chromium checks covering DOM interactions, keyboard accessibility, `390px` mobile layout, dark mode, SVG export, and Canvas WebP compression.

---

## Documentation

- [Component & Utility API Reference (ZH)](./docs/components.md)
- [2026 Annual Anime Statistical Report (ZH)](./docs/reports/2026-annual-report.md)
- [Architecture Overview (Sanitized)](./ARCHITECTURE.md) · [Design Principles](./DESIGN.md)
- [Data Sources & Methodology](./DATA_SOURCES.md) · [FAQ](./FAQ.md)
- [Roadmap](./ROADMAP.md) · [Changelog](./CHANGELOG.md)
- [Contributing Guide](./CONTRIBUTING.md) · [Security Policy](./SECURITY.md)

---

## Open-Source Boundary & License

- All modules, tests, and documentation in this repository are released under the **MIT License** ([LICENSE](./LICENSE)).
- The full production website source, data-ingestion pipelines, complete database snapshots, scoring/prediction models, and deployment configs remain private and are intentionally excluded from this repository.
