// 输入为各星级的票数，不处理综合评分或排名。
export function distribution(counts) {
  if (!counts || typeof counts !== 'object') {
    throw new TypeError('Expected a vote counts object');
  }
  const rows = [];
  let total = 0;
  for (let score = 1; score <= 10; score++) {
    if (!Object.hasOwn(counts, score)) continue;
    const count = counts[score];
    if (!Number.isSafeInteger(count) || count < 0) throw new RangeError('Invalid vote count');
    total += count;
    if (!Number.isSafeInteger(total)) throw new RangeError('Too many votes');
    rows.push({ score, count });
  }
  return rows.map(row => ({
    ...row,
    percent: total ? Math.round(row.count / total * 1000) / 10 : 0,
  }));
}

export function ratingChart(root, counts) {
  const rows = distribution(counts);
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new TypeError('Expected a DOM element');
  }
  const chart = document.createElement('div');
  chart.className = 'ka-chart';
  chart.setAttribute('role', 'list');
  chart.setAttribute('aria-label', '1 至 10 星评分分布');
  if (!rows.length) chart.textContent = '暂无评分';
  for (const { score, count, percent } of rows) {
    const row = document.createElement('div');
    row.setAttribute('role', 'listitem');
    const bar = document.createElement('span');
    bar.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('i');
    fill.style.width = percent + '%';
    bar.append(fill);
    row.append(score + '★', bar, count.toLocaleString('en-US') + ' 票 · ' + percent + '%');
    chart.append(row);
  }
  root.replaceChildren(chart);
}
