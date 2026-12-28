// One disposable HTTPS origin for two real mobile builds. The test certificate
// is pinned only in the Chromium process launched by this test.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID, X509Certificate } from 'node:crypto';
import { createServer } from 'node:https';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { build } from 'vite';
import { inventory } from './chart-distribution.mjs';
import { mobileVault } from './chart-vault-fixture.mjs';
import { verifyVaultQuota } from './chart-vault-quota.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'target/free-readiness/browser');
const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

async function compile(directory, origin, id) {
  const previous = {
    VITE_CHART_ORIGIN: process.env.VITE_CHART_ORIGIN,
    CALENDAR_BUILD_ID: process.env.CALENDAR_BUILD_ID,
  };
  try {
    process.env.VITE_CHART_ORIGIN = origin;
    process.env.CALENDAR_BUILD_ID = id;
    await build({
      configFile: join(root, 'vite.app.config.ts'),
      mode: 'mobile-charts',
      logLevel: 'error',
      plugins: [
        {
          name: 'isolated-mobile-output',
          enforce: 'post',
          config: () => ({ build: { outDir: directory } }),
          configResolved(config) {
            assert.equal(
              resolve(config.root, config.build.outDir),
              directory,
              'Refusing shared build output',
            );
          },
        },
      ],
    });
  } finally {
    for (const key of ['VITE_CHART_ORIGIN', 'CALENDAR_BUILD_ID']) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
  const record = await inventory(directory);
  assert.equal(record.build, id);
  const files = new Map();
  for (const { file } of record.entries) files.set('/' + file, await readFile(join(directory, file)));
  return { record, files };
}

export async function localMobile() {
  await mkdir(output, { recursive: true });
  const dir = await mkdtemp(join(root, 'target/mobile-test-'));
  let server;
  const close = async () => {
    if (server?.listening) {
      server.closeAllConnections();
      await new Promise((done) => server.close(done));
    }
    await rm(dir, { recursive: true, force: true });
  };
  try {
    const certFile = join(dir, 'test.pem');
    const keyFile = join(dir, 'test.key');
    execFileSync(
      'openssl',
      [
        'req',
        '-x509',
        '-newkey',
        'rsa:2048',
        '-nodes',
        '-days',
        '1',
        '-subj',
        '/CN=127.0.0.1',
        '-keyout',
        keyFile,
        '-out',
        certFile,
      ],
      { stdio: 'pipe' },
    );
    const cert = await readFile(certFile);
    const pin = createHash('sha256')
      .update(new X509Certificate(cert).publicKey.export({ type: 'spki', format: 'der' }))
      .digest('base64');
    const args = ['--ignore-certificate-errors-spki-list=' + pin];
    const state = { current: null, fail: '', unsafe: false };
    server = createServer({ cert, key: await readFile(keyFile) }, (req, res) => {
      const url = new URL(req.url, 'https://127.0.0.1');
      const path = url.pathname === '/' ? '/index.html' : url.pathname;
      if (
        req.method !== 'GET' ||
        url.search ||
        req.headers.cookie ||
        req.headers.authorization ||
        req.headers['content-length']
      ) {
        state.unsafe = true;
        res.writeHead(400).end();
        return;
      }
      if (state.fail === 'offline') return res.writeHead(503).end();
      let file = state.current?.files.get(path);
      if (!file) return res.writeHead(404).end();
      if (path === state.fail)
        file =
          state.stale && path === '/index.html' ? state.stale.files.get(path) : Buffer.from('invalid file');
      res.writeHead(200, {
        'Content-Type': types[extname(path)] ?? 'text/plain',
        'Cache-Control': 'no-cache',
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "frame-ancestors 'none'",
      });
      res.end(file);
    });
    await new Promise((done, fail) => server.once('error', fail).listen(0, '127.0.0.1', done));
    const origin = 'https://127.0.0.1:' + server.address().port;
    const a = await compile(join(dir, 'a'), origin, 'free-test-a');
    const b = await compile(join(dir, 'b'), origin, 'free-test-b');
    state.current = a;
    state.stale = a;
    const run = async (browser) => {
      await verify({ a, b, state, origin, browser });
      await verifyVaultQuota({ args, dir, origin, output, build: b.record.build });
      assert.equal(state.unsafe, false, 'Unexpected request during quota recovery');
    };
    return {
      origin,
      output,
      args,
      run,
      close,
      assertPrivate: () => assert.equal(state.unsafe, false, 'Unexpected request to mobile origin'),
    };
  } catch (e) {
    await close();
    throw e;
  }
}

async function updateState(page) {
  return page.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    await r.update();
    const worker = r.installing;
    if (worker)
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Install timed out')), 20000);
        const check = () => {
          if (['redundant', 'installed', 'activated'].includes(worker.state)) {
            clearTimeout(timer);
            resolve();
          }
        };
        worker.addEventListener('statechange', check);
        check();
      });
    return !!r.waiting;
  });
}

async function verify({ a, b, state, origin, browser }) {
  const ctx = await browser.newContext({
    locale: 'zh-CN',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  ctx.setDefaultTimeout(18000);
  const page = await ctx.newPage();
  const exceptions = [];
  ctx.on('page', (p) => p.on('pageerror', (e) => exceptions.push(e.name)));
  page.on('pageerror', (e) => exceptions.push(e.name));
  const at = (s) => page.locator(s);
  const ready = async (value) =>
    expect(at('.pc-install [role=status]')).toHaveAttribute('data-ready', String(value), { timeout: 20000 });
  const shot = (name) => page.screenshot({ path: join(output, name + '.png'), animations: 'disabled' });
  const status = (value) =>
    expect(at('.pc-update')).toHaveAttribute('data-status', value, { timeout: 45000 });
  const active = async (id) => {
    await expect(at('meta[name=chart-build]')).toHaveAttribute('content', id, { timeout: 25000 });
    await expect(at('[data-build]')).toHaveAttribute('data-build', id);
    await ready(true);
  };
  const cacheFor = (version) =>
    'my-sg-calendar-mobile:' + encodeURIComponent(origin + '/') + ':' + version.record.build;
  const disturb = async (version, file, corrupt = false) =>
    page.evaluate(
      async ({ name, file, corrupt }) => {
        if (!(await caches.has(name))) throw Error('No cache for selected build');
        const cache = await caches.open(name);
        const key = (await cache.keys()).find((r) => new URL(r.url).pathname === file);
        if (!key) throw Error('Expected cached resource');
        if (corrupt) await cache.put(key, new Response('stale data'));
        else if (!(await cache.delete(key))) throw Error('No eviction');
        window.dispatchEvent(new Event('pageshow'));
      },
      { name: cacheFor(version), file, corrupt },
    );
  const results = [];
  const pass = (line) => {
    results.push(line);
    console.log('PASS ' + line);
  };
  try {
    // Hold the first tab's lazy entry, while letting the worker precache it normally.
    const { promise: loaded, resolve: resume } = Promise.withResolvers();
    const lazyEntry = /\/assets\/PrivateEntry-[^/]+\.js$/;
    await page.route(lazyEntry, async (route) => {
      await loaded;
      await route.continue();
    });
    try {
      await page.goto(origin + '/#home', { waitUntil: 'domcontentloaded' });
      await at('dialog[open]').first().waitFor();
      await expect(at('dialog .dialog-heading')).toHaveCount(0);
      await expect(at('dialog[open]')).toHaveAccessibleName('正在打开星辰命盘…');
      await expect(at('dialog .chart-launch[role=status]')).toBeVisible();
      await shot('launch');
    } finally {
      resume();
    }
    await at('dialog.pc[open] .pc-home').waitFor();
    await expect(at('html')).toHaveCSS('overscroll-behavior-y', 'contain');
    await expect(at('.workspace')).toHaveCSS('visibility', 'hidden');
    await expect(at('.workspace > dialog[open]')).toHaveCSS('display', 'none');
    await page.unroute(lazyEntry);
    await expect(at('.chart-launch')).toHaveCount(0);
    await expect(at('dialog.pc')).toHaveAttribute('lang', 'zh-Hans');
    pass('Slow startup stays in the chart language until the home dialog opens.');
    await active(a.record.build);
    const vault = mobileVault(page, origin, randomUUID());
    const favorite = { initial: await vault.create(a.record.build) };
    await page.goto('about:blank');
    await page.goto(origin + '/#home');
    await active(a.record.build);
    await page.evaluate(async (name) => {
      const backup = await caches.open('my-sg-calendar-precache-copy-' + location.origin + '/');
      const c = await caches.open(name);
      for (const key of await c.keys()) await backup.put(key, await c.match(key));
      await (await caches.open('another-app')).put('/keep', new Response('keep'));
    }, cacheFor(a));
    await disturb(a, '/wasm/private.wasm');
    await ready(false);
    await shot('repair');
    state.fail = '/wasm/private.wasm';
    await at('.pc-repair').click();
    await ready(false);
    await expect(at('.pc-install [role=status]')).toBeFocused();
    state.fail = '';
    await at('.pc-repair').click();
    await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
    await ready(true);
    await disturb(a, '/wasm/private.wasm', true);
    await ready(false);
    await at('.pc-repair').click();
    await ready(true);
    pass(
      'An unrelated cache cannot mask a missing or altered engine. Bad repairs fail and a verified retry succeeds.',
    );
    await page.evaluate((name) => caches.delete(name), cacheFor(a));
    await page.reload();
    await ready(false);
    await at('.pc-repair').click();
    await active(a.record.build);
    favorite.afterRepair = await vault.fingerprint();
    assert.equal(favorite.afterRepair, favorite.initial);
    pass('A missing application cache recovers at the same origin without deleting user storage.');
    const other = await ctx.newPage();
    await other.goto(origin + '/#charts');
    await other.locator('#birth-city').selectOption('SG');
    await other.locator('#birth-date').fill('1990-05-15');
    await other.locator('#birth-date').focus();
    state.current = b;
    for (const damage of ['/index.html', '/wasm/private.wasm']) {
      state.fail = damage;
      assert.equal(await updateState(page), false);
      await expect.poll(() => page.evaluate((name) => caches.has(name), cacheFor(b))).toBe(false);
      await active(a.record.build);
    }
    pass(
      'A stale HTML document and damaged WASM each reject the candidate without affecting the active build.',
    );
    state.fail = '';
    assert.equal(await updateState(page), true);
    await expect(other.locator('.pc-update,.update-banner')).toHaveCount(0);
    await expect(other.locator('#birth-date')).toBeFocused();
    await page.bringToFront();
    await status('blocked');
    await expect(at('.pc-update-body,.update-banner')).toHaveCount(0);
    await active(a.record.build);
    assert.ok(await other.locator('#birth-date').evaluate((field) => document.activeElement === field));
    await expect(other.locator('#birth-date')).toHaveValue('1990-05-15');
    await shot('other-window');
    await at('[data-chart-update=open]').click();
    await at('[data-chart-update=later]').click();
    await at('.pc-end').click();
    await expect(at('.workspace')).toBeVisible();
    await expect(at('.workspace > dialog[open]')).toBeVisible();
    await expect(at('.pc-entry')).toBeFocused();
    await at('.dialog-heading button').click();
    await expect(at('html')).toHaveCSS('overscroll-behavior-y', 'auto');
    await page.setViewportSize({ width: 864, height: 382 });
    const retry = at('footer button[aria-describedby=update-blocked]');
    await retry.scrollIntoViewIfNeeded();
    await expect(retry).toHaveAccessibleDescription(/关闭.*窗口/);
    await expect(at('footer #update-blocked')).toBeInViewport();
    await shot('footer-blocked');
    await retry.click();
    await expect(at('footer #update-blocked')).toBeVisible();
    await expect(at('.update-banner')).toHaveCount(0);
    await expect(other.locator('#birth-date')).toHaveValue('1990-05-15');
    await page.setViewportSize({ width: 390, height: 844 });
    await at('.nav-sky').click();
    await expect(at('dialog.pc')).toHaveCount(0);
    await at('.pc-entry').click();
    await expect(at('dialog.pc h1')).toBeFocused();
    await at('[data-route=pair]').click();
    await expect(at('.pair-sample')).toBeVisible();
    pass('The footer explains the blocked update and Almanac reopens one usable reader.');
    await page.reload();
    await active(a.record.build);
    await status('blocked');
    await expect(other.locator('#birth-date')).toHaveValue('1990-05-15');
    pass('Automatic and manual updates respect another window without prompting over its active form.');
    state.fail = 'offline';
    await ctx.setOffline(true);
    await disturb(b, '/wasm/private.wasm');
    // A pagehide hint lets the foreground reader retry sooner than the fallback timer.
    await other.goto('about:blank');
    await other.close();
    await status('failed');
    await active(a.record.build);
    let reloads = 0;
    page.on('load', () => reloads++);
    state.fail = '';
    await ctx.setOffline(false);
    await active(b.record.build);
    assert.equal(reloads, 1);
    assert.equal(
      await page.evaluate(async () => (await (await caches.open('another-app')).match('/keep'))?.text()),
      'keep',
    );
    await expect.poll(() => page.evaluate((name) => caches.has(name), cacheFor(a))).toBe(false);
    pass(
      'A damaged waiting update fails offline. Reconnecting repairs and activates once while preserving unrelated caches.',
    );
    state.fail = 'offline';
    await ctx.setOffline(true);
    await page.goto('about:blank');
    await page.goto(origin + '/#pair');
    await active(b.record.build);
    await at('.pair-sample').click();
    await at('.pair-go').click();
    await expect(at('.pair-day')).toHaveAttribute('data-summary', 'union');
    await expect(at('.pair-day')).toContainText('乙酉');
    await expect(at('.pair-day')).toContainText('庚辰');
    await expect(at('.order-lab,[data-order]')).toHaveCount(0);
    favorite.afterUpdate = await vault.restore(b.record.build, favorite.initial);
    await shot('upgrade-favorite');
    pass('The updated chart reopens offline, computes a new pair and reads the original favorite.');

    // Restore the exact archived files, not a different build reusing A's ID.
    state.fail = '';
    await ctx.setOffline(false);
    await page.goto('about:blank');
    await page.goto(origin + '/#home');
    await active(b.record.build);
    await at('[data-chart-update=open]').click();
    await at('[data-chart-update=later]').click();
    state.current = a;
    assert.equal(await updateState(page), true);
    await status('available');
    // Cover the complete idle interval while automatic adoption is paused.
    await page.waitForTimeout(3100);
    await active(b.record.build);
    await at('[data-chart-update=open]').click();
    reloads = 0;
    await at('[data-chart-update=apply]').evaluate((button) => {
      button.click();
      button.click();
    });
    await active(a.record.build);
    assert.equal(reloads, 1);
    await expect.poll(() => page.evaluate((name) => caches.has(name), cacheFor(b))).toBe(false);
    state.fail = 'offline';
    await ctx.setOffline(true);
    await page.goto('about:blank');
    await page.goto(origin + '/#charts');
    await active(a.record.build);
    await at('#birth-city').selectOption('SG');
    await at('#birth-date').fill('2024-02-10');
    await at('[name=precision]').first().check();
    await at('#birth-time').fill('12:30');
    await at('.pc-go').click();
    await expect(at('.pc-review dl')).toContainText('2024');
    await shot('rollback');
    favorite.afterRollback = await vault.restore(a.record.build, favorite.initial);
    await shot('rollback-favorite');
    pass(
      'After deferral and a double click, the archive loads once and the original favorite still works offline.',
    );
    state.fail = '';
    await ctx.setOffline(false);
    await page.goto('about:blank');
    await page.goto(origin + '/#charts');
    await active(a.record.build);
    await at('#birth-city').selectOption('SG');
    await at('#birth-date').fill('1990-05-15');
    await at('#birth-date').focus();
    state.current = b;
    reloads = 0;
    assert.equal(await updateState(page), true);
    // An unpaused reader must keep a draft even after the idle interval elapses.
    await page.waitForTimeout(3100);
    await expect(at('.pc-update,.update-banner')).toHaveCount(0);
    await expect(at('#birth-date')).toHaveValue('1990-05-15');
    await expect(at('#birth-date')).toBeFocused();
    await active(a.record.build);
    assert.equal(reloads, 0);
    await at('.pc-end').click();
    await active(b.record.build);
    await expect(at('.pc-home')).toBeVisible();
    await expect(at('#birth-date')).toHaveCount(0);
    assert.equal(new URL(page.url()).hash, '');
    assert.equal(reloads, 1);
    assert.equal(await vault.fingerprint(), favorite.initial);
    pass(
      'A deep link retains input and focus through installation. End activates once without reopening the form.',
    );
    assert.deepEqual(exceptions, []);
    assert.equal(state.unsafe, false);
    await writeFile(
      join(output, 'mobile-release.json'),
      JSON.stringify(
        {
          date: new Date().toISOString(),
          browser: browser.version(),
          results,
          favorite,
          builds: [a.record, b.record],
        },
        null,
        2,
      ) + '\n',
    );
  } finally {
    state.fail = '';
    state.current = b;
    await ctx.close();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const lab = await localMobile();
  try {
    const browser = await chromium.launch({ channel: 'chrome', args: lab.args });
    try {
      await lab.run(browser);
    } finally {
      await browser.close();
    }
  } finally {
    await lab.close();
  }
}
