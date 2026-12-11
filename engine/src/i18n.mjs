// Page and summary strings. Hebrew uses infinitive next steps, so it reads well for any owner.

export function fmtMoney(n, config) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '—';
  if (config?.language === 'he') {
    // Built by hand and isolated left-to-right, so the minus stays with the number in Hebrew text.
    let sym = config?.currency || 'ILS';
    try { sym = new Intl.NumberFormat('he-IL', { style: 'currency', currency: sym }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? sym; } catch {}
    const body = Math.round(Math.abs(n)).toLocaleString('en-US');
    return '\u2066' + (n < 0 ? '-' : '') + body + ' ' + sym + '\u2069';
  }
  const locale = 'en-US';
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: config?.currency || 'ILS', maximumFractionDigits: 0 }).format(n);
  } catch {
    return `${Math.round(n).toLocaleString(locale)} ${config?.currency ?? ''}`.trim();
  }
}

export function fmtDate(d, config) {
  if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(d)) return '—';
  const [y, m, day] = d.slice(0, 10).split('-');
  return config?.language === 'he' ? `${day}/${m}/${y}` : new Date(Date.UTC(+y, +m - 1, +day)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

const S = {
  en: {
    'x.runway.title': (p) => (p.weeks === 0 ? 'Cash goes below zero this week' : p.weeks === 1 ? 'Cash lasts about 1 more week' : `Cash lasts about ${p.weeks} more weeks`),
    'x.runway.detail': (p) => (p.week ? `By the forecast it goes below zero in the week of ${p.week}. In the bank now: ${p.cash}.` : `${p.cash} in the bank, about ${p.out} going out a week.`),
    'x.runway.next': () => 'Look at the 13-week table and at who owes you money.',
    'x.negative.title': (p) => `Cash goes below zero in the week of ${p.week}`,
    'x.negative.detail': (p) => `Forecast for that week: ${p.closing}.`,
    'x.negative.next': () => 'Check which payments can move, and which invoices to chase first.',
    'x.gap.title': (p) => `${p.name}: signed, money not in yet`,
    'x.gap.detail': (p) => `${p.fee} expected by ${p.expected}, ${dEn(p.days)} ago.`,
    'x.gap.next': () => 'Check with the client. Claude can draft a reminder for you to send.',
    'x.overdue.title': (p) => `${p.party} owes ${p.amount}`,
    'x.overdue.detail': (p) => `${dEn(p.days)} past due.`,
    'x.overdue.next': () => 'Send a reminder. Claude can draft it; you send it.',
    'x.minus.title': () => 'The account is already below zero',
    'x.minus.detail': (p) => `In the bank now: ${p.cash}.`,
    'x.minus.next': () => 'Look at who owes you money and which payments can wait. Talk to your bank or accountant if needed.',
    'x.payable.title': (p) => `To pay: ${p.title}, ${p.amount}`,
    'x.payable.detail': (p) => (p.overdue ? `Was due ${p.due}.` : `Due ${p.due}.`),
    'x.payable.next': () => 'Make sure the money is there and pay on time.',
    'x.recurring.title': (p) => `New repeating charge: ${p.party}`,
    'x.recurring.detail': (p) => `${p.amount} ${p.cadence === 'yearly' ? 'a year' : 'a month'}, next on ${p.next}.`,
    'x.recurring.next': () => 'Make sure you meant to subscribe.',
    'x.deadline.title': (p) => `${p.title} on ${p.due}`,
    'x.deadline.detail': (p) => (p.amount ? `Amount: ${p.amount}.` : p.days === 0 ? 'Today.' : p.days === 1 ? 'Tomorrow.' : `In ${p.days} days.`),
    'x.deadline.next': () => 'Put time for it in the calendar.',
    'x.deadlineLate.title': (p) => `${p.title} was due ${p.due}. Done?`,
    'x.deadlineLate.detail': (p) => `${p.days === 1 ? '1 day' : p.days + ' days'} ago${p.amount ? `, amount ${p.amount}` : ''}.`,
    'x.deadlineLate.next': () => 'If it was done, tell Claude and it will be marked done. If not, take care of it today.',
    'x.renew.title': (p) => `${p.title} renews by itself on ${p.due}`,
    'x.renew.detail': (p) => `To change or cancel, decide by ${p.decideBy}.`,
    'x.renew.next': () => 'Decide: keep, change or cancel.',
    'x.inquiry.title': (p) => `${p.from} is waiting for an answer`,
    'x.inquiry.detail': (p) => `${p.hours} hours, by ${p.channel}.${p.summary ? ' ' + p.summary : ''}`,
    'x.inquiry.next': () => 'Answer today. Claude can draft a reply.',
    'x.stuck.title': (p) => `${p.name} is stuck in "${p.stage}"`,
    'x.stuck.detail': (p) => `${dEn(p.days)} (limit ${p.limit})${p.owner ? `, with ${p.owner}` : ''}.`,
    'x.stuck.next': () => 'Ask what is blocking it and decide the next step.',
    'x.needsOwner.title': (p) => `${p.employee} needs you: ${p.item}`,
    'x.needsOwner.detail': () => 'From this week\'s report.',
    'x.needsOwner.next': () => 'Answer or decide.',
    'x.missingReports.title': (p) => `No weekly report from ${p.names}`,
    'x.missingReports.detail': (p) => `For the week of ${p.week}.`,
    'x.missingReports.next': () => 'Send a reminder. Claude can draft it.',
    'x.stock.title': (p) => `${p.name} is running out`,
    'x.stock.detail': (p) => `${p.onHand} left, ${p.sold} sold in 28 days.`,
    'x.stock.next': () => 'Order more.',
    'x.reviews.title': (p) => (p.n === 1 ? '1 review waiting for a reply' : `${p.n} reviews waiting for a reply`),
    'x.reviews.detail': (p) => (p.low ? `${p.low} of them 3 stars or less.` : 'All of them 4 stars or more.'),
    'x.reviews.next': () => 'Reply, starting with the low ones. Claude can draft replies.',
    'x.source.skipped.title': (p) => `${p.source}: we skipped ${p.n === 1 ? '1 record' : p.n + ' records'} we could not read`,
    'x.source.stale.title': (p) => `${p.source} data is ${dEn(p.days)} old`,
    'x.source.missing.title': (p) => `${p.source}: no data yet`,
    'x.source.error.title': (p) => `${p.source}: could not read it`,
    'x.source.detail': (p) => (p.note ? p.note : 'Numbers from it may be out of date.'),
    'x.source.next': () => 'Refresh it, or upload a new file.',
    'clear.money': () => 'Cash covers more than the warning line',
    'clear.money13': () => 'Cash stays above zero for the next 13 weeks',
    'clear.gap': () => 'Every signed deal that should have paid, paid',
    'clear.receivables': () => 'No invoice is badly late',
    'clear.payables': () => 'No payments due in the next 7 days',
    'clear.deadlines': () => 'No deadlines in the next 14 days',
    'clear.inquiries': () => 'No inquiry is waiting for an answer',
    'clear.deals': () => 'No deal is stuck',
    'clear.employees': () => 'Every employee reported, nobody is waiting for you',
    'clear.inventory': () => 'Nothing is running out',
    'clear.reviews': () => 'No reviews waiting for a reply',
    'clear.sources': () => 'All data is up to date',
    'note.invalid': (p) => (p.n === 1 ? '1 record could not be read and was skipped' : `${p.n} records could not be read and were skipped`),
    'note.unreadable': () => 'The file could not be read',
  },
  he: {
    'x.runway.title': (p) => (p.weeks === 0 ? 'הכסף יורד מתחת לאפס השבוע' : p.weeks === 1 ? 'הכסף מספיק לעוד שבוע בערך' : p.weeks === 2 ? 'הכסף מספיק לעוד שבועיים בערך' : `הכסף מספיק לעוד כ-${p.weeks} שבועות`),
    'x.runway.detail': (p) => (p.week ? `לפי התחזית, היתרה יורדת מתחת לאפס בשבוע של ${p.week}. עכשיו בבנק: ${p.cash}.` : `${p.cash} בבנק, וכ-${p.out} יוצאים בשבוע.`),
    'x.runway.next': () => 'לעבור על טבלת 13 השבועות ועל מי שחייב כסף לעסק.',
    'x.negative.title': (p) => `היתרה יורדת מתחת לאפס בשבוע של ${p.week}`,
    'x.negative.detail': (p) => `התחזית לאותו שבוע: ${p.closing}.`,
    'x.negative.next': () => 'לבדוק אילו תשלומים אפשר להזיז, ואילו חשבוניות לגבות קודם.',
    'x.gap.title': (p) => `${p.name}: נחתם, הכסף עוד לא נכנס`,
    'x.gap.detail': (p) => `${p.fee} היו אמורים להיכנס עד ${p.expected}, לפני ${dHe(p.days)}.`,
    'x.gap.next': () => 'לברר עם הלקוח. Claude יכול לנסח תזכורת, והשליחה שלך.',
    'x.overdue.title': (p) => `חוב של ${p.party}: ${p.amount}`,
    'x.overdue.detail': (p) => `${dHe(p.days)} אחרי מועד התשלום.`,
    'x.overdue.next': () => 'לשלוח תזכורת. Claude מנסח, והשליחה שלך.',
    'x.minus.title': () => 'החשבון כבר במינוס',
    'x.minus.detail': (p) => `עכשיו בבנק: ${p.cash}.`,
    'x.minus.next': () => 'לבדוק מי חייב כסף לעסק ואילו תשלומים יכולים לחכות. אם צריך, לדבר עם הבנק או עם רואה החשבון.',
    'x.payable.title': (p) => `לתשלום: ${p.title}, ${p.amount}`,
    'x.payable.detail': (p) => (p.overdue ? `היה לתשלום ב-${p.due}.` : `לתשלום עד ${p.due}.`),
    'x.payable.next': () => 'לוודא שיש כיסוי ולשלם בזמן.',
    'x.recurring.title': (p) => `חיוב קבוע חדש: ${p.party}`,
    'x.recurring.detail': (p) => `${p.amount} ${p.cadence === 'yearly' ? 'בשנה' : 'בחודש'}, הבא ב-${p.next}.`,
    'x.recurring.next': () => 'לוודא שזה מנוי שבאמת רצית.',
    'x.deadline.title': (p) => `${p.title} ב-${p.due}`,
    'x.deadline.detail': (p) => (p.amount ? `סכום: ${p.amount}.` : p.days === 0 ? 'היום.' : p.days === 1 ? 'מחר.' : `בעוד ${dHe(p.days)}.`),
    'x.deadline.next': () => 'לשריין לזה זמן ביומן.',
    'x.deadlineLate.title': (p) => `${p.title} היה אמור להיות ב-${p.due}. בוצע?`,
    'x.deadlineLate.detail': (p) => `לפני ${dHe(p.days)}${p.amount ? `, סכום ${p.amount}` : ''}.`,
    'x.deadlineLate.next': () => 'אם זה בוצע, אפשר לספר ל-Claude והוא יסמן. אם לא, לטפל בזה היום.',
    'x.renew.title': (p) => `${p.title} מתחדש לבד ב-${p.due}`,
    'x.renew.detail': (p) => `כדי לשנות או לבטל, להחליט עד ${p.decideBy}.`,
    'x.renew.next': () => 'להחליט: להשאיר, לשנות או לבטל.',
    'x.inquiry.title': (p) => `פנייה ${pre('מ', p.from)} בלי תשובה`,
    'x.inquiry.detail': (p) => `${p.hours === 1 ? 'שעה' : p.hours === 2 ? 'שעתיים' : p.hours + ' שעות'}, ${pre('ב', p.channel)}.${p.summary ? ' ' + p.summary : ''}`,
    'x.inquiry.next': () => 'לענות היום. Claude יכול לנסח תשובה.',
    'x.stuck.title': (p) => `העסקה ${p.name} תקועה בשלב "${p.stage}"`,
    'x.stuck.detail': (p) => `${dHe(p.days)} (המגבלה ${p.limit})${p.owner ? `, אצל ${p.owner}` : ''}.`,
    'x.stuck.next': () => 'לברר מה עוצר ולהחליט על הצעד הבא.',
    'x.needsOwner.title': (p) => `נדרשת החלטה שלך (${p.employee}): ${p.item}`,
    'x.needsOwner.detail': () => 'מהדיווח השבועי.',
    'x.needsOwner.next': () => 'לענות או להחליט.',
    'x.missingReports.title': (p) => `אין דיווח שבועי מ: ${p.names}`,
    'x.missingReports.detail': (p) => `לשבוע ${p.week}.`,
    'x.missingReports.next': () => 'לשלוח תזכורת. Claude יכול לנסח אותה.',
    'x.stock.title': (p) => `המלאי של ${p.name} נגמר בקרוב`,
    'x.stock.detail': (p) => `נשארו ${p.onHand}, נמכרו ${p.sold} ב-28 ימים.`,
    'x.stock.next': () => 'להזמין עוד.',
    'x.reviews.title': (p) => (p.n === 1 ? 'ביקורת אחת מחכה לתגובה' : `${p.n} ביקורות מחכות לתגובה`),
    'x.reviews.detail': (p) => (p.low ? (p.n === 1 ? 'עם 3 כוכבים או פחות.' : p.low === 1 ? 'אחת מהן עם 3 כוכבים או פחות.' : `${p.low} מהן עם 3 כוכבים או פחות.`) : (p.n === 1 ? 'עם 4 כוכבים ומעלה.' : 'כולן עם 4 כוכבים ומעלה.')),
    'x.reviews.next': () => 'להגיב, קודם לנמוכות. Claude יכול לנסח תגובות.',
    'x.source.skipped.title': (p) => `${p.source}: דילגנו על ${p.n === 1 ? 'רשומה אחת' : p.n + ' רשומות'} שלא הצלחנו לקרוא`,
    'x.source.stale.title': (p) => `המידע ${pre('מ', p.source)} בן ${dHe(p.days)}`,
    'x.source.missing.title': (p) => `${p.source}: אין עדיין מידע`,
    'x.source.error.title': (p) => `${p.source}: לא הצלחנו לקרוא`,
    'x.source.detail': (p) => (p.note ? p.note : 'מספרים שמבוססים עליו אולי לא עדכניים.'),
    'x.source.next': () => 'לרענן, או להעלות קובץ חדש.',
    'clear.money': () => 'הכסף בבנק מכסה יותר מקו האזהרה',
    'clear.money13': () => 'הכסף נשאר מעל אפס ב-13 השבועות הקרובים',
    'clear.gap': () => 'כל עסקה חתומה שהיה צריך לשלם עליה, שולמה',
    'clear.receivables': () => 'אין חשבונית באיחור גדול',
    'clear.payables': () => 'אין תשלומים ב-7 הימים הקרובים',
    'clear.deadlines': () => 'אין מועדים ב-14 הימים הקרובים',
    'clear.inquiries': () => 'אין פנייה שמחכה לתשובה',
    'clear.deals': () => 'אין עסקה תקועה',
    'clear.employees': () => 'כל העובדים דיווחו, ואף אחד לא מחכה לך',
    'clear.inventory': () => 'שום פריט לא עומד להיגמר',
    'clear.reviews': () => 'אין ביקורות שמחכות לתגובה',
    'clear.sources': () => 'כל המידע עדכני',
    'note.invalid': (p) => (p.n === 1 ? 'רשומה אחת לא נקראה ודולגה' : `${p.n} רשומות לא נקראו ודולגו`),
    'note.unreadable': () => 'לא הצלחנו לקרוא את הקובץ',
  },
};

export function t(lang, key, params = {}) {
  const table = S[lang] ?? S.en;
  const f = table[key] ?? S.en[key];
  return f ? f(params) : key;
}

export const LANGS = Object.keys(S);

const SOURCE_LABELS = {
  en: { bank: 'Bank', card: 'Credit card', clearing: 'Card clearing', transactions: 'Transactions', balances: 'Bank balance', invoices: 'Invoices', deals: 'Deals', inquiries: 'Inquiries', deadlines: 'Deadlines', employees: 'Employees\' reports', inventory: 'Inventory', reviews: 'Reviews', sheet: 'Sheet', 'google-sheets': 'Google Sheet', excel: 'Excel', gmail: 'Mail', calendar: 'Calendar', crm: 'CRM', store: 'Store', accounting: 'Accounting', whatsapp: 'WhatsApp', config: 'Settings' },
  he: { bank: 'בנק', card: 'כרטיס אשראי', clearing: 'סליקה', transactions: 'תנועות', balances: 'יתרה בבנק', invoices: 'חשבוניות', deals: 'עסקאות', inquiries: 'פניות', deadlines: 'מועדים', employees: 'דיווחי עובדים', inventory: 'מלאי', reviews: 'ביקורות', sheet: 'גיליון', 'google-sheets': 'גיליון גוגל', excel: 'אקסל', gmail: 'מייל', calendar: 'יומן', crm: 'CRM', store: 'חנות', accounting: 'הנהלת חשבונות', whatsapp: 'וואטסאפ', config: 'הגדרות' },
};

/** The owner's own label first (config.sourceLabels), then ours, then the raw key. */
export function sourceLabel(lang, config, key) {
  const k = String(key ?? '').replace(/\.json$/, '');
  return config?.sourceLabels?.[k] ?? (SOURCE_LABELS[lang] ?? SOURCE_LABELS.en)[k] ?? k;
}

/** 'YYYY-Www' -> the week's dates (Monday to Sunday) the owner can read. */
export function weekLabel(week, config) {
  const m = /^(\d{4})-W(\d{2})$/.exec(String(week ?? ''));
  if (!m) return String(week ?? '');
  const jan4 = Date.UTC(+m[1], 0, 4);
  const mon = jan4 - ((new Date(jan4).getUTCDay() + 6) % 7) * 86_400_000 + (+m[2] - 1) * 7 * 86_400_000;
  const a = new Date(mon), b = new Date(mon + 6 * 86_400_000);
  if (config?.language === 'he') return `\u2066${a.getUTCDate()}/${a.getUTCMonth() + 1}–${b.getUTCDate()}/${b.getUTCMonth() + 1}\u2069`;
  const mo = (d) => d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });
  return a.getUTCMonth() === b.getUTCMonth() ? `${a.getUTCDate()}–${b.getUTCDate()} ${mo(b)}` : `${a.getUTCDate()} ${mo(a)} – ${b.getUTCDate()} ${mo(b)}`;
}

function dEn(n) { return n === 1 ? '1 day' : `${n} days`; }
function dHe(n) { return n === 1 ? 'יום אחד' : n === 2 ? 'יומיים' : `${n} ימים`; }
/** Hebrew prefix letter: joined to a Hebrew word, with a hyphen before anything else (מ-Dana, ב-email). */
function pre(letter, word) { const w = String(word ?? ''); return /^[\u0590-\u05FF]/.test(w) ? letter + w : `${letter}-${w}`; }
