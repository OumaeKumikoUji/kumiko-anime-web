import { button, day, el, mount } from './dom.mjs';

const DAY = 86400000;
const iso = time => new Date(time).toISOString().slice(0, 10);

export function weekOf(date, events = []) {
  if (!Array.isArray(events)) throw new TypeError('Expected an array of events');
  const time = day(date);
  const monday = time - (new Date(time).getUTCDay() + 6) % 7 * DAY;
  const days = Array.from({ length: 7 }, (_, i) => ({ date: iso(monday + i * DAY), events: [] }));
  for (const event of events) {
    if (!event || typeof event !== 'object') throw new TypeError('Expected an event object');
    if (typeof event.title !== 'string' || !event.title.trim()) {
      throw new TypeError('Expected a non-empty title');
    }
    const index = (day(event.date) - monday) / DAY;
    if (typeof event.time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time)) {
      throw new RangeError('Expected HH:mm');
    }
    if (index >= 0 && index < 7) {
      days[index].events.push(event);
    }
  }
  for (const d of days) {
    d.events.sort((a, b) => a.time.localeCompare(b.time) || (a.title < b.title ? -1 : a.title > b.title ? 1 : 0));
  }
  return days;
}

export function airingCalendar(root, { date, events = [], onSelect } = {}) {
  const initialDate = date;
  // Validate upfront before touching DOM.
  weekOf(initialDate, events);
  let currentDate = initialDate;

  function render(next, focusTarget) {
    const days = weekOf(next, events);
    currentDate = next;
    const crossYear = days[0].date.slice(0, 4) !== days[6].date.slice(0, 4);

    const nav = el('div', null, { className: 'ka-row ka-cal-nav' });
    const shift = delta => render(iso(day(next) + delta * DAY), delta < 0 ? 'prev' : 'next');
    const prev = button('上一周', () => shift(-7));
    const after = button('下一周', () => shift(7));
    const title = el('strong', days[0].date + ' — ' + days[6].date, { className: 'ka-cal-range' });
    nav.append(prev, title, after);

    if (next !== initialDate) {
      const reset = button('回到本周', () => render(initialDate, 'reset'));
      nav.append(reset);
    }

    const list = el('div', null, { className: 'ka-cal-list' });
    list.setAttribute('role', 'region');
    list.setAttribute('aria-label', '周放送日历');

    for (const [i, d] of days.entries()) {
      const row = el('div', null, { className: 'ka-row' });
      if (d.date === initialDate) {
        row.classList.add('ka-cal-today');
        row.setAttribute('aria-current', 'date');
      }
      const dateText = crossYear && d.date.slice(5) === '01-01' ? d.date : d.date.slice(5);
      row.append(el('strong', '周' + '一二三四五六日'[i] + ' ' + dateText, { className: 'ka-cal-day' }));
      if (!d.events.length) {
        row.append(el('span', '—', { className: 'ka-muted' }));
      }
      for (const e of d.events) {
        const text = e.time + ' ' + e.title.trim();
        row.append(onSelect ? button(text, () => onSelect(e)) : el('span', text, { className: 'ka-cal-item' }));
      }
      list.append(row);
    }

    mount(root, nav, list);
    if (focusTarget === 'prev') prev.focus();
    else if (focusTarget === 'next') after.focus();
  }

  render(initialDate);
  return {
    get date() { return currentDate; },
    go(nextDate) { render(nextDate); },
  };
}
