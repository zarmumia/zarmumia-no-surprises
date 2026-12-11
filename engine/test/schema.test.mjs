import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../src/schema.mjs';

test('valid transaction passes', () => assert.deepEqual(validate('transaction', {id:'t1',date:'2026-12-01',amount:-120,currency:'ILS',source:'card',counterparty:'Google',description:'GSuite',accountLabel:'Visa 4417'}), {ok:true, errors:[]}));
test('transaction without date fails', () => assert.equal(validate('transaction', {id:'t1',amount:5,currency:'ILS',source:'bank'}).ok, false));
test('unknown kind throws', () => assert.throws(() => validate('nope', {})));
test('bad enum fails', () => assert.equal(validate('transaction', {id:'t',date:'2026-12-01',amount:1,currency:'ILS',source:'cash'}).ok, false));
test('non-number amount fails', () => assert.equal(validate('invoice', {id:'i',direction:'receivable',party:'A',amount:'5',issued:'2026-12-01',due:'2026-12-31',paid:false}).ok, false));
test('bad date format fails', () => assert.equal(validate('deadline', {id:'d',title:'VAT',kind:'tax',due:'15/12/2026'}).ok, false));
test('deal accepts ISO timestamps from a CRM', () => assert.equal(validate('deal', {id:'d',name:'A',stage:'new',created_at:'2026-10-20T12:00:00',stage_since:'2026-10-20T12:00:00Z'}).ok, true));
test('balance kind', () => assert.equal(validate('balance', {accountLabel:'Main',balance:5,asOf:'2026-12-10'}).ok, true));
