import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAmount, parseDate, dedupeTransactions } from '../src/parse.mjs';

test('parseAmount', () => {
  assert.equal(parseAmount('₪1,234.50'), 1234.5);
  assert.equal(parseAmount('-1,234.50'), -1234.5);
  assert.equal(parseAmount('1,234.50-'), -1234.5);
  assert.equal(parseAmount('(1,234.50)'), -1234.5);
  assert.equal(parseAmount('₪ -50'), -50);
  assert.equal(parseAmount('1,234.50 ₪-'), -1234.5);
  assert.ok(Number.isNaN(parseAmount('')));
  assert.ok(Number.isNaN(parseAmount('abc')));
});
test('parseDate', () => {
  assert.equal(parseDate('05/12/2026'), '2026-12-05');
  assert.equal(parseDate('5.12.26'), '2026-12-05');
  assert.equal(parseDate('12/05/2026','mdy'), '2026-12-05');
  assert.equal(parseDate('2026-12-05'), '2026-12-05');
  assert.equal(parseDate('31/02/2026'), null);
  assert.equal(parseDate('nope'), null);
});
test('dedupes identical transactions', () => {
  const t = {date:'2026-12-01',amount:-50,counterparty:'Wix',source:'card'};
  assert.equal(dedupeTransactions([{...t,id:'a'},{...t,id:'b'}]).length, 1);
  assert.equal(dedupeTransactions([{...t,id:'a'},{...t,id:'b',amount:-51}]).length, 2);
  assert.equal(dedupeTransactions([{...t,id:'a'},{...t,id:'b',counterparty:'  WIX '}]).length, 1);
  assert.equal(dedupeTransactions([{...t,id:'a'},{...t,id:'b'}])[0].id, 'a');
});

test('Review I1: two real identical payments in one statement are both kept; the same row from two files is not', () => {
  const t = { date: '2026-12-10', amount: -4900, counterparty: 'משכורת', source: 'bank', accountLabel: 'Leumi 1234' };
  assert.equal(dedupeTransactions([{ ...t, id: 'a', description: 'דנה' }, { ...t, id: 'b', description: 'אבי' }]).length, 2);
  assert.equal(dedupeTransactions([{ ...t, id: 'a', description: 'דנה' }, { ...t, id: 'b', description: 'דנה' }]).length, 1, 'overlapping statements');
  assert.equal(dedupeTransactions([{ ...t, id: 'a', description: 'דנה' }, { ...t, id: 'b', description: 'x', source: 'card' }]).length, 1, 'two files');
});
