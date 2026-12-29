import { mountAnatomy, renderReadiness } from './anatomy.js';
import { loadEntries, saveEntry } from './diary.js';
import { dailyNutrition } from './nutrition.js';
import { hoursSinceTraining, trackingDate } from './time.js';
import { renderDiary, renderNutrition } from './view.js';

const anatomy = document.querySelector('#anatomy');
const note = document.querySelector('#note');
const save = document.querySelector('#save');
const status = document.querySelector('#status');
const headingDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'short', day: 'numeric', month: 'short',
});
let entries = [];
let timer;
let saving = false;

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

function updateSaveButton() {
  save.disabled = saving || !note.value.trim();
}

note.addEventListener('input', updateSaveButton);
document.querySelector('#diary').addEventListener('submit', async event => {
  event.preventDefault();
  const text = note.value;
  if (saving || !text.trim()) return;
  saving = true;
  updateSaveButton();
  status.textContent = 'Saving…';
  let loaded;
  try {
    loaded = await saveEntry(text);
    if (note.value === text) note.value = '';
  } catch {
    status.textContent = 'Could not save this note. Check browser storage and try again.';
    return;
  } finally {
    saving = false;
    updateSaveButton();
  }
  status.textContent = 'Saved on this device.';
  setEntries(loaded);
});

function tick() {
  clearTimeout(timer);
  if (document.hidden) return;
  timer = setTimeout(tick, 60_000 - Date.now() % 60_000);
  refreshDashboard();
}

mountAnatomy(anatomy);
renderDiary(entries);
updateSaveButton();
loadEntries().then(setEntries, () => {
  status.textContent = 'Could not load notes. Check browser storage and reload.';
});
tick();
document.addEventListener('visibilitychange', tick);
document.addEventListener('resume', tick);
window.addEventListener('pageshow', event => {
  if (event.persisted) tick();
});
