// Date helpers on 'YYYY-MM-DD' strings, all in UTC so time zones never shift a day.
const DAY = 86_400_000;
export const toMs = (d) => (typeof d === 'string' ? Date.parse(d.slice(0, 10) + 'T00:00:00Z') : NaN);
export const fromMs = (ms) => new Date(ms).toISOString().slice(0, 10);
export const isDate = (d) => !Number.isNaN(toMs(d));
export const addDays = (d, n) => fromMs(toMs(d) + n * DAY);
/** Whole days from a to b (b - a); NaN when either is not a date. */
export const daysBetween = (a, b) => Math.round((toMs(b) - toMs(a)) / DAY);
export function addMonths(d, n) {
  const [y, m, day] = d.slice(0, 10).split('-').map(Number);
  const target = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, last));
  return fromMs(target.getTime());
}
/** Monday of the week that contains d. */
export function mondayOf(d) {
  const wd = new Date(toMs(d)).getUTCDay(); // 0 = Sunday
  return addDays(d, -((wd + 6) % 7));
}
/** ISO week label 'YYYY-Www'. */
export function isoWeek(d) {
  const t = new Date(toMs(d));
  const wd = (t.getUTCDay() + 6) % 7;
  t.setUTCDate(t.getUTCDate() - wd + 3); // Thursday of this week
  const y = t.getUTCFullYear();
  const first = new Date(Date.UTC(y, 0, 4));
  const w = 1 + Math.round(((t - first) / DAY - 3 + ((first.getUTCDay() + 6) % 7)) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}
