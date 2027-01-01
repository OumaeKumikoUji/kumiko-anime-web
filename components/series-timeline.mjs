import { button, day, el, mount } from './dom.mjs';

export function chronology(rows) {
  if (!Array.isArray(rows)) throw new TypeError('Expected an array of rows');
  return rows.map(item => {
    if (!item || typeof item !== 'object') throw new TypeError('Expected a row object');
    if (typeof item.title !== 'string' || !item.title.trim()) {
      throw new TypeError('Expected a non-empty title');
    }
    return { item, t: item.date ? day(item.date) : Infinity };
  }).sort((a, b) => a.t - b.t).map(entry => entry.item);
}

export function seriesTimeline(root, rows, { current, onSelect } = {}) {
  const ordered = chronology(rows);
  if (!ordered.length) {
    mount(root, el('p', '暂无系列条目', { className: 'ka-empty' }));
    return;
  }
  const list = el('ol', null, { className: 'ka-series' });
  list.setAttribute('aria-label', '系列作品时间轴');
  for (const item of ordered) {
    const li = el('li');
    if (current != null && item.id === current) li.setAttribute('aria-current', 'step');
    li.append(
      el('span', [item.date || '待定', item.kind].filter(Boolean).join(' · ')),
      onSelect ? button(item.title.trim(), () => onSelect(item)) : el('strong', item.title.trim()),
    );
    list.append(li);
  }
  mount(root, list);
}
