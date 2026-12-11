import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/money.mjs';

const today = '2026-12-11';
const tx = (date, amount, counterparty, o = {}) => ({ id: `${date}-${counterparty}-${amount}`, date, amount, currency: 'ILS', source: 'bank', counterparty, ...o });
const inv = (o) => ({ id: 'i' + Math.random(), direction: 'receivable', party: 'Client', amount: 1000, issued: '2026-11-01', due: '2026-12-01', paid: false, ...o });

test('cashPosition sums balances and keeps the oldest asOf', () => {
  assert.deepEqual(m.cashPosition([{ accountLabel: 'A', balance: 1000, asOf: '2026-12-10' }, { accountLabel: 'B', balance: 500, asOf: '2026-12-01' }]), { total: 1500, asOf: '2026-12-01' });
  assert.deepEqual(m.cashPosition([]), { total: null, asOf: null });
});

test('runwayWeeks', () => {
  assert.equal(m.runwayWeeks(10000, 2500), 4);
  assert.equal(m.runwayWeeks(10000, 0), null);
  assert.equal(m.runwayWeeks(null, 100), null);
});

test('weeklyFixedOut averages the last 8 weeks of outflow', () => {
  const list = [tx('2026-12-01', -800, 'Rent'), tx('2026-11-01', -800, 'Rent'), tx('2026-12-05', 5000, 'Client'), tx('2026-09-01', -9999, 'Old')];
  assert.equal(m.weeklyFixedOut(list, today), 200);
});

test('forecast13 has 13 weekly rows and puts money in the right week', () => {
  const rows = m.forecast13(10000, [inv({ due: '2026-12-20', amount: 3000 }), inv({ direction: 'payable', due: '2026-12-09', amount: 500 })], [], today);
  assert.equal(rows.length, 13);
  assert.equal(rows[0].weekStart, '2026-12-07');
  assert.equal(rows[1].weekStart, '2026-12-14');
  assert.equal(rows[0].closing, 10000 + rows[0].inflow - rows[0].outflow);
  assert.equal(rows[0].outflow, 500); // overdue payable counts now
  assert.equal(rows[1].inflow, 3000);
  assert.equal(rows[1].closing, rows[0].closing + 3000);
});

test('forecast13 adds recurring charges on their next dates', () => {
  const rows = m.forecast13(1000, [], [{ counterparty: 'Wix', amount: -50, cadence: 'monthly', lastDate: '2026-12-01', nextDate: '2027-01-01' }], today);
  assert.equal(rows.reduce((s, r) => s + r.outflow, 0), 150); // Jan, Feb, Mar
  assert.equal(rows[12].closing, 850);
});

test('aging puts a 40-day-late invoice in d31_60', () => {
  const a = m.agingReceivables([inv({ due: '2026-11-01', amount: 700 }), inv({ due: '2026-12-20' }), inv({ due: '2026-11-01', paid: true }), inv({ direction: 'payable', due: '2026-01-01' })], today);
  assert.equal(a.d31_60, 700);
  assert.equal(a.current, 1000);
  assert.equal(a.d90plus, 0);
  assert.equal(a.items.length, 2);
});

test('upcomingPayables includes unpaid bills and deadlines with an amount', () => {
  const p = m.upcomingPayables([inv({ direction: 'payable', due: '2026-12-15', amount: 200 }), inv({ direction: 'payable', due: '2027-02-01' })], [{ id: 'd', title: 'VAT', kind: 'tax', due: '2026-12-14', amount: 3000 }, { id: 'e', title: 'License', kind: 'license', due: '2026-12-20' }], today);
  assert.deepEqual(p.map((x) => x.due), ['2026-12-14', '2026-12-15']);
});

test('recurring: monthly Wix gives one item with the next date', () => {
  const r = m.recurringCharges([tx('2026-10-01', -50, 'Wix'), tx('2026-11-01', -50, 'Wix'), tx('2026-12-01', -50, 'Wix'), tx('2026-12-03', -80, 'Cafe')]);
  assert.equal(r.length, 1);
  assert.deepEqual(r[0], { counterparty: 'Wix', amount: -50, cadence: 'monthly', lastDate: '2026-12-01', nextDate: '2027-01-01' });
});

test('recurring: yearly charge', () => {
  const r = m.recurringCharges([tx('2025-12-05', -1200, 'Domain'), tx('2026-12-05', -1210, 'Domain')]);
  assert.equal(r[0].cadence, 'yearly');
  assert.equal(r[0].nextDate, '2027-12-05');
});

test('unmatched signed deal shows in gap', () => {
  const deal = { id: 'd1', name: 'Cohen', stage: 'signed', signed_at: '2026-11-01', expected_fee: 6000, expected_payment_date: '2026-11-15' };
  let r = m.promisedVsReceived([deal], [], today);
  assert.equal(r.unmatched.length, 1);
  assert.equal(r.matched.length, 0);
  r = m.promisedVsReceived([deal], [tx('2026-11-20', 5950, 'Cohen')], today);
  assert.equal(r.matched.length, 1);
  assert.equal(r.unmatched.length, 0);
});

test('promisedVsReceived: not yet due is pending, and one payment matches one deal', () => {
  const d = (id) => ({ id, name: id, stage: 'signed', signed_at: '2026-11-01', expected_fee: 6000, expected_payment_date: '2026-11-15' });
  const r = m.promisedVsReceived([d('a'), d('b'), { ...d('c'), expected_payment_date: '2026-12-30' }], [tx('2026-11-20', 6000, 'X')], today);
  assert.equal(r.matched.length, 1);
  assert.equal(r.unmatched.length, 1);
  assert.equal(r.pending.length, 1);
});

test('card total in the bank is dropped when the card detail for its period is there', async () => {
  const { dropCoveredCardTotals } = await import('../src/money.mjs');
  const list = [
    tx('2026-12-02', -3000, 'Isracard', { cardTotal: true, cardLabel: 'Isracard 1111' }),
    tx('2026-11-02', -2500, 'Isracard', { cardTotal: true, cardLabel: 'Isracard 1111' }),
    tx('2026-12-02', -900, 'Visa', { cardTotal: true, cardLabel: 'Visa 4417' }),
    tx('2026-11-20', -50, 'Wix', { source: 'card', accountLabel: 'Isracard 1111' }),
  ];
  // Dec 2 Isracard total covers Nov purchases -> dropped. Nov 2 total covers October: no detail -> kept.
  // Visa total: no Visa detail -> kept.
  assert.deepEqual(dropCoveredCardTotals(list).map((t) => t.amount), [-2500, -900, -50]);
});

test('forecast13 includes deadlines that carry an amount', () => {
  const rows = m.forecast13(10000, [], [], today, [
    { id: 'v', title: 'VAT', kind: 'tax', due: '2026-12-15', amount: 4100 },
    { id: 'i', title: 'Insurance', kind: 'insurance', due: '2027-01-08', amount: 3200 },
    { id: 'l', title: 'License', kind: 'license', due: '2026-12-20' },
    { id: 'o', title: 'Old', kind: 'tax', due: '2026-11-01', amount: 999 }, // over 30 days late
  ]);
  assert.equal(rows[1].outflow, 4100);
  assert.equal(rows[4].outflow, 3200);
  assert.equal(rows[12].closing, 10000 - 7300);
});

test('a bill and a deadline for the same payment are not counted twice', () => {
  const rows = m.forecast13(10000, [inv({ direction: 'payable', due: '2026-12-15', amount: 4100, party: 'VAT' })], [], today, [{ id: 'v', title: 'VAT', kind: 'tax', due: '2026-12-15', amount: 4100 }]);
  assert.equal(rows[1].outflow, 4100);
});

test('weeksUntilNegative', () => {
  assert.equal(m.weeksUntilNegative([{ closing: 5 }, { closing: 3 }, { closing: -1 }]), 2);
  assert.equal(m.weeksUntilNegative([{ closing: 5 }]), null);
  assert.equal(m.weeksUntilNegative(null), null);
});

test('every payment in the lists is in the forecast week it is due', () => {
  const invoices = [inv({ direction: 'payable', due: '2026-12-15', amount: 1400 }), inv({ direction: 'payable', due: '2027-01-05', amount: 2600 })];
  const deadlines = [{ id: 'v', title: 'VAT', kind: 'tax', due: '2026-12-15', amount: 4100 }, { id: 'i', title: 'Ins', kind: 'insurance', due: '2027-01-08', amount: 3200 }];
  const rows = m.forecast13(0, invoices, [], today, deadlines);
  for (const p of m.upcomingPayables(invoices, deadlines, today, 30)) {
    const row = rows.find((r) => r.weekStart <= p.due && p.due < addDaysIso(r.weekStart, 7));
    assert.ok(row && row.outflow >= Math.abs(p.amount), `${p.title} missing from the forecast`);
  }
  assert.equal(rows.reduce((s, r) => s + r.outflow, 0), 1400 + 2600 + 4100 + 3200);
});
const addDaysIso = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);

test('forecastGaps lists obligations the forecast cannot include', () => {
  const g = m.forecastGaps([{ id: 'l', title: 'Lease renewal', kind: 'contract', due: '2027-01-20' }, { id: 'v', title: 'VAT', kind: 'tax', due: '2026-12-15', amount: 1 }, { id: 'f', title: 'Far', kind: 'tax', due: '2027-09-01' }], today);
  assert.deepEqual(g.map((x) => x.title), ['Lease renewal']);
});

// --- final review fixes ---
test('C2: a charge that stopped is not projected forward', () => {
  const r = m.recurringCharges([tx('2025-01-05', -300, 'OldGym'), tx('2025-02-05', -300, 'OldGym'), tx('2026-11-01', -50, 'Wix'), tx('2026-12-01', -50, 'Wix')], today);
  assert.deepEqual(r.map((x) => x.counterparty), ['Wix']);
});

test('C2: monthly dates keep the original day (31st does not drift to 28th)', () => {
  const r = m.recurringCharges([tx('2026-10-31', -100, 'Rent'), tx('2026-11-30', -100, 'Rent')], today);
  const rows = m.forecast13(10000, [], r, today);
  // 31 Dec, 31 Jan, 28 Feb, 31 Mar(out of range)
  assert.equal(rows.reduce((s, x) => s + x.outflow, 0), 300);
  const weekOf = (d) => rows.findIndex((x) => x.weekStart <= d && d < addDaysIso(x.weekStart, 7));
  assert.equal(rows[weekOf('2027-01-31')].outflow, 100);
});

test('I3: daily purchases are not a monthly charge', () => {
  const list = [];
  for (let d = 1; d <= 40; d++) list.push(tx(addDaysIso('2026-11-01', d), -12, 'Cafe'));
  assert.equal(m.recurringCharges(list, today).length, 0);
});

test('I1: a deadline and its bill a day apart count once, everywhere', () => {
  const invoices = [inv({ direction: 'payable', party: 'VAT', due: '2026-12-14', amount: 8000 })];
  const deadlines = [{ id: 'v', title: 'VAT', kind: 'tax', due: '2026-12-15', amount: 8000 }];
  const rows = m.forecast13(20000, invoices, [], today, deadlines);
  assert.equal(rows[1].outflow, 8000);
  assert.equal(m.upcomingPayables(invoices, deadlines, today, 30).length, 1);
});

test('I1: a deadline already paid as a bill is not counted', () => {
  const invoices = [inv({ direction: 'payable', party: 'VAT', due: '2026-12-15', amount: 8000, paid: true, paidDate: '2026-12-10' })];
  const deadlines = [{ id: 'v', title: 'VAT', kind: 'tax', due: '2026-12-15', amount: 8000 }];
  assert.equal(m.forecast13(20000, invoices, [], today, deadlines)[1].outflow, 0);
  assert.equal(m.upcomingPayables(invoices, deadlines, today, 30).length, 0);
});

test('I2: a bill that is also a repeating charge counts once', () => {
  const rec = m.recurringCharges([tx('2026-11-01', -6500, 'Landlord'), tx('2026-12-01', -6500, 'Landlord')], today);
  const rows = m.forecast13(20000, [inv({ direction: 'payable', party: 'Landlord', due: '2027-01-01', amount: 6500 })], rec, today);
  const wk = rows.findIndex((x) => x.weekStart <= '2027-01-01' && '2027-01-01' < addDaysIso(x.weekStart, 7));
  assert.equal(rows[wk].outflow, 6500);
});

test('M5: a money deadline a few days late still counts, as overdue', () => {
  const deadlines = [{ id: 'v', title: 'VAT', kind: 'tax', due: '2026-12-09', amount: 4000 }];
  assert.equal(m.forecast13(20000, [], [], today, deadlines)[0].outflow, 4000);
  const p = m.upcomingPayables([], deadlines, today, 30);
  assert.equal(p.length, 1); assert.equal(p[0].overdue, true);
});

test('I4: a payment from someone else is only a "probably" match', () => {
  const d = (name) => ({ id: name, name, stage: 'signed', signed_at: '2026-11-01', expected_fee: 5000, expected_payment_date: '2026-11-10' });
  const r = m.promisedVsReceived([d('Alpha Ltd'), d('Beta')], [tx('2026-11-03', 5000, 'Someone else'), tx('2026-11-05', 5000, 'BETA')], today);
  const beta = r.matched.find((x) => x.deal.name === 'Beta');
  assert.equal(beta.tx.counterparty, 'BETA');
  assert.equal(beta.probable, false);
  const alpha = r.matched.find((x) => x.deal.name === 'Alpha Ltd');
  assert.equal(alpha.probable, true);
});

test('C1: closing exactly zero counts as running out', () => {
  assert.equal(m.weeksUntilNegative([{ closing: 5 }, { closing: 0 }]), 1);
});

test('QA C1: "to pay" includes repeating charges due in the window', () => {
  const rec = m.recurringCharges([tx('2026-11-01', -6500, 'Rent'), tx('2026-12-01', -6500, 'Rent')], today);
  const p = m.upcomingPayables([inv({ direction: 'payable', due: '2026-12-15', amount: 1400, party: 'Accountant' })], [], today, 30, rec);
  assert.deepEqual(p.map((x) => [x.title, x.due, x.kind]), [['Accountant', '2026-12-15', 'invoice'], ['Rent', '2027-01-01', 'recurring']]);
});

test('QA2 I1: a bill of the same amount from another payee does not hide a repeating charge', async () => {
  const { upcomingPayables } = await import('../src/money.mjs');
  const rec = [{ counterparty: 'משכורות', amount: -9800, lastDate: '2026-12-10', cadence: 'monthly' }];
  const supplier = [{ id: 'b', direction: 'payable', party: 'ספק ציוד', amount: 9800, due: '2027-01-07' }];
  const rows = upcomingPayables(supplier, [], '2026-12-11', 30, rec);
  assert.equal(rows.length, 2);
  const salaryBill = [{ id: 's', direction: 'payable', party: 'משכורות דצמבר', amount: 9800, due: '2027-01-09' }];
  assert.equal(upcomingPayables(salaryBill, [], '2026-12-11', 30, rec).length, 1, 'same payee still counts once');
});

test('Review C1: two monthly series to one payee both count; a one-off does not become the monthly amount', async () => {
  const { recurringCharges } = await import('../src/money.mjs');
  const tx = (id, date, amount, cp) => ({ id, date, amount, currency: 'ILS', source: 'bank', counterparty: cp, description: id });
  const tax = recurringCharges([tx('a1', '2026-10-15', -3000, 'מס הכנסה'), tx('b1', '2026-10-15', -2000, 'מס הכנסה'), tx('a2', '2026-11-15', -3000, 'מס הכנסה'), tx('b2', '2026-11-15', -2000, 'מס הכנסה')], '2026-12-11');
  assert.deepEqual(tax.map((r) => r.amount).sort(), [-2000, -3000]);
  const g = recurringCharges([tx('g1', '2026-10-05', -120, 'Google'), tx('g2', '2026-11-05', -120, 'Google'), tx('g3', '2026-12-05', -120, 'Google'), tx('g4', '2026-12-07', -4800, 'Google')], '2026-12-11');
  assert.equal(g.length, 1);
  assert.equal(g[0].amount, -120);
  assert.equal(g[0].lastDate, '2026-12-05');
});
