import { DAY_START_HOUR, RECOVERY_HOURS, TIME_ZONE } from './config.js';

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', hourCycle: 'h23',
});

// Return a calendar key (YYYY-MM-DD) for either an event timestamp or the current instant.
export function trackingDate(instant = Date.now()) {
  const parts = clock.formatToParts(new Date(instant));
  const { year, month, day, hour } = Object.fromEntries(parts.map(p => [p.type, p.value]));
  const date = `${year.padStart(4, '0')}-${month}-${day}`;
  if (Number(hour) >= DAY_START_HOUR) return date;

  // Step back a calendar date. Subtracting elapsed hours fails on clock change days.
  const previous = new Date(date);
  previous.setUTCDate(previous.getUTCDate() - 1);
  return previous.toISOString().slice(0, 10);
}

export function hoursSinceTraining(entries, now = Date.now()) {
  const hours = new Map();
  for (const entry of entries) {
    for (const event of entry.events ?? []) {
      if (event.type !== 'exercise') continue;
      const age = (now - Date.parse(event.occurredAt)) / 3_600_000;
      if (age < 0 || age >= RECOVERY_HOURS) continue;
      for (const muscle of event.muscles) {
        if (age < (hours.get(muscle) ?? Infinity)) hours.set(muscle, age);
      }
    }
  }
  return hours;
}
