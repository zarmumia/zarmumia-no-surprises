// Data quality: what is missing, where, at whom, and how fresh each source is.
import { daysBetween, isDate } from './dates.mjs';

const empty = (v) => v === undefined || v === null || v === '' || (typeof v === 'number' && Number.isNaN(v));

/** Share of records with every required field, and per field how many are missing, by owner. */
export function completeness(records, requiredFields) {
  const list = records ?? [];
  if (!list.length) return { pct: null, missing: [] };
  let complete = 0;
  const byField = new Map();
  for (const r of list) {
    let ok = true;
    for (const f of requiredFields) {
      if (!empty(r[f])) continue;
      ok = false;
      if (!byField.has(f)) byField.set(f, { field: f, count: 0, byOwner: {} });
      const e = byField.get(f);
      e.count++;
      const owner = r.owner || 'Unassigned';
      e.byOwner[owner] = (e.byOwner[owner] ?? 0) + 1;
    }
    if (ok) complete++;
  }
  return { pct: Math.round((complete / list.length) * 100), missing: [...byField.values()].sort((a, b) => b.count - a.count) };
}

export const DEFAULT_STALE_DAYS = {
  transactions: 10, bank: 10, card: 10, clearing: 10,
  sheet: 14, 'google-sheets': 14, excel: 14,
  default: 7,
};

/** Recompute each source's status from its lastUpdated: missing, stale past its limit, or ok. Errors stay errors. */
export function freshness(sources, today, staleDays = DEFAULT_STALE_DAYS) {
  const limits = { ...DEFAULT_STALE_DAYS, ...staleDays };
  return (sources ?? []).map((s) => {
    const limit = limits[s.source] ?? limits.default;
    if (s.status === 'error') return { ...s, limit };
    if (!isDate(s.lastUpdated)) return { ...s, status: 'missing', limit, ageDays: null };
    const ageDays = daysBetween(s.lastUpdated, today);
    return { ...s, status: ageDays > limit ? 'stale' : 'ok', limit, ageDays };
  });
}
