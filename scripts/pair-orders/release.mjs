// Local rehearsal only. Never serve the evidence directory or use a real order.
import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { chmod, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { build, version as viteVersion } from 'vite';
import offer from '../../app/src/personal/pairOffer.json' with { type: 'json' };
import { ledger } from './ledger.mjs';
import { readBuild, serve } from './server.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const target = join(root, 'target');
const output = join(target, 'production-readiness');
const checkOnly = process.argv[2] === '--verify';
const runner = checkOnly ? 'verify' : (process.argv[2] ?? 'local-node24');
assert.equal(process.versions.node.split('.')[0], '24', 'Use Node 24 for the rehearsal');
assert(
  checkOnly ? process.argv.length === 4 : process.argv.length <= 3 && /^[a-zA-Z0-9_-]{1,40}$/.test(runner),
  'Expected a short nonpersonal runner label',
);
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const operatorFiles = [
  'app/src/personal/pairOffer.json',
  ...['ledger', 'server', 'workbook', 'local', 'operations'].map(
    (name) => 'scripts/pair-orders/' + name + '.mjs',
  ),
];

async function operatorSnapshot(folder, writing = false) {
  const files = new Map();
  for (const file of operatorFiles) {
    const target = join(folder, file);
    if (writing) {
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, await readFile(join(root, file)), { flag: 'wx', mode: 0o444 });
    }
    files.set(file, await readFile(target));
  }
  const actual = await readdir(folder, { recursive: true, withFileTypes: true });
  assert.deepEqual(
    actual
      .filter((f) => !f.isDirectory())
      .map((f) => {
        assert(f.isFile(), 'Only plain operator files may be retained');
        return relative(folder, join(f.parentPath, f.name));
      })
      .sort(),
    [...operatorFiles].sort(),
  );
  return manifest(files);
}

async function inputs() {
  const paths = [
    'app/index.html',
    'package.json',
    'package-lock.json',
    'vite.app.config.ts',
    'scripts/pair-orders/integrity.mjs',
    'scripts/chart-integrity.mjs',
    ...operatorFiles.filter((name) => name.startsWith('scripts/')),
    'target/private-assets/wasm/private.wasm',
    'target/personal-assets/wasm/personal.wasm',
  ];
  for (const folder of ['app/src', 'app/public']) {
    for (const item of await readdir(join(root, folder), { recursive: true, withFileTypes: true })) {
      if (item.isFile() && !/\.test\.tsx?$/.test(item.name))
        paths.push(relative(root, join(item.parentPath, item.name)));
    }
  }
  const entries = await Promise.all(
    paths.sort().map(async (file) => [file, sha(await readFile(join(root, file)))]),
  );
  return sha(JSON.stringify(entries));
}

function manifest(snapshot) {
  const files = Array.from(snapshot.keys())
    .sort()
    .map((path) => ({ path, bytes: snapshot.get(path).length, sha256: sha(snapshot.get(path)) }));
  return { sha256: sha(JSON.stringify(files)), files };
}

async function compile(id, destination, source) {
  const path = await mkdtemp(join(target, 'order-release-'));
  try {
    process.env.PAIR_ORDER_LAB = '1';
    process.env.PAIR_BUILD_OUTPUT = basename(path);
    process.env.CALENDAR_BUILD_ID = id;
    await build({
      configFile: join(root, 'vite.app.config.ts'),
      mode: 'private-charts',
      logLevel: 'error',
      plugins: [
        {
          name: 'assert-private-release-directory',
          buildEnd(error) {
            if (error) console.error(error.message);
          },
          configResolved(config) {
            assert.equal(
              resolve(config.root, config.build.outDir),
              path,
              'Refusing a shared build directory',
            );
          },
        },
      ],
    });
    assert.equal(await inputs(), source, 'Build inputs changed during rehearsal. Retry on stable sources.');
    const snapshot = readBuild(path);
    assert(
      snapshot.get('/index.html').includes('name="pair-build" content="' + id + '"'),
      'Page build identity missing',
    );
    assert(snapshot.get('/sw.js').includes(id), 'Worker build identity missing');
    if (destination) await rename(path, destination);
    return manifest(snapshot);
  } finally {
    await rm(path, { recursive: true, force: true });
  }
}

async function assertActive(page, id, waiting = null) {
  await expect(page.locator('[data-build]')).toHaveAttribute('data-build', id);
  await expect(page.locator('meta[name="pair-build"]')).toHaveAttribute('content', id);
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const reg = await navigator.serviceWorker.ready;
          const version = (worker) =>
            worker
              ? new Promise((resolve) => {
                  const channel = new MessageChannel();
                  const timer = setTimeout(() => resolve('timeout'), 1500);
                  channel.port1.onmessage = ({ data }) => {
                    clearTimeout(timer);
                    channel.port1.close();
                    resolve(data);
                  };
                  worker.postMessage({ type: 'BUILD_ID' }, [channel.port2]);
                })
              : null;
          return Promise.all([
            version(navigator.serviceWorker.controller),
            version(reg.active),
            version(reg.waiting),
          ]);
        }),
      { timeout: 15000 },
    )
    .toEqual([id, id, waiting]);
}

async function vault(page, origin, secret, initial) {
  await page.goto('about:blank');
  await page.goto(origin + '/#charts');
  const at = (selector) => page.locator(selector);
  const nickname = 'Rollback fixture';
  if (initial) {
    await at('#birth-city').selectOption('SG');
    await at('input[name=precision]').first().check();
    await at('#birth-time').fill('00:30');
    await at('#birth-date').fill('2024-02-10');
    await at('.pc-go').click();
    await at('.pc-review').waitFor();
  }
  await at('.pc-vault-toggle').click();
  await at('#vault-passphrase').fill(secret);
  if (initial) await at('#vault-confirm').fill(secret);
  await at('.pc-vault-unlock').click();
  await at('.pc-vault-lock').waitFor();
  if (initial) {
    await at('#vault-nickname').fill(nickname);
    await at('.pc-vault-save').click();
  }
  await expect(at('.pc-vault li')).toHaveCount(1);
  await expect(at('.pc-vault li')).toContainText(nickname);
  await at('.pc-vault-lock').click();
  await expect(at('.pc-vault-toggle')).toHaveAttribute('aria-expanded', 'false');
  const envelope = await page.evaluate(async () => {
    const request = (req) =>
      new Promise((resolve, reject) => {
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(new Error('Synthetic vault read failed'));
      });
    const db = await request(indexedDB.open('my-sg-calendar-chart-vault'));
    try {
      return await request(db.transaction('encrypted').objectStore('encrypted').get('profiles'));
    } finally {
      db.close();
    }
  });
  assert(
    typeof envelope === 'string' &&
      envelope.length > 100 &&
      ![secret, nickname, '2024-02-10'].some((text) => envelope.includes(text)),
    'Invalid encrypted profile',
  );
  await page.goto('about:blank');
  await page.goto(origin + '/');
  return sha(envelope);
}

async function order(page, code, action, fields = {}) {
  const result = await page.evaluate(
    async ({ action, fields, code }) => {
      const response = await fetch('/order-lab/' + action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, ...fields }),
      });
      if (!response.ok) return { ok: false, status: response.status };
      const data = await response.json();
      const receipt = data.receipt ?? data;
      return {
        ok: true,
        state: receipt.state,
        reference: receipt.reference,
        delivered: receipt.delivered,
        count: data.weeks?.length,
        content: data.weeks && JSON.stringify(data.weeks),
      };
    },
    { action, fields, code },
  );
  assert(result.ok, 'Synthetic order request failed: ' + action + ' ' + result.status);
  return result;
}

async function transition(page, site, next, from, to) {
  site.switchBuild(next);
  const button = (name) => page.getByRole('button', { name, exact: true });
  await button('Check app update').click();
  await expect(page.locator('.update-banner')).toBeVisible({ timeout: 15000 });
  await assertActive(page, from, to);
  await button('Later').click();
  await expect(page.locator('.update-banner')).toHaveCount(0);
  await assertActive(page, from, to);
  await button('Update now').click();
  await expect(page.locator('[data-build]')).toHaveAttribute('data-build', to, { timeout: 15000 });
  await assertActive(page, to);
}

async function rejectCorruption(page, site, candidate, from, to) {
  let requested = false;
  const damaged = new (class extends Map {
    get(name) {
      if (name === '/wasm/private.wasm') requested = true;
      return super.get(name);
    }
  })(candidate);
  // Keep the authentic B worker and integrity manifest. Change only a served copy of its WASM.
  const key = '/wasm/private.wasm';
  const integrity = 'sha384-' + createHash('sha384').update(candidate.get(key)).digest('base64');
  assert(candidate.get('/sw.js').includes(integrity), 'Private WASM integrity missing');
  damaged.set(key, Buffer.concat([candidate.get(key), Buffer.from([1])]));
  site.switchBuild(damaged);
  const result = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('No failed worker installation observed')), 20000);
      reg.addEventListener(
        'updatefound',
        () => {
          const worker = reg.installing;
          const observe = () => {
            if (worker.state === 'redundant' || worker.state === 'installed') {
              clearTimeout(timeout);
              resolve(worker.state);
            }
          };
          worker.addEventListener('statechange', observe);
          observe();
        },
        { once: true },
      );
      reg.update().catch(reject);
    });
  });
  assert(requested, 'Damaged B private WASM was never requested');
  assert.equal(result, 'redundant', 'Damaged B must fail installation');
  await assertActive(page, from);
  assert.equal(
    await page.evaluate(
      async (version) => (await caches.keys()).some((name) => name.endsWith(':' + version)),
      to,
    ),
    false,
    'Failed candidate cache retained',
  );
}

async function rehearse(a, b, ids, operator) {
  const scratch = await mkdtemp(join(tmpdir(), 'pair-release-'));
  const file = join(scratch, 'synthetic.sqlite');
  let db = ledger(file);
  let site, context;
  const steps = [];
  try {
    site = await serve({ db, build: a });
    const { origin } = site;
    context = await chromium.launchPersistentContext(join(scratch, 'profile'), {
      channel: 'chrome',
      headless: true,
      locale: 'en-US',
      timezoneId: 'Asia/Singapore',
    });
    context.setDefaultTimeout(15000);
    const page = context.pages()[0] ?? (await context.newPage());
    await page.goto(origin + '/');
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await assertActive(page, ids.A);
    await page.evaluate(async () => {
      const cache = await caches.open('unrelated-fixture');
      await cache.put('/fixture', new Response('keep'));
    });
    const code = randomBytes(16).toString('hex'),
      secret = randomUUID();
    const initial = await order(page, code, 'start', {
      sku: offer.sku,
      terms: offer.terms,
      currency: 'MYR',
      amount: offer.prices.MYR,
      agree: true,
    });
    assert.equal(initial.state, 'pending');
    assert.equal((await order(page, code, 'simulate', { outcome: 'paid' })).state, 'paid');
    const firstClaim = await order(page, code, 'claim', { locale: 'en' });
    assert(
      firstClaim.count === 4 && firstClaim.state === 'paid' && firstClaim.reference === initial.reference,
      'First delivery failed',
    );
    const delivered = await order(page, code, 'received');
    assert(delivered.delivered && delivered.reference === initial.reference, 'Original receipt missing');
    async function checkOrder() {
      const claim = await order(page, code, 'claim', { locale: 'en' });
      assert(
        claim.count === 4 &&
          claim.content === firstClaim.content &&
          claim.state === 'paid' &&
          claim.reference === initial.reference &&
          claim.delivered === delivered.delivered,
        'Order history or entitlement changed',
      );
    }
    await checkOrder();
    const saved = await vault(page, origin, secret, true);
    await assertActive(page, ids.A);
    steps.push('A activated, synthetic paid claim and encrypted profile created');
    async function offline(id) {
      await context.setOffline(true);
      try {
        await page.reload();
        await assertActive(page, id);
        assert.equal(await vault(page, origin, secret, false), saved, 'Encrypted profile changed');
        await assertActive(page, id);
        assert.equal(
          await page.evaluate(async () =>
            (await (await caches.open('unrelated-fixture')).match('/fixture'))?.text(),
          ),
          'keep',
        );
      } finally {
        await context.setOffline(false);
      }
      await checkOrder();
    }
    await rejectCorruption(page, site, b, ids.A, ids.B);
    site.switchBuild(a);
    await offline(ids.A);
    steps.push('Corrupt B rejected and discarded, A restarted offline');
    await transition(page, site, b, ids.A, ids.B);
    await offline(ids.B);
    steps.push('A to B waited through Later and required Update now, B restarted offline');
    // Only load the six files this run just copied. The --verify path never executes a saved artifact.
    const restarted = await import(pathToFileURL(join(operator, 'scripts/pair-orders/server.mjs')).href);
    const storage = await import(pathToFileURL(join(operator, 'scripts/pair-orders/ledger.mjs')).href);
    await site.close();
    db.close();
    site = undefined;
    db = undefined;
    await page.reload();
    await assertActive(page, ids.B);
    db = storage.ledger(file);
    site = await restarted.serve({ db, build: b, port: Number(new URL(origin).port) });
    assert.equal(site.origin, origin);
    await checkOrder();
    steps.push(
      'With server stopped B reopened from cache. Reopened the existing SQLite store with the frozen operator and verified the same claim',
    );
    await transition(page, site, a, ids.B, ids.A);
    await offline(ids.A);
    const totals = db.admin.report().totals;
    assert.equal(totals.find((t) => t.currency === 'MYR').net, offer.prices.MYR);
    assert(totals.every((t) => t.net === t.provider));
    steps.push('B to retained A waited through Later and required Update now, A restarted offline');
    steps.push(
      'Same paid receipt and four-week claim, unchanged unlocked profile and unrelated cache after each transition',
    );
    return { browser: context.browser()?.version() ?? 'Chrome', steps };
  } finally {
    await context?.close();
    await site?.close();
    db?.close();
    await rm(scratch, { recursive: true, force: true });
  }
}

async function run() {
  await mkdir(output, { recursive: true });
  const stage = await mkdtemp(join(output, '.pending-'));
  const label = 'release-' + runner + '-' + basename(stage).slice(-6);
  try {
    const source = await inputs();
    delete process.env.VITE_CHART_ORIGIN;
    const ids = { A: 'lab-' + source.slice(0, 16) + '-A', B: 'lab-' + source.slice(0, 16) + '-B' };
    const folder = (version) => join(stage, version);
    console.log('Building A twice and B once in isolated directories.');
    const A = await compile(ids.A, folder('A'), source);
    const repeat = await compile(ids.A, null, source);
    assert.equal(A.sha256, repeat.sha256, 'Same-source A builds differ');
    const B = await compile(ids.B, folder('B'), source);
    assert.notEqual(A.sha256, B.sha256);
    console.log('A reproduced byte for byte. Starting the loopback rehearsal.');
    const operator = await operatorSnapshot(folder('operator'), true);
    const proof = await rehearse(readBuild(folder('A')), readBuild(folder('B')), ids, folder('operator'));
    assert.deepEqual(await operatorSnapshot(folder('operator')), operator);
    assert.equal(await inputs(), source, 'Inputs changed during browser checks. Rerun for a stable label.');
    for (const [version, expected] of Object.entries({ A, B })) {
      assert.equal(manifest(readBuild(folder(version))).sha256, expected.sha256);
      for (const { path } of expected.files) await chmod(join(folder(version), path), 0o444);
    }
    const report = {
      runner,
      source,
      ids,
      node: process.version,
      vite: viteVersion,
      platform: process.platform,
      arch: process.arch,
      completed: new Date().toISOString(),
      ...proof,
      builds: { A, B },
      operator,
      repeatSha256: repeat.sha256,
    };
    await writeFile(join(stage, 'evidence.json'), JSON.stringify(report, null, 2) + '\n', {
      flag: 'wx',
      mode: 0o444,
    });
    // Preserve snapshots against accidental edits, including file replacement.
    const sealed = join(output, label);
    await rename(stage, sealed);
    for (const item of await readdir(sealed, { recursive: true, withFileTypes: true })) {
      if (item.isDirectory()) await chmod(join(item.parentPath, item.name), 0o500);
    }
    await chmod(sealed, 0o500);
    console.log('PASS ' + relative(root, join(output, label, 'evidence.json')));
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

async function verify(dir) {
  assert(/^release-[a-zA-Z0-9_-]+$/.test(relative(output, dir)), 'Expected a rehearsal evidence directory');
  const report = JSON.parse(await readFile(join(dir, 'evidence.json'), 'utf8'));
  for (const version of ['A', 'B']) {
    const snapshot = readBuild(join(dir, version));
    const id = 'lab-' + report.source.slice(0, 16) + '-' + version;
    assert.equal(report.ids[version], id);
    assert(snapshot.get('/index.html').includes('name="pair-build" content="' + id + '"'));
    assert(snapshot.get('/sw.js').includes(id));
    assert.deepEqual(
      manifest(snapshot),
      report.builds[version],
      'Retained ' + version + ' differs from evidence',
    );
  }
  assert.equal(report.repeatSha256, report.builds.A.sha256);
  assert.notEqual(report.builds.A.sha256, report.builds.B.sha256);
  if (report.operator || (await readdir(dir)).includes('operator')) {
    assert.deepEqual(
      await operatorSnapshot(join(dir, 'operator')),
      report.operator,
      'Operator files differ from evidence',
    );
    console.log('PASS retained operator and catalogue hashes');
  } else console.log('Legacy client-only snapshot. No operator evidence.');
  console.log('PASS retained artifact hashes and version markers');
}

if (checkOnly) await verify(resolve(process.argv[3]));
else await run();
