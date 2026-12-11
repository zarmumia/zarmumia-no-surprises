#!/usr/bin/env node
// CLI: node build.mjs <folder> [--today YYYY-MM-DD] [--url <page url>]
// Reads the user folder, writes dashboard.html and summary.md, prints a short JSON report.
// Never touches the network. Missing files = not connected. Invalid records are skipped and reported.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './schema.mjs';
import { computeAll, FILES } from './compute.mjs';
import { buildExceptions } from './exceptions.mjs';
import { renderPage } from './render.mjs';
import { renderSummary } from './summary.mjs';
import { t } from './i18n.mjs';

const KIND = {
  balances: 'balance', transactions: 'transaction', invoices: 'invoice', deals: 'deal', inquiries: 'inquiry',
  deadlines: 'deadline', employees: 'employeeReport', inventory: 'inventoryItem', reviews: 'review', sources: 'sourceStatus',
};

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8').replace(/^﻿/, ''));

export function loadFolder(folder) {
  const errors = [];
  const invalid = {};
  let config = {};
  const cfgPath = join(folder, 'config.json');
  if (existsSync(cfgPath)) {
    try { config = readJson(cfgPath); } catch (e) { errors.push(`config.json: ${e.message}`); }
  }
  // config.json is written in conversation: a wrong shape is reported on the page, never a crash.
  if (config && typeof config === 'object' && !Array.isArray(config)) {
    for (const k of ['stages', 'employees']) {
      if (config[k] === undefined || config[k] === null) continue;
      if (!Array.isArray(config[k])) { errors.push(`config.json: ${k} is not a list`); delete config[k]; continue; }
      const ok = config[k].filter((e) => (k === 'stages' ? e && typeof e === 'object' && typeof e.name === 'string' : e && (typeof e === 'string' || typeof e === 'object')));
      if (ok.length !== config[k].length) errors.push(`config.json: ${config[k].length - ok.length} bad entries in ${k}`);
      config[k] = ok;
    }
  }
  const state = { present: [] };
  for (const name of FILES) {
    const path = join(folder, `${name}.json`);
    state[name] = [];
    if (!existsSync(path)) continue;
    let data;
    try { data = readJson(path); } catch (e) { errors.push(`${name}.json: ${e.message}`); continue; }
    if (!Array.isArray(data)) { errors.push(`${name}.json: not a list`); continue; }
    state.present.push(name);
    for (const r of data) {
      if (validate(KIND[name], r).ok) state[name].push(r);
      else invalid[name] = (invalid[name] ?? 0) + 1;
    }
  }
  state.unreadable = errors.map((e) => e.split(':')[0].replace(/\.json$/, ''));
  return { state, config, errors, invalid };
}

export function build(folder, { today, url } = {}) {
  const day = today ?? new Date().toISOString().slice(0, 10);
  const { state, config, errors, invalid } = loadFolder(folder);
  // Skipped records and unreadable files show on the page as source notes; the user's sources.json is not rewritten.
  const extra = [];
  for (const [name, n] of Object.entries(invalid)) extra.push({ source: name, lastUpdated: null, status: 'error', skipped: n, note: t(config?.language, 'note.invalid', { n }) });
  for (const e of errors) extra.push({ source: e.split(':')[0], lastUpdated: null, status: 'error', note: t(config?.language, 'note.unreadable') });
  state.sources = [...state.sources, ...extra];
  const now = today ? `${day}T12:00:00Z` : new Date().toISOString();
  const computed = computeAll(state, config, day, now);
  computed.exceptions = buildExceptions(state, config, day, computed);
  writeFileSync(join(folder, 'dashboard.html'), renderPage(state, computed, config, day), 'utf8');
  writeFileSync(join(folder, 'summary.md'), renderSummary(computed, config, day, url), 'utf8');
  return {
    exceptions: computed.exceptions.items.length,
    stale: computed.sources.filter((s) => s.status === 'stale').map((s) => s.source),
    missing: FILES.filter((f) => !state.present.includes(f)),
    invalid,
    errors,
  };
}

function main(argv) {
  const args = argv.slice(2);
  const folder = args.find((a, i) => !a.startsWith('--') && !['--today', '--url'].includes(args[i - 1]));
  const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  if (!folder) { console.error('usage: node build.mjs <folder> [--today YYYY-MM-DD] [--url <page url>]'); process.exit(2); }
  const dir = resolve(folder);
  if (!existsSync(dir)) { console.error(`folder not found: ${dir}`); process.exit(1); }
  const today = opt('--today');
  if (today && !/^\d{4}-\d{2}-\d{2}$/.test(today)) { console.error('--today must be YYYY-MM-DD'); process.exit(2); }
  console.log(JSON.stringify(build(dir, { today, url: opt('--url') })));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv);
