import { test } from 'node:test';
import assert from 'node:assert/strict';
import { completeness, freshness } from '../src/quality.mjs';

test('completeness: where and at whom', () => {
  const deals = [
    { id: 1, owner: 'Dana', expected_fee: 100 }, { id: 2, owner: 'Dana' },
    { id: 3, owner: 'Avi', expected_fee: 5 }, { id: 4, owner: 'Avi', expected_fee: 0 },
  ];
  const r = completeness(deals, ['expected_fee']);
  assert.equal(r.pct, 75);
  assert.deepEqual(r.missing, [{ field: 'expected_fee', count: 1, byOwner: { Dana: 1 } }]);
  assert.deepEqual(completeness([], ['x']), { pct: null, missing: [] });
});

test('marks stale sources', () => {
  const r = freshness([
    { source: 'transactions', lastUpdated: '2026-11-28', status: 'ok' },
    { source: 'sheet', lastUpdated: '2026-11-28', status: 'ok' },
    { source: 'calendar', lastUpdated: '2026-12-01', status: 'ok' },
    { source: 'crm', lastUpdated: null, status: 'ok' },
    { source: 'reviews', lastUpdated: '2026-12-10', status: 'error', note: 'login' },
  ], '2026-12-11');
  assert.deepEqual(r.map((s) => s.status), ['stale', 'ok', 'stale', 'missing', 'error']);
  assert.equal(r[0].ageDays, 13);
});
