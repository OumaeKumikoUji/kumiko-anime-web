let serial = 0;

export function yearPicker(root, { min, max, value = max, onChange = () => {} } = {}) {
  if (![min, max, value].every(Number.isSafeInteger) ||
      min > value || value > max || max - min > 999) {
    throw new RangeError('Expected 1–1000 years and an initial year in range');
  }
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new TypeError('Expected a DOM element');
  }
  const wheel = document.createElement('div');
  const prefix = 'ka-year-' + (++serial) + '-';
  wheel.className = 'ka-wheel';
  wheel.tabIndex = 0;
  wheel.setAttribute('role', 'listbox');
  wheel.setAttribute('aria-label', '选择年份');
  const options = Array.from({ length: max - min + 1 }, (_, i) => {
    const option = document.createElement('div');
    option.id = prefix + i;
    option.textContent = (max - i) + '年';
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', 'false');
    option.addEventListener('click', () => {
      wheel.focus({ preventScroll: true });
      select(i);
    });
    wheel.append(option);
    return option;
  });
  root.replaceChildren(wheel);
  let index = -1;
  let timer;
  function select(i, scroll = true) {
    clearTimeout(timer);
    const next = Math.max(0, Math.min(options.length - 1, i));
    if (scroll) wheel.scrollTop = next * 36;
    if (next === index) return;
    const initial = index === -1;
    options[index]?.setAttribute('aria-selected', 'false');
    index = next;
    options[index].setAttribute('aria-selected', 'true');
    wheel.setAttribute('aria-activedescendant', options[index].id);
    if (!initial) onChange(max - index);
  }
  wheel.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => select(Math.round(wheel.scrollTop / 36), false), 120);
  });
  wheel.addEventListener('wheel', event => {
    if (event.ctrlKey || !event.deltaY) return;
    event.preventDefault();
    select(index + Math.sign(event.deltaY));
  }, { passive: false });
  wheel.addEventListener('keydown', event => {
    const keys = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      PageDown: index + 5,
      PageUp: index - 5,
      Home: 0,
      End: options.length - 1,
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    select(keys[event.key]);
  });
  select(max - value);
  return { get value() { return max - index; }, destroy() { clearTimeout(timer); wheel.remove(); } };
}
