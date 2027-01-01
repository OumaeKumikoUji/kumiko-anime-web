import { button, el, escapeXml, mount } from './dom.mjs';

const TIER_COLORS = ['#c44d34', '#d47c2a', '#2b8a78', '#3c6ea5', '#6b5ca5', '#6c757d'];

function check(tiers) {
  if (!Array.isArray(tiers) || tiers.some(t =>
    !t || typeof t !== 'object' || typeof t.name !== 'string' || !t.name.trim() ||
    !Array.isArray(t.items) || t.items.some(s => typeof s !== 'string' || !s.trim())
  )) {
    throw new TypeError('Invalid tiers');
  }
}

export function moveItem(tiers, from, to, index) {
  check(tiers);
  if (!Array.isArray(from) || from.length !== 2) throw new RangeError('Unknown item or tier');
  const [group, pos] = from;
  if (![group, pos, to].every(Number.isSafeInteger) ||
      group < 0 || pos < 0 || to < 0 ||
      !tiers[group] || pos >= tiers[group].items.length || !tiers[to]) {
    throw new RangeError('Unknown item or tier');
  }
  const copy = tiers.map(t => ({ name: t.name, items: [...t.items] }));
  const [item] = copy[group].items.splice(pos, 1);
  const target = copy[to].items;
  const insertAt = index ?? target.length;
  if (!Number.isSafeInteger(insertAt) || insertAt < 0 || insertAt > target.length) {
    throw new RangeError('Unknown position');
  }
  target.splice(insertAt, 0, item);
  return copy;
}

export function tierList(root, initial, { onChange } = {}) {
  check(initial);
  let tiers = structuredClone(initial);
  let drag = null;
  const read = () => structuredClone(tiers);

  function move(from, to, index) {
    tiers = moveItem(tiers, from, to, index);
    drag = null;
    render();
    const targetPos = index ?? tiers[to].items.length - 1;
    root.querySelectorAll('.ka-tier-row')[to]?.querySelectorAll('.ka-tier-item')[targetPos]?.focus();
    onChange?.(read());
  }

  function render() {
    if (!tiers.length) {
      mount(root, el('p', '暂无分档', { className: 'ka-empty' }));
      return;
    }
    mount(root, ...tiers.map(({ name, items }, group) => {
      const row = el('div', null, { className: 'ka-row ka-tier-row' });
      row.setAttribute('role', 'region');
      row.setAttribute('aria-label', '分档 ' + name.trim());
      const badge = el('strong', name.trim(), { className: 'ka-tier-badge' });
      badge.style.setProperty('--tier-color', TIER_COLORS[group % TIER_COLORS.length]);
      row.append(badge);

      row.ondragover = e => {
        if (!drag) return;
        e.preventDefault();
        row.classList.add('ka-drag-over');
      };
      row.ondragleave = e => {
        if (!row.contains(e.relatedTarget)) row.classList.remove('ka-drag-over');
      };
      row.ondrop = e => {
        row.classList.remove('ka-drag-over');
        if (!drag) return;
        e.preventDefault();
        const targetBtn = e.target?.closest?.('.ka-tier-item');
        const index = targetBtn ? [...row.querySelectorAll('.ka-tier-item')].indexOf(targetBtn) : -1;
        move(drag, group, index < 0 ? undefined : index);
      };

      if (!items.length) {
        row.append(el('span', '（空）', { className: 'ka-muted' }));
      }

      items.forEach((title, pos) => {
        const from = [group, pos];
        const b = button(title.trim(), () => {
          const menu = el('div', null, { className: 'ka-row ka-moves' });
          menu.setAttribute('role', 'toolbar');
          menu.setAttribute('aria-label', '移动 ' + title.trim());
          root.querySelector('.ka-moves')?.remove();
          tiers.forEach((t, i) => {
            if (i !== group) menu.append(button('移至 ' + t.name.trim(), () => move(from, i)));
          });
          if (pos > 0) menu.append(button('向前', () => move(from, group, pos - 1)));
          if (pos + 1 < items.length) menu.append(button('向后', () => move(from, group, pos + 1)));
          const close = () => { menu.remove(); b.focus(); };
          menu.append(button('取消', close));
          menu.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
              event.preventDefault();
              close();
            }
          });
          root.append(menu);
          menu.querySelector('button')?.focus();
        });
        b.className = 'ka-tier-item';
        b.draggable = true;
        b.ondragstart = e => {
          drag = from;
          b.classList.add('ka-dragging');
          e.dataTransfer?.setData('text/plain', title.trim());
        };
        b.ondragend = () => {
          drag = null;
          b.classList.remove('ka-dragging');
          root.querySelectorAll('.ka-drag-over').forEach(n => n.classList.remove('ka-drag-over'));
        };
        row.append(b);
      });
      return row;
    }));
  }

  render();
  return read;
}

function wrapText(text, maxChars = 28) {
  const chars = Array.from(String(text));
  const out = [];
  for (let i = 0; i < chars.length; i += maxChars) {
    out.push(chars.slice(i, i + maxChars).join(''));
  }
  return out.length ? out : [''];
}

export function tierSvg(tiers, { title = '分档排位', theme = 'light' } = {}) {
  check(tiers);
  const dark = theme === 'dark';
  const bg = dark ? '#161b1d' : '#fcfaf4';
  const cardBg = dark ? '#1f2629' : '#ffffff';
  const border = dark ? '#344045' : '#e2ddd0';
  const ink = dark ? '#e8f1ef' : '#1b2b28';
  const muted = dark ? '#9bb0aa' : '#657570';

  const width = 820;
  const pad = 24;
  const headerH = title ? 48 : 16;
  const blocks = tiers.map((t, idx) => {
    const itemLines = t.items.length
      ? t.items.flatMap(item => wrapText('· ' + item.trim(), 28))
      : ['（空）'];
    const rowH = Math.max(52, itemLines.length * 28 + 20);
    return {
      name: t.name.trim(),
      color: TIER_COLORS[idx % TIER_COLORS.length],
      lines: itemLines,
      empty: !t.items.length,
      height: rowH,
    };
  });

  const totalH = pad + headerH + blocks.reduce((sum, b) => sum + b.height + 10, 0) + pad;
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${totalH}" viewBox="0 0 ${width} ${totalH}">`,
    `<rect width="${width}" height="${totalH}" fill="${bg}" rx="12"/>`,
  ];

  if (title) {
    parts.push(
      `<text x="${pad}" y="${pad + 26}" fill="${ink}" font-family="system-ui, sans-serif" font-size="22" font-weight="700">${escapeXml(title)}</text>`,
    );
  }

  let y = pad + headerH;
  for (const b of blocks) {
    parts.push(
      `<rect x="${pad}" y="${y}" width="${width - pad * 2}" height="${b.height}" rx="10" fill="${cardBg}" stroke="${border}"/>`,
      `<rect x="${pad}" y="${y}" width="116" height="${b.height}" rx="10" fill="${b.color}"/>`,
      `<text x="${pad + 58}" y="${y + b.height / 2 + 6}" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-size="18" font-weight="700">${escapeXml(b.name.slice(0, 8))}</text>`,
    );
    b.lines.forEach((line, li) => {
      parts.push(
        `<text x="${pad + 136}" y="${y + 30 + li * 28}" fill="${b.empty ? muted : ink}" font-family="system-ui, sans-serif" font-size="16">${escapeXml(line)}</text>`,
      );
    });
    y += b.height + 10;
  }

  parts.push('</svg>');
  return parts.join('');
}

export function tierImage(tiers, options) {
  return new Blob([tierSvg(tiers, options)], { type: 'image/svg+xml;charset=utf-8' });
}
