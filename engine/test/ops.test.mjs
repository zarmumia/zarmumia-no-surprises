import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as o from '../src/ops.mjs';

const today = '2026-12-11';

test('deadlinesAhead: 30 days included, 31 excluded, auto-renew gets decideBy', () => {
  const r = o.deadlinesAhead([
    { id: 'a', title: 'Insurance', kind: 'insurance', due: '2027-01-10', autoRenews: true },
    { id: 'b', title: 'License', kind: 'license', due: '2027-01-11' },
    { id: 'c', title: 'VAT', kind: 'tax', due: '2026-12-15' },
    { id: 'd', title: 'Old', kind: 'tax', due: '2026-11-01' }, // over 30 days late
  ], today);
  assert.deepEqual(r.map((x) => x.id), ['c', 'a']);
  assert.equal(r[1].decideBy, '2026-12-27');
  assert.equal(r[0].decideBy, undefined);
});

test('unansweredInquiries: 25h unanswered listed, answered not', () => {
  const r = o.unansweredInquiries([
    { id: '1', from: 'A', channel: 'mail', received_at: '2026-12-10T08:00:00Z' },
    { id: '2', from: 'B', channel: 'mail', received_at: '2026-12-10T08:00:00Z', answered_at: '2026-12-10T09:00:00Z' },
    { id: '3', from: 'C', channel: 'mail', received_at: '2026-12-11T08:00:00Z' },
  ], '2026-12-11T09:00:00Z');
  assert.equal(r.length, 1);
  assert.equal(r[0].inquiry.id, '1');
  assert.equal(r[0].hoursWaiting, 25);
});

test('employees: stuck, needs owner, missing reports', () => {
  const reports = [
    { employee: 'Dana', week: '2026-W50', closed: ['x'], stuck: ['Supplier late'], needsOwner: ['Sign quote'] },
    { employee: 'Avi', week: '2026-W49', closed: [], stuck: ['old'], needsOwner: [] },
  ];
  assert.deepEqual(o.employeeStuck(reports, '2026-W50'), [{ employee: 'Dana', item: 'Supplier late' }]);
  assert.deepEqual(o.employeeNeedsOwner(reports, '2026-W50'), [{ employee: 'Dana', item: 'Sign quote' }]);
  assert.deepEqual(o.missingReports(reports, ['Dana', 'Avi'], '2026-W50'), ['Avi']);
});

test('inventoryAlerts', () => {
  const r = o.inventoryAlerts([
    { sku: '1', name: 'A', onHand: 3, sold28d: 20 },
    { sku: '2', name: 'B', onHand: 10, sold28d: 0 },
    { sku: '3', name: 'C', onHand: 4, sold28d: 1, reorderPoint: 5 },
    { sku: '4', name: 'D', onHand: 50, sold28d: 20 },
    { sku: '5', name: 'E', onHand: 0, sold28d: 0 },
  ]);
  assert.deepEqual(r.runningOut.map((x) => x.sku), ['1', '3']);
  assert.deepEqual(r.deadStock.map((x) => x.sku), ['2']);
});

test('reviews to answer, newest first, and 90-day average', () => {
  const reviews = [
    { id: 'a', platform: 'Google', rating: 2, date: '2026-12-01', replied: false },
    { id: 'b', platform: 'Google', rating: 5, date: '2026-12-05', replied: false },
    { id: 'c', platform: 'Google', rating: 4, date: '2026-11-01', replied: true },
    { id: 'd', platform: 'Google', rating: 1, date: '2026-01-01', replied: false },
  ];
  assert.deepEqual(o.reviewsToAnswer(reviews).map((x) => x.id), ['b', 'a', 'd']);
  assert.equal(o.averageRating(reviews, today), 3.7);
  assert.equal(o.averageRating([], today), null);
});
