import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFolder } from '../src/build.mjs';
import { computeAll } from '../src/compute.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const build = join(here, '..', 'src', 'build.mjs');

test('build on the fixture writes the page and the summary', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bd-'));
  try {
    cpSync(join(here, 'fixtures', 'sample'), dir, { recursive: true });
    const out = JSON.parse(execFileSync(process.execPath, [build, dir, '--today', '2026-12-11'], { encoding: 'utf8' }));
    assert.ok(existsSync(join(dir, 'dashboard.html')));
    assert.ok(existsSync(join(dir, 'summary.md')));
    assert.ok(out.exceptions > 0);
    assert.deepEqual(out.stale, ['card']);
    assert.equal(out.invalid.transactions, 1);
    const { state, config } = loadFolder(dir);
    const runway = computeAll(state, config, '2026-12-11').runway;
    assert.ok(runway > 0);
    const summary = readFileSync(join(dir, 'summary.md'), 'utf8');
    assert.ok(summary.includes(`${runway} שבועות`), summary);
    const html = readFileSync(join(dir, 'dashboard.html'), 'utf8');
    assert.match(html, /dir="rtl"/);
    assert.doesNotMatch(html, /NaN|undefined/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('an empty folder still builds', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bd-'));
  try {
    const out = JSON.parse(execFileSync(process.execPath, [build, dir, '--today', '2026-12-11'], { encoding: 'utf8' }));
    assert.equal(typeof out.exceptions, 'number');
    assert.ok(existsSync(join(dir, 'dashboard.html')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a broken JSON file is reported, not fatal', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bd-'));
  try {
    cpSync(join(here, 'fixtures', 'sample'), dir, { recursive: true });
    cpSync(join(here, 'fixtures', 'sample', 'interview.md'), join(dir, 'reviews.json'));
    const out = JSON.parse(execFileSync(process.execPath, [build, dir, '--today', '2026-12-11'], { encoding: 'utf8' }));
    assert.ok(out.errors.some((e) => e.startsWith('reviews.json')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('Review I3: a wrong shape in config.json gives a page with the error, not a crash', async () => {
  const { mkdtempSync, writeFileSync, readFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os'); const { join } = await import('node:path');
  const { build } = await import('../src/build.mjs');
  for (const bad of [{ stages: { new: {} } }, { stages: 'new,quote' }, { stages: [null, { name: 'new' }] }, { employees: 'דנה' }]) {
    const dir = mkdtempSync(join(tmpdir(), 'cfg-'));
    writeFileSync(join(dir, 'config.json'), JSON.stringify({ language: 'he', currency: 'ILS', ...bad }));
    writeFileSync(join(dir, 'deals.json'), '[]');
    await build(dir, { today: '2026-12-11' });
    assert.match(readFileSync(join(dir, 'dashboard.html'), 'utf8'), /הגדרות: /);
  }
});
