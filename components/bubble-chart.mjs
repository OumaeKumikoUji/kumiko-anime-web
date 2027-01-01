import { plot } from './dom.mjs';

const round2 = n => Math.round(n * 100) / 100;

export function bubbles(rows) {
  if (!Array.isArray(rows)) throw new TypeError('Expected an array of rows');
  if (!rows.length) return [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') throw new TypeError('Expected a row object');
    const { title, votes, score, std } = row;
    if (typeof title !== 'string' || !title.trim()) throw new TypeError('Expected a non-empty title');
    if (!Number.isSafeInteger(votes) || votes < 1 || !Number.isFinite(score) ||
        score < 0 || score > 10 || !Number.isFinite(std) || std < 0) {
      throw new RangeError('Invalid votes, score or deviation');
    }
  }
  const sorted = [...rows].sort((a, b) => a.votes - b.votes);
  const max = sorted.at(-1).votes;
  const min = sorted[0].votes;
  const placed = [];

  const offsets = [
    [0, 0], [0, 7], [0, -7], [0, 14], [0, -14], [0, 21], [0, -21],
    [8, 0], [-8, 0], [8, 10], [-8, -10], [8, -10], [-8, 10],
    [16, 0], [-16, 0], [16, 14], [-16, -14],
  ];

  for (const { title, votes, score, std } of sorted) {
    const cleanTitle = title.trim();
    const baseX = 66 + 522 * (max === min ? 0.5 : Math.log(votes / min) / Math.log(max / min));
    const r = round2((rows.length > 100 ? 5 : 6) + 14 * Math.sqrt(votes / max));
    const targetY = 264 - score * 23;

    // Bound displacement to roughly one score interval; labels keep exact values.
    let bestX = baseX;
    let bestY = targetY;
    for (const [dx, dy] of offsets) {
      const cx = baseX + dx;
      const cy = targetY + dy;
      if (cx < 54 || cx > 602 || cy < 22 || cy > 268) continue;
      if (placed.every(p => Math.hypot(cx - p.x, cy - p.y) >= 0.84 * (r + p.r))) {
        bestX = cx;
        bestY = cy;
        break;
      }
    }

    const hue = round2(Math.max(38, 196 - std * 68));
    placed.push({
      x: round2(bestX),
      y: round2(bestY),
      r,
      title: cleanTitle,
      votes,
      score,
      std,
      color: 'hsl(' + hue + ' 73% 43%)',
      label: [cleanTitle, score + ' 分', votes.toLocaleString('en-US') + ' 人', '标准差 ' + std].join(' · '),
    });
  }
  return placed;
}

export function bubbleChart(root, rows, { onSelect } = {}) {
  const pts = bubbles(rows);
  const xTicks = [];
  if (pts.length) {
    const minVotes = pts[0].votes;
    const maxVotes = pts.at(-1).votes;
    if (minVotes === maxVotes) {
      xTicks.push({ x: 327, text: minVotes.toLocaleString('en-US') + ' 人' });
    } else {
      const midVotes = Math.round(Math.sqrt(minVotes * maxVotes));
      xTicks.push(
        { x: 66, text: minVotes.toLocaleString('en-US') + ' 人', anchor: 'start' },
        { x: 327, text: midVotes.toLocaleString('en-US') + ' 人', anchor: 'middle' },
        { x: 588, text: maxVotes.toLocaleString('en-US') + ' 人', anchor: 'end' },
      );
    }
  }
  plot(root, '评分人数（对数） · 蓝色集中，橙色分散', pts, { xTicks, onSelect });
}
