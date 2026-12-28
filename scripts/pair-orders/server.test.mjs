import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { ledger } from './ledger.mjs';
import { serve } from './server.mjs';
import { workbook } from './workbook.mjs';
import offer from '../../app/src/personal/pairOffer.json' with { type: 'json' };

async function setup(t) {
  const db = ledger(':memory:');
  const site = await serve({ db, build: new Map([['/index.html', Buffer.from('Only test content')]]) });
  t.after(async () => {
    await site.close();
    db.close();
  });
  const { origin } = site;
  async function post(route, data, headers = {}) {
    const res = await fetch(origin + '/order-lab/' + route, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', origin, ...headers },
      body: typeof data === 'string' ? data : JSON.stringify(data),
    });
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('access-control-allow-origin'), null);
    const body = await res.json();
    if (data?.code) assert.equal(JSON.stringify(body).includes(data.code), false);
    return { status: res.status, body };
  }
  return { db, origin, post };
}
const fresh = () => ({ code: randomBytes(16).toString('hex') });
const start = { sku: offer.sku, currency: 'SGD', amount: 690, terms: offer.terms, agree: true };
test('reject cross-origin, mistaken data, query secrets, wrong media type, and administrative paths', async (t) => {
  const { origin, post, db } = await setup(t);
  const body = { ...start, ...fresh() };
  for (const headers of [
    { origin: 'null' },
    { origin: 'https://example.org' },
    { 'content-type': 'text/plain' },
    { 'x-forwarded-for': '127.0.0.1' },
  ])
    assert.equal((await post('start', body, headers)).status, 403);
  assert.equal((await post('start', { ...body, birth: 'unwanted' })).status, 400);
  assert.equal((await post('start', '{bad')).status, 400);
  assert.equal((await post('start', '[]')).status, 400);
  assert.equal((await post('start', 'a'.repeat(513))).status, 413);
  for (const r of ['pause', 'admin', 'start?query', 'webhook', '../order-lab/unknown']) {
    assert.equal((await post(r, body)).status, 400);
  }
  assert.equal((await fetch(origin + '/order-lab/start')).status, 403);
  assert.equal((await fetch(origin + '/target/order-state/rehearsal.sqlite')).status, 404);
  assert.equal((await fetch(origin + '/scripts/pair-orders/workbook.mjs')).status, 404);
  assert.equal((await fetch(origin + '/')).headers.get('x-frame-options'), 'DENY');
  assert.throws(() => db.status(body.code), /missing/);
});
test('two isolated orders, duplicate notifications, dropped payment acknowledgement, recovery and refund', async (t) => {
  const { post, db } = await setup(t);
  const a = fresh(),
    b = fresh(),
    claim = { ...a, locale: 'zh-Hans' };
  const create = () => post('start', { ...start, ...a });
  const [first, second] = await Promise.all([create(), create()]);
  assert.deepEqual(first, second);
  assert.equal((await post('status', b)).body.error, 'missing');
  await post('start', { ...start, ...b });
  assert.equal((await post('claim', claim)).body.error, 'unavailable');
  assert.equal((await post('simulate', { ...a, outcome: 'refunded' })).status, 400);
  assert.equal((await post('simulate', { ...a, outcome: 'lost' })).status, 503);
  assert.equal(db.admin.report().pending, 1);
  assert.equal((await post('status', a)).body.state, 'paid');
  assert.equal(db.admin.report().pending, 0);
  const run = () => post('simulate', { ...a, outcome: 'paid' });
  await Promise.all([run(), run(), run()]);
  assert.equal(db.admin.report().totals[1].net, 690);
  assert.equal((await post('claim', { ...b, locale: 'en' })).status, 400);
  assert.equal((await post('claim', { ...a, locale: 'bad' })).status, 400);
  for (const locale of ['en', 'zh-Hans', 'ta', 'ms']) {
    const res = await post('claim', { ...a, locale });
    assert.deepEqual(res.body.weeks, workbook(locale));
    assert.equal(res.body.receipt.reference, first.body.reference);
    assert.equal(res.body.receipt.delivered, null);
  }
  assert.ok((await post('received', a)).body.delivered);
  assert.equal((await post('issue', { ...a, kind: 'download' })).body.issue, 'download');
  assert.equal((await post('refund', { ...a, confirm: false })).status, 400);
  assert.equal((await post('refund', { ...a, confirm: true })).body.state, 'refunded');
  assert.equal((await post('claim', claim)).status, 400);
  assert.equal(db.admin.report().totals[1].net, 0);
});
