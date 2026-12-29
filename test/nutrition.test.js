import assert from 'node:assert/strict';
import test from 'node:test';
import { dailyNutrition } from '../app/nutrition.js';
import { formatTotal } from '../app/view.js';

const meal = { type: 'food', kcal: 750.25, protein: 38.125, carbs: 95, fat: 24, fibre: 6.5 };

test('meal order does not change the displayed rounding of 32.95 g', () => {
  assert.equal(formatTotal(24 + 0.4 + 1.95 + 6.6), '33');
  assert.equal(formatTotal(6.6 + 1.95 + 0.4 + 24), '33');
  assert.equal(formatTotal(32.949), '32.9');
});

test('only processed food contributes, with no rounding or capping before display', () => {
  const occurredAt = '2026-01-07T12:00:00.000Z';
  const entries = [
    { text: '500 kcal', events: null },
    { events: [{ type: 'exercise', occurredAt, muscles: ['chest'] }] },
  ];
  assert.deepEqual(dailyNutrition(entries, '2026-01-07'), {
    kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0,
  });

  entries.push(
    { events: [{ ...meal, occurredAt }, { ...meal, occurredAt, fibre: 0 }] },
    { events: [{ ...meal, occurredAt: '2026-01-07T18:00:00.000Z' }] },
  );
  assert.deepEqual(dailyNutrition(entries, '2026-01-07'), {
    kcal: 2250.75, protein: 114.375, carbs: 285, fat: 72, fibre: 13,
  });
});

test('a late note splits by meal time across 04:00 London on the spring clock change', () => {
  const entries = [{
    createdAt: '2026-03-30T12:00:00.000Z',
    events: [
      { ...meal, occurredAt: '2026-03-29T02:59:59.999Z' },
      { ...meal, occurredAt: '2026-03-29T03:00:00.000Z', kcal: 800 },
    ],
  }];
  assert.equal(dailyNutrition(entries, '2026-03-28').kcal, 750.25);
  assert.equal(dailyNutrition(entries, '2026-03-29').kcal, 800);
  assert.equal(dailyNutrition(entries, '2026-03-30').kcal, 0);
});
