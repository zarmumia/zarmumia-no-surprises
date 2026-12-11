// Operations: deadlines, inquiries, employees, inventory, reviews.
import { addDays, daysBetween, isDate } from './dates.mjs';

/** Deadlines from today up to `days` ahead, soonest first. Auto-renewing items get decideBy = due − 14 days. */
export function deadlinesAhead(deadlines, today, days = 30) {
  return (deadlines ?? [])
    // A missed deadline stays for 30 days (until it is marked done), so it never quietly disappears.
    .filter((d) => isDate(d.due) && !d.done && daysBetween(d.due, today) <= 30 && daysBetween(today, d.due) <= days)
    .map((d) => ({ ...(d.autoRenews ? { ...d, decideBy: addDays(d.due, -14) } : d), overdue: d.due < today }))
    .sort((a, b) => a.due.localeCompare(b.due));
}

const ms = (v) => { const t = Date.parse(v); return Number.isNaN(t) ? null : t; };

/** Inquiries without an answer for at least warnHours, longest waiting first. `now` is a timestamp or date. */
export function unansweredInquiries(inquiries, now, warnHours = 24) {
  const n = ms(now);
  if (n === null) return [];
  const out = [];
  for (const q of inquiries ?? []) {
    if (q.answered_at) continue;
    const r = ms(q.received_at);
    if (r === null) continue;
    const hoursWaiting = Math.floor((n - r) / 3_600_000);
    if (hoursWaiting >= warnHours) out.push({ inquiry: q, hoursWaiting });
  }
  return out.sort((a, b) => b.hoursWaiting - a.hoursWaiting);
}

const ofWeek = (reports, week) => (reports ?? []).filter((r) => r.week === week);
const flat = (reports, week, field) => ofWeek(reports, week).flatMap((r) => (r[field] ?? []).map((item) => ({ employee: r.employee, item })));

export const employeeStuck = (reports, week) => flat(reports, week, 'stuck');
export const employeeNeedsOwner = (reports, week) => flat(reports, week, 'needsOwner');
export function missingReports(reports, employees, week) {
  const got = new Set(ofWeek(reports, week).map((r) => r.employee));
  return (employees ?? []).filter((e) => !got.has(e));
}

/** runningOut: below reorderPoint, or (without one) less than a week of sales. deadStock: stock that didn't sell in 28 days. */
export function inventoryAlerts(items) {
  const runningOut = [], deadStock = [];
  for (const i of items ?? []) {
    if (typeof i.onHand !== 'number' || typeof i.sold28d !== 'number') continue;
    const low = typeof i.reorderPoint === 'number' ? i.onHand < i.reorderPoint : i.onHand < i.sold28d / 4;
    if (low) runningOut.push(i);
    else if (i.onHand > 0 && i.sold28d === 0) deadStock.push(i);
  }
  return { runningOut, deadStock };
}

export function reviewsToAnswer(reviews) {
  return (reviews ?? []).filter((r) => r.replied === false).sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

/** Average rating over the last `days` days, one decimal; null when there are none. */
export function averageRating(reviews, today, days = 90) {
  const recent = (reviews ?? []).filter((r) => isDate(r.date) && typeof r.rating === 'number' && daysBetween(r.date, today) >= 0 && daysBetween(r.date, today) <= days);
  if (!recent.length) return null;
  return Math.round((recent.reduce((s, r) => s + r.rating, 0) / recent.length) * 10) / 10;
}
