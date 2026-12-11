// Record shapes for the user folder. validate() never throws on bad records,
// only on an unknown kind (a programming error).

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const WEEK = /^\d{4}-W\d{2}$/;

const str = (v) => typeof v === 'string' && v.length > 0;
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const date = (v) => typeof v === 'string' && DATE.test(v) && !Number.isNaN(Date.parse(v + 'T00:00:00Z'));
const when = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/.test(v) && !Number.isNaN(Date.parse(v));
const bool = (v) => typeof v === 'boolean';
const arr = (v) => Array.isArray(v);
const oneOf = (...xs) => (v) => xs.includes(v);

// [field, check, required]
const SHAPES = {
  transaction: [
    ['id', str, true], ['date', date, true], ['amount', num, true], ['currency', str, true],
    ['source', oneOf('bank', 'card', 'clearing'), true],
    ['counterparty', str, false], ['description', (v) => typeof v === 'string', false], ['accountLabel', str, false], ['cardTotal', bool, false], ['cardLabel', str, false],
  ],
  invoice: [
    ['id', str, true], ['direction', oneOf('receivable', 'payable'), true], ['party', str, true],
    ['amount', num, true], ['issued', date, true], ['due', date, true], ['paid', bool, true],
    ['paidDate', date, false], ['source', str, false],
  ],
  deal: [
    ['id', str, true], ['name', str, true], ['stage', str, true], ['owner', str, false], ['source', str, false],
    ['created_at', when, true], ['first_contact_at', when, false], ['stage_since', when, true],
    ['signed_at', when, false], ['expected_fee', num, false], ['expected_payment_date', date, false],
  ],
  inquiry: [
    ['id', str, true], ['from', str, true], ['channel', str, true], ['received_at', str, true],
    ['answered_at', str, false], ['summary', (v) => typeof v === 'string', false],
  ],
  deadline: [
    ['id', str, true], ['title', str, true],
    ['kind', oneOf('tax', 'license', 'insurance', 'contract', 'report', 'other'), true],
    ['due', date, true], ['autoRenews', bool, false], ['amount', num, false], ['source', str, false], ['done', bool, false],
  ],
  employeeReport: [
    ['employee', str, true], ['week', (v) => typeof v === 'string' && WEEK.test(v), true],
    ['closed', arr, true], ['stuck', arr, true], ['needsOwner', arr, true],
  ],
  inventoryItem: [
    ['sku', str, true], ['name', str, true], ['onHand', num, true], ['sold28d', num, true], ['reorderPoint', num, false],
  ],
  review: [
    ['id', str, true], ['platform', str, true], ['rating', num, true], ['text', (v) => typeof v === 'string', false],
    ['date', date, true], ['replied', bool, true], ['address', str, false],
  ],
  balance: [
    ['accountLabel', str, true], ['balance', num, true], ['asOf', date, true],
  ],
  sourceStatus: [
    ['source', str, true], ['lastUpdated', (v) => v === null || date(v), true],
    ['status', oneOf('ok', 'stale', 'missing', 'error'), true], ['note', (v) => typeof v === 'string', false],
  ],
};

export const KINDS = Object.keys(SHAPES);

export function validate(kind, record) {
  const shape = SHAPES[kind];
  if (!shape) throw new Error(`unknown record kind: ${kind}`);
  if (!record || typeof record !== 'object') return { ok: false, errors: ['not an object'] };
  const errors = [];
  for (const [field, check, required] of shape) {
    const v = record[field];
    if (v === undefined || (v === null && field !== 'lastUpdated')) {
      if (required) errors.push(`${field}: missing`);
    } else if (!check(v)) {
      errors.push(`${field}: invalid`);
    }
  }
  return { ok: errors.length === 0, errors };
}
