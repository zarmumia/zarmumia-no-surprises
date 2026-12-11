import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPage } from '../src/render.mjs';
import { computeAll } from '../src/compute.mjs';
import { buildExceptions } from '../src/exceptions.mjs';

const today = '2026-12-11';
const page = (state, config) => {
  const computed = computeAll(state, config, today);
  computed.exceptions = buildExceptions(state, config, today, computed);
  return renderPage(state, computed, config, today);
};

test('renders with only a cash snapshot', () => {
  const state = { present: ['balances'], balances: [{ accountLabel: 'Main', balance: 12345, asOf: '2026-12-10' }] };
  const html = page(state, { language: 'en', currency: 'ILS' });
  assert.match(html, /12,345/);
  assert.match(html, /Not connected yet/);
  assert.doesNotMatch(html, /NaN|undefined|null/);
});

test('renders with nothing at all', () => {
  const html = page({ present: [] }, { language: 'en', currency: 'ILS' });
  assert.match(html, /Not connected yet/);
  assert.doesNotMatch(html, /NaN|undefined|>null</);
});

test('Hebrew config -> dir="rtl"', () => {
  const html = page({ present: [] }, { language: 'he', currency: 'ILS' });
  assert.match(html, /<html lang="he" dir="rtl">/);
  assert.match(html, /עדיין לא מחובר/);
});

test('footer credits Zarmumia with a link', () => {
  const html = page({ present: [] }, { language: 'en' });
  assert.match(html, /Built by <a href="https:\/\/zarmumia\.co\.il\/en\/"[^>]*>Zarmumia<\/a>/);
});

test('stale source -> its section shows the as-of date', () => {
  const state = {
    present: ['balances', 'transactions', 'sources'],
    balances: [{ accountLabel: 'Main', balance: 5000, asOf: '2026-11-20' }],
    transactions: [{ id: 'a', date: '2026-11-15', amount: -100, currency: 'ILS', source: 'bank', counterparty: 'X' }],
    sources: [{ source: 'bank', lastUpdated: '2026-11-20', status: 'ok' }],
  };
  const html = page(state, { language: 'en', currency: 'ILS' });
  assert.match(html, /as of 20 Nov 2026/);
  assert.match(html, /class="stale"/);
});

test('owner data is escaped', () => {
  const state = { present: ['inquiries'], inquiries: [{ id: 'q', from: '<script>x</script>', channel: 'mail', received_at: '2026-12-01T00:00:00Z' }] };
  const html = page(state, { language: 'en' });
  assert.doesNotMatch(html, /<script>x/);
  assert.match(html, /&lt;script&gt;/);
});

test('PDF button and print styles', () => {
  const html = page({ present: [] }, { language: 'he' });
  assert.match(html, /id="pdf"/);
  assert.match(html, /הורדה כ-PDF/);
  assert.match(html, /@media print/);
});

test('cash chart has 13 weeks and marks a negative week', () => {
  const state = {
    present: ['balances', 'invoices'],
    balances: [{ accountLabel: 'Main', balance: 1000, asOf: '2026-12-10' }],
    invoices: [{ id: 'p', direction: 'payable', party: 'X', amount: 3000, issued: '2026-12-01', due: '2026-12-30', paid: false }],
  };
  const html = page(state, { language: 'en', currency: 'ILS' });
  assert.equal((html.match(/class="wk/g) || []).length, 13);
  assert.match(html, /class="wk neg"/);
});

test('items that need you are grouped by topic, with a count', () => {
  const state = {
    present: ['inquiries', 'deadlines'],
    inquiries: ['a', 'b', 'c', 'd'].map((id) => ({ id, from: id, channel: 'mail', received_at: '2026-12-01T00:00:00Z' })),
    deadlines: [{ id: 'd', title: 'VAT', kind: 'tax', due: '2026-12-22' }, { id: 'e', title: 'Report', kind: 'tax', due: '2026-12-23' }],
  };
  const html = page(state, { language: 'en' });
  // the 3 most urgent inquiries are at the top; the rest are grouped by topic below
  assert.match(html, /<h3 class="grp[^"]*">Dates <span>2<\/span><\/h3>/);
  assert.match(html, /<h3 class="grp[^"]*">Inquiries <span>1<\/span><\/h3>/);
  assert.ok(html.indexOf(">Dates <span>") < html.indexOf(">Inquiries <span>"));
});

const busy = () => ({
  present: ['balances', 'transactions', 'deals', 'inquiries', 'deadlines', 'sources'],
  balances: [{ accountLabel: 'Main', balance: 7500, asOf: '2026-12-10' }],
  transactions: [
    { id: 'r1', date: '2026-12-01', amount: -10000, currency: 'ILS', source: 'bank', counterparty: 'Rent' },
    { id: 'r2', date: '2026-11-01', amount: -10000, currency: 'ILS', source: 'bank', counterparty: 'Rent' },
    { id: 'c1', date: '2026-12-03', amount: -80, currency: 'ILS', source: 'card', counterparty: 'Cafe' },
  ],
  deals: [{ id: 'd', name: 'Barak', stage: 'signed', created_at: '2026-10-01', stage_since: '2026-11-01', signed_at: '2026-11-01', expected_fee: 9000, expected_payment_date: '2026-11-15' }],
  inquiries: [{ id: 'q', from: 'Lea', channel: 'mail', received_at: '2026-12-01T00:00:00Z' }, { id: 'r', from: 'Ron', channel: 'mail', received_at: '2026-12-02T00:00:00Z' }],
  deadlines: [{ id: 'l', title: 'Lease renewal', kind: 'contract', due: '2027-01-20' }],
  sources: [{ source: 'bank', lastUpdated: '2026-12-10', status: 'ok' }, { source: 'card', lastUpdated: '2026-11-20', status: 'ok' }],
});

test('the top shows the 3 most important things, money first, the rest below', () => {
  const html = page(busy(), { language: 'en', currency: 'ILS' });
  assert.match(html, /<h1>The 3 things that matter today<\/h1>/);
  const top = html.slice(html.indexOf('id="today"'), html.indexOf('id="rest"'));
  assert.equal((top.match(/class="act /g) || []).length, 3);
  assert.match(top, /Cash lasts/);
  assert.match(top, /Barak/);
  assert.ok(html.indexOf('id="promised"') < html.indexOf('id="rest"'));
});

test('forecast says what it cannot include', () => {
  const html = page(busy(), { language: 'en', currency: 'ILS' });
  assert.match(html, /The forecast does not include: Lease renewal/);
});

test('only data from the old source is marked old', () => {
  const html = page(busy(), { language: 'en', currency: 'ILS' });
  const chart = html.slice(html.indexOf('id="forecast"'), html.indexOf('id="forecast"') + 400);
  assert.doesNotMatch(chart, /20 Nov 2026/);
  assert.match(html, /<span class="stale">as of 20 Nov 2026<\/span>/); // card
});

test('repeating charges and recent card charges are separate, each explained', () => {
  const html = page(busy(), { language: 'en', currency: 'ILS' });
  assert.match(html, /id="recurring"/);
  assert.match(html, /id="recent"/);
  assert.match(html, /Cafe/);
});

test('forecast says how much overdue money it leaves out', () => {
  const s = busy();
  s.present.push('invoices');
  s.invoices = [{ id: 'm', direction: 'receivable', party: 'Mizrahi', amount: 7200, issued: '2026-10-01', due: '2026-10-31', paid: false }];
  const html = page(s, { language: 'en', currency: 'ILS' });
  const chart = html.slice(html.indexOf('id="forecast"'));
  assert.match(chart, /Overdue money not included: ₪16,200/);
});

test('I5: data-source warnings are never in the top 3, so page and summary agree', () => {
  const s = { present: ['invoices', 'sources'], invoices: [{ id: 'm', direction: 'receivable', party: 'Mizrahi', amount: 7200, issued: '2026-10-01', due: '2026-10-31', paid: false, source: 'sheet' }], sources: [{ source: 'sheet', lastUpdated: '2026-11-01', status: 'ok' }] };
  const html = page(s, { language: 'en', currency: 'ILS' });
  assert.match(html, /<h1>The one thing that matters today<\/h1>/);
  const top = html.slice(html.indexOf('id="today"'), html.indexOf('id="rest"'));
  assert.doesNotMatch(top, /old/);
});

test('C1: no "13+ weeks" when the forecast has no spending data', () => {
  const html = page({ present: ['balances'], balances: [{ accountLabel: 'Main', balance: 500, asOf: '2026-12-10' }] }, { language: 'en', currency: 'ILS' });
  assert.doesNotMatch(html, /13\+ weeks/);
  assert.match(html, /no spending data/);
});

test('QA I1: nothing connected is not "nothing needs you"', () => {
  const html = page({ present: [] }, { language: 'en', currency: 'ILS' });
  assert.match(html, /<h1>Nothing is connected yet<\/h1>/);
});

test('QA I2: an unreadable file says so, also next to the forecast', () => {
  const s = busy(); s.unreadable = ['invoices'];
  const html = page(s, { language: 'en', currency: 'ILS' });
  assert.match(html, /Could not be read/);
  assert.match(html.slice(html.indexOf('id="forecast"')), /does not include: Invoices \(could not be read\)/);
});

test('QA I6, I7, M3: owner fallback translated, paid deals not expected, label follows the setting', () => {
  const s = busy();
  s.deals.push({ id: 'n', name: 'NoOwner', stage: 'quote', created_at: '2026-12-05', stage_since: '2026-12-05', expected_fee: 100 });
  s.transactions.push({ id: 'p', date: '2026-11-20', amount: 9000, currency: 'ILS', source: 'bank', counterparty: 'Barak' });
  const html = page(s, { language: 'he', currency: 'ILS', thresholds: { inquiryHours: 4 }, stages: [{ name: 'quote', label: 'הצעה', probability: 0.5 }, { name: 'signed', label: 'נחתם', probability: 1 }] });
  assert.doesNotMatch(html, /Unassigned/);
  assert.match(html, /ללא אחראי/);
  assert.match(html, /נענו תוך 4 שעות/);
  assert.match(html, /<bdi dir="ltr">50 ₪<\/bdi><\/b><span>הכנסה צפויה/); // Barak paid -> only 0.5 × 100
});

test('QA I8: panels and figures carry their source date', () => {
  const s = busy(); s.present.push('invoices'); s.invoices = [{ id: 'm', direction: 'receivable', party: 'M', amount: 100, issued: '2026-12-01', due: '2026-12-20', paid: false, source: 'sheet' }];
  s.sources.push({ source: 'sheet', lastUpdated: '2026-12-09', status: 'ok' }, { source: 'gmail', lastUpdated: '2026-12-11', status: 'ok' });
  const html = page(s, { language: 'en', currency: 'ILS' });
  assert.match(html, /<span>Owed to me<\/span><em> <span class="chip">as of 9 Dec 2026/);
  assert.match(html, /Inquiries without an answer <span class="chip">as of 11 Dec 2026/);
});

test('QA M9: zero items has no empty duplicate panel', () => {
  const html = page({ present: ['inquiries'], inquiries: [] }, { language: 'en', currency: 'ILS' });
  assert.equal((html.match(/<h2>What needs you/g) || []).length, 0);
});

test('PDF check 1: every negative amount in Hebrew sits in an LTR element, also inside sentences', () => {
  const html = page(busy(), { language: 'he', currency: 'ILS' });
  const body = html.slice(html.indexOf('<body>'));
  assert.ok(!/[⁦⁩]/.test(body), 'no bare isolate marks left');
  const negs = body.match(/-[\d,]+ ₪/g) ?? [];
  assert.ok(negs.length > 0);
  for (const n of negs) assert.ok(body.includes(`<bdi dir="ltr">${n}</bdi>`), `${n} not wrapped`);
});

test('PDF check 2, 4, 5: dates-and-renewals title, one parenthesis, expected income worked out', () => {
  const s = busy();
  s.deals.push({ id: 'q', name: 'Quote Co', stage: 'quote', created_at: '2026-12-01', stage_since: '2026-12-01', expected_fee: 1000 });
  const html = page(s, { language: 'he', currency: 'ILS', stages: [{ name: 'quote', label: 'הצעה', probability: 0.3 }, { name: 'signed', label: 'נחתם', probability: 0.9 }] });
  assert.match(html, /<h2>מועדים וחידושים/);
  assert.match(html, /Lease renewal \(20\/01\/2027, עוד אין סכום\)/);
  assert.match(html, /Quote Co<\/td><td>הצעה<\/td><td class="n"><bdi dir="ltr">1,000 ₪<\/bdi><\/td><td class="n">30%<\/td><td class="n"><bdi dir="ltr">300 ₪<\/bdi>/);
});

test('PDF check 3: stock and team carry their source date', () => {
  const s = busy(); s.present.push('employees', 'inventory');
  s.employees = []; s.inventory = [];
  s.sources.push({ source: 'employees', lastUpdated: '2026-12-10', status: 'ok' }, { source: 'store', lastUpdated: '2026-12-09', status: 'ok' });
  const html = page(s, { language: 'en', currency: 'ILS', employees: [] });
  assert.match(html, /<h2>Employees <span class="chip">as of 10 Dec 2026/);
  assert.match(html, /<h2>Inventory <span class="chip">as of 9 Dec 2026/);
});

test('QA2 C1: no markup inside attributes (chart tooltips stay plain text)', () => {
  const html = page(busy(), { language: 'he', currency: 'ILS' });
  for (const m of html.matchAll(/title="([^"]*)"/g)) assert.doesNotMatch(m[1], /<|⁦|⁩/, m[1]);
  assert.doesNotMatch(html, /title="[^"]*<bdi/);
});

test('QA2 I2: bank only, the forecast note says bills are missing, not bank statements', () => {
  const s = busy(); s.present = s.present.filter((p) => p !== 'invoices' && p !== 'deadlines'); s.invoices = []; s.deadlines = [];
  const html = page(s, { language: 'he', currency: 'ILS' });
  assert.doesNotMatch(html, /אחרי חיבור דפי הבנק/);
  assert.match(html, /רק חיובים קבועים מהבנק/);
});

test('QA2 I3: unreadable invoices, the to-pay figure says bills are missing and carries no fresh date', () => {
  const s = busy(); s.present = s.present.filter((p) => p !== 'invoices'); s.invoices = []; s.unreadable = ['invoices'];
  const html = page(s, { language: 'he', currency: 'ILS' });
  const fig = html.match(/<div class="fig[^"]*"><b>[^]*?<span>לתשלום, 30 יום<\/span>(.*?)<\/div>/);
  assert.ok(fig, 'figure shown');
  assert.match(fig[1], /בלי החשבוניות/);
  assert.doesNotMatch(html, /<h2>חייבים לעסק <span class="chip">/);
});

test('review address: a web address becomes a link, anything else stays text', () => {
  const s = busy(); s.present.push('reviews');
  s.reviews = [
    { id: 'r1', platform: 'Google', rating: 2, text: 'Slow', date: '2026-12-08', replied: false, address: 'https://example.com/r1' },
    { id: 'r2', platform: 'Google', rating: 3, text: 'Meh', date: '2026-12-07', replied: false, address: 'javascript:alert(1)' },
  ];
  const html = page(s, { language: 'en', currency: 'ILS' });
  assert.match(html, /<a href="https:\/\/example\.com\/r1" rel="noopener">Slow<\/a>/);
  assert.doesNotMatch(html, /href="javascript/);
});
