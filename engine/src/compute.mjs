// Everything the page, the exceptions and the summary need, computed once from the loaded folder.
import * as money from './money.mjs';
import * as pipeline from './pipeline.mjs';
import * as ops from './ops.mjs';
import { completeness, freshness } from './quality.mjs';
import { dedupeTransactions } from './parse.mjs';
import { daysBetween, isDate, isoWeek } from './dates.mjs';

export const FILES = ['balances', 'transactions', 'invoices', 'deals', 'inquiries', 'deadlines', 'employees', 'inventory', 'reviews', 'sources'];

/** Was this file connected? (state.present lists files that existed; without it, any array counts.) */
export const has = (state, name) => (Array.isArray(state?.present) ? state.present.includes(name) : Array.isArray(state?.[name]));

const MONEY_SOURCES = ['transactions', 'bank', 'card', 'clearing', 'balances'];

/** Most recent week with a report in the last 14 days, else this week. */
function reportWeek(reports, today) {
  const recent = (reports ?? []).map((r) => r.week).filter(Boolean).sort().reverse();
  const current = isoWeek(today);
  const prev = isoWeek(new Date(Date.parse(today + 'T00:00:00Z') - 14 * 86_400_000).toISOString().slice(0, 10));
  return recent.find((w) => w <= current && w >= prev) ?? current;
}

export function computeAll(state, config, today, now = today + 'T12:00:00Z') {
  const upToToday = (state.transactions ?? []).filter((t) => isDate(t.date) && t.date <= today);
  const unique = dedupeTransactions(upToToday);
  const tx = money.dropCoveredCardTotals(unique);
  const cash = money.cashPosition(state.balances ?? []);
  const weeklyOut = has(state, 'transactions') && tx.length ? money.weeklyFixedOut(tx, today) : null;
  const recurring = money.recurringCharges(tx, today);
  const sources = freshness(state.sources ?? [], today, config?.staleDays);

  const srcDate = (key) => sources.find((s) => s.source === key) ?? null;
  const oldest = (...ds) => ds.filter(isDate).sort()[0] ?? null;
  const cashAsOf = oldest(cash.asOf, srcDate('bank')?.lastUpdated, srcDate('balances')?.lastUpdated);
  const incomeAsOf = oldest(srcDate('bank')?.lastUpdated, srcDate('transactions')?.lastUpdated, srcDate('clearing')?.lastUpdated) ?? cash.asOf;
  const forecast = cash.total === null ? null : money.forecast13(cash.total, state.invoices ?? [], recurring, today, state.deadlines ?? []);
  const moneyDates = [cash.asOf, ...sources.filter((s) => MONEY_SOURCES.includes(s.source)).map((s) => s.lastUpdated)].filter(isDate).sort();
  const deals = state.deals ?? [];
  const reports = state.employees ?? [];
  const week = reportWeek(reports, today);

  const gap = money.promisedVsReceived(deals, tx, today, config?.thresholds?.graceDays ?? 7);
  const paidDeals = new Set(gap.matched.map((g) => g.deal.id));
  // The date of each area's data: the oldest of the sources that feed it, so nothing looks fresher than it is.
  const areaDate = (...keys) => { const ss = keys.map(srcDate).filter((s) => s && isDate(s.lastUpdated)).sort((a, b) => a.lastUpdated.localeCompare(b.lastUpdated)); return ss[0] ? { asOf: ss[0].lastUpdated, stale: ss[0].status === 'stale' } : null; };
  const dates = {
    invoices: areaDate('accounting', 'sheet', 'google-sheets', 'excel', 'invoices', 'gmail'), deadlines: areaDate('calendar', 'deadlines'),
    inquiries: areaDate('gmail', 'outlook', 'whatsapp', 'inquiries'), deals: areaDate('crm', 'sheet', 'google-sheets', 'excel', 'deals'),
    employees: areaDate('employees'), inventory: areaDate('store', 'inventory'), reviews: areaDate('reviews'),
  };
  return {
    today,
    dates,
    unreadable: state.unreadable ?? [],
    connected: FILES.filter((f) => f !== 'sources' && has(state, f) && !(state.unreadable ?? []).includes(f)).length,
    tx,
    duplicatesRemoved: upToToday.length - unique.length,
    cash,
    weeklyOut,
    // The forecast can say cash lasts only when it knows what goes out: transactions, and bills or deadlines.
    forecastComplete: Boolean(forecast) && has(state, 'transactions') && (has(state, 'invoices') || has(state, 'deadlines')),
    runway: forecast ? money.weeksUntilNegative(forecast) : money.runwayWeeks(cash.total, weeklyOut),
    cashAsOf,
    incomeAsOf,
    recurring,
    forecast,
    forecastGaps: money.forecastGaps(state.deadlines ?? [], today),
    aging: money.agingReceivables(state.invoices ?? [], today),
    payables: money.upcomingPayables(state.invoices ?? [], state.deadlines ?? [], today, 30, recurring),
    gap,
    cardAndClearing: tx.filter((t) => (t.source === 'card' || t.source === 'clearing') && daysBetween(t.date, today) >= 0 && daysBetween(t.date, today) <= 30),
    moneyAsOf: moneyDates[0] ?? null,
    pipeline: {
      funnel: pipeline.funnel(deals, config),
      bottlenecks: pipeline.bottlenecks(deals, config, today),
      responseRate: pipeline.responseRate(deals, config, now),
      signedThisWeek: pipeline.signedThisWeek(deals, now),
      expectedIncome: pipeline.expectedIncome(deals.filter((d) => !paidDeals.has(d.id)), config),
      unknownStages: pipeline.unknownStages(deals, config),
      closingsByOwner: pipeline.closingsByOwner(deals, now),
      leadSources: pipeline.leadSources(deals),
    },
    deadlines: ops.deadlinesAhead(state.deadlines ?? [], today, 30),
    inquiries: ops.unansweredInquiries(state.inquiries ?? [], now, config?.thresholds?.inquiryHours ?? 24),
    employees: {
      week,
      stuck: ops.employeeStuck(reports, week),
      needsOwner: ops.employeeNeedsOwner(reports, week),
      missing: ops.missingReports(reports, config?.employees ?? [], week),
    },
    inventory: ops.inventoryAlerts(state.inventory ?? []),
    reviews: { toAnswer: ops.reviewsToAnswer(state.reviews ?? []), average: ops.averageRating(state.reviews ?? [], today) },
    quality: { deals: completeness(deals, config?.requiredDealFields ?? ['owner', 'source', 'expected_fee']) },
    sources,
  };
}
