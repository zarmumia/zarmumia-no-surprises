// Deals / cases pipeline. Ported from zarmumia/ceo-dashboard metrics.js;
// the stages, stuck limits and probabilities now come from config.stages.

const DAY = 86_400_000;

/** Parse a timestamp; returns null (never NaN) when it's missing or malformed. */
export function toTime(value) {
  if (value === null || value === undefined || value === '') return null;
  const t = new Date(value).getTime();
  return Number.isNaN(t) ? null : t;
}

const days = (a, b) => {
  const ta = toTime(a), tb = toTime(b);
  return ta === null || tb === null ? null : (ta - tb) / DAY;
};
const within = (now, d, limit) => { const x = days(now, d); return x !== null && x >= 0 && x <= limit; };
const stagesOf = (config) => config?.stages ?? [];

/** How many deals sit in each configured stage right now. */
export function funnel(deals, config) {
  const counts = Object.fromEntries(stagesOf(config).map((s) => [s.name, 0]));
  for (const d of deals ?? []) if (d.stage in counts) counts[d.stage]++;
  return stagesOf(config).map((s) => ({ key: s.name, label: s.label ?? s.name, count: counts[s.name] }));
}

/** Deals whose stage isn't configured: shown in data quality instead of disappearing. */
export function unknownStages(deals, config) {
  const known = new Set(stagesOf(config).map((s) => s.name));
  return (deals ?? []).filter((d) => !known.has(d.stage)).length;
}

/** Each deal stuck in its stage longer than that stage's stuckDays, longest first. */
export function bottlenecks(deals, config, today) {
  const limits = new Map(stagesOf(config).filter((s) => typeof s.stuckDays === 'number').map((s) => [s.name, s.stuckDays]));
  const out = [];
  for (const d of deals ?? []) {
    if (!limits.has(d.stage)) continue;
    const n = days(today, d.stage_since);
    const limit = limits.get(d.stage);
    if (n !== null && n > limit) out.push({ deal: d, stage: d.stage, days: n, limit, owner: d.owner ?? null });
  }
  return out.sort((a, b) => b.days - b.limit - (a.days - a.limit));
}

/**
 * Share of leads created in the last N days (config.responseWindowDays, default 7) that got a first
 * response within config.thresholds.inquiryHours (default 24): an inquiry goes cold within hours.
 */
export function responseRate(deals, config, today) {
  const win = config?.responseWindowDays ?? 7;
  const hours = config?.thresholds?.inquiryHours ?? 24;
  const recent = (deals ?? []).filter((d) => within(today, d.created_at, win));
  if (!recent.length) return null;
  return recent.filter((d) => { const h = days(d.first_contact_at, d.created_at); return h !== null && h >= 0 && h * 24 <= hours; }).length / recent.length;
}

export function signedThisWeek(deals, today) {
  return (deals ?? []).filter((d) => within(today, d.signed_at, 7)).length;
}

/** Expected income from open deals: fee × the stage's probability. */
export function expectedIncome(deals, config) {
  const p = Object.fromEntries(stagesOf(config).map((s) => [s.name, s.probability ?? 0]));
  return Math.round((deals ?? []).reduce((sum, d) => sum + (p[d.stage] ?? 0) * (d.expected_fee ?? 0), 0));
}

export function closingsByOwner(deals, today, windowDays = 30) {
  const map = {};
  for (const d of deals ?? []) {
    if (within(today, d.signed_at, windowDays)) { const k = d.owner || 'Unassigned'; map[k] = (map[k] ?? 0) + 1; }
  }
  return Object.entries(map).map(([owner, count]) => ({ owner, count })).sort((a, b) => b.count - a.count);
}

export function leadSources(deals) {
  const map = {};
  for (const d of deals ?? []) { const k = d.source || 'Unknown'; map[k] = (map[k] ?? 0) + 1; }
  const total = (deals ?? []).length || 1;
  return Object.entries(map).map(([source, count]) => ({ source, count, share: count / total })).sort((a, b) => b.count - a.count);
}
