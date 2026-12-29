import { mountAnatomy, renderReadiness } from './anatomy.js';
import { dailyNutrition } from './nutrition.js';
import { hoursSinceTraining, trackingDate } from './time.js';
import { renderDiary, renderNutrition } from './view.js';

const anatomy = document.querySelector('#anatomy');
const headingDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'short', day: 'numeric', month: 'short',
});
let entries = [];
let timer;

function refreshDashboard() {
  const now = Date.now();
  const day = trackingDate(now);
  document.querySelector('#date').textContent = headingDate.format(new Date(day));
  renderReadiness(anatomy, hoursSinceTraining(entries, now));
  renderNutrition(dailyNutrition(entries, day));
}

export function setEntries(loaded) {
  entries = loaded;
  renderDiary(entries);
  refreshDashboard();
}

function tick() {
  clearTimeout(timer);
  if (document.hidden) return;
  timer = setTimeout(tick, 60_000 - Date.now() % 60_000);
  refreshDashboard();
}

mountAnatomy(anatomy);
renderDiary(entries);
tick();
document.addEventListener('visibilitychange', tick);
document.addEventListener('resume', tick);
window.addEventListener('pageshow', event => {
  if (event.persisted) tick();
});
