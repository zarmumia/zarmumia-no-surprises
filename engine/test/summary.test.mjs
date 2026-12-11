import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSummary } from '../src/summary.mjs';

const base = (items = [], extra = {}) => ({
  cash: { total: 20000, asOf: '2026-12-10' }, runway: 6, weeklyOut: 3000,
  sources: [], exceptions: { items, allClear: [{ area: 'inquiries', text: 'No inquiry is waiting for an answer' }] }, ...extra,
});
const item = (i) => ({ area: 'money', severity: 'medium', title: `Thing ${i}`, detail: 'd', nextStep: `Step ${i}`, asOf: null });

test('8 exceptions -> the same top 3 as the page, urgent first, and "5 more on the page"', () => {
  const items = Array.from({ length: 8 }, (_, i) => item(i + 1));
  items[6] = { ...items[6], area: 'inquiries', severity: 'high' };
  const s = renderSummary(base(items), { language: 'en', currency: 'ILS' }, '2026-12-11', 'https://claude.ai/x');
  assert.match(s, /Thing 7[\s\S]*Thing 1[\s\S]*Thing 2/);
  assert.doesNotMatch(s, /Thing 3/);
  assert.match(s, /and 5 more on the page/);
  assert.match(s, /https:\/\/claude\.ai\/x/);
  assert.ok(s.split('\n').length <= 12);
});

test('no exceptions -> all-clear line', () => {
  const s = renderSummary(base(), { language: 'en', currency: 'ILS' }, '2026-12-11');
  assert.match(s, /Nothing needs you today/);
  assert.ok(s.split('\n').length <= 12);
});

test('stale sources get one line, not five', () => {
  const src = [{ source: 'bank', status: 'stale', ageDays: 13 }, { source: 'crm', status: 'missing' }];
  const items = [item(1), { ...item(2), area: 'sources' }, { ...item(3), area: 'sources' }];
  const s = renderSummary(base(items, { sources: src }), { language: 'en', currency: 'ILS' }, '2026-12-11');
  assert.match(s, /Out of date: Bank, CRM/);
  assert.doesNotMatch(s, /Thing 2/);
});

test('Hebrew summary, no cash', () => {
  const s = renderSummary(base([], { cash: { total: null, asOf: null }, runway: null }), { language: 'he', currency: 'ILS' }, '2026-12-11');
  assert.match(s, /בוקר טוב/);
  assert.doesNotMatch(s, /null|undefined|NaN/);
});

test('old sources and unreadable ones are told apart', () => {
  const s = renderSummary(base([], { sources: [{ source: 'card', status: 'stale' }, { source: 'transactions', status: 'error' }] }), { language: 'en', currency: 'ILS' }, '2026-12-11', 'u');
  assert.match(s, /Out of date: Credit card\. Could not be read: Transactions\./);
});

test('M2: skipped records are not "could not be read"', () => {
  const s = renderSummary(base([], { sources: [{ source: 'transactions', status: 'error', note: 'רשומה אחת לא נקראה ודולגה', skipped: 1 }] }), { language: 'he', currency: 'ILS' }, '2026-12-11', 'u');
  assert.doesNotMatch(s, /לא הצלחנו לקרוא/);
  assert.match(s, /רשומה אחת לא נקראה ודולגה/);
});

test('M1: summary uses the same cash date as the page', () => {
  const s = renderSummary(base([], { cashAsOf: '2026-11-20' }), { language: 'en', currency: 'ILS' }, '2026-12-11', 'u');
  assert.match(s, /20 Nov 2026/);
});
