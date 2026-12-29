import assert from 'node:assert/strict';
import test from 'node:test';
import { DAILY_TARGETS, MUSCLES } from '../app/config.js';

test('each muscle has a unique identifier usable in SVG and JSON', () => {
  assert.equal(new Set(MUSCLES).size, MUSCLES.length);
  for (const muscle of MUSCLES) assert.match(muscle, /^[a-z]+(_[a-z]+)*$/);
});

test('all daily targets are valid denominators for progress bars', () => {
  for (const target of Object.values(DAILY_TARGETS)) {
    assert.ok(Number.isFinite(target) && target > 0);
  }
});
