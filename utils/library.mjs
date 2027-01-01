import { distribution } from '../components/rating-chart.mjs';

export function statistics(counts) {
  const rows = distribution(counts);
  const n = rows.reduce((sum, r) => sum + r.count, 0);
  if (!n) return { n, mean: null, std: null };
  const mean = rows.reduce((sum, r) => sum + r.count * r.score, 0) / n;
  const variance = rows.reduce((sum, r) => sum + r.count * (r.score - mean) ** 2, 0) / n;
  return { n, mean, std: Math.sqrt(variance) };
}

export function quarter(year, q, offset = 0) {
  if (![year, q, offset].every(Number.isSafeInteger) || q < 1 || q > 4) {
    throw new RangeError('Invalid quarter');
  }
  const index = year * 4 + q - 1 + offset;
  if (index < 4000 || index >= 40000) throw new RangeError('Year outside 1000–9999');
  return { year: Math.floor(index / 4), q: index % 4 + 1 };
}

const normalize = s => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu, '');

export function filterTitles(rows, { query = '', year, q, kind } = {}) {
  if (!Array.isArray(rows)) throw new TypeError('Expected an array of rows');
  const term = normalize(query);
  return rows.filter(r =>
    r && typeof r === 'object' &&
    (year == null || year === r.year) &&
    (q == null || q === r.q) &&
    (kind == null || kind === r.kind) &&
    (!term || [r.title, ...(Array.isArray(r.aliases) ? r.aliases : [])].some(s => normalize(s).includes(term)))
  );
}

export function pick(rows, random = Math.random) {
  if (!Array.isArray(rows)) throw new TypeError('Expected an array of rows');
  if (!rows.length) return null;
  if (typeof random !== 'function') throw new TypeError('Expected random to be a function');
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError('Expected random() in [0, 1)');
  }
  return rows[Math.floor(value * rows.length)];
}
