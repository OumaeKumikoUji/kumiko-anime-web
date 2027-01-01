import { day, plot } from './dom.mjs';

const round2 = n => Math.round(n * 100) / 100;

export function trendPoints(rows) {
  if (!Array.isArray(rows)) throw new TypeError('Expected an array of rows');
  const sorted = rows.map(row => {
    if (!row || typeof row !== 'object') throw new TypeError('Expected a row object');
    return { ...row, t: day(row.date) };
  }).sort((a, b) => a.t - b.t);

  return sorted.map(({ date, score, votes, t }, i) => {
    if (!Number.isFinite(score) || score < 0 || score > 10 ||
        !Number.isSafeInteger(votes) || votes < 0 || sorted[i - 1]?.t === t) {
      throw new RangeError('Expected one valid sample per day');
    }
    const span = sorted.at(-1).t - sorted[0].t;
    return {
      x: round2(span ? 56 + 544 * (t - sorted[0].t) / span : 328),
      y: round2(264 - 23 * score),
      r: 6,
      date,
      score,
      votes,
      color: 'var(--ink)',
      label: [date, score + ' 分', votes.toLocaleString('en-US') + ' 人'].join(' · '),
    };
  });
}

export function ratingTrend(root, rows, { onSelect } = {}) {
  const points = trendPoints(rows);
  const label = points.length
    ? (points.length === 1 ? points[0].date : points[0].date + ' — ' + points.at(-1).date)
    : '';
  const xTicks = [];
  if (points.length === 1) {
    xTicks.push({ x: points[0].x, text: points[0].date });
  } else if (points.length > 1) {
    xTicks.push({ x: points[0].x, text: points[0].date, anchor: 'start' });
    if (points.length >= 3) {
      const mid = points[Math.floor(points.length / 2)];
      xTicks.push({ x: mid.x, text: mid.date, anchor: 'middle' });
    }
    xTicks.push({ x: points.at(-1).x, text: points.at(-1).date, anchor: 'end' });
  }
  plot(root, label, points, { line: true, xTicks, onSelect });
}
