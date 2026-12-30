// 日本节目表以播出日标注时间，25:30 表示次日 01:30。
export function airingTime(date, time, { broadcastDay = false } = {}) {
  if (typeof date !== 'string' || !/^[1-9]\d{3}-\d\d-\d\d$/.test(date)) {
    throw new RangeError('Expected YYYY-MM-DD');
  }
  const midnight = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(+midnight) || !midnight.toISOString().startsWith(date)) {
    throw new RangeError('Invalid date');
  }
  const match = typeof time === 'string' && /^([0-9]|[012]\d):([0-5]\d)$/.exec(time);
  if (!match) throw new RangeError('Expected 0:00 to 29:59');
  let hour = Number(match[1]);
  if (broadcastDay && hour < 6) hour += 24;
  const minutes = hour * 60 + Number(match[2]);
  const start = new Date(+midnight + (minutes - 9 * 60) * 60000);
  const local = offset => new Date(+start + offset * 3600000)
    .toISOString().split('.')[0].replace('T', ' ').slice(0, -3);
  return { start, tokyo: local(9), beijing: local(8) };
}
