import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fmtMoney, weekLabel } from '../src/i18n.mjs';

test('Hebrew negative money keeps the minus with the number', () => {
  const s = fmtMoney(-450, { language: 'he', currency: 'ILS' });
  assert.equal(s[0], '⁦');
  assert.equal(s.at(-1), '⁩');
  assert.match(s, /-450/);
});

test('week label is dates, not W50', () => {
  assert.equal(weekLabel('2026-W50', { language: 'he' }), '\u20667/12–13/12\u2069'); // isolated, so it reads 7 to 13 in Hebrew text
  assert.equal(weekLabel('2026-W50', { language: 'en' }), '7–13 Dec');
});

test('M10: day counts read naturally', async () => {
  const { t } = await import('../src/i18n.mjs');
  const { P } = await import('../src/page-strings.mjs');
  assert.equal(P.he.days(1), 'יום אחד'); assert.equal(P.he.days(2), 'יומיים'); assert.equal(P.he.days(5), '5 ימים');
  assert.equal(P.en.days(1), '1 day');
  assert.equal(t('he', 'x.deadline.detail', { days: 0 }), 'היום.');
  assert.equal(t('he', 'x.deadline.detail', { days: 1 }), 'מחר.');
  assert.equal(t('en', 'x.deadline.detail', { days: 1 }), 'Tomorrow.');
  assert.equal(t('he', 'x.overdue.detail', { days: 1 }), 'יום אחד אחרי מועד התשלום.');
  assert.equal(t('he', 'x.runway.title', { weeks: 2 }), 'הכסף מספיק לעוד שבועיים בערך');
  assert.match(t('he', 'x.inquiry.title', { from: 'Dana' }), /מ-Dana/);
  assert.match(t('he', 'x.inquiry.title', { from: 'דנה' }), /מדנה/);
  assert.match(t('he', 'x.inquiry.detail', { hours: 5, channel: 'email' }), /ב-email/);
});

test('QA I5: remaining "1" forms', async () => {
  const { t } = await import('../src/i18n.mjs');
  const { P } = await import('../src/page-strings.mjs');
  assert.match(t('he', 'x.gap.detail', { fee: 'x', expected: 'y', days: 1 }), /לפני יום אחד/);
  assert.match(t('he', 'x.source.stale.title', { source: 'בנק', days: 1 }), /בן יום אחד/);
  assert.equal(P.he.hours(1), 'שעה'); assert.equal(P.en.hours(1), '1 h');
});
