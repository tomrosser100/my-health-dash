import { DAILY_TARGETS } from './config.js';
import { trackingDate } from './time.js';

const nutrients = Object.keys(DAILY_TARGETS);

export function dailyNutrition(entries, day) {
  const totals = Object.fromEntries(nutrients.map(key => [key, 0]));
  for (const entry of entries) {
    for (const event of entry.events ?? []) {
      if (event.type !== 'food' || trackingDate(event.occurredAt) !== day) continue;
      for (const key of nutrients) totals[key] += event[key];
    }
  }
  return totals;
}
