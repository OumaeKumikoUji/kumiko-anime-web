import { button, el, mount } from './dom.mjs';

export function ratingRing(root, score, votes) {
  if (!Number.isFinite(score) || score < 0 || score > 10 || !Number.isSafeInteger(votes) || votes < 0) {
    throw new RangeError('Invalid score or votes');
  }
  const ring = el('strong', score.toFixed(1), { className: 'ka-ring' });
  ring.setAttribute('role', 'img');
  ring.setAttribute('aria-label', '评分 ' + score.toFixed(1) + ' / 10');
  ring.style.setProperty('--progress', (score * 10) + '%');
  ring.style.setProperty('--tone', 'hsl(' + Math.round(score * 15) + ' 65% 42%)');
  mount(root, ring, el('span', votes.toLocaleString('en-US') + ' 人评分'));
}

export function collectionPill(root, { state = '', edit, clear } = {}) {
  const label = typeof state === 'string' ? state.trim() : '';
  const group = el('div', null, { className: 'ka-pill' });
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', '收藏状态');
  const main = button(label ? '♥ ' + label : '收藏', () => edit?.());
  main.setAttribute('aria-pressed', String(Boolean(label)));
  group.append(main);
  if (label && typeof clear === 'function') {
    const x = button('×', () => clear());
    x.setAttribute('aria-label', '取消收藏');
    group.append(x);
  }
  mount(root, group);
}
