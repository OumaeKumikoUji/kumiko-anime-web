function icsEsc(s) {
  return String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;')
    .replace(/,/g, '\\,').replace(/\r\n|\n|\r/g, '\\n');
}

// UTF-8 折行，续行的空格计入 75 字节。
function icsFold(line) {
  const enc = new TextEncoder();
  const out = [];
  let cur = '', bytes = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74;
    if (bytes + n > limit) { out.push(cur); cur = ch; bytes = n; }
    else { cur += ch; bytes += n; }
  }
  if (cur) out.push(cur);
  return out.join('\r\n ');
}

function icsUtc(date) {
  if (!(date instanceof Date) || !Number.isFinite(+date) ||
      date.getUTCFullYear() < 1000 || date.getUTCFullYear() > 9999) {
    throw new RangeError('Expected a valid Date with a four-digit year');
  }
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function buildIcs(items, { name = '放送日历', remind = 0 } = {}) {
  if (!Array.isArray(items)) {
    throw new TypeError('Expected an array of events');
  }
  if (remind !== null && (!Number.isSafeInteger(remind) || remind < 0)) {
    throw new RangeError('Invalid reminder minutes');
  }
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kumiko//Calendar//ZH',
    'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + icsEsc(name)];
  const stamp = icsUtc(new Date());
  const seen = new Set();
  for (const item of items) {
    if (!item || typeof item !== 'object') throw new TypeError('Expected an event object');
    const { uid, summary, start, duration = 30 } = item;
    if (typeof uid !== 'string' || !uid.trim() || seen.has(uid) || /[\r\n]/.test(uid)) {
      throw new RangeError('Expected a unique single-line uid');
    }
    seen.add(uid);
    if (typeof summary !== 'string' || !summary.trim() ||
        !Number.isSafeInteger(duration) || duration <= 0) {
      throw new RangeError('Invalid summary or duration');
    }
    lines.push('BEGIN:VEVENT', 'UID:' + icsEsc(uid), 'DTSTAMP:' + stamp,
      'DTSTART:' + icsUtc(start), 'DTEND:' + icsUtc(new Date(+start + duration * 60000)),
      'SUMMARY:' + icsEsc(summary), 'TRANSP:TRANSPARENT');
    if (remind !== null) {
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(summary),
        remind ? 'TRIGGER:-PT' + remind + 'M' : 'TRIGGER:PT0S', 'END:VALARM');
    }
    lines.push('END:VEVENT');
  }
  if (!seen.size) throw new RangeError('At least one event required');
  lines.push('END:VCALENDAR');
  return lines.map(icsFold).join('\r\n') + '\r\n';
}
