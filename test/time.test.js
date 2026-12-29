import assert from 'node:assert/strict';
import test from 'node:test';
import { hoursSinceTraining, trackingDate } from '../app/time.js';

test('tracking days start at 04:00 London time, including on clock change days', () => {
  for (const [start, previous] of [
    ['2026-01-01T04:00:00Z', '2025-12-31'],
    ['2024-03-01T04:00:00Z', '2024-02-29'],
    ['2026-03-29T03:00:00Z', '2026-03-28'],
    ['2026-07-01T03:00:00Z', '2026-06-30'],
    ['2026-10-25T04:00:00Z', '2026-10-24'],
  ]) {
    assert.equal(trackingDate(Date.parse(start) - 1), previous);
    assert.equal(trackingDate(start), start.slice(0, 10));
  }
  assert.equal(trackingDate('2026-06-30T23:00:00Z'), '2026-06-30');
  assert.equal(trackingDate('2026-10-25T00:30:00Z'), '2026-10-24');
  assert.equal(trackingDate('2026-10-25T01:30:00Z'), '2026-10-24');
});

const exercise = (occurredAt, ...muscles) => ({ type: 'exercise', occurredAt, muscles });

test('each muscle uses the latest exercise time regardless of note or import order', () => {
  const now = '2026-08-01T12:00:00.000Z';
  const entries = [
    { createdAt: now, events: null },
    { createdAt: now, events: [
      exercise('2026-08-01T11:30:00.000Z', 'chest', 'shoulders'),
      { type: 'food', occurredAt: now },
      exercise(now, 'shoulders'),
    ] },
    { createdAt: now, events: [
      exercise('2026-07-30T12:00:00.000Z', 'chest', 'biceps'),
      exercise('2026-07-28T12:00:00.000Z', 'calves'),
      exercise('2026-08-01T13:00:00.000Z', 'biceps'),
    ] },
  ];
  const expected = new Map([['chest', 0.5], ['shoulders', 0], ['biceps', 48]]);
  assert.deepEqual(hoursSinceTraining(entries, Date.parse(now)), expected);
  assert.deepEqual(hoursSinceTraining(entries.reverse(), Date.parse(now)), expected);
});

test('recovery lasts exactly 72 elapsed hours across both London clock changes', () => {
  for (const start of ['2026-03-28T04:00:00Z', '2026-10-24T03:00:00Z']) {
    const entries = [{ events: [exercise(start, 'abs')] }];
    const finish = Date.parse(start) + 72 * 3_600_000;
    assert.equal(hoursSinceTraining(entries, finish - 1).has('abs'), true);
    assert.equal(hoursSinceTraining(entries, finish).has('abs'), false);
  }
});
