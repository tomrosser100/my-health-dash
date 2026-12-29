import { DAILY_TARGETS, TIME_ZONE } from './config.js';

const labels = {
  kcal: 'Calories',
  protein: 'Protein',
  carbs: 'Carbs',
  fat: 'Fat',
  fibre: 'Fibre',
};
const number = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });
const timestamp = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
});

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

export function formatTotal(value) {
  // Summing meals in storage order can leave 32.95 just below the rounding boundary.
  return number.format(value.toPrecision(15));
}

export function renderNutrition(totals = {}) {
  const rows = Object.entries(DAILY_TARGETS).map(([key, target]) => {
    const current = totals[key] ?? 0;
    const row = document.createElement('div');
    const bar = document.createElement('progress');
    bar.max = target;
    bar.value = Math.min(current, target);
    bar.setAttribute('aria-hidden', 'true');
    row.append(
      element('span', labels[key]), bar,
      element('strong', formatTotal(current)),
      element('span', '/'),
      element('span', number.format(target)),
      element('span', key === 'kcal' ? 'kcal' : 'g'),
    );
    return row;
  });
  document.querySelector('#nutrition').replaceChildren(...rows);
}

export function renderDiary(entries) {
  const pending = entries.filter(entry => entry.events === null).length;
  document.querySelector('#pending').textContent = `${pending} pending`;
  document.querySelector('#empty').hidden = entries.length > 0;

  const recent = entries.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const notes = recent.map(({ createdAt, events, text }) => {
    const item = document.createElement('li');
    const meta = document.createElement('div');
    const time = element('time', timestamp.format(new Date(createdAt)));
    time.dateTime = createdAt;
    meta.append(time, element('span', events === null ? 'Pending' : 'Imported'));
    item.append(meta, element('p', text));
    return item;
  });
  document.querySelector('#notes').replaceChildren(...notes);
}
