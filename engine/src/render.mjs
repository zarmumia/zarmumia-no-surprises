import { billFor } from './money.mjs';
// The dashboard page: one static HTML file, inline CSS, RTL-aware, printable to PDF.
// Every value from the owner's data is escaped before it joins the HTML.
import { has } from './compute.mjs';
import { fmtMoney, fmtDate, sourceLabel, weekLabel } from './i18n.mjs';
import { AREA_ORDER, topItems as pickTop } from './exceptions.mjs';
import { P } from './page-strings.mjs';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CSS = `/* VOICE work: a financial paper's graphics desk, for one owner, every morning
   IDEA the owner's morning briefing sheet: what needs you by topic, then the money, then the rest
   PICTURE the 13-week bank balance as columns around a zero line
   COLOUR Zarmumia teal leads in a full-width band, white panels, brick for urgent, amber for soon
   TYPE Heebo 800 display + Heebo text (Hebrew and Latin)
   LAYOUT band with finding + key figures; grouped list beside sticky chart; panels in two columns; phone stacks */
:root{color-scheme:light dark;--bg:light-dark(#F4F7F6,#0D1716);--panel:light-dark(#FFFFFF,#14211F);--ink:light-dark(#122321,#E6EFED);--mute:light-dark(#4F625E,#9FB3AF);--line:light-dark(#D9E3E0,#24332F);--teal:#0E6B66;--teal2:light-dark(#0E6B66,#5FC4BB);--tint:light-dark(#E3F0EE,#17302D);--hi:light-dark(#B42318,#FF8A80);--hiT:light-dark(#FDECEA,#3A1A17);--md:light-dark(#9A5B00,#F2B45C);--mdT:light-dark(#FFF4E0,#33260F)}
:root[data-theme=light]{color-scheme:light}
:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;margin:0;padding:0;min-width:0}
body{background:var(--bg);color:var(--ink);font:16px/1.55 Heebo,"Segoe UI",system-ui,-apple-system,Arial,sans-serif;overflow-x:clip}
a{color:var(--teal2)}
.band{background:var(--teal);color:#fff;padding:clamp(22px,3.5vw,44px) max(4vw,16px) clamp(24px,3vw,36px)}
.in,.wrap{max-width:1240px;margin:0 auto}
.top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;font-size:14px}
#pdf{font:600 14px/1 Heebo,"Segoe UI",system-ui,sans-serif;color:var(--teal);background:#fff;border:0;border-radius:999px;padding:12px 18px;min-height:44px;cursor:pointer}
#pdf:hover{background:#E3F0EE}
#pdf:focus-visible{outline:3px solid #FFD166;outline-offset:2px}
h1{font-size:clamp(30px,4.4vw,48px);line-height:1.05;letter-spacing:-.02em;font-weight:800;margin:18px 0 22px;max-width:22ch}
.figs{display:grid;grid-template-columns:repeat(auto-fit,minmax(10em,1fr));gap:1px;background:rgba(255,255,255,.22);border-radius:14px;overflow:hidden}
.fig{background:#0B5A56;padding:14px 16px}
.fig b{display:block;font-size:clamp(22px,2.6vw,30px);line-height:1.15;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}
.fig span{font-size:14px}
.fig.warn b{color:#FFD166}
.fig em{display:block;font-style:normal;margin-top:4px}
main{padding:clamp(18px,2.5vw,32px) max(4vw,16px)}
.lead{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:18px;align-items:start}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:18px}
.full{grid-column:1/-1}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:clamp(16px,2vw,24px)}
.sticky{position:sticky;top:16px}
.col{display:grid;gap:18px}
h2{font-size:20px;line-height:1.2;font-weight:800;margin-bottom:4px}
h3{font-size:15px;font-weight:700;margin:18px 0 6px}
h3.grp{display:flex;align-items:center;gap:8px;font-size:15px;margin:20px 0 0;padding-bottom:6px;border-bottom:2px solid var(--ink)}
h3.grp:first-of-type{margin-top:8px}
h3.grp span{font-size:13px;font-weight:700;background:var(--tint);color:var(--teal2);border-radius:999px;padding:0 9px;line-height:1.6}
h3.grp.high span{background:var(--hiT);color:var(--hi)}
.sub{color:var(--mute);font-size:14px;margin-bottom:12px}
.acts{list-style:none}
.act{display:grid;grid-template-columns:12px minmax(0,1fr);column-gap:12px;padding:11px 0;border-top:1px solid var(--line)}
.act:first-child{border-top:0}
.dot{width:12px;height:12px;border-radius:50%;background:var(--md);margin-top:6px}
.act.high .dot{background:var(--hi);box-shadow:0 0 0 4px var(--hiT)}
.act b{font-weight:700}
.act p{color:var(--mute);font-size:14px}
.act .next{color:var(--ink);font-size:14px;margin-top:2px}
.act .next::before{content:"→ ";color:var(--teal2);font-weight:700}
[dir=rtl] .act .next::before{content:"← "}
.clear{list-style:none;margin-top:14px;padding-top:12px;border-top:1px solid var(--line);color:var(--mute);font-size:14px;columns:2 16em;column-gap:20px}
.clear li::before{content:"✓ ";color:var(--teal2);font-weight:700}
.chart{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:3px;height:210px;margin-top:26px;position:relative}
.chart.below{margin-bottom:22px}
.wk{position:relative}
.wk i{position:absolute;left:0;right:0;background:var(--teal2);border-radius:3px 3px 0 0}
.wk.neg i{background:var(--hi);border-radius:0 0 3px 3px}
.wk s{position:absolute;left:50%;transform:translateX(-50%);text-decoration:none;font-size:13px;font-weight:700;white-space:nowrap;padding:2px 0}
.wk.neg s{color:var(--hi)}
.zero{position:absolute;left:0;right:0;border-top:1.5px solid var(--ink);z-index:1}
.ticks{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:3px;font-size:13px;color:var(--mute);margin-top:6px;text-align:center}
.ticks span:nth-child(even){visibility:hidden}
.note{font-size:15px;margin-top:12px;font-weight:600}
.note.bad{color:var(--hi)}
details{margin-top:12px}
summary{cursor:pointer;color:var(--teal2);font-weight:600;font-size:14px;padding:6px 0}
.scroll{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{text-align:start;padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top}
th{color:var(--mute);font-weight:600;font-size:13px}
td.n,th.n{text-align:end;white-space:nowrap;font-variant-numeric:tabular-nums}
td.d{white-space:nowrap;color:var(--mute);font-variant-numeric:tabular-nums}
td.neg{color:var(--hi);font-weight:700}
.aging{display:flex;height:22px;border-radius:6px;overflow:hidden;margin:10px 0 8px;background:var(--tint)}
.aging i{display:block;height:100%}
.legend{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:var(--mute);margin-bottom:6px}
.legend span::before{content:"";display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--c);margin-inline-end:6px}
.legend b{color:var(--ink);font-weight:700;margin-inline-start:4px;white-space:nowrap}
.rows{display:grid;gap:6px;margin-top:6px}
.row{display:grid;grid-template-columns:minmax(6em,9em) minmax(0,1fr) auto;gap:10px;align-items:center;font-size:14px}
.row .tr{height:14px;background:var(--tint);border-radius:4px;overflow:hidden}
.row .tr i{display:block;height:100%;background:var(--teal2)}
.row b{font-variant-numeric:tabular-nums}
.kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(8em,1fr));gap:10px;margin:6px 0 4px}
.kv div{border-inline-start:3px solid var(--teal2);padding-inline-start:10px}
.kv b{display:block;font-size:22px;font-weight:800;line-height:1.2;font-variant-numeric:tabular-nums}
.kv span{font-size:13px;color:var(--mute)}
.empty{border:1.5px dashed var(--line);border-radius:12px;padding:14px;color:var(--mute);font-size:14px}
.empty b{display:block;color:var(--ink)}
.none{color:var(--mute);font-size:14px}
.chip{display:inline-block;border-radius:6px;padding:1px 8px;font-size:13px;font-weight:600;background:var(--tint);color:var(--teal2);white-space:nowrap}
.stale.wrap{white-space:normal}
.stale{display:inline-block;border-radius:6px;padding:1px 8px;font-size:13px;font-weight:600;background:var(--mdT);color:var(--md);white-space:nowrap}
.band .stale{background:#FFD166;color:#3D2A00}
.band .chip{background:rgba(255,255,255,.18);color:#fff}
.meta{color:var(--mute);font-size:13px;margin-top:8px}
footer{text-align:center;color:var(--mute);font-size:13px;padding:8px 16px 32px}
@media (max-width:900px){.lead{grid-template-columns:minmax(0,1fr)}.sticky{position:static}}
@media (max-width:700px){.grid{grid-template-columns:minmax(0,1fr)}.chart{height:170px}.row{grid-template-columns:minmax(5em,7em) minmax(0,1fr) auto}}
@media (max-width:600px){table{font-size:13px}th,td{padding:6px 4px}}
@media print{
:root{color-scheme:light}
body{background:#fff;font-size:12px}
#pdf{display:none}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact}
.band{padding:16px}
main{padding:12px 0}
.lead,.grid{display:block}
.panel{break-inside:avoid;margin-bottom:12px;border-color:#ccc}
.sticky{position:static}
details>summary{display:none}
}`;

const SCRIPT = `{const b=document.getElementById('pdf');const open=()=>document.querySelectorAll('details').forEach((d)=>{d.open=true});addEventListener('beforeprint',open);if(b)b.addEventListener('click',()=>{open();print()})}`;

const AGE = [['current', 'var(--teal2)'], ['d1_30', '#7FB7B1'], ['d31_60', 'var(--md)'], ['d61_90', '#D9772B'], ['d90plus', 'var(--hi)']];

export function renderPage(state, computed, config, today) {
  const lang = config?.language === 'he' ? 'he' : 'en';
  const L = P[lang];
  const $ = (n) => esc(fmtMoney(n, config));
  const D = (d) => esc(fmtDate(d, config));
  const c = computed;
  const ex = c.exceptions ?? { items: [], allClear: [] };
  const srcOf = (key) => c.sources.find((s) => s.source === key) ?? null;
  const cashAsOf = c.cashAsOf ?? c.cash.asOf;
  const cashOld = Boolean(cashAsOf && daysOld(cashAsOf, today) > 10) || srcOf('bank')?.status === 'stale';

  const unread = (c.unreadable ?? []);
  const empty = (key) => (unread.includes(key === 'money' ? 'transactions' : key)
    ? `<div class="empty"><b>${esc(L.unreadable)}</b>${esc(L.unreadableHow)}</div>`
    : `<div class="empty"><b>${esc(L.notConnected)}</b>${esc(L.howTo[key])}</div>`);
  const dateTag = (k) => (!unread.includes(k) && c.dates?.[k] ? asOfTag(c.dates[k].asOf, c.dates[k].stale) : '');
  const none = () => `<p class="none">${esc(L.none)}</p>`;
  const asOfTag = (d, stale) => (d ? ` <span class="${stale ? 'stale' : 'chip'}">${esc(L.asOf(fmtDate(d, config)))}</span>` : '');
  const table = (heads, rows) => `<div class="scroll"><table>${heads ? `<thead><tr>${heads.map((h) => `<th${h.n ? ' class="n"' : ''}>${esc(h.t ?? h)}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.join('')}</tbody></table></div>`;
  const tr = (cells) => `<tr>${cells.map((x) => (typeof x === 'object' ? `<td class="${x.cls ?? ''}">${x.h}</td>` : `<td>${x}</td>`)).join('')}</tr>`;
  const num = (h, neg = false) => ({ h, cls: neg ? 'n neg' : 'n' });
  const dcell = (d, neg = false) => ({ h: D(d), cls: neg ? 'd neg' : 'd' });
  const panel = (title, body, { sub = '', cls = '', extra = '', id = '' } = {}) =>
    `<section class="panel ${cls}"${id ? ` id="${id}"` : ''}><h2>${esc(title)}${extra}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}${body}</section>`;

  // Band: the finding and the key figures
  const figs = [];
  figs.push(`<div class="fig${cashOld ? ' warn' : ''}"><b>${c.cash.total === null ? '—' : $(c.cash.total)}</b><span>${esc(L.cash)}</span>${cashAsOf ? `<em>${asOfTag(cashAsOf, cashOld)}</em>` : ''}</div>`);
  if (c.runway !== null || c.forecastComplete) figs.push(`<div class="fig${c.runway !== null && c.runway < (config?.thresholds?.runwayWeeksWarn ?? 4) ? ' warn' : ''}"><b>${esc(c.runway === null ? L.over13 : L.weeks(c.runway))}</b><span>${esc(L.runway)}</span></div>`);
  if (has(state, 'invoices')) {
    const owed = AGE.reduce((s, [k]) => s + c.aging[k], 0);
    figs.push(`<div class="fig"><b>${$(owed)}</b><span>${esc(L.owedTotal)}</span>${c.dates?.invoices ? `<em>${dateTag('invoices')}</em>` : ''}</div>`);
  }
  if (has(state, 'invoices') || has(state, 'deadlines')) {
    figs.push(`<div class="fig"><b>${$(c.payables.reduce((s, p) => s + Math.abs(p.amount), 0))}</b><span>${esc(L.dueTotal)}</span>${unread.includes('invoices') ? `<em><span class="stale wrap">${esc(L.withoutBills)}</span></em>` : c.dates?.invoices ? `<em>${dateTag('invoices')}</em>` : ''}</div>`);
  }
  const name = config?.businessName ?? '';
  const band = `<header class="band"><div class="in">
<div class="top"><span>${name ? `<b>${esc(name)}</b> · ` : ''}${esc(L.updated(fmtDate(today, config)))}</span><button id="pdf" type="button">${esc(L.pdf)}</button></div>
<h1>${esc((nTop => nTop ? L.topN(nTop) : !c.connected ? L.nothingConnected : L.allGood)(pickTop(ex.items.filter((i) => i.area !== 'sources'), 3).length))}</h1>
<div class="figs">${figs.join('')}</div>
</div></header>`;

  // The top: the few things that matter most (money first), then everything else by topic
  const topItems = pickTop(ex.items.filter((i) => i.area !== 'sources'), 3);
  const restItems = ex.items.filter((i) => !topItems.includes(i));
  const act = (i) => `<li class="act ${i.severity}"><span class="dot"></span><div><b>${esc(i.title)}</b>${asOfTag(i.asOf, i.stale)}<p>${esc(i.detail)}</p><p class="next">${esc(i.nextStep)}</p></div></li>`;
  const today3 = topItems.length ? panel(L.needsList, `<ul class="acts">${topItems.map(act).join('')}</ul>`, { sub: restItems.length ? esc(L.topSub) : '', id: 'today' }) : '<span id="today"></span>';
  const groups = AREA_ORDER.map((area) => ({ area, items: restItems.filter((i) => i.area === area) })).filter((g) => g.items.length);
  const restActs = groups.map((g) => `<h3 class="grp${g.items.some((i) => i.severity === 'high') ? ' high' : ''}">${esc(L.area[g.area] ?? g.area)} <span>${g.items.length}</span></h3><ul class="acts">${g.items.map(act).join('')}</ul>`).join('');
  const clear = ex.allClear.length ? `<ul class="clear">${ex.allClear.map((x) => `<li>${esc(x.text)}</li>`).join('')}</ul>` : '';
  const rest = restActs || clear ? panel(restItems.length ? L.rest(restItems.length) : L.okList, restActs + clear, { id: 'rest', cls: 'full' }) : `<span id="rest"></span>`;

  // The picture: 13-week bank balance
  let chart;
  const lateIn = c.aging.items.filter((i) => i.daysOverdue > 0).reduce((s, i) => s + i.amount, 0) + c.gap.unmatched.reduce((s, g) => s + (g.deal.expected_fee ?? 0), 0);
  const noSpend = c.forecast && !c.forecastComplete ? `<p class="meta">${esc(has(state, 'transactions') ? L.onlyRecurring : L.noSpend)}</p>` : '';
  const overdueNote = lateIn > 0 ? `<p class="meta">${esc(L.overdueOut(fmtMoney(lateIn, config)))}</p>` : '';
  const unreadMoney = unread.filter((f) => ['invoices', 'deadlines', 'transactions', 'balances'].includes(f));
  const unreadNote = unreadMoney.length ? `<p class="meta">${esc(L.forecastUnreadable(unreadMoney.map((f) => sourceLabel(lang, config, f)).join(', ')))}</p>` : '';
  const gaps = (c.forecastGaps ?? []).length ? `<p class="meta">${esc(L.forecastMissing(c.forecastGaps.map((g) => `${g.title} (${fmtDate(g.due, config)}, ${L.noAmountYet})`).join(', ')))}</p>` : '';
  if (!c.forecast) chart = panel(L.chart, empty(c.cash.total === null && !has(state, 'transactions') ? 'money' : 'forecast'), { cls: 'sticky', id: 'forecast' });
  else {
    const vals = c.forecast.map((r) => r.closing);
    const hi = Math.max(0, ...vals), lo = Math.min(0, ...vals);
    const range = hi - lo || 1;
    const zero = (hi / range) * 100; // % from the top where 0 sits
    const minI = vals.indexOf(Math.min(...vals));
    const labelled = new Set([0, 12, minI]);
    const cols = c.forecast.map((r, i) => {
      const h = (Math.abs(r.closing) / range) * 100;
      const neg = r.closing < 0;
      const bar = neg ? `top:${zero.toFixed(2)}%;height:${h.toFixed(2)}%` : `bottom:${(100 - zero).toFixed(2)}%;height:${h.toFixed(2)}%`;
      const lab = labelled.has(i) ? `<s style="${neg ? `top:${(zero + h).toFixed(2)}%` : `bottom:${(100 - zero + h).toFixed(2)}%`}">${$(r.closing)}</s>` : '';
      return `<div class="wk${neg ? ' neg' : ''}" title="${D(r.weekStart)}: ${$(r.closing)}"><i style="${bar}"></i>${lab}</div>`;
    }).join('');
    const ticks = c.forecast.map((r) => `<span>${esc(shortDate(r.weekStart, lang))}</span>`).join('');
    const low = c.forecast[minI];
    const finding = low.closing < c.forecast[0].closing ? L.lowest(fmtMoney(low.closing, config), fmtDate(low.weekStart, config)) : L.neverBelow(fmtMoney(c.forecast[0].closing, config));
    const numbers = table([L.weekOf, { t: L.inflow, n: 1 }, { t: L.outflow, n: 1 }, { t: L.closing, n: 1 }],
      c.forecast.map((r) => tr([dcell(r.weekStart), num($(r.inflow)), num($(r.outflow)), num($(r.closing), r.closing < 0)])));
    chart = panel(L.chart, `<div class="chart${lo < 0 ? ' below' : ''}"><div class="zero" style="top:${zero.toFixed(2)}%"></div>${cols}</div><div class="ticks">${ticks}</div>
<p class="note${low.closing < 0 ? ' bad' : ''}">${esc(finding)}</p>
${noSpend}${unreadNote}${overdueNote}${gaps}<details><summary>${esc(L.inNumbers)}</summary>${numbers}</details>`, { cls: 'sticky', id: 'forecast', extra: asOfTag(cashAsOf, cashOld) });
  }

  // Owed to me
  let owed;
  if (!has(state, 'invoices')) owed = empty('invoices');
  else if (!c.aging.items.length) owed = none();
  else {
    const total = AGE.reduce((s, [k]) => s + c.aging[k], 0) || 1;
    owed = `<div class="aging">${AGE.map(([k, col]) => (c.aging[k] > 0 ? `<i style="width:${((c.aging[k] / total) * 100).toFixed(2)}%;background:${col}"></i>` : '')).join('')}</div>
<div class="legend">${AGE.map(([k, col]) => `<span style="--c:${col}">${esc(L[k])}<b>${$(c.aging[k])}</b></span>`).join('')}</div>
${table(null, c.aging.items.slice(0, 12).map((i) => tr([esc(i.party), { h: i.daysOverdue ? esc(L.days(i.daysOverdue)) : esc(L.current), cls: i.daysOverdue > 30 ? 'd neg' : 'd' }, num($(i.amount))])))}`;
  }

  // I owe
  const owe = has(state, 'invoices') || has(state, 'deadlines')
    ? (c.payables.length ? table(null, c.payables.map((p) => tr([dcell(p.due, p.overdue), esc(p.title), num($(Math.abs(p.amount)))]))) : none())
    : empty('invoices');

  // Next 30 days
  const next30 = has(state, 'deadlines')
    ? (c.deadlines.length ? table(null, c.deadlines.map((d) => tr([dcell(d.due, d.overdue), `${esc(d.title)}${billFor(d, state.invoices)?.paid ? ` <span class="chip">${esc(L.paidChip)}</span>` : ''}${d.autoRenews ? ` <span class="stale wrap">${esc(L.renews)} · ${esc(L.decideBy(fmtDate(d.decideBy, config)))}</span>` : ''}`, num(typeof d.amount === 'number' ? $(d.amount) : '')]))) : none())
    : empty('deadlines');

  // Inquiries
  const inq = has(state, 'inquiries')
    ? (c.inquiries.length ? table(null, c.inquiries.map((q) => tr([`<b>${esc(q.inquiry.from)}</b>${q.inquiry.summary ? `<br><span class="none">${esc(q.inquiry.summary)}</span>` : ''}`, esc(q.inquiry.channel), num(esc(L.hours(q.hoursWaiting)), q.hoursWaiting > 48)]))) : none())
    : empty('inquiries');

  // Deals
  let deals;
  if (!has(state, 'deals')) deals = empty('deals');
  else {
    const p = c.pipeline;
    const kv = [`<div><b>${$(p.expectedIncome)}</b><span>${esc(L.expected)}</span></div>`, `<div><b>${esc(p.signedThisWeek)}</b><span>${esc(L.signedWeek)}</span></div>`];
    if (p.responseRate !== null) kv.push(`<div><b><bdi>${Math.round(p.responseRate * 100)}%</bdi></b><span>${esc(L.responseRate(config?.thresholds?.inquiryHours ?? 24, config?.responseWindowDays ?? 7))}</span></div>`);
    // Expected income, worked out deal by deal, so the owner can check it.
    const prob = Object.fromEntries((config?.stages ?? []).map((s) => [s.name, s.probability ?? 0]));
    const paid = new Set(c.gap.matched.map((g) => g.deal.id));
    const counted = (state.deals ?? []).filter((d) => !paid.has(d.id) && (prob[d.stage] ?? 0) > 0 && d.expected_fee > 0);
    const how = counted.length ? `<details><summary>${esc(L.howExpected)}</summary>${table([{ t: '' }, { t: '' }, { t: L.fields.expected_fee, n: 1 }, { t: L.chance, n: 1 }, { t: L.worth, n: 1 }], counted.map((d) => tr([esc(d.name), esc(labelOf(config, d.stage)), num($(d.expected_fee)), num(`${Math.round(prob[d.stage] * 100)}%`), num($(Math.round(prob[d.stage] * d.expected_fee)))])))}</details>` : '';
    const max = Math.max(1, ...p.funnel.map((f) => f.count));
    deals = `<div class="kv">${kv.join('')}</div>${how}<h3>${esc(L.funnel)}</h3><div class="rows">${p.funnel.map((f) => `<div class="row"><span>${esc(f.label)}</span><span class="tr"><i style="width:${((f.count / max) * 100).toFixed(1)}%"></i></span><b>${esc(f.count)}</b></div>`).join('')}</div>`;
    deals += `<h3>${esc(L.stuckDeals)}</h3>` + (p.bottlenecks.length ? table(null, p.bottlenecks.map((b) => tr([`<b>${esc(b.deal.name ?? b.deal.id)}</b>`, esc(labelOf(config, b.stage)), num(esc(L.days(Math.floor(b.days))), true), esc(b.owner ?? '')]))) : none());
    if (p.unknownStages) deals += `<p class="meta">${esc(L.unknownStages(p.unknownStages))}</p>`;
  }

  // Team
  let team;
  if (!has(state, 'employees')) team = empty('employees');
  else {
    const e = c.employees;
    const rows = [
      ...e.needsOwner.map((x) => tr([`<b>${esc(x.employee)}</b>`, `<span class="stale">${esc(L.needsOwner)}</span>`, esc(x.item)])),
      ...e.stuck.map((x) => tr([`<b>${esc(x.employee)}</b>`, `<span class="chip">${esc(L.employeeStuck)}</span>`, esc(x.item)])),
      ...e.missing.map((n) => tr([`<b>${esc(n)}</b>`, `<span class="stale">${esc(L.missingReports)}</span>`, ''])),
    ];
    team = rows.length ? table(null, rows) : none();
  }

  // Stock
  const stock = has(state, 'inventory')
    ? (c.inventory.runningOut.length || c.inventory.deadStock.length
      ? (c.inventory.runningOut.length ? `<h3>${esc(L.runningOut)}</h3>` + table([{ t: '' }, { t: L.onHand, n: 1 }, { t: L.sold, n: 1 }], c.inventory.runningOut.map((i) => tr([esc(i.name), num(esc(i.onHand), true), num(esc(i.sold28d))]))) : '')
        + (c.inventory.deadStock.length ? `<h3>${esc(L.deadStock)}</h3>` + table([{ t: '' }, { t: L.onHand, n: 1 }], c.inventory.deadStock.map((i) => tr([esc(i.name), num(esc(i.onHand))]))) : '')
      : none())
    : empty('inventory');

  // Reviews
  const rev = has(state, 'reviews')
    ? `<div class="kv"><div><b>${c.reviews.average === null ? '—' : esc(c.reviews.average) + ' ★'}</b><span>${esc(L.average)}</span></div><div><b>${esc(c.reviews.toAnswer.length)}</b><span>${esc(L.toAnswer)}</span></div></div>`
      + (c.reviews.toAnswer.length ? table(null, c.reviews.toAnswer.slice(0, 12).map((r) => tr([dcell(r.date), `<span${r.rating <= 3 ? ' style="color:var(--hi)"' : ''}>${esc('★'.repeat(Math.max(0, Math.min(5, Math.round(r.rating)))))}</span> ${esc(r.platform)}`, r.address && /^https?:\/\//.test(r.address) ? `<a href="${esc(r.address)}" rel="noopener">${esc(trunc(r.text, 90))}</a>` : esc(trunc(r.text, 90))]))) : '')
    : empty('reviews');

  // Repeating charges, card and clearing
  let flows = '';
  if (c.recurring.length) flows += table(null, c.recurring.map((r) => tr([esc(r.counterparty), num(`${$(Math.abs(r.amount))} ${esc(L[r.cadence])}`), dcell(r.nextDate)])));
  if (c.duplicatesRemoved > 0) flows += `<p class="meta">${esc(L.dupes(c.duplicatesRemoved))}</p>`;
  if (!flows) flows = has(state, 'transactions') ? none() : empty('money');
  const cardSrc = [srcOf('card'), srcOf('clearing')].filter(Boolean).sort((x, y) => String(x.lastUpdated).localeCompare(String(y.lastUpdated)))[0];
  const recent = c.cardAndClearing.length
    ? panel(L.recent, `<details><summary>${esc(L.cardClearing)}</summary>${table(null, c.cardAndClearing.slice(0, 40).map((t) => tr([dcell(t.date), esc(t.counterparty ?? t.description ?? ''), num($(t.amount), t.amount < 0)])))}</details>`, { sub: esc(L.recentSub), id: 'recent', extra: cardSrc?.lastUpdated ? asOfTag(cardSrc.lastUpdated, cardSrc.status === 'stale') : '' })
    : '';

  // Promised vs received
  const promised = has(state, 'deals')
    ? ((c.gap.matched.length + c.gap.unmatched.length + c.gap.pending.length)
      ? table(null, [
        ...c.gap.unmatched.map((g) => tr([`<b>${esc(g.deal.name)}</b>`, `<span class="stale">${esc(L.unmatched)}</span> ${D(g.expected)}`, num($(g.deal.expected_fee), true)])),
        ...c.gap.pending.map((g) => tr([esc(g.deal.name), `<span class="chip">${esc(L.pending)}</span> ${D(g.expected)}`, num($(g.deal.expected_fee))])),
        ...c.gap.matched.map((g) => tr([esc(g.deal.name), `${esc(g.probable ? L.matchedProbably(g.tx.counterparty ?? '') : L.matched)} ${D(g.tx.date)}`, num($(g.tx.amount))])),
      ])
      : none())
    : empty('deals');

  // Data quality and sources
  let q = '';
  const dq = c.quality.deals;
  if (has(state, 'deals') && dq.pct !== null) {
    q += `<p class="sub">${esc(L.complete(dq.pct))}</p>`;
    if (dq.missing.length) q += table([{ t: L.missingAt }, { t: '', n: 1 }, { t: '' }], dq.missing.map((m) => tr([esc(L.fields?.[m.field] ?? m.field), num(esc(m.count)), esc(Object.entries(m.byOwner).map(([o, n]) => `${o === 'Unassigned' ? L.unassigned : o}: ${n}`).join(', '))])));
  }
  q += c.sources.length
    ? table([L.source, L.lastUpdated, L.status], c.sources.map((s) => tr([esc(sourceLabel(lang, config, s.source)), dcell(s.lastUpdated), s.status === 'ok' ? `<span class="chip">${esc(L.st.ok)}</span>` : `<span class="stale">${esc(L.st[s.status] ?? s.status)}</span>${s.note ? ' ' + esc(s.note) : ''}`])))
    : empty('sources');

  return ltr(`<!doctype html>
<html lang="${lang}" dir="${lang === 'he' ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(L.title(name))}</title>
<meta name="claude:search" content="${esc(L.search)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;700;800&display=swap">
<style>${CSS}</style>
</head>
<body>
${band}
<main><div class="wrap">
<div class="lead"><div class="col">${today3}${panel(L.promised, promised, { sub: esc(L.promisedSub), id: 'promised' })}</div>${chart}</div>
<div class="grid">${rest}</div>
<div class="grid">
${panel(L.owedToMe, owed, { extra: dateTag('invoices') })}
${panel(L.iOwe, owe, { extra: dateTag('invoices') })}
${panel(L.next30, next30, { extra: dateTag('deadlines') })}
${panel(L.inquiries, inq, { extra: dateTag('inquiries') })}
${panel(L.deals, deals, { extra: dateTag('deals') })}
${panel(L.employees, team, { sub: has(state, 'employees') ? esc(weekLabel(c.employees.week, config)) : '', extra: dateTag('employees') })}
${panel(L.recurring, flows, { sub: c.recurring.length ? esc(L.recurringSub) : '', id: 'recurring' })}
${recent}
${panel(L.inventory, stock, { extra: dateTag('inventory') })}
${panel(L.reviews, rev, { extra: dateTag('reviews') })}
${panel(L.quality, q, { cls: 'full' })}
</div>
</div></main>
<footer><p>${esc(L.footer)}</p><p>${esc(L.built)} <a href="${L.link}" rel="noopener">Zarmumia</a></p></footer>
<script>${SCRIPT}</script>
</body>
</html>
`);
}

/** Amounts are isolated left-to-right (U+2066…U+2069); on the page that becomes <bdi dir="ltr">, so the minus stays with the number inside Hebrew sentences, in the browser and in the PDF. Only balanced pairs are converted. */
function ltr(html) {
  // Text only: inside a tag (an attribute such as title="…") the marks are just removed, never turned into markup.
  return html.split(/(<[^>]*>)/).map((part) => (part.startsWith('<')
    ? part.replace(/[\u2066\u2069]/g, '')
    : part.replace(/\u2066([^\u2066\u2069]*)\u2069/g, '<bdi dir="ltr">$1</bdi>').replace(/[\u2066\u2069]/g, ''))).join('');
}

function daysOld(d, today) { return Math.round((Date.parse(today + 'T00:00:00Z') - Date.parse(d.slice(0, 10) + 'T00:00:00Z')) / 86_400_000); }
function labelOf(config, stage) { return (config?.stages ?? []).find((s) => s.name === stage)?.label ?? stage; }
function trunc(s, n) { const x = String(s ?? ''); return x.length > n ? x.slice(0, n - 1) + '…' : x; }
function shortDate(d, lang) {
  const [, m, day] = d.split('-');
  return lang === 'he' ? `${+day}/${+m}` : new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}
