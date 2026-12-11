// Ported from zarmumia/ceo-dashboard metrics.test.mjs; constants now come from config.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as m from '../src/pipeline.mjs';

const CEO_CONFIG = {
  stages: [
    { name: 'new', label: 'Open leads', stuckDays: 2 },
    { name: 'contacted', label: 'In conversation', stuckDays: 7 },
    { name: 'signed', label: 'Signed', probability: 0.6 },
    { name: 'waiting_docs', label: 'Collecting docs', stuckDays: 21, probability: 0.7 },
    { name: 'filed', label: 'Filed, waiting', stuckDays: 120, probability: 0.9 },
    { name: 'paid', label: 'Money received' },
  ],
};
const NOW = '2026-10-20T12:00:00';
const c = (o) => ({ owner: 'Rep A', source: 'Website', stage: 'new', created_at: NOW, stage_since: NOW, ...o });

test('funnel counts every stage, including empty ones', () => {
  const f = m.funnel([c({ stage: 'new' }), c({ stage: 'new' }), c({ stage: 'filed' })], CEO_CONFIG);
  assert.equal(f.find((s) => s.key === 'new').count, 2);
  assert.equal(f.find((s) => s.key === 'paid').count, 0);
  assert.equal(f.length, CEO_CONFIG.stages.length);
});

test('bottlenecks flag cases stuck past the limit', () => {
  const b = m.bottlenecks([c({ id: 'x', stage: 'waiting_docs', stage_since: '2026-09-01T00:00:00' }), c({ stage: 'waiting_docs' })], CEO_CONFIG, NOW);
  assert.equal(b.length, 1);
  assert.equal(b[0].stage, 'waiting_docs');
  assert.equal(b[0].limit, 21);
  assert.equal(b[0].deal.id, 'x');
  assert.equal(b[0].owner, 'Rep A');
  assert.equal(Math.floor(b[0].days), 49);
});

test('response rate looks only at the last 7 days', () => {
  const cases = [c({ first_contact_at: NOW }), c({ first_contact_at: null }), c({ created_at: '2026-09-01T00:00:00', first_contact_at: null })];
  assert.equal(m.responseRate(cases, CEO_CONFIG, NOW), 0.5);
  assert.equal(m.responseRate([], CEO_CONFIG, NOW), null);
});

test('expected income weights fees by stage', () => {
  assert.equal(m.expectedIncome([c({ stage: 'filed', expected_fee: 1000 }), c({ stage: 'new', expected_fee: 1000 })], CEO_CONFIG), 900);
});

test('signed this week', () => {
  assert.equal(m.signedThisWeek([c({ signed_at: NOW }), c({ signed_at: '2026-09-01' }), c({})], NOW), 1);
});

test('closings by owner are sorted', () => {
  const r = m.closingsByOwner([c({ signed_at: NOW, owner: 'B' }), c({ signed_at: NOW, owner: 'B' }), c({ signed_at: NOW, owner: 'A' })], NOW);
  assert.deepEqual(r.map((x) => x.owner), ['B', 'A']);
});

test('malformed dates are reported, never silently counted', () => {
  const bad = [c({ stage: 'waiting_docs', stage_since: '20/10/2026' }), c({ created_at: 'not a date', first_contact_at: NOW })];
  assert.deepEqual(m.bottlenecks(bad, CEO_CONFIG, NOW), []);
  assert.equal(m.responseRate(bad, CEO_CONFIG, NOW), 0);
});

test('unknown stages are surfaced instead of vanishing from the funnel', () => {
  assert.equal(m.unknownStages([c({ stage: 'new' }), c({ stage: 'on_hold' })], CEO_CONFIG), 1);
});

test('toTime never returns NaN', () => {
  assert.equal(m.toTime('nope'), null);
  assert.equal(m.toTime(null), null);
  assert.equal(typeof m.toTime(NOW), 'number');
});

test('lead sources share', () => {
  const s = m.leadSources([c({ source: 'A' }), c({ source: 'A' }), c({ source: 'B' }), c({ source: null })]);
  assert.equal(s[0].source, 'A');
  assert.equal(s[0].share, 0.5);
  assert.ok(s.some((x) => x.source === 'Unknown'));
});

test('sample data loads and produces a sane funnel', () => {
  const { cases, generated_at } = JSON.parse(readFileSync(new URL('./fixtures/ceo-sample.json', import.meta.url)));
  assert.equal(m.funnel(cases, CEO_CONFIG).reduce((s, x) => s + x.count, 0), cases.length);
  assert.ok(m.bottlenecks(cases, CEO_CONFIG, generated_at).length > 0);
});

test('response rate counts only answers within 24 hours', () => {
  const cases = [c({ first_contact_at: '2026-10-20T20:00:00' }), c({ first_contact_at: '2026-10-22T13:00:00', created_at: '2026-10-20T12:00:00' })];
  assert.equal(m.responseRate(cases, CEO_CONFIG, '2026-10-23T12:00:00'), 0.5);
});
