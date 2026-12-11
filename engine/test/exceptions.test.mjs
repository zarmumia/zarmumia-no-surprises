import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildExceptions } from '../src/exceptions.mjs';

const today = '2026-12-11';
const config = { language: 'en', currency: 'ILS' };
const base = () => ({
  balances: [{ accountLabel: 'Main', balance: 7500, asOf: '2026-12-10' }],
  transactions: [
    { id: 'r1', date: '2026-12-01', amount: -10000, currency: 'ILS', source: 'bank', counterparty: 'Rent' },
    { id: 'r2', date: '2026-11-01', amount: -10000, currency: 'ILS', source: 'bank', counterparty: 'Rent' },
  ],
  invoices: [], deals: [], inquiries: [], deadlines: [], employees: [], inventory: [], reviews: [],
  sources: [{ source: 'bank', lastUpdated: '2026-12-10', status: 'ok' }],
});

test('runway under the warning puts a high money item first', () => {
  const r = buildExceptions(base(), config, today); // 7500 / 2500 a week = 3 weeks
  assert.equal(r.items[0].area, 'money');
  assert.equal(r.items[0].severity, 'high');
  assert.match(r.items[0].title, /about 3 more weeks/);
  assert.ok(r.items[0].nextStep);
});

test('no inquiries waiting -> allClear contains inquiries', () => {
  const r = buildExceptions(base(), config, today);
  assert.ok(r.allClear.some((x) => x.area === 'inquiries'));
  assert.ok(!r.items.some((x) => x.area === 'inquiries'));
});

test('a source that is not connected is never "all clear"', () => {
  const s = base(); s.present = ['balances', 'transactions', 'sources'];
  const r = buildExceptions(s, config, today);
  assert.ok(!r.allClear.some((x) => x.area === 'inquiries'));
});

test('stale transactions source -> money items carry its date', () => {
  const s = base(); s.sources = [{ source: 'bank', lastUpdated: '2026-11-20', status: 'ok' }];
  const r = buildExceptions(s, config, today);
  const money = r.items.filter((x) => x.area === 'money');
  assert.ok(money.length > 0);
  for (const m of money) assert.equal(m.asOf, '2026-11-20');
  assert.ok(r.items.some((x) => x.area === 'sources'));
});

test('order: money, deadlines, inquiries, deals ... sources', () => {
  const s = base();
  s.inquiries = [{ id: 'q', from: 'Lea', channel: 'mail', received_at: '2026-12-09T08:00:00Z' }];
  s.deadlines = [{ id: 'd', title: 'VAT report', kind: 'tax', due: '2026-12-15' }];
  s.sources.push({ source: 'crm', lastUpdated: null, status: 'missing' });
  const areas = buildExceptions(s, config, today).items.map((x) => x.area);
  assert.deepEqual([...new Set(areas)], ['money', 'deadlines', 'inquiries', 'sources']);
});

test('Hebrew titles when config.language is he', () => {
  const r = buildExceptions(base(), { ...config, language: 'he' }, today);
  assert.match(r.items[0].title, /שבועות/);
});

test('future-dated transactions are ignored', () => {
  const s = base();
  s.transactions.push({ id: 'f', date: '2026-12-20', amount: -90000, currency: 'ILS', source: 'bank', counterparty: 'Future' });
  const r = buildExceptions(s, config, today);
  assert.match(r.items[0].title, /about 3 more weeks/);
});

test('a repeating charge is "new" only if older data did not have it', () => {
  const s = base();
  s.transactions.push(
    { id: 's1', date: '2026-11-10', amount: -900, currency: 'ILS', source: 'bank', counterparty: 'Salaries' },
    { id: 's2', date: '2026-12-10', amount: -900, currency: 'ILS', source: 'bank', counterparty: 'Salaries' },
  );
  assert.ok(!buildExceptions(s, config, today).items.some((x) => /Salaries/.test(x.title))); // history starts 2026-11-01
  s.transactions.push({ id: 'old', date: '2026-08-01', amount: -5, currency: 'ILS', source: 'bank', counterparty: 'Old' });
  assert.ok(buildExceptions(s, config, today).items.some((x) => /New repeating charge: Salaries/.test(x.title)));
});

test('source names are translated', () => {
  const s = base(); s.sources = [{ source: 'transactions', lastUpdated: null, status: 'error', note: 'x' }];
  const r = buildExceptions(s, { ...config, language: 'he' }, today);
  assert.ok(r.items.some((x) => x.title.includes('תנועות')));
});

test('a deadline with an amount due this week shows once, as a payment', () => {
  const s = base(); s.deadlines = [{ id: 'v', title: 'VAT report', kind: 'tax', due: '2026-12-15', amount: 4100 }];
  const r = buildExceptions(s, config, today);
  assert.equal(r.items.filter((x) => /VAT report/.test(x.title)).length, 1);
});

test('one answer to "how long does the cash last": the forecast', () => {
  const s = base();
  s.balances = [{ accountLabel: 'Main', balance: 50000, asOf: '2026-12-10' }];
  s.deadlines = [{ id: 'v', title: 'VAT report', kind: 'tax', due: '2026-12-15', amount: 55000 }];
  const r = buildExceptions(s, config, today);
  const money = r.items.filter((x) => x.area === 'money');
  assert.equal(money.filter((x) => /week|zero/.test(x.title)).length, 1);
  assert.match(money[0].title, /about 1 more week/);
  assert.ok(!r.allClear.some((x) => x.area === 'money' && /warning/.test(x.text)));
});

test('cash going below zero later is still shown, and money is not "all clear"', () => {
  const s = base();
  s.balances = [{ accountLabel: 'Main', balance: 25000, asOf: '2026-12-10' }];
  const r = buildExceptions(s, config, today);
  assert.ok(r.items.some((x) => /below zero/.test(x.title)));
  assert.ok(!r.allClear.some((x) => /warning/.test(x.text)));
});

test('a deadline shown as a payment still means deadlines are not all clear', () => {
  const s = base(); s.deadlines = [{ id: 'v', title: 'VAT report', kind: 'tax', due: '2026-12-15', amount: 4100 }];
  const r = buildExceptions(s, config, today);
  assert.ok(!r.allClear.some((x) => x.area === 'deadlines'));
});

test('each item carries the date of its own source', () => {
  const s = base();
  s.invoices = [{ id: 'p', direction: 'payable', party: 'Accountant', amount: 1400, issued: '2026-12-01', due: '2026-12-15', paid: false, source: 'sheet' }];
  s.sources = [{ source: 'bank', lastUpdated: '2026-12-10', status: 'ok' }, { source: 'card', lastUpdated: '2026-11-28', status: 'ok' }, { source: 'sheet', lastUpdated: '2026-12-09', status: 'ok' }];
  const r = buildExceptions(s, config, today);
  assert.equal(r.items.find((x) => /Accountant/.test(x.title)).asOf, '2026-12-09');
  assert.equal(r.items.find((x) => /weeks/.test(x.title)).asOf, '2026-12-10');
});

test('no all-clear line for a topic that has an alert', () => {
  const s = base();
  s.deadlines = [{ id: 'v', title: 'VAT report', kind: 'tax', due: '2026-12-15', amount: 4100 }];
  s.invoices = [{ id: 'p', direction: 'payable', party: 'Accountant', amount: 1400, issued: '2026-12-01', due: '2026-12-15', paid: false }];
  const r = buildExceptions(s, config, today);
  const topics = new Set(r.items.map((x) => x.topic));
  for (const c of r.allClear) assert.ok(!topics.has(c.topic), `clear "${c.text}" next to an alert`);
});

test('cash going below zero within the 13 weeks is urgent', () => {
  const s = base();
  s.balances = [{ accountLabel: 'Main', balance: 25000, asOf: '2026-12-10' }];
  assert.equal(buildExceptions(s, config, today).items.find((x) => /below zero/.test(x.title)).severity, 'high');
});

test('duplicates count only real duplicates, not future or unreadable rows', async () => {
  const { computeAll } = await import('../src/compute.mjs');
  const s = base();
  s.transactions = [...s.transactions, { ...s.transactions[0], id: 'dup' }, { ...s.transactions[0], id: 'fut', date: '2026-12-30' }];
  assert.equal(computeAll(s, config, today).duplicatesRemoved, 1);
});

test('C1: a balance with no spending data never says cash is safe', () => {
  const s = { present: ['balances', 'sources'], balances: [{ accountLabel: 'Main', balance: 500, asOf: '2026-12-10' }], sources: [{ source: 'bank', lastUpdated: '2026-12-10', status: 'ok' }] };
  const r = buildExceptions(s, config, today);
  assert.ok(!r.allClear.some((x) => x.topic === 'cash'));
});

test('I6: every item and every all-clear line carries its source date', () => {
  const s = base();
  s.inquiries = [{ id: 'q', from: 'Lea', channel: 'mail', received_at: '2026-12-01T00:00:00Z' }];
  s.reviews = [{ id: 'r', platform: 'Google', rating: 2, text: 'x', date: '2026-12-05', replied: false }];
  s.sources.push({ source: 'gmail', lastUpdated: '2026-12-11', status: 'ok' }, { source: 'reviews', lastUpdated: '2026-11-01', status: 'stale' });
  const r = buildExceptions(s, config, today);
  assert.equal(r.items.find((x) => x.area === 'inquiries').asOf, '2026-12-11');
  const rev = r.items.find((x) => x.area === 'reviews');
  assert.equal(rev.asOf, '2026-11-01'); assert.equal(rev.stale, true);
  assert.ok(r.allClear.every((x) => 'asOf' in x));
});

test('QA C2: no "no payments in 7 days" while rent is due this week', () => {
  const s = base(); s.balances[0].balance = 100000;
  const r = buildExceptions(s, config, '2026-12-28');
  assert.ok(!r.allClear.some((x) => x.topic === 'payables'));
});

test('QA I3: a balance already below zero says so', () => {
  const s = base(); s.balances[0].balance = -4200;
  const r = buildExceptions(s, { language: 'he', currency: 'ILS' }, today);
  assert.match(r.items[0].title, /כבר במינוס/);
});

test('QA M2: a few skipped records are not "could not be read" on the page', () => {
  const s = base(); s.sources.push({ source: 'transactions', lastUpdated: null, status: 'error', skipped: 1, note: 'x' });
  const it = buildExceptions(s, { language: 'he', currency: 'ILS' }, today).items.find((x) => x.area === 'sources');
  assert.doesNotMatch(it.title, /^תנועות: לא הצלחנו לקרוא/);
  assert.match(it.title, /דילגנו/);
});

test('QA2 M1, M2: a VAT deadline that is also a bill alerts once; a paid one does not alert', () => {
  const dl = [{ id: 'v', title: 'דיווח מע"מ', kind: 'tax', due: '2026-12-15', amount: 4100 }];
  const cfg = { language: 'he', currency: 'ILS' };
  const s1 = base(); s1.deadlines = dl;
  s1.invoices = [{ id: 'b', direction: 'payable', party: 'מע"מ', amount: 4100, due: '2026-12-16' }];
  const it1 = buildExceptions(s1, cfg, today).items;
  assert.equal(it1.filter((i) => /מע"מ/.test(i.title)).length, 1);
  const s2 = base(); s2.deadlines = dl;
  s2.invoices = [{ id: 'b', direction: 'payable', party: 'מע"מ', amount: 4100, due: '2026-12-16', paid: true, paidDate: '2026-12-10' }];
  assert.equal(buildExceptions(s2, cfg, today).items.filter((i) => /מע"מ/.test(i.title)).length, 0);
});

test('QA2 M5: skipped records are not described twice', () => {
  const s = base(); s.sources.push({ source: 'transactions', lastUpdated: null, status: 'error', skipped: 1, note: 'רשומה אחת לא נקראה ודולגה' });
  const it = buildExceptions(s, { language: 'he', currency: 'ILS' }, today).items.find((x) => x.area === 'sources');
  assert.doesNotMatch(it.detail ?? '', /לא נקראה/);
});

test('Review I2: a missed deadline stays, asks if it was done, and an unpaid money deadline stays in the forecast', () => {
  const cfg = { language: 'he', currency: 'ILS' };
  const s = base(); s.deadlines = [{ id: 'l', title: 'חידוש רישיון עסק', kind: 'license', due: '2026-12-10' }, { id: 'v', title: 'מע"מ', kind: 'tax', due: '2026-11-26', amount: 4100 }];
  const items = buildExceptions(s, cfg, today).items;
  const lic = items.find((i) => /רישיון/.test(i.title));
  assert.ok(lic, 'license shown'); assert.equal(lic.severity, 'high'); assert.match(lic.title + lic.detail, /בוצע\?/);
  assert.ok(items.some((i) => /מע"מ/.test(i.title)), 'VAT 15 days late shown');
  s.deadlines[0].done = true;
  assert.ok(!buildExceptions(s, cfg, today).items.some((i) => /רישיון/.test(i.title)), 'done is gone');
});
