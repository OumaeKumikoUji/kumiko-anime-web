export function assertElement(root) {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new TypeError('Expected a DOM element');
  }
}

export function el(tag, text, props = {}) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = String(text);
  return Object.assign(node, props);
}

export function button(text, onclick) {
  return el('button', text, { type: 'button', onclick });
}

export function mount(root, ...nodes) {
  assertElement(root);
  root.classList.add('ka-panel');
  root.replaceChildren(...nodes);
}

export function day(value) {
  if (typeof value !== 'string' || !/^[1-9]\d{3}-\d\d-\d\d$/.test(value)) {
    throw new RangeError('Expected a calendar date YYYY-MM-DD');
  }
  const time = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) {
    throw new RangeError('Expected a calendar date YYYY-MM-DD');
  }
  return time;
}

export function svg(tag, attrs = {}, text) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value != null) node.setAttribute(key, String(value));
  }
  if (text != null) node.textContent = String(text);
  return node;
}

export function escapeXml(value) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function plot(root, label, points, { line = false, xTicks = [], onSelect } = {}) {
  assertElement(root);
  if (!points.length) {
    return mount(root, el('p', '暂无数据', { className: 'ka-empty' }));
  }
  const chart = svg('svg', { viewBox: '0 0 640 318', role: 'group', 'aria-label': label });
  const output = el('output', points[0].label, { className: 'ka-output' });
  output.setAttribute('aria-live', 'polite');

  for (let score = 0; score <= 10; score += 2) {
    const y = 264 - score * 23;
    chart.append(
      svg('path', { d: 'M46 ' + y + ' H614', stroke: 'currentColor', opacity: 0.14 }),
      svg('text', { x: 38, y: y + 4, 'text-anchor': 'end', 'font-size': 12 }, score),
    );
  }

  for (const tick of xTicks) {
    chart.append(
      svg('text', { x: tick.x, y: 284, 'text-anchor': tick.anchor ?? 'middle', 'font-size': 11, opacity: 0.72 }, tick.text),
    );
  }

  if (line && points.length > 1) {
    chart.append(svg('polyline', {
      points: points.map(p => p.x + ',' + p.y).join(' '),
      stroke: 'var(--ink)',
      'stroke-width': 2.2,
      'stroke-linejoin': 'round',
      'stroke-linecap': 'round',
      fill: 'none',
    }));
  }

  chart.append(svg('text', { x: 330, y: 308, 'text-anchor': 'middle', 'font-size': 12, opacity: 0.8 }, label));

  const dots = [];
  function activate(index, notify = false) {
    dots.forEach((d, i) => d.setAttribute('data-active', i === index ? 'true' : 'false'));
    output.textContent = points[index].label;
    if (notify) onSelect?.(points[index]);
  }

  points.forEach((p, idx) => {
    const dot = svg('circle', {
      cx: p.x,
      cy: p.y,
      r: p.r,
      fill: p.color,
      'fill-opacity': 0.86,
      tabindex: 0,
      role: 'button',
      'aria-label': p.label,
      'data-active': idx === 0 ? 'true' : 'false',
    });
    dot.append(svg('title', {}, p.label));
    dot.addEventListener('pointerenter', () => activate(idx, false));
    dot.addEventListener('focus', () => activate(idx, false));
    dot.addEventListener('click', () => activate(idx, true));
    dot.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activate(idx, true);
        return;
      }
      const next = {
        ArrowRight: Math.min(dots.length - 1, idx + 1),
        ArrowLeft: Math.max(0, idx - 1),
        Home: 0,
        End: dots.length - 1,
      }[event.key];
      if (next != null) {
        event.preventDefault();
        dots[next].focus();
      }
    });
    dots.push(dot);
    chart.append(dot);
  });

  mount(root, chart, output);
}
