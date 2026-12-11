// Parsing helpers for bank, card and clearing statements (Hebrew and English formats).

/** '₪1,234.50', '-1,234.50', '1,234.50-', '(1,234.50)' -> number. NaN when no number is found. */
export function parseAmount(s) {
  if (typeof s === 'number') return s;
  if (typeof s !== 'string') return NaN;
  let t = s.replace(/[‎‏‪-‮]/g, '').trim(); // strip RTL marks from PDF text
  let neg = false;
  if (/^\(.*\)$/.test(t)) { neg = true; t = t.slice(1, -1); }
  t = t.replace(/[₪$€£]|ILS|NIS|USD|EUR|ש"ח|ש״ח/g, '').trim();
  if (t.endsWith('-')) { neg = !neg; t = t.slice(0, -1).trim(); }
  if (t.startsWith('-')) { neg = !neg; t = t.slice(1).trim(); }
  else if (t.startsWith('+')) t = t.slice(1).trim();
  t = t.replace(/,/g, '').replace(/\s/g, '');
  if (!/^\d+(\.\d+)?$/.test(t)) return NaN;
  const n = Number(t);
  return neg ? -n : n;
}

const pad = (n) => String(n).padStart(2, '0');

/** 'dd/mm/yyyy', 'd.m.yy', 'yyyy-mm-dd' -> 'YYYY-MM-DD', or null when it isn't a real date. */
export function parseDate(s, hint = 'dmy') {
  if (typeof s !== 'string') return null;
  const t = s.trim();
  let y, m, d;
  let x = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (x) { [, y, m, d] = x.map(Number); }
  else {
    x = t.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})$/);
    if (!x) return null;
    const [a, b] = [Number(x[1]), Number(x[2])];
    [d, m] = hint === 'mdy' ? [b, a] : [a, b];
    y = Number(x[3]);
    if (x[3].length === 2) y += 2000;
  }
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}

const norm = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

/** Same date, amount and counterparty = same transaction; keeps the first. */
export function dedupeTransactions(list) {
  // The same charge from two files (or two overlapping statements) counts once. Two rows of one statement
  // with the same date, amount and payee but different descriptions (two salaries) are both real.
  const seen = new Map();
  const out = [];
  for (const t of list ?? []) {
    const key = `${t.date}|${t.amount}|${norm(t.counterparty)}`;
    const prev = seen.get(key) ?? [];
    const dup = prev.some((p) => p.source !== t.source || (p.accountLabel ?? '') !== (t.accountLabel ?? '') || !p.description || !t.description || norm(p.description) === norm(t.description));
    if (dup) continue;
    prev.push(t); seen.set(key, prev);
    out.push(t);
  }
  return out;
}
