import { mountAnatomy, renderReadiness } from './anatomy.js';
import { acceptEvents, clearEntries, loadEntries, saveEntry } from './diary.js';
import { looksLikeReply, parseReply, pendingPrompt } from './exchange.js';
import { dailyNutrition } from './nutrition.js';
import { hoursSinceTraining, trackingDate } from './time.js';
import { renderDiary, renderNutrition } from './view.js';

const anatomy = document.querySelector('#anatomy');
const note = document.querySelector('#note');
const replyHint = document.querySelector('#reply-hint');
const save = document.querySelector('#save');
const copy = document.querySelector('#copy-pending');
const importButton = document.querySelector('#import');
const transfer = document.querySelector('#transfer');
const transferText = document.querySelector('#transfer-text');
const transferError = document.querySelector('#transfer-error');
const apply = document.querySelector('#apply');
const clearDiary = document.querySelector('#clear-diary');
const clearDialog = document.querySelector('#clear-dialog');
const clearError = document.querySelector('#clear-error');
const cancelClear = document.querySelector('#cancel-clear');
const confirmClear = document.querySelector('#confirm-clear');
const status = document.querySelector('#status');
const headingDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'short', day: 'numeric', month: 'short',
});
let entries = [];
let timer;
let busy = false;

function refreshDashboard() {
  const now = Date.now();
  const day = trackingDate(now);
  document.querySelector('#date').textContent = headingDate.format(new Date(day));
  renderReadiness(anatomy, hoursSinceTraining(entries, now));
  renderNutrition(dailyNutrition(entries, day));
}

export function setEntries(loaded) {
  entries = loaded;
  updateButtons();
  renderDiary(entries);
  refreshDashboard();
}

function updateButtons() {
  const reply = looksLikeReply(note.value);
  replyHint.hidden = !reply;
  save.disabled = busy || !note.value.trim() || reply;
  copy.disabled = busy || !entries.some(entry => entry.events === null);
  importButton.disabled = busy || (!entries.length && !reply);
  apply.disabled = busy;
  clearDiary.disabled = busy || !entries.length;
  cancelClear.disabled = busy;
  confirmClear.disabled = busy;
}

function setBusy(value) {
  busy = value;
  updateButtons();
}

note.addEventListener('input', () => {
  status.textContent = '';
  updateButtons();
});
document.querySelector('#diary').addEventListener('submit', async event => {
  event.preventDefault();
  const text = note.value;
  if (busy || !text.trim() || looksLikeReply(text)) return;
  setBusy(true);
  status.textContent = 'Saving…';
  let loaded;
  try {
    loaded = await saveEntry(text);
    if (note.value === text) note.value = '';
  } catch {
    status.textContent = 'Could not save this note. Check browser storage and try again.';
    return;
  } finally {
    setBusy(false);
  }
  status.textContent = 'Saved on this device.';
  setEntries(loaded);
});

function showTransfer(prompt = '') {
  document.querySelector('#transfer-label').textContent = prompt
    ? 'Copy this prompt into your chat' : 'Paste the JSON reply';
  document.querySelector('#close-transfer').textContent = prompt ? 'Done' : 'Cancel';
  transferText.readOnly = Boolean(prompt);
  apply.hidden = Boolean(prompt);
  transferText.value = prompt;
  transferError.textContent = '';
  transfer.showModal();
  transferText.select();
  transferText.scrollTop = 0;
}

transfer.addEventListener('close', () => { transferText.value = ''; });
copy.addEventListener('click', async () => {
  setBusy(true);
  status.textContent = '';
  try {
    // Another tab may already have imported some of these notes.
    setEntries(await loadEntries());
    const prompt = pendingPrompt(entries);
    if (!prompt) {
      status.textContent = 'No pending notes.';
      return;
    }
    try {
      await navigator.clipboard.writeText(prompt);
      status.textContent = 'Copied. Paste into your chat, then copy the reply and tap Import.';
    } catch {
      showTransfer(prompt);
    }
  } catch {
    status.textContent = 'Could not load notes. Check browser storage and try again.';
  } finally {
    setBusy(false);
  }
});

async function readClipboard() {
  try {
    return await navigator.clipboard.readText();
  } catch {
    return '';
  }
}

async function importReply() {
  const draft = note.value;
  const fromNote = !transfer.open && looksLikeReply(draft);
  setBusy(true);
  status.textContent = '';
  transferError.textContent = '';
  try {
    const text = transfer.open ? transferText.value : fromNote ? draft : await readClipboard();
    if (!text.trim() && !transfer.open) {
      showTransfer();
      return;
    }
    let items;
    try {
      items = parseReply(text);
    } catch (error) {
      if (fromNote) {
        status.textContent = error.message;
        return;
      }
      if (!transfer.open) showTransfer();
      transferError.textContent = error.message;
      return;
    }
    const { entries: loaded, accepted } = await acceptEvents(items);
    if (accepted > 0 && note.value === draft) note.value = '';
    if (transfer.open) transfer.close();
    setEntries(loaded);
    const skipped = items.length - accepted;
    status.textContent = `Imported ${accepted} ${accepted === 1 ? 'note' : 'notes'}.`
      + (skipped ? ` Skipped ${skipped} (already imported or unknown).` : '');
  } catch {
    const message = transfer.open ? transferError : status;
    message.textContent = 'Could not import. Check browser storage and try again.';
  } finally {
    setBusy(false);
  }
}

importButton.addEventListener('click', importReply);
transfer.querySelector('form').addEventListener('submit', event => {
  if (event.submitter !== apply) return;
  event.preventDefault();
  importReply();
});

clearDiary.addEventListener('click', () => {
  clearError.textContent = '';
  clearDialog.showModal();
});

clearDialog.addEventListener('cancel', event => {
  if (busy) event.preventDefault();
});

confirmClear.addEventListener('click', async () => {
  if (!clearDialog.open || busy) return;
  setBusy(true);
  clearError.textContent = '';
  let loaded;
  try {
    loaded = await clearEntries();
  } catch {
    clearError.textContent = 'Could not clear the diary. Check browser storage and try again.';
  } finally {
    setBusy(false);
  }
  if (!loaded) {
    cancelClear.focus();
    return;
  }
  clearDialog.close();
  setEntries(loaded);
  status.textContent = 'Diary data cleared.';
});

function tick() {
  clearTimeout(timer);
  if (document.hidden) return;
  timer = setTimeout(tick, 60_000 - Date.now() % 60_000);
  refreshDashboard();
}

mountAnatomy(anatomy);
renderDiary(entries);
updateButtons();
loadEntries().then(setEntries, () => {
  status.textContent = 'Could not load notes. Check browser storage and reload.';
});
tick();
document.addEventListener('visibilitychange', tick);
document.addEventListener('resume', tick);
window.addEventListener('pageshow', event => {
  if (event.persisted) tick();
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => {
    console.warn('Could not register the offline dashboard.', error);
  });
}
