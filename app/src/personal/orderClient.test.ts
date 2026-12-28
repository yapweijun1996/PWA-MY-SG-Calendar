import { test, expect } from 'vitest';
import offer from './pairOffer.json';
import {
  validCode,
  validReceipt,
  acceptsAction,
  validWeeks,
  newCode,
  money,
  type Receipt,
} from './orderClient';

const created = Date.UTC(2026, 11, 1);
const paid = created + 2000;
const sample = {
  reference: 'TEST-' + crypto.randomUUID(),
  sku: offer.sku,
  terms: offer.terms,
  state: 'paid',
  currency: 'MYR',
  amount: 1990,
  created,
  paid,
  refunded: null,
  delivered: null,
  paymentUntil: created + 30 * 60000,
  accessUntil: paid + 30 * 86400000,
  refundUntil: paid + 7 * 86400000,
  issue: null,
  available: true,
  refundable: true,
} satisfies Receipt & { sku: string; terms: string };

test('test amounts are exact and a recovery code is not an order reference', () => {
  const a = newCode();
  expect(validCode(a)).toBe(true);
  expect(validCode(sample.reference)).toBe(false);
  expect(validCode(a + ' ')).toBe(false);
  expect(newCode()).not.toBe(a);
  expect([money('MYR'), money('SGD')]).toEqual(['MYR 19.90', 'SGD 6.90']);
});
test('unverified and contradictory replies fail closed', () => {
  expect(validReceipt(sample)).toBe(true);
  for (const changes of [
    { currency: 'SGD' },
    { amount: 1 },
    { sku: 'other' },
    { terms: 'unknown' },
    { reference: 'bad' },
    { state: 'paid', paid: null },
    { state: 'refunded', refunded: paid + 20 },
    { state: 'refunded', available: false, refundable: false },
    { state: 'declined' },
    { paid: created - 1 },
    { refunded: paid + 20 },
    { available: false, refundable: true },
    { accessUntil: null },
    { refundUntil: null },
    { paymentUntil: 0 },
    { delivered: created - 1 },
    { issue: 'notes' },
  ]) {
    expect(validReceipt({ ...sample, ...changes })).toBe(false);
  }
  expect(acceptsAction(sample, { type: 'refund' })).toBe(false);
  expect(acceptsAction(sample, { type: 'received' })).toBe(false);
  expect(acceptsAction({ ...sample, delivered: paid }, { type: 'received' })).toBe(true);
  expect(acceptsAction(sample, { type: 'simulate', outcome: 'cancelled' })).toBe(false);
  expect(acceptsAction(sample, { type: 'issue', kind: 'billing' })).toBe(false);
  expect(acceptsAction(sample, { type: 'start', currency: 'SGD' })).toBe(false);
});
test('all four exercises need complete readable fields', () => {
  const week = {
    title: 'title',
    intro: 'practice',
    steps: ['step one', 'step two', 'step three'],
    say: 'listen',
    reflection: 'next?',
  };
  const weeks = Array.from({ length: 4 }, (_, i) => ({ ...week, title: String(i + 1) }));
  expect(validWeeks(weeks)).toBe(true);
  expect(validWeeks(weeks.slice(1))).toBe(false);
  for (const invalid of [
    { steps: [] },
    { steps: ['first', 'second', null] },
    { say: '' },
    { title: 3 },
    { intro: null },
    { reflection: 'a'.repeat(601) },
  ])
    expect(validWeeks([...weeks.slice(1), { ...week, ...invalid }])).toBe(false);
});
