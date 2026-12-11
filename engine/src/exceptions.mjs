import { billFor } from './money.mjs';
// "Needs you today": only what needs the owner, money first, each with a next step.
import { computeAll, has } from './compute.mjs';
import { t, fmtMoney, fmtDate, sourceLabel, weekLabel } from './i18n.mjs';
import { daysBetween } from './dates.mjs';

export const DEFAULT_THRESHOLDS = { runwayWeeksWarn: 4, inquiryHours: 24, overdueDays: 30, deadlineDays: 14, payablesDays: 7, newRecurringDays: 60 };
// Items and all-clear lines share topics, so a topic with an alert never also says all clear.
const TOPIC = { minus: 'cash', runway: 'cash', negative: 'cash', money: 'cash', money13: 'cash', gap: 'gap', overdue: 'receivables', receivables: 'receivables', payable: 'payables', payables: 'payables', recurring: 'recurring', deadline: 'deadlines', deadlineLate: 'deadlines', renew: 'deadlines', deadlines: 'deadlines', inquiry: 'inquiries', inquiries: 'inquiries', stuck: 'deals', deals: 'deals', needsOwner: 'employees', missingReports: 'employees', employees: 'employees', stock: 'inventory', inventory: 'inventory', reviews: 'reviews', sources: 'sources' };
export const AREA_ORDER = ['money', 'deadlines', 'inquiries', 'deals', 'employees', 'inventory', 'reviews', 'sources'];

export function buildExceptions(state, config, today, computed = computeAll(state, config, today)) {
  const lang = config?.language ?? 'en';
  const th = { ...DEFAULT_THRESHOLDS, ...(config?.thresholds ?? {}) };
  const $ = (n) => fmtMoney(n, config);
  const D = (d) => fmtDate(d, config);
  const c = computed;
  const items = [];
  const allClear = [];
  const staleDate = (d) => Boolean(d) && c.sources.some((s) => s.lastUpdated === d && s.status === 'stale');
  const add = (area, severity, key, p, asOf = null) =>
    items.push({ area, topic: TOPIC[key] ?? area, severity, title: t(lang, `x.${key}.title`, p), detail: t(lang, `x.${key}.detail`, p), nextStep: t(lang, `x.${key}.next`, p), asOf, stale: staleDate(asOf) });
  const clear = (area, key = area, asOf = null) => allClear.push({ area, topic: TOPIC[key] ?? key, text: t(lang, `clear.${key}`), asOf, stale: staleDate(asOf) });
  const src = (key) => c.sources.find((s) => s.source === key) ?? null;
  const dateOf = (key) => src(key)?.lastUpdated ?? null;
  const ad = (k) => c.dates?.[k]?.asOf ?? null;
  const D_INQ = ad('inquiries'), D_DEALS = ad('deals'), D_DL = ad('deadlines'), D_EMP = ad('employees'), D_INV = ad('inventory'), D_REV = ad('reviews'), D_INVOICES = ad('invoices');
  const norm = (x) => String(x ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

  // Money: one answer to how long the cash lasts (the 13-week forecast when there is one)
  const neg = c.forecast?.find((r) => r.closing < 0);
  if (typeof c.cash.total === 'number' && c.cash.total < 0) {
    add('money', 'high', 'minus', { cash: $(c.cash.total) }, c.cashAsOf);
  } else if (c.runway !== null && c.runway < th.runwayWeeksWarn) {
    add('money', 'high', 'runway', { weeks: c.runway, week: neg ? D(neg.weekStart) : null, cash: $(c.cash.total), out: $(c.weeklyOut) }, c.cashAsOf);
  } else if (neg) {
    add('money', 'high', 'negative', { week: D(neg.weekStart), closing: $(neg.closing) }, c.cashAsOf);
  } else if (c.forecastComplete) {
    clear('money', 'money13', c.cashAsOf);
  }

  if (has(state, 'deals') && has(state, 'transactions')) {
    for (const g of c.gap.unmatched) add('money', 'high', 'gap', { name: g.deal.name, fee: $(g.deal.expected_fee), expected: D(g.expected), days: g.daysLate }, c.incomeAsOf);
    if (!c.gap.unmatched.length) clear('money', 'gap', c.incomeAsOf);
  }
  if (has(state, 'invoices')) {
    const late = c.aging.items.filter((i) => i.daysOverdue > th.overdueDays);
    for (const i of late) add('money', 'medium', 'overdue', { party: i.party, amount: $(i.amount), days: i.daysOverdue }, dateOf(i.source ?? 'invoices'));
    if (!late.length) clear('money', 'receivables', D_INVOICES);
  }
  if (has(state, 'invoices') || has(state, 'deadlines')) {
    // Repeating charges (rent, salaries) are expected, so they are not alerts, but they do mean "payments are due".
    const dueSoon = c.payables.filter((p) => daysBetween(today, p.due) <= th.payablesDays);
    const soon = dueSoon.filter((p) => p.kind !== 'recurring');
    const srcOf = (p) => (p.kind === 'invoice' ? (state.invoices ?? []).find((i) => i.id === p.id)?.source : (state.deadlines ?? []).find((d) => d.id === p.id)?.source);
    for (const p of soon) add('money', p.overdue ? 'high' : 'medium', 'payable', { title: p.title, amount: $(Math.abs(p.amount)), due: D(p.due), overdue: p.overdue }, dateOf(srcOf(p) ?? 'invoices'));
    if (!dueSoon.length) clear('money', 'payables', D_INVOICES);
  }
  const firstSeen = new Map();
  const earliest = c.tx.map((x) => x.date).sort()[0];
  for (const tx of c.tx) {
    const k = norm(tx.counterparty);
    if (!firstSeen.has(k) || tx.date < firstSeen.get(k)) firstSeen.set(k, tx.date);
  }
  for (const r of c.recurring) {
    const first = firstSeen.get(norm(r.counterparty));
    const from = c.tx.find((x) => norm(x.counterparty) === norm(r.counterparty) && x.date === r.lastDate)?.source;
    if (first && daysBetween(first, today) <= th.newRecurringDays && earliest && daysBetween(earliest, first) >= 30) add('money', 'medium', 'recurring', { party: r.counterparty, amount: $(Math.abs(r.amount)), cadence: r.cadence, next: D(r.nextDate) }, dateOf(from));
  }

  // Deadlines (a money deadline due this week shows once, as a payment, but still counts here)
  if (has(state, 'deadlines')) {
    const paidAsBill = new Set(c.payables.filter((p) => p.kind === 'deadline' && daysBetween(today, p.due) <= th.payablesDays).map((p) => p.id));
    const within = c.deadlines.filter((d) => daysBetween(today, d.due) <= th.deadlineDays);
    // A deadline that is also a bill shows once, as the bill; a paid one is done.
    const near = within.filter((d) => !paidAsBill.has(d.id) && !billFor(d, state.invoices));
    for (const d of near) {
      const days = daysBetween(today, d.due);
      if (days < 0) { add('deadlines', 'high', 'deadlineLate', { title: d.title, due: D(d.due), days: -days, amount: typeof d.amount === 'number' ? $(d.amount) : null }, D_DL); continue; }
      add('deadlines', days <= 3 ? 'high' : 'medium', 'deadline', { title: d.title, due: D(d.due), days, amount: typeof d.amount === 'number' ? $(d.amount) : null }, D_DL);
    }
    const renew = c.deadlines.filter((d) => d.decideBy && daysBetween(today, d.decideBy) <= 7 && daysBetween(today, d.due) > th.deadlineDays);
    for (const d of renew) add('deadlines', 'medium', 'renew', { title: d.title, due: D(d.due), decideBy: D(d.decideBy) }, D_DL);
    if (!within.length && !renew.length) clear('deadlines', 'deadlines', D_DL);
  }

  // Inquiries
  if (has(state, 'inquiries')) {
    for (const q of c.inquiries) add('inquiries', q.hoursWaiting > 72 ? 'high' : 'medium', 'inquiry', { from: q.inquiry.from, hours: q.hoursWaiting, channel: q.inquiry.channel, summary: q.inquiry.summary ?? '' }, D_INQ);
    if (!c.inquiries.length) clear('inquiries', 'inquiries', D_INQ);
  }

  // Stuck deals
  if (has(state, 'deals')) {
    const labels = Object.fromEntries((config?.stages ?? []).map((s) => [s.name, s.label ?? s.name]));
    for (const b of c.pipeline.bottlenecks) add('deals', 'medium', 'stuck', { name: b.deal.name ?? b.deal.id, stage: labels[b.stage] ?? b.stage, days: Math.floor(b.days), limit: b.limit, owner: b.owner }, D_DEALS);
    if (!c.pipeline.bottlenecks.length) clear('deals', 'deals', D_DEALS);
  }

  // Employees
  if (has(state, 'employees')) {
    for (const n of c.employees.needsOwner) add('employees', 'medium', 'needsOwner', n, D_EMP);
    if (c.employees.missing.length) add('employees', 'medium', 'missingReports', { names: c.employees.missing.join(', '), week: weekLabel(c.employees.week, config) }, D_EMP);
    if (!c.employees.needsOwner.length && !c.employees.missing.length) clear('employees', 'employees', D_EMP);
  }

  // Inventory
  if (has(state, 'inventory')) {
    for (const i of c.inventory.runningOut) add('inventory', 'medium', 'stock', { name: i.name, onHand: i.onHand, sold: i.sold28d }, D_INV);
    if (!c.inventory.runningOut.length) clear('inventory', 'inventory', D_INV);
  }

  // Reviews
  if (has(state, 'reviews')) {
    const w = c.reviews.toAnswer;
    if (w.length) add('reviews', w.some((r) => r.rating <= 2) ? 'high' : 'medium', 'reviews', { n: w.length, low: w.filter((r) => r.rating <= 3).length }, D_REV);
    else clear('reviews', 'reviews', D_REV);
  }

  // Sources
  const bad = c.sources.filter((s) => s.status !== 'ok');
  for (const s of bad) {
    const name = sourceLabel(lang, config, s.source);
    items.push({
      area: 'sources', topic: 'sources', severity: 'medium',
      title: t(lang, s.skipped ? 'x.source.skipped.title' : `x.source.${s.status}.title`, { source: name, days: s.ageDays, n: s.skipped }),
      detail: s.skipped ? '' : t(lang, 'x.source.detail', { note: s.note }), nextStep: t(lang, 'x.source.next'), asOf: s.lastUpdated ?? null, stale: s.status === 'stale',
    });
  }
  if (c.sources.length && !bad.length) clear('sources');

  const rank = (x) => AREA_ORDER.indexOf(x.area) * 2 + (x.severity === 'high' ? 0 : 1);
  items.sort((a, b) => rank(a) - rank(b));
  const alerted = new Set(items.map((i) => i.topic));
  // An all-clear from old data is not all clear.
  return { items, allClear: allClear.filter((x) => !alerted.has(x.topic) && !x.stale) };
}

/** The few items that matter most, in the order the page and the summary show them: urgent first, then by topic. */
export function topItems(items, n = 3) {
  const rank = (i) => (i.severity === 'high' ? 0 : 1) * 100 + AREA_ORDER.indexOf(i.area);
  return (items ?? []).map((i, k) => ({ i, k })).sort((x, y) => rank(x.i) - rank(y.i) || x.k - y.k).slice(0, n).map((x) => x.i);
}
