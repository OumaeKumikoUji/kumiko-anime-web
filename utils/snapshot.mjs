// Validate and merge a partial update before the caller writes anything.
export function mergeSnapshot(previous, incoming, { now = Date.now(), maxAgeMs = 86400000 } = {}) {
  if (!previous || typeof previous !== 'object' || !incoming || typeof incoming !== 'object' ||
      !Array.isArray(previous.rows)) {
    throw new TypeError('Expected previous and incoming snapshot objects');
  }
  if (![now, maxAgeMs].every(Number.isFinite) || maxAgeMs < 0) {
    throw new RangeError('Invalid clock');
  }
  const { time, rows } = incoming;
  if (!Number.isSafeInteger(time) || !Number.isSafeInteger(previous.time) ||
      time < previous.time || time > now || now - time > maxAgeMs) {
    throw new RangeError('Stale or out-of-order update');
  }
  if (!Array.isArray(rows) || !rows.length) {
    throw new RangeError('Empty update');
  }
  const merged = new Map();
  for (const batch of [previous.rows, rows]) {
    const seen = new Set();
    for (const row of batch) {
      if (!row || typeof row !== 'object' || typeof row.id !== 'string' || !row.id.trim() || seen.has(row.id)) {
        throw new TypeError('Missing or duplicate id');
      }
      seen.add(row.id);
      merged.set(row.id, row);
    }
  }
  return { time, rows: [...merged.values()] };
}
