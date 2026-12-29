import { looksLikeReply } from './exchange.js';

function openDiary() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('my-health-dash', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('entries', { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Check pending IDs and write in one transaction, even across tabs.
// Only return the updated list after all writes have committed.
async function accessEntries(change) {
  const db = await openDiary();
  const transaction = db.transaction('entries', change ? 'readwrite' : 'readonly');
  db.close();
  return new Promise((resolve, reject) => {
    const store = transaction.objectStore('entries');
    const request = store.getAll();
    let result;
    request.onsuccess = () => {
      const entries = request.result;
      result = change ? change(store, entries) : entries;
    };
    transaction.oncomplete = () => resolve(result);
    transaction.onabort = () => reject(transaction.error);
  });
}

export function loadEntries() {
  return accessEntries();
}

export function clearEntries() {
  return accessEntries(store => {
    store.clear();
    return [];
  });
}

export async function saveEntry(text) {
  text = text.trim();
  if (!text) throw new Error('Empty diary note');
  if (looksLikeReply(text)) throw new Error('Cannot save a JSON reply as a diary note.');
  const entry = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    text,
    events: null,
  };
  return accessEntries((store, entries) => {
    store.add(entry);
    entries.push(entry);
    return entries;
  });
}

export function acceptEvents(validatedItems) {
  return accessEntries((store, entries) => {
    const byId = new Map(entries.map(entry => [entry.id, entry]));
    let accepted = 0;
    for (const { id, events } of validatedItems) {
      const entry = byId.get(id);
      if (entry?.events !== null) continue;
      entry.events = events;
      store.put(entry);
      accepted++;
    }
    return { entries, accepted };
  });
}
