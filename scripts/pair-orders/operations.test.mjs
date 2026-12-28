import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { ledger } from './ledger.mjs';
import { probe } from './operations.mjs';
import { serve } from './server.mjs';
import offer from '../../app/src/personal/pairOffer.json' with { type: 'json' };

test('operator drill: alert, pause, reconcile late payment, reissue, refund and resume', async (t) => {
  let time = 1000;
  const db = ledger(':memory:', () => time);
  const { admin } = db;
  const index = (s) => new Map([['/index.html', Buffer.from(s)]]);
  const site = await serve({ db, build: index('<meta name="pair-build" content="fixture">') });
  let closed = false;
  t.after(async () => {
    if (!closed) await site.close();
    db.close();
  });
  const check = async (alerts, paused = false) => {
    const result = await probe(site.origin, admin.report());
    assert.deepEqual(result, { healthy: !alerts.includes('site'), paused, alerts });
  };
  await check([]);
  const good = site.switchBuild(index('Wrong site'));
  await check(['site']);
  site.switchBuild(good);
  const order = () => ({
    code: randomBytes(16).toString('hex'),
    currency: 'SGD',
    amount: offer.prices.SGD,
    sku: offer.sku,
    terms: offer.terms,
    agree: true,
  });
  const a = order(),
    b = order();
  db.create(a);
  db.simulate(a.code, 'paid', true);
  await check(['unconfirmed', 'balance']);
  admin.pause(true);
  assert.throws(() => db.create(b), /paused/);
  for (const event of admin.outstanding()) admin.notify(event);
  await check([], true);
  db.claim(a.code);
  time += 5 * 60000;
  await check(['delivery'], true);
  db.issue(a.code, 'download');
  await check(['delivery', 'export', 'support'], true);
  db.claim(a.code);
  db.claim(a.code, true);
  await check(['export', 'support'], true);
  const first = admin.report().cases[0];
  admin.resolve(first.ticket);
  db.issue(a.code, 'billing');
  assert.throws(() => admin.resolve(first.ticket), /missing/);
  await check(['support'], true);
  db.simulate(a.code, 'refunded');
  assert.throws(() => db.claim(a.code), /unavailable/);
  assert.equal(admin.report().totals.find((t) => t.currency === 'SGD').net, 0);
  admin.resolve(admin.report().cases[0].ticket);
  await check([], true);
  admin.pause(false);
  db.create(b);
  db.simulate(b.code, 'paid');
  time += (offer.retentionDays - 3) * 86400000;
  await check(['delivery', 'retention']);
  await site.close();
  closed = true;
  await check(['site', 'delivery', 'retention']);
  time += 3 * 86400000;
  assert.equal(admin.prune(), 2);
  assert.throws(() => db.status(b.code), /missing/);
  await check(['site']);
});
