import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import offer from '../../app/src/personal/pairOffer.json' with { type: 'json' };
import { ledger } from './ledger.mjs';

const order = (currency = 'MYR') => ({
  code: randomBytes(16).toString('hex'),
  currency,
  terms: offer.terms,
  sku: offer.sku,
  amount: offer.prices[currency],
  agree: true,
});
const day = 86400000;
function setup(t) {
  let time = 1000;
  const db = ledger(':memory:', () => time);
  t.after(() => db.close());
  return {
    db,
    advance: (ms) => {
      time += ms;
    },
  };
}
test('one receipt per code, fixed server catalogue and terms, no raw code in response', (t) => {
  const { db } = setup(t);
  const o = order();
  for (const changes of [
    { code: 'invalid' },
    { amount: 0 },
    { amount: '1990' },
    { currency: 'USD' },
    { currency: '__proto__' },
    { sku: 'other' },
    { agree: 1 },
    { terms: 'old' },
  ])
    assert.throws(() => db.create({ ...o, ...changes }), /invalid/);
  const a = db.create(o);
  assert.equal(a.state, 'pending');
  assert.deepEqual(db.create(o), a);
  assert.equal(JSON.stringify(a).includes(o.code), false);
  assert.equal('access' in a, false);
  assert.throws(() => db.create({ ...order('SGD'), code: o.code }), /conflict/);
  assert.throws(() => db.status(order().code), /missing/);
  assert.throws(() => db.claim(o.code), /unavailable/);
  assert.throws(() => db.issue(o.code, 'download'), /unavailable/);
  assert.throws(() => db.simulate(o.code, 'refunded'), /conflict/);
});
test('only matching recorded provider events can settle an order, revoked access stays revoked', (t) => {
  const { db } = setup(t);
  const a = order(),
    b = order('SGD');
  db.create(a);
  const other = db.create(b);
  db.simulate(a.code, 'paid', true);
  const [real] = db.admin.outstanding();
  assert.equal(db.admin.report().attention, true);
  for (const changed of [
    { event: 'unknown' },
    { reference: other.reference },
    { currency: 'SGD' },
    { amount: 1 },
    { outcome: 'cancelled' },
  ])
    assert.throws(() => db.admin.notify({ ...real, ...changed }), /unverified/);
  assert.equal(db.admin.report().pending, 1);
  db.admin.notify(real);
  db.admin.notify(real);
  assert.equal(db.admin.report().pending, 0);
  assert.equal(db.status(b.code).state, 'pending');
  assert.throws(() => db.claim(b.code), /unavailable/);
  assert.equal(db.claim(a.code).delivered, null);
  assert.equal(db.simulate(a.code, 'paid').available, true);
  assert.throws(() => db.simulate(a.code, 'cancelled'), /conflict/);
  const refund = db.simulate(a.code, 'refunded');
  db.admin.notify(real);
  assert.deepEqual(db.simulate(a.code, 'refunded'), refund);
  assert.equal(db.simulate(a.code, 'paid').state, 'refunded');
  assert.throws(() => db.claim(a.code, true), /unavailable/);
  const r = db.admin.report();
  assert.equal(r.attention, false);
  assert.deepEqual(r.totals[0], { currency: 'MYR', captured: 1990, refunded: 1990, net: 0, provider: 0 });
});
test('rejected, cancelled and expired orders cannot be captured later', (t) => {
  const { db, advance } = setup(t);
  for (const outcome of ['declined', 'cancelled']) {
    const o = order();
    db.create(o);
    db.simulate(o.code, outcome);
    assert.equal(db.simulate(o.code, outcome).state, outcome);
    assert.throws(() => db.simulate(o.code, 'paid'), /conflict/);
    assert.throws(() => db.claim(o.code), /unavailable/);
  }
  const o = order(),
    early = order();
  db.create(o);
  db.create(early);
  advance(offer.paymentMinutes * 60000 - 1);
  db.simulate(early.code, 'paid', true);
  advance(1);
  assert.equal(db.status(o.code).state, 'expired');
  assert.throws(() => db.simulate(o.code, 'paid'), /conflict/);
  assert.equal(db.status(early.code).state, 'paid');
});
test('sales pause, late notice, fulfillment alert, support case and re-delivery', (t) => {
  const { db, advance } = setup(t);
  const a = order(),
    b = order('SGD');
  db.create(a);
  db.create(b);
  db.simulate(b.code, 'paid', true);
  db.admin.pause(true);
  assert.throws(() => db.create(order()), /paused/);
  assert.throws(() => db.simulate(a.code, 'paid'), /paused/);
  assert.equal(db.status(b.code).state, 'paid');
  advance(300000);
  assert.equal(db.admin.report().unclaimed, 1);
  assert.throws(() => db.claim(b.code, true), /unavailable/);
  db.claim(b.code);
  const received = db.claim(b.code, true);
  advance(3000);
  assert.deepEqual(db.claim(b.code, true), received);
  assert.equal(db.admin.report().attention, false);
  assert.equal(db.admin.report().totals[1].net, 690);
  assert.throws(() => db.issue(b.code, 'personal note'), /invalid/);
  db.issue(b.code, 'download');
  assert.deepEqual(
    db.admin.report().cases.map((r) => r.issue),
    ['download'],
  );
  db.issue(b.code, 'download');
  assert.throws(() => db.issue(b.code, 'billing'), /conflict/);
  const [ticket] = db.admin.report().cases;
  db.admin.resolve(ticket.ticket);
  db.issue(b.code, 'billing');
  assert.throws(() => db.admin.resolve(ticket.ticket), /missing/);
  assert.equal(db.admin.report().closed, 1);
  assert.equal(db.admin.report().cases[0].issue, 'billing');
  db.admin.resolve(db.admin.report().cases[0].ticket);
  assert.equal(db.admin.report().attention, false);
  db.admin.pause(false);
  assert.equal(db.simulate(a.code, 'paid').available, true);
  advance(offer.refundDays * day);
  assert.equal(db.status(a.code).refundable, false);
  assert.throws(() => db.simulate(a.code, 'refunded'), /conflict/);
  advance((offer.claimDays - offer.refundDays) * day);
  assert.equal(db.status(a.code).available, false);
  assert.throws(() => db.claim(a.code), /unavailable/);
  assert.equal(db.admin.report().unclaimed, 1);
  advance((offer.retentionDays - offer.claimDays - 3) * day);
  assert.equal(db.admin.report().urgent, 1);
  advance(3 * day);
  assert.equal(db.admin.prune(), 2);
  assert.throws(() => db.status(b.code), /missing/);
  assert.deepEqual(db.admin.outstanding(), []);
});
test('lost acknowledgement, restart and recovery on another connection use the same transaction', (t) => {
  const temp = mkdtempSync(join(tmpdir(), 'order-test-'));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const file = join(temp, 'orders.sqlite');
  const o = order();
  let db = ledger(file);
  const r = db.create(o);
  db.simulate(o.code, 'paid', true);
  db.close();
  assert.equal(readFileSync(file).includes(o.code), false);
  db = ledger(file);
  t.after(() => db.close());
  const other = ledger(file);
  db.claim(o.code);
  t.after(() => other.close());
  assert.equal(db.claim(o.code, true).reference, r.reference);
  assert.equal(other.create(o).state, 'paid');
  assert.equal(db.admin.report().totals[0].net, 1990);
  other.simulate(o.code, 'refunded', true);
  assert.equal(db.status(o.code).state, 'refunded');
  assert.throws(() => db.claim(o.code), /unavailable/);
});
