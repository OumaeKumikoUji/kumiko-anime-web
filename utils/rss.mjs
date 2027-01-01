import { escapeXml } from '../components/dom.mjs';

function entry(record, isItem = false) {
  if (!record || typeof record !== 'object') throw new TypeError('Expected an object');
  const { title, link, description = title, guid, pubDate } = record;
  if (typeof title !== 'string' || !title.trim()) throw new TypeError('Expected a non-empty title');
  const url = new URL(link);
  if (!['http:', 'https:'].includes(url.protocol)) throw new TypeError('Expected HTTP(S)');
  let xml = '<title>' + escapeXml(title.trim()) + '</title>' +
    '<link>' + escapeXml(url.href) + '</link>' +
    '<description>' + escapeXml(description) + '</description>';
  if (isItem && guid != null) {
    const id = String(guid).trim();
    if (!id) throw new TypeError('Expected a non-empty guid');
    xml += '<guid isPermaLink="false">' + escapeXml(id) + '</guid>';
  }
  if (isItem && pubDate != null) {
    const d = pubDate instanceof Date ? pubDate : new Date(pubDate);
    if (!Number.isFinite(+d)) throw new RangeError('Invalid pubDate');
    xml += '<pubDate>' + d.toUTCString() + '</pubDate>';
  }
  return xml;
}

export function rss(channel, items = []) {
  if (!Array.isArray(items)) throw new TypeError('Expected an array of items');
  return '<?xml version="1.0" encoding="UTF-8"?>' +
    '<rss version="2.0"><channel>' + entry(channel, false) +
    items.map(item => '<item>' + entry(item, true) + '</item>').join('') +
    '</channel></rss>';
}
