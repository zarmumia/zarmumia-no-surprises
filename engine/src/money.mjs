// Money: cash, runway, 13-week forecast, owed to me / I owe, recurring charges, promised vs received.
import { dedupeTransactions } from './parse.mjs';
import { addDays, addMonths, daysBetween, isDate, mondayOf } from './dates.mjs';

const round2 = (n) => Math.round(n * 100) / 100;
const norm = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
const unpaid = (invoices, direction) => (invoices ?? []).filter((i) => i.direction === direction && !i.paid && isDate(i.due));

/** Sum of balances; asOf is the oldest, so the page never looks fresher than it is. */
export function cashPosition(balances) {
  const ok = (balances ?? []).filter((b) => typeof b.balance === 'number' && Number.isFinite(b.balance));
  if (!ok.length) return { total: null, asOf: null };
  const dates = ok.map((b) => b.asOf).filter(isDate).sort();
  return { total: round2(ok.reduce((s, b) => s + b.balance, 0)), asOf: dates[0] ?? null };
}

/** Average weekly outflow over the last 8 weeks (56 days up to today). */
export function weeklyFixedOut(tx, today) {
  const out = dedupeTransactions(tx ?? []).filter((t) => {
    const d = daysBetween(t.date, today);
    return t.amount < 0 && d >= 0 && d < 56;
  });
  return round2(out.reduce((s, t) => s - t.amount, 0) / 8);
}

export function runwayWeeks(cash, weeklyOut) {
  if (typeof cash !== 'number' || !weeklyOut) return null;
  if (cash <= 0) return 0;
  return Math.round((cash / weeklyOut) * 10) / 10;
}

/** Dates a recurring charge will hit between from and to (inclusive), stepping from its last date so the day of month does not drift. */
function occurrences(r, from, to) {
  const out = [];
  const base = isDate(r.lastDate) ? r.lastDate : r.nextDate;
  const step = r.cadence === 'yearly' ? 12 : 1;
  for (let k = 1; k < 60; k++) {
    const d = addMonths(base, k * step);
    if (!isDate(d) || d > to) break;
    if (d >= from) out.push(d);
  }
  return out;
}

const near = (a, b, days) => isDate(a) && isDate(b) && Math.abs(daysBetween(a, b)) <= days;
const sameAmount = (a, b, pct) => Math.abs(Math.abs(a) - Math.abs(b)) <= pct * Math.abs(b);
/** A money deadline that is the same payment as a bill (paid or not): amount within 1%, dates within 7 days. */
const isBill = (d, bills) => Boolean(billFor(d, bills));
/** The bill (paid or not) that is the same payment as a money deadline, if there is one. */
export function billFor(d, invoices) {
  if (typeof d?.amount !== 'number') return null;
  return (invoices ?? []).find((b) => b.direction === 'payable' && sameAmount(b.amount, d.amount, 0.01) && (near(b.due, d.due, 7) || near(b.paidDate, d.due, 7))) ?? null;
}
/** A bill or deadline is the same payment as a repeating charge when the amount and date match and the name matches too; without a name match, only the same amount within a day. */
const covers = (p, r, d) => (sameAmount(p.amount, r.amount, 0.05) && near(p.due, d, 7) && sameName(p.title, r.counterparty)) || (sameAmount(p.amount, r.amount, 0.01) && near(p.due, d, 1));

/**
 * Everything the business has to pay: unpaid bills (overdue included) and money deadlines that are not
 * already a bill. Deadlines up to 14 days late stay, marked overdue, so a missed payment never vanishes.
 */
function outgoing(invoices, deadlines, today) {
  const allBills = (invoices ?? []).filter((i) => i.direction === 'payable');
  const items = unpaid(invoices, 'payable').map((i) => ({ kind: 'invoice', title: i.party, amount: i.amount, due: i.due, overdue: i.due < today, id: i.id }));
  for (const d of deadlines ?? []) {
    if (typeof d.amount !== 'number' || !isDate(d.due) || d.done || daysBetween(d.due, today) > 30) continue;
    if (isBill(d, allBills)) continue;
    items.push({ kind: 'deadline', title: d.title, amount: d.amount, due: d.due, overdue: d.due < today, id: d.id });
  }
  return items;
}

/**
 * 13 weekly rows from the Monday of this week. Inflow: unpaid receivables by due date
 * (overdue ones are not counted as coming; they show in aging). Outflow: unpaid payables by
 * due date (overdue ones land in the first week), recurring charges on their next dates, and
 * deadlines with an amount (VAT, insurance) that are not already a bill.
 */
export function forecast13(cash, invoices, recurring, today, deadlines = []) {
  const start = mondayOf(today);
  const rows = Array.from({ length: 13 }, (_, i) => ({ weekStart: addDays(start, i * 7), inflow: 0, outflow: 0, closing: 0 }));
  const end = addDays(start, 13 * 7 - 1);
  const rowOf = (d) => Math.floor(daysBetween(start, d) / 7);
  for (const i of unpaid(invoices, 'receivable')) {
    if (i.due < today || i.due > end) continue;
    rows[Math.max(0, rowOf(i.due))].inflow += i.amount;
  }
  const pays = outgoing(invoices, deadlines, today).filter((p) => p.due <= end);
  for (const p of pays) rows[Math.max(0, rowOf(p.due))].outflow += Math.abs(p.amount);
  // Repeating charges, unless that payment is already a bill or a deadline (rent billed, insurance debited).
  for (const r of recurring ?? []) {
    for (const d of occurrences(r, today, end)) {
      if (pays.some((p) => covers(p, r, d))) continue;
      rows[rowOf(d)].outflow += Math.abs(r.amount);
    }
  }
  let running = typeof cash === 'number' ? cash : 0;
  for (const row of rows) {
    row.inflow = round2(row.inflow); row.outflow = round2(row.outflow);
    running = round2(running + row.inflow - row.outflow);
    row.closing = running;
  }
  return rows;
}

/** Unpaid receivables bucketed by days past due. */
export function agingReceivables(invoices, today) {
  const a = { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, d90plus: 0, items: [] };
  for (const i of unpaid(invoices, 'receivable')) {
    const late = daysBetween(i.due, today);
    const bucket = late <= 0 ? 'current' : late <= 30 ? 'd1_30' : late <= 60 ? 'd31_60' : late <= 90 ? 'd61_90' : 'd90plus';
    a[bucket] = round2(a[bucket] + i.amount);
    a.items.push({ ...i, daysOverdue: Math.max(0, late), bucket });
  }
  a.items.sort((x, y) => y.daysOverdue - x.daysOverdue);
  return a;
}

/**
 * Bills, money deadlines and repeating charges due within `days` (overdue included), soonest first.
 * Same rules as the forecast: a repeating charge that is already a bill or deadline counts once.
 */
export function upcomingPayables(invoices, deadlines, today, days = 30, recurring = []) {
  const until = addDays(today, days);
  const pays = outgoing(invoices, deadlines, today).filter((p) => p.due <= until);
  const rec = [];
  for (const r of recurring ?? []) {
    for (const d of occurrences(r, today, until)) {
      if (pays.some((p) => covers(p, r, d))) continue;
      rec.push({ kind: 'recurring', title: r.counterparty, amount: r.amount, due: d, overdue: false, id: `${r.counterparty}-${d}` });
    }
  }
  return [...pays, ...rec].sort((a, b) => a.due.localeCompare(b.due));
}

/**
 * Charges that repeat: same counterparty, amount within 5%, consecutive charges 25–35 days apart (monthly)
 * or 360–370 days apart (yearly). A series that stopped (last charge more than 45 days ago for monthly,
 * 400 for yearly, when today is given) is not repeating anymore. Frequent purchases are not a series.
 */
export function recurringCharges(tx, today = null) {
  const groups = new Map();
  for (const t of dedupeTransactions(tx ?? [])) {
    if (!(t.amount < 0) || !isDate(t.date)) continue;
    const k = norm(t.counterparty);
    if (!k) continue;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(t);
  }
  // Inside one payee, charges of different amounts are different series (tax advance and withholding, a retainer and a one-off bill).
  const series = [];
  for (const all of groups.values()) {
    const clusters = [];
    for (const t of all.sort((a, b) => a.date.localeCompare(b.date))) {
      const c = clusters.find((x) => Math.abs(x[x.length - 1].amount - t.amount) <= 0.05 * Math.abs(x[x.length - 1].amount));
      if (c) c.push(t); else clusters.push([t]);
    }
    series.push(...clusters);
  }
  const out = [];
  for (const list of series) {
    list.sort((a, b) => a.date.localeCompare(b.date));
    const gaps = list.slice(1).map((t, i) => daysBetween(list[i].date, t.date)).sort((a, b) => a - b);
    if (gaps.length && gaps[Math.floor(gaps.length / 2)] < 20) continue;
    const last = list[list.length - 1];
    const close = (a, b) => Math.abs(a.amount - b.amount) <= 0.05 * Math.abs(b.amount);
    let cadence = null;
    for (let i = list.length - 1; i > 0 && !cadence; i--) {
      const gap = daysBetween(list[i - 1].date, list[i].date);
      if (!close(list[i - 1], list[i])) continue;
      if (gap >= 25 && gap <= 35) cadence = 'monthly';
      else if (gap >= 360 && gap <= 370) cadence = 'yearly';
    }
    if (!cadence) continue;
    if (today && daysBetween(last.date, today) > (cadence === 'yearly' ? 400 : 45)) continue;
    out.push({
      counterparty: last.counterparty, amount: last.amount, cadence, lastDate: last.date,
      nextDate: addMonths(last.date, cadence === 'yearly' ? 12 : 1),
    });
  }
  return out.sort((a, b) => a.amount - b.amount);
}

/**
 * Signed deals with a fee vs incoming money. A payment within 2% of the fee, on or after signing,
 * matches one deal only; a payer whose name matches the deal is preferred, and an amount-only match
 * is marked probable. No match and past expected_payment_date + grace -> unmatched (the gap).
 * No expected date: signed_at + 30 days.
 */
export function promisedVsReceived(deals, tx, today, graceDays = 7) {
  const incoming = dedupeTransactions(tx ?? []).filter((t) => t.amount > 0 && isDate(t.date)).sort((a, b) => a.date.localeCompare(b.date));
  const used = new Set();
  const res = { matched: [], unmatched: [], pending: [] };
  const signed = (deals ?? []).filter((d) => isDate(d.signed_at) && typeof d.expected_fee === 'number' && d.expected_fee > 0)
    .sort((a, b) => a.signed_at.localeCompare(b.signed_at));
  for (const d of signed) {
    const since = d.signed_at.slice(0, 10);
    const fits = (x) => !used.has(x) && x.date >= since && Math.abs(x.amount - d.expected_fee) <= 0.02 * d.expected_fee;
    const named = incoming.find((x) => fits(x) && sameName(x.counterparty, d.name));
    const t = named ?? incoming.find(fits);
    if (t) { used.add(t); res.matched.push({ deal: d, tx: t, probable: !named }); continue; }
    const expected = isDate(d.expected_payment_date) ? d.expected_payment_date : addDays(since, 30);
    const late = daysBetween(addDays(expected, graceDays), today);
    if (late > 0) res.unmatched.push({ deal: d, expected, daysLate: daysBetween(expected, today) });
    else res.pending.push({ deal: d, expected });
  }
  return res;
}

/**
 * A bank line that is a card's monthly total (cardTotal: true) repeats that card's own lines.
 * Drop it when card lines exist in the 35 days before it (the period it pays for), for the same
 * card when cardLabel is given. Totals for periods without card detail stay, so money out is not lost.
 */
export function dropCoveredCardTotals(tx) {
  const cards = (tx ?? []).filter((t) => t.source === 'card' && !t.cardTotal && isDate(t.date));
  return (tx ?? []).filter((t) => {
    if (!t.cardTotal || !isDate(t.date)) return true;
    return !cards.some((c) => (!t.cardLabel || c.accountLabel === t.cardLabel) && c.date <= t.date && daysBetween(c.date, t.date) <= 35);
  });
}

/** Whole weeks before the forecast first reaches zero or below; null when it stays above zero for all 13. */
export function weeksUntilNegative(rows) {
  if (!Array.isArray(rows)) return null;
  const i = rows.findIndex((r) => r.closing <= 0);
  return i < 0 ? null : i;
}

/** Obligations in the next `days` the forecast cannot include, because they have no amount. */
export function forecastGaps(deadlines, today, days = 91) {
  const until = addDays(today, days);
  return (deadlines ?? []).filter((d) => isDate(d.due) && d.due >= today && d.due <= until && typeof d.amount !== 'number')
    .sort((a, b) => a.due.localeCompare(b.due));
}

/** Payer and deal name are the same business: one name holds the other's first word (3+ letters). */
function sameName(a, b) {
  const x = norm(a).replace(/["'״׳.,]/g, ''), y = norm(b).replace(/["'״׳.,]/g, '');
  if (!x || !y) return false;
  const fx = x.split(' ')[0], fy = y.split(' ')[0];
  return (fy.length >= 3 && x.includes(fy)) || (fx.length >= 3 && y.includes(fx));
}
