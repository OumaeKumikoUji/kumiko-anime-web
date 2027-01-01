import test from 'node:test';
import assert from 'node:assert/strict';
import { day, escapeXml, assertElement } from '../components/dom.mjs';
import { bubbles } from '../components/bubble-chart.mjs';
import { trendPoints } from '../components/rating-trend.mjs';
import { weekOf } from '../components/airing-calendar.mjs';
import { chronology } from '../components/series-timeline.mjs';
import { moveItem, tierSvg, tierImage } from '../components/tier-list.mjs';
import { episodeGrid } from '../components/episode-grid.mjs';
import { ratingRing } from '../components/controls.mjs';
import { distribution } from '../components/rating-chart.mjs';

test('dom: day() 校验闰年、跨年与非法日期', () => {
  assert.equal(new Date(day('2024-02-29')).toISOString().slice(0, 10), '2024-02-29');
  assert.equal(new Date(day('2026-12-31')).toISOString().slice(0, 10), '2026-12-31');
  for (const bad of ['2025-02-29', '2026-13-01', '2026-1-1', '0999-01-01', '2026-01-01 ', '', null, 20260101]) {
    assert.throws(() => day(bad), RangeError);
  }
});

test('dom: escapeXml() 转义特殊字符并清除非法控制符', () => {
  assert.equal(escapeXml('<a title="x" & \'y\'>\u0000\u0008ok\n'), '&lt;a title=&quot;x&quot; &amp; &apos;y&apos;&gt;ok\n');
  assert.throws(() => assertElement(null), TypeError);
  assert.throws(() => distribution(null), TypeError);
});

test('bubble-chart: 对数横轴排序、重叠避让与边界处理', () => {
  assert.deepEqual(bubbles([]), []);
  const single = bubbles([{ title: '星港夜班车', votes: 1200, score: 8.1, std: 1.0 }]);
  assert.equal(single.length, 1);
  assert.equal(single[0].x, 327);

  const clustered = bubbles([
    { title: '作品甲', votes: 500, score: 7.5, std: 0.8 },
    { title: '作品乙', votes: 500, score: 7.5, std: 1.5 },
    { title: '作品丙', votes: 500, score: 7.5, std: 2.8 },
    { title: '作品丁', votes: 50000, score: 8.9, std: 0.5 },
  ]);
  assert.equal(clustered.length, 4);
  // 按票数升序排列，高票作品在右侧
  assert.ok(clustered[3].x > clustered[0].x);
  assert.ok(clustered[3].r > clustered[0].r);
  // 重叠避让：同坐标三部作品的最终圆心不完全重合
  const coords = new Set(clustered.slice(0, 3).map(p => `${p.x},${p.y}`));
  assert.equal(coords.size, 3);
  // 高标准差颜色色相更低（偏橙），且下限为 38
  assert.ok(clustered[2].color.startsWith('hsl(38 '));
});

test('bubble-chart: 拒绝非法输入', () => {
  assert.throws(() => bubbles('not-array'), TypeError);
  assert.throws(() => bubbles([null]), TypeError);
  assert.throws(() => bubbles([{ title: '  ', votes: 10, score: 7, std: 1 }]), TypeError);
  assert.throws(() => bubbles([{ title: 'A', votes: 0, score: 7, std: 1 }]), RangeError);
  assert.throws(() => bubbles([{ title: 'A', votes: 10, score: 10.1, std: 1 }]), RangeError);
  assert.throws(() => bubbles([{ title: 'A', votes: 10, score: 7, std: -0.1 }]), RangeError);
});

test('rating-trend: 日期排序、单点居中与重复日期拒绝', () => {
  assert.deepEqual(trendPoints([]), []);
  const one = trendPoints([{ date: '2026-04-01', score: 7.8, votes: 200 }]);
  assert.equal(one.length, 1);
  assert.equal(one[0].x, 328);

  const pts = trendPoints([
    { date: '2026-04-15', score: 8.2, votes: 900 },
    { date: '2026-04-01', score: 7.6, votes: 300 },
    { date: '2026-04-08', score: 8.0, votes: 600 },
  ]);
  assert.deepEqual(pts.map(p => p.date), ['2026-04-01', '2026-04-08', '2026-04-15']);
  assert.ok(pts[0].x < pts[1].x && pts[1].x < pts[2].x);
  assert.ok(pts[2].y < pts[0].y); // 分数越高 y 越小

  assert.throws(() => trendPoints([
    { date: '2026-04-01', score: 7.6, votes: 300 },
    { date: '2026-04-01', score: 7.8, votes: 350 },
  ]), RangeError);
  assert.throws(() => trendPoints([{ date: '2026-04-01', score: -1, votes: 10 }]), RangeError);
  assert.throws(() => trendPoints('bad'), TypeError);
});

test('airing-calendar: 跨年、跨月与闰日周视图排布', () => {
  const crossYear = weekOf('2026-12-31', [
    { date: '2026-12-27', time: '23:00', title: '上一周作品' },
    { date: '2026-12-31', time: '23:30', title: '星港夜班车' },
    { date: '2027-01-01', time: '00:30', title: '元旦特别篇' },
    { date: '2027-01-01', time: '00:30', title: 'B 作品' },
    { date: '2027-01-01', time: '00:15', title: '更早的作品' },
    { date: '2027-01-04', time: '01:00', title: '下一周作品' },
  ]);
  assert.equal(crossYear[0].date, '2026-12-28');
  assert.equal(crossYear[6].date, '2027-01-03');
  assert.equal(crossYear[3].events.length, 1);
  assert.deepEqual(crossYear[4].events.map(e => e.title), ['更早的作品', 'B 作品', '元旦特别篇']);
  assert.equal(crossYear.reduce((n, d) => n + d.events.length, 0), 4);

  const leapWeek = weekOf('2024-02-29', [{ date: '2024-03-01', time: '21:00', title: '闰年新番' }]);
  assert.equal(leapWeek[0].date, '2024-02-26');
  assert.equal(leapWeek[3].date, '2024-02-29');
  assert.equal(leapWeek[4].date, '2024-03-01');
  assert.equal(leapWeek[4].events.length, 1);
});

test('airing-calendar: 拒绝非法时间、空标题与非数组', () => {
  assert.throws(() => weekOf('2026-04-01', 'bad'), TypeError);
  assert.throws(() => weekOf('2026-04-01', [{ date: '2026-04-01', time: '24:00', title: 'X' }]), RangeError);
  assert.throws(() => weekOf('2026-04-01', [{ date: '2026-04-01', time: '12:00', title: ' ' }]), TypeError);
});

test('series-timeline: 按首播排序并将待定条目置于末尾', () => {
  const ordered = chronology([
    { id: 'ova', title: '剧场版（待定）', kind: '剧场版' },
    { id: 's2', title: '第二季', date: '2026-10-03', kind: 'TV' },
    { id: 's1', title: '第一季', date: '2025-04-05', kind: 'TV' },
    { id: 'sp', title: '特别篇（待定）', date: '', kind: 'OVA' },
  ]);
  assert.deepEqual(ordered.map(x => x.id), ['s1', 's2', 'ova', 'sp']);
  assert.throws(() => chronology([{ title: '坏日期', date: '2026-02-30' }]), RangeError);
  assert.throws(() => chronology([{ title: '' }]), TypeError);
  assert.throws(() => chronology(null), TypeError);
});

test('tier-list: 跨档移动、同档排序、不可变性与 SVG 导出安全转义', async () => {
  const base = [
    { name: 'S', items: ['星港夜班车', '白鸽邮局'] },
    { name: 'A', items: ['雨季电台'] },
    { name: 'B', items: [] },
  ];
  const moved = moveItem(base, [0, 1], 2);
  assert.deepEqual(base[0].items, ['星港夜班车', '白鸽邮局']); // 不修改原数组
  assert.deepEqual(moved[0].items, ['星港夜班车']);
  assert.deepEqual(moved[2].items, ['白鸽邮局']);

  const reordered = moveItem(base, [0, 0], 0, 1);
  assert.deepEqual(reordered[0].items, ['白鸽邮局', '星港夜班车']);

  assert.throws(() => moveItem(base, [0, 5], 1), RangeError);
  assert.throws(() => moveItem(base, [0, 0], 9), RangeError);
  assert.throws(() => moveItem(base, [0, 0], 1, 9), RangeError);
  assert.throws(() => moveItem([{ name: ' ', items: [] }], [0, 0], 0), TypeError);

  const xssTiers = [
    { name: 'S<1>', items: ['<script>alert(1)</script>', 'A & "测试"'] },
    { name: 'A', items: [] },
  ];
  const svgStr = tierSvg(xssTiers, { title: '测试 <榜>', theme: 'dark' });
  assert.ok(svgStr.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(svgStr.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(svgStr.includes('A &amp; &quot;测试&quot;'));
  assert.ok(svgStr.includes('测试 &lt;榜&gt;'));
  assert.ok(!svgStr.includes('<script>'));
  assert.ok(svgStr.includes('#161b1d'));

  const blob = tierImage(xssTiers);
  assert.ok(blob instanceof Blob);
  assert.ok(blob.type.startsWith('image/svg+xml'));
  assert.equal(await blob.text(), tierSvg(xssTiers));
});

test('episode-grid & controls: 参数边界校验', () => {
  assert.throws(() => episodeGrid(null, { total: -1 }), RangeError);
  assert.throws(() => episodeGrid(null, { total: 5001 }), RangeError);
  assert.throws(() => episodeGrid(null, { total: 12, aired: 13 }), RangeError);
  assert.throws(() => episodeGrid(null, { total: 12, aired: 6, watched: [7] }), RangeError);
  assert.throws(() => episodeGrid(null, { total: 12, aired: 6, watched: '1' }), TypeError);

  assert.throws(() => ratingRing(null, 10.5, 10), RangeError);
  assert.throws(() => ratingRing(null, -0.1, 10), RangeError);
  assert.throws(() => ratingRing(null, 8.2, -1), RangeError);
});
