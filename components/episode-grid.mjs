import { button, el, mount } from './dom.mjs';

export function episodeGrid(root, { total, aired = total, watched = [], onChange } = {}) {
  if (!Array.isArray(watched)) throw new TypeError('Expected watched to be an array');
  if (![total, aired].every(Number.isSafeInteger) || total < 0 || total > 5000 ||
      aired < 0 || aired > total ||
      watched.some(n => !Number.isSafeInteger(n) || n < 1 || n > aired)) {
    throw new RangeError('Invalid episode range');
  }
  const seen = new Set(watched);
  const read = () => [...seen].sort((a, b) => a - b);
  if (total === 0) {
    mount(root, el('p', '暂无分集', { className: 'ka-empty' }));
    return read;
  }
  const grid = el('div', null, { className: 'ka-row ka-ep-grid' });
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', '分集进度');
  const buttons = [];
  for (let n = 1; n <= total; n++) {
    const b = button(n, () => {
      if (seen.has(n)) seen.delete(n);
      else seen.add(n);
      paint();
      onChange?.(read());
    });
    b.addEventListener('keydown', event => {
      const idx = n - 1;
      const next = {
        ArrowRight: Math.min(buttons.length - 1, idx + 1),
        ArrowLeft: Math.max(0, idx - 1),
        Home: 0,
        End: buttons.length - 1,
      }[event.key];
      if (next != null) {
        event.preventDefault();
        buttons[next].focus();
      }
    });
    function paint() {
      b.disabled = n > aired;
      b.setAttribute('aria-pressed', String(seen.has(n)));
      b.setAttribute('aria-label', '第 ' + n + ' 集 · ' + (b.disabled ? '未播' : seen.has(n) ? '已看' : '未看'));
    }
    paint();
    buttons.push(b);
    grid.append(b);
  }
  mount(root, grid);
  return read;
}
