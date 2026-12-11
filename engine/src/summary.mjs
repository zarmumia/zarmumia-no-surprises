import { topItems } from './exceptions.mjs';
// The morning summary: plain text, at most 12 lines, only what needs the owner.
import { fmtMoney, fmtDate, sourceLabel } from './i18n.mjs';

const T = {
  en: {
    hello: (d) => `Good morning. Your business on ${d}:`,
    cash: (c, w, d, c0) => `Cash: ${c}${w === null ? '' : c0 < 0 ? ', already below zero' : w === 0 ? ', runs out this week' : w === 1 ? ', about 1 week' : `, about ${w} weeks`}${d ? ` (as of ${d})` : ''}.`,
    noCash: 'Cash: not connected yet.',
    more: (n) => `…and ${n} more on the page.`,
    none: 'Nothing needs you today.',
    nothing: 'Nothing is connected yet. Ask Claude to set up your dashboard to start.',
    clear: (n) => `All clear in ${n} areas.`,
    stale: (list) => `Out of date: ${list}.`,
    broken: (list) => `Could not be read: ${list}.`,
    link: (u) => `The page: ${u}`,
  },
  he: {
    hello: (d) => `בוקר טוב. העסק שלך ב-${d}:`,
    cash: (c, w, d, c0) => `כסף: ${c}${w === null ? '' : c0 < 0 ? ', כבר במינוס' : w === 0 ? ', נגמר השבוע' : w === 1 ? ', לשבוע בערך' : w === 2 ? ', לשבועיים בערך' : `, לכ-${w} שבועות`}${d ? ` (נכון ל-${d})` : ''}.`,
    noCash: 'כסף: עדיין לא מחובר.',
    more: (n) => `…ועוד ${n} בדף.`,
    none: 'שום דבר לא מחכה לך היום.',
    nothing: 'עוד שום דבר לא מחובר. אפשר לבקש מ-Claude להקים את הדשבורד כדי להתחיל.',
    clear: (n) => `הכול בסדר ב-${n} תחומים.`,
    stale: (list) => `לא עדכני: ${list}.`,
    broken: (list) => `לא הצלחנו לקרוא: ${list}.`,
    link: (u) => `הדף: ${u}`,
  },
};

export function renderSummary(computed, config, today, pageUrl) {
  const lang = config?.language === 'he' ? 'he' : 'en';
  const L = T[lang];
  const c = computed;
  const lines = [L.hello(fmtDate(today, config))];
  lines.push(c.cash?.total === null || c.cash?.total === undefined
    ? L.noCash
    : L.cash(fmtMoney(c.cash.total, config), c.runway ?? null, (c.cashAsOf ?? c.cash.asOf) ? fmtDate(c.cashAsOf ?? c.cash.asOf, config) : null, c.cash.total));
  const items = (c.exceptions?.items ?? []).filter((i) => i.area !== 'sources');
  for (const i of topItems(items, 3)) lines.push(`• ${i.title}. ${i.nextStep}`);
  if (items.length > 3) lines.push(L.more(items.length - 3));
  if (!items.length) lines.push(c.connected === 0 ? L.nothing : L.none);
  const clear = c.exceptions?.allClear ?? [];
  const areas = new Set(clear.map((x) => x.area)).size;
  if (clear.length) lines.push(clear.length === 1 ? `✓ ${clear[0].text}.` : L.clear(areas));
  const named = (st) => (c.sources ?? []).filter((s) => st(s.status)).map((s) => sourceLabel(lang, config, s.source)).join(', ');
  const old = named((x) => x === 'stale' || x === 'missing');
  const broken = (c.sources ?? []).filter((s) => s.status === 'error' && !s.skipped).map((s) => sourceLabel(lang, config, s.source)).join(', ');
  const skipped = (c.sources ?? []).filter((s) => s.status === 'error' && s.skipped).map((s) => `${sourceLabel(lang, config, s.source)}: ${s.note}`);
  const parts = [old && L.stale(old), broken && L.broken(broken), ...skipped.map((x) => x + '.')].filter(Boolean);
  if (parts.length) lines.push(parts.join(' '));
  if (pageUrl) lines.push(L.link(pageUrl));
  return lines.join('\n') + '\n';
}
