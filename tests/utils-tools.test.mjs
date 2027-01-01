import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { statistics, quarter, filterTitles, pick } from '../utils/library.mjs';
import { mergeSnapshot } from '../utils/snapshot.mjs';
import { rss } from '../utils/rss.mjs';
import { assetBudget } from '../tools/assets.mjs';
import { thumbnail } from '../tools/resize.mjs';

test('library: statistics() 计算均值与标准差', () => {
  assert.deepEqual(statistics({}), { n: 0, mean: null, std: null });
  const uniform = statistics({ 8: 5 });
  assert.equal(uniform.n, 5);
  assert.equal(uniform.mean, 8);
  assert.equal(uniform.std, 0);

  const split = statistics({ 6: 2, 8: 2 });
  assert.equal(split.n, 4);
  assert.equal(split.mean, 7);
  assert.equal(split.std, 1);
  assert.throws(() => statistics({ 5: -2 }), RangeError);
});

test('library: quarter() 跨年顺推与倒推', () => {
  assert.deepEqual(quarter(2026, 4, 1), { year: 2027, q: 1 });
  assert.deepEqual(quarter(2026, 1, -1), { year: 2025, q: 4 });
  assert.deepEqual(quarter(2026, 2, -6), { year: 2024, q: 4 });
  assert.throws(() => quarter(2026, 5), RangeError);
  assert.throws(() => quarter(1000, 1, -1), RangeError);
  assert.throws(() => quarter(9999, 4, 1), RangeError);
});

test('library: filterTitles() 别名规范化检索与多条件筛选', () => {
  const rows = [
    { title: '星港夜班车', aliases: ['Starport Night Train', '星港・夜班车！'], year: 2026, q: 4, kind: 'TV' },
    { title: '白鸽邮局', aliases: ['Pigeon Post'], year: 2026, q: 1, kind: '剧场版' },
    { title: '雨季电台', year: 2025, q: 3, kind: 'TV' },
  ];
  assert.equal(filterTitles(rows, { query: 'ＳＴＡＲＰＯＲＴ-night' }).length, 1);
  assert.equal(filterTitles(rows, { query: '星港夜班车', year: 2026, q: 4, kind: 'TV' }).length, 1);
  assert.equal(filterTitles(rows, { year: 2026, kind: '剧场版' })[0].title, '白鸽邮局');
  assert.equal(filterTitles(rows).length, 3);
  assert.throws(() => filterTitles('bad'), TypeError);
});

test('library: pick() 随机推荐与边界保护', () => {
  assert.equal(pick([]), null);
  assert.equal(pick(['A', 'B', 'C'], () => 0), 'A');
  assert.equal(pick(['A', 'B', 'C'], () => 0.9999), 'C');
  assert.throws(() => pick(['A'], () => 1), RangeError);
  assert.throws(() => pick(['A'], () => -0.1), RangeError);
  assert.throws(() => pick('bad'), TypeError);
});

test('snapshot: mergeSnapshot() 增量合并与防回退校验', () => {
  const now = 1_800_000_000_000;
  const prev = {
    time: now - 3600_000,
    rows: [
      { id: 'ep-1', title: '第一集', score: 8.0 },
      { id: 'ep-2', title: '第二集', score: 8.1 },
    ],
  };
  const next = {
    time: now - 60_000,
    rows: [
      { id: 'ep-2', title: '第二集', score: 8.3 },
      { id: 'ep-3', title: '第三集', score: 8.4 },
    ],
  };
  const merged = mergeSnapshot(prev, next, { now, maxAgeMs: 86_400_000 });
  assert.equal(merged.time, next.time);
  assert.deepEqual(merged.rows.map(r => r.id), ['ep-1', 'ep-2', 'ep-3']);
  assert.equal(merged.rows[1].score, 8.3);
  assert.equal(prev.rows[1].score, 8.1); // 不修改旧快照

  // 防回退：时间戳倒退
  assert.throws(() => mergeSnapshot(prev, { time: prev.time - 1, rows: next.rows }, { now }), RangeError);
  // 拒绝未来时间戳
  assert.throws(() => mergeSnapshot(prev, { time: now + 1000, rows: next.rows }, { now }), RangeError);
  // 拒绝过期快照
  assert.throws(() => mergeSnapshot(prev, { time: now - 100_000, rows: next.rows }, { now, maxAgeMs: 50_000 }), RangeError);
  // 拒绝空更新与重复/缺失 id
  assert.throws(() => mergeSnapshot(prev, { time: now, rows: [] }, { now }), RangeError);
  assert.throws(() => mergeSnapshot(prev, { time: now, rows: [{ id: 'a' }, { id: 'a' }] }, { now }), TypeError);
  assert.throws(() => mergeSnapshot(prev, { time: now, rows: [{ id: '  ' }] }, { now }), TypeError);
  assert.throws(() => mergeSnapshot(null, next, { now }), TypeError);
});

test('rss: 合法 XML 生成、转义、可选字段与协议白名单', () => {
  const xml = rss(
    { title: '星港广播 <测试>', link: 'https://example.invalid/feed', description: 'A & B' },
    [
      {
        title: '第 1 集 "启程"',
        link: 'https://example.invalid/ep/1?a=1&b=2',
        description: '控制符\u0000清理 & <标签>',
        guid: 'ep-1',
        pubDate: new Date('2026-10-01T12:00:00Z'),
      },
    ],
  );
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel>'));
  assert.ok(xml.includes('&lt;测试&gt;'));
  assert.ok(xml.includes('https://example.invalid/ep/1?a=1&amp;b=2'));
  assert.ok(xml.includes('<guid isPermaLink="false">ep-1</guid>'));
  assert.ok(xml.includes('<pubDate>Thu, 01 Oct 2026 12:00:00 GMT</pubDate>'));
  assert.ok(!xml.includes('\u0000'));

  assert.throws(() => rss({ title: 'bad', link: 'javascript:alert(1)' }, []), TypeError);
  assert.throws(() => rss({ title: 'bad', link: 'file:///etc/passwd' }, []), TypeError);
  assert.throws(() => rss({ title: ' ', link: 'https://example.invalid' }, []), TypeError);
  assert.throws(() => rss({ title: 'ok', link: 'https://example.invalid' }, [
    { title: 'bad date', link: 'https://example.invalid/1', pubDate: 'not-a-date' },
  ]), RangeError);
});

test('tools/assets: assetBudget() 扫描目录体积与超限检测', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ka-budget-'));
  try {
    await mkdir(join(dir, 'sub'));
    await writeFile(join(dir, 'a.txt'), 'hello'); // 5B
    await writeFile(join(dir, 'sub', 'b.txt'), '0123456789'); // 10B
    await writeFile(join(dir, '.hidden'), '01234567890123456789'); // 20B

    const okRes = await assetBudget(dir, {
      maxFiles: 3,
      maxBytes: 25,
      maxTotalBytes: 40,
    });
    assert.equal(okRes.ok, true);
    assert.equal(okRes.files, 3);
    assert.equal(okRes.bytes, 35);
    assert.deepEqual(okRes.oversized, []);

    const overBytes = await assetBudget(dir, { maxFiles: 10, maxBytes: 8 });
    assert.equal(overBytes.ok, false);
    assert.equal(overBytes.oversized.length, 2);

    const overTotal = await assetBudget(dir, { maxFiles: 10, maxBytes: 100, maxTotalBytes: 20 });
    assert.equal(overTotal.ok, false);

    const ignored = await assetBudget(dir, {
      maxFiles: 2,
      maxBytes: 10,
      ignore: (_p, entry) => entry.name.startsWith('.'),
    });
    assert.equal(ignored.ok, true);
    assert.equal(ignored.files, 2);
    assert.equal(ignored.bytes, 15);

    await assert.rejects(() => assetBudget(dir, { maxFiles: -1, maxBytes: 10 }), RangeError);
    await assert.rejects(() => assetBudget('', { maxFiles: 1, maxBytes: 10 }), TypeError);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('tools/resize: thumbnail() 参数校验与非浏览器环境提示', async () => {
  const fakeBlob = new Blob(['test'], { type: 'image/png' });
  await assert.rejects(() => thumbnail(fakeBlob, 0), RangeError);
  await assert.rejects(() => thumbnail(fakeBlob, 5000), RangeError);
  await assert.rejects(() => thumbnail(fakeBlob, 320, 1.5), RangeError);
  await assert.rejects(() => thumbnail(fakeBlob, 320, 0.8, 'image/gif'), RangeError);
  await assert.rejects(() => thumbnail('not-a-blob', 320, 0.8), TypeError);
  await assert.rejects(() => thumbnail(fakeBlob, 320, 0.8), /browser environment/);
});
