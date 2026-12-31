import { createServer } from 'node:http';
import { readFile, readdir, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { resolve, join, sep, extname } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const root = resolve('.site-preview');
await mkdir(root, { recursive: true });
const temporary = await mkdtemp(join(root, 'pwa-'));
const output = resolve('test-results/pwa');
await mkdir(output, { recursive: true });
const runId = Date.now().toString();
const builds = [`test-${runId}-N`, `test-${runId}-N1`];
let directory = join(temporary, 'N');
let failWorker = false;
let server;
let browser;
const passed = [];

// Exercise the actual built worker, not the always-available TypeScript tear-off.
async function checkDayWorker(page, buildDir) {
  const files = (await readdir(join(buildDir, 'assets'))).filter((f) => /^calendar\.worker-.*\.js$/.test(f));
  assert.equal(files.length, 1);
  await page.evaluate(async (file) => {
    const worker = new Worker(new URL(`assets/${file}`, document.baseURI), { type: 'module' });
    let id = 0;
    const ask = (request) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Calendar worker timeout')), 5000);
        worker.onerror = () => {
          clearTimeout(timer);
          reject(new Error('Calendar worker failed'));
        };
        worker.onmessage = ({ data }) => {
          clearTimeout(timer);
          if (data.id !== id) reject(new Error('Unexpected worker id'));
          else resolve(data);
        };
        worker.postMessage({ ...request, id: ++id });
      });
    try {
      const ready = await ask({
        type: 'init',
        wasmUrl: new URL('wasm/calendar_wasm.wasm', document.baseURI).href,
      });
      if (
        ready.type !== 'ready' ||
        ready.protocol !== 1 ||
        ready.abi !== 5 ||
        !ready.capabilities.includes('day-position-v1') ||
        !ready.capabilities.includes('research-a2-a4-v1') ||
        !ready.capabilities.includes('daily-deity-a5-v1')
      )
        throw new Error('Unexpected D60 handshake');
      for (const jdn of [2415021, 2451550, 2451551, 2461089, 2488434]) {
        const r = await ask({ type: 'day-position', jdn });
        const expected = ((jdn - 1721425 - 46) % 60) + 1;
        if (r.type !== 'day-position' || r.jdn !== jdn || r.position !== expected)
          throw new Error(`Wrong D60 result at ${jdn}`);
      }
      const daily = { type: 'research', method: 'jie-date-v1', value: 2461076 };
      for (const [request, expected] of [
        [daily, [7, 2, 6, 6, 2]],
        [{ type: 'research', method: 'jie-instant-v1', value: 2461075.334815 }, [-3, -3, 0, -3, 0]],
        [{ type: 'research', method: 'jie-instant-v1', value: 2461075.25 }, [8, 1, 5, 5, 1]],
      ]) {
        const r = await ask(request);
        if (
          r.type !== 'research' ||
          r.method !== request.method ||
          r.value !== request.value ||
          r.fields.length !== 26 ||
          [0, 1, 2, 3, 4, 5, 6, 7, 16, 17].some(
            (i, k) => r.fields[i] !== [2461076, 46, 3, 3, 1, ...expected][k],
          )
        )
          throw new Error('Unexpected offline A2–A4 facts');
      }
      const dailyDeity = { type: 'deity', method: 'jie-date-v1', value: 2461076 };
      for (const [request, expected] of [
        [dailyDeity, [2461076, 46, 6, 2, 0, 9, 1]],
        [{ type: 'deity', method: 'jie-instant-v1', value: 2461075.25 }, [2461076, 46, 5, 1, 10, 11, 1]],
        [
          { type: 'deity', method: 'jie-instant-v1', value: 2461075.334815 },
          [2461076, 46, -3, 0, -3, -3, -3],
        ],
      ]) {
        const r = await ask(request);
        if (
          r.type !== 'deity' ||
          r.method !== request.method ||
          r.value !== request.value ||
          r.fields.length !== 15 ||
          [0, 1, 2, 3, 12, 13, 14].some((i, k) => r.fields[i] !== expected[k]) ||
          (request.value === 2461075.334815 && r.fields.slice(3, 12).some((value) => value !== 0))
        )
          throw new Error('Unexpected offline A5 deity facts');
      }
      if (
        (await ask({ ...daily, profileId: 'synthetic' })).reason !== 'bad-request' ||
        (await ask({ ...daily, value: 2461041 })).reason !== 'outside-range' ||
        (await ask({ ...dailyDeity, profileId: 'synthetic' })).reason !== 'bad-request' ||
        (await ask({ ...dailyDeity, value: 2461041 })).reason !== 'outside-range'
      )
        throw new Error('Invalid research or deity request accepted');
      const gap = await ask({ type: 'day-position', jdn: 2488435 });
      const extra = await ask({ type: 'day-position', jdn: 2461089, profileId: 'synthetic' });
      if (gap.reason !== 'outside-range' || extra.reason !== 'bad-request')
        throw new Error('D60 validation failed');
    } finally {
      worker.terminate();
    }
  }, files[0]);
}

try {
  for (const [index, name] of ['N', 'N1'].entries()) {
    const result = spawnSync(
      process.execPath,
      [
        'node_modules/vite/bin/vite.js',
        'build',
        '--config',
        'vite.app.config.ts',
        '--outDir',
        join(temporary, name),
      ],
      { env: { ...process.env, CALENDAR_BUILD_ID: builds[index] }, encoding: 'utf8' },
    );
    if (result.status !== 0) throw new Error(result.stdout + result.stderr);
    if (result.stdout.includes("doesn't match any files")) throw new Error('Incomplete precache');
    console.log(`Built ${builds[index]}`);
  }
  server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (pathname === '/sw.js') {
        res.writeHead(200, { 'Content-Type': 'text/javascript' });
        res.end("self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))");
        return;
      }
      if (pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<title>Host</title>');
        return;
      }
      if (!pathname.startsWith('/calendar/')) {
        res.writeHead(404);
        res.end();
        return;
      }
      if (failWorker && pathname === '/calendar/sw.js') {
        res.writeHead(503);
        res.end();
        return;
      }
      const relative = pathname.slice('/calendar/'.length) || 'index.html';
      const file = resolve(directory, relative);
      if (!file.startsWith(directory + sep)) {
        res.writeHead(403);
        res.end();
        return;
      }
      const bytes = await readFile(file);
      const mime = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.webmanifest': 'application/manifest+json',
        '.png': 'image/png',
        '.svg': 'image/svg+xml',
      };
      res.writeHead(200, {
        'Content-Type': mime[extname(file)] ?? 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      res.end(bytes);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const shared = await browser.newContext();
  const host = await shared.newPage();
  await host.goto(origin);
  await host.evaluate(() => navigator.serviceWorker.register('/sw.js'));
  await host.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const nested = await shared.newPage();
  await nested.goto(origin + '/calendar/');
  await nested.waitForFunction(() =>
    navigator.serviceWorker.controller?.scriptURL.endsWith('/calendar/sw.js'),
  );
  await expect(nested.getByText('Saved on this device', { exact: true })).toBeVisible();
  await expect(nested.locator('.update-banner')).toHaveCount(0);
  await expect(nested.locator('footer')).not.toContainText('Update now');
  assert.equal(await host.evaluate(() => navigator.serviceWorker.controller?.scriptURL), origin + '/sw.js');
  await shared.close();
  passed.push('A root worker does not turn the first calendar install into an update');

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const touch = await mobile.newPage();
  await touch.clock.setFixedTime(new Date('2026-02-12T05:00Z'));
  await touch.goto(origin + '/calendar/');
  await expect(touch.getByText('Saved on this device', { exact: true })).toBeVisible();
  await touch.evaluate(() => navigator.serviceWorker.ready);
  await touch.getByRole('button', { name: 'Dark mode' }).tap();
  await touch.locator('[data-date="2026-02-17"]').tap();
  await mobile.setOffline(true);
  await touch.reload();
  await expect(touch.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(touch.locator('.selected')).toHaveAttribute('data-date', '2026-02-17');
  await expect(touch.locator('[data-moon-phase="new"]')).toBeVisible();
  await touch.locator('.nav-holidays').tap();
  await touch.locator('dialog .switch').tap();
  await expect(touch.locator('dialog .plan').first()).toContainText('Feb 16');
  await mobile.close();
  passed.push('Immediate offline reload after touch preserves theme, day, WASM phase and leave plan');
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(origin + '/calendar/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByLabel('Go to date').fill('2026-02-17');
  await page.getByLabel('Week starts on').selectOption('0');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.evaluate(async () => {
    const cache = await caches.open('another-app-v1');
    await cache.put('/unrelated', new Response('preserve me'));
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.lunar-detail')).toHaveText('Month 1 · Day 1');
  await expect(page.locator('[data-event-id="sg-chinese-new-year-2026-02-17"]')).toBeVisible();
  await expect(page.getByText('Offline', { exact: true })).toBeVisible();
  await page.screenshot({ path: join(output, 'offline-subpath.png'), fullPage: true });
  passed.push('Warm offline relaunch at /calendar/, persisted date/week, Chinese and holiday packs');
  await page.getByRole('combobox', { name: 'Region', exact: true }).selectOption('MY-02');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByLabel('Go to date').fill('2026-07-05');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.reload();
  await expect(page.locator('.region-label select')).toHaveValue('MY-02');
  await expect(page.locator('[data-event-id="my-kedah-sultan-birthday-2026-07-05"]')).toBeVisible();
  await expect(page.locator('.limits summary')).toContainText('Partial holiday coverage');
  await page.locator('.limits summary').click();
  await expect(
    page.getByText('Annual holidays and selected amendments are included.', { exact: false }),
  ).toBeVisible();
  await page.screenshot({ path: join(output, 'offline-kedah-amendment.png'), fullPage: true });
  passed.push('Offline MY amendment, incomplete coverage and region/date persistence');
  await page.getByRole('combobox', { name: 'Region', exact: true }).selectOption('SG');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByLabel('Go to date').fill('2026-02-17');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  const chooseHeritage = async (name) => {
    await page.getByRole('button', { name: 'Layout', exact: true }).click();
    await page.getByRole('radio', { name: /Malaysia Heritage/ }).click();
    await page.getByRole('radio', { name, exact: true }).click();
    await page.getByRole('button', { name: 'Close', exact: true }).click();
  };
  await chooseHeritage('Kalendar Kuda');
  await page.reload();
  await expect(page.locator('.kuda-month .day.selected')).toHaveAccessibleName(/Chinese New Year/);
  await expect(page.locator('.kuda-month th').first()).toHaveAccessibleName('Sunday');
  await chooseHeritage('Red tear-off calendar');
  await page.reload();
  await expect(page.locator('.tear-lunar [data-field="lunar-date"] small')).toHaveText('Month 1 · Day 1/30');
  await expect(page.locator('.tear-cycle strong')).toHaveText('壬戌');
  // Engine fields, the monthly table in its own chunk and the Tamil rows all work offline.
  for (const id of ['officer', 'hours', 'favour', 'avoid'])
    await expect(page.locator(`.tong-sheng [data-field="${id}"]`)).toHaveAttribute('data-state', 'ready');
  await expect(page.locator('.tong-sheng')).toContainText('Traditional reference, not reviewed');
  await expect(page.locator('.tear-details [data-field="tithiVakya"]')).toHaveAttribute(
    'data-state',
    'ready',
  );
  await expect(page.locator('.tear-details [data-event-id="sg-chinese-new-year-2026-02-17"]')).toBeVisible();
  await page.getByRole('button', { name: 'Next day', exact: true }).click();
  await expect(page.locator('.tear-date time')).toHaveAttribute('datetime', '2026-02-18');
  await expect(page.locator('.tear-cycle strong')).toHaveText('癸亥');
  await page.getByRole('button', { name: 'Previous day', exact: true }).click();
  passed.push('Both Heritage styles reload offline with cached dates, events and saved preferences');
  await checkDayWorker(page, directory);
  passed.push('Offline ABI 5 worker returns D60, A2–A4 and A5 facts and rejects invalid requests');
  await context.setOffline(false);
  const other = await context.newPage();
  await other.goto(origin + '/calendar/');
  await expect(other.getByText('Saved on this device', { exact: true })).toBeVisible();
  // A hard reload bypasses the active worker. Keep N alive in another tab.
  const bypass = await browser.newContext();
  const keeper = await bypass.newPage();
  await keeper.goto(origin + '/calendar/');
  await keeper.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const hard = await bypass.newPage();
  await hard.goto(origin + '/calendar/');
  const cdp = await bypass.newCDPSession(hard);
  await Promise.all([hard.waitForEvent('load'), cdp.send('Page.reload', { ignoreCache: true })]);
  await expect(hard.getByText('Saved on this device', { exact: true })).toBeVisible();
  assert.equal(await hard.evaluate(() => navigator.serviceWorker.controller), null);
  assert.equal(
    await hard.evaluate(async () => (await navigator.serviceWorker.ready).active?.state),
    'activated',
  );

  // A page that was used within the last minute is never updated without a click.
  for (const tab of [other, keeper, hard]) await tab.keyboard.press('Shift');
  directory = join(temporary, 'N1');
  await page.getByRole('button', { name: 'Check app update', exact: true }).click();
  try {
    await expect(page.getByText('A new app version is available.', { exact: true })).toBeVisible();
  } catch (error) {
    // Runner-only failure so far: report what the page and the registration looked like.
    console.error(
      'DIAGNOSTIC update check:',
      JSON.stringify(
        await page.evaluate(async () => {
          const reg = await navigator.serviceWorker.getRegistration();
          return {
            installing: reg?.installing?.state ?? null,
            waiting: reg?.waiting?.state ?? null,
            active: reg?.active?.state ?? null,
            status: [...document.querySelectorAll('[role="status"], [role="alert"]')].map(
              (el) => el.textContent,
            ),
            build: document.querySelector('[data-build]')?.getAttribute('data-build'),
          };
        }),
      ),
    );
    throw error;
  }
  // The browser may have found N+1 by itself, so checking again must still not install it.
  await page.getByRole('button', { name: 'Check app update', exact: true }).click();
  await expect(page.getByText('A new app version is available.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Later', exact: true }).click();
  assert.equal(await page.locator('[data-build]').getAttribute('data-build'), builds[0]);
  assert.equal(
    await page.evaluate(async () => Boolean((await navigator.serviceWorker.getRegistration())?.waiting)),
    true,
  );
  passed.push('Actual N+1 waits; defer keeps N and waiting worker');
  await page.getByRole('button', { name: 'Update now', exact: true }).click();
  await expect(page.locator('[data-build]')).toHaveAttribute('data-build', builds[1]);
  await expect(page.locator('.tear-date time')).toHaveAttribute('datetime', '2026-02-17');
  await expect(page.locator('.tear-lunar [data-field="lunar-date"] small')).toHaveText('Month 1 · Day 1/30');
  await expect(other.locator('[data-build]')).toHaveAttribute('data-build', builds[0]);
  await expect(other.getByText('A new app version is available.', { exact: true })).toBeVisible();
  await other.getByRole('button', { name: 'Update now', exact: true }).first().click();
  await expect(other.locator('[data-build]')).toHaveAttribute('data-build', builds[1]);
  assert.equal(
    await page.evaluate(
      async () => await (await caches.open('another-app-v1')).match('/unrelated').then((r) => r?.text()),
    ),
    'preserve me',
  );
  passed.push('Explicit activation, per-tab reload control, preferences and foreign cache preserved');
  await context.setOffline(true);
  await checkDayWorker(page, directory);
  await context.setOffline(false);
  passed.push('Fresh offline D60, A2–A4 and A5 worker starts after the accepted N+1 update');
  await hard.getByRole('button', { name: 'Check app update', exact: true }).click();
  await expect(hard.getByText('A new app version is available.', { exact: true })).toBeVisible();
  await expect(hard.locator('[data-build]')).toHaveAttribute('data-build', builds[0]);
  let navigations = 0;
  hard.on('framenavigated', (frame) => {
    if (frame === hard.mainFrame()) navigations++;
  });
  await hard
    .getByRole('region', { name: 'A new app version is available.' })
    .getByRole('button', { name: 'Update now', exact: true })
    .click();
  await expect(hard.locator('[data-build]')).toHaveAttribute('data-build', builds[1]);
  assert.equal(navigations, 1);
  await expect(keeper.locator('[data-build]')).toHaveAttribute('data-build', builds[0]);
  await bypass.close();
  passed.push('Hard reload with an active worker still discovers N+1 and reloads once on acceptance');
  failWorker = true;
  await page.getByRole('button', { name: 'Check app update', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Update could not complete');
  await expect(page.locator('.tear-lunar [data-field="lunar-date"] small')).toHaveText('Month 1 · Day 1/30');
  failWorker = false;
  await page.getByRole('button', { name: 'Check app update', exact: true }).click();
  await expect(page.getByText('No new app version found.', { exact: true })).toBeVisible();
  passed.push('Real worker fetch failure retains calendar; retry recovers');
  await other.close();
  await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.deleteDatabase('my-sg-calendar');
        req.onsuccess = () => resolve(null);
        req.onerror = () => reject(req.error);
      }),
  );
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByText('This calendar data is not saved here. Connect to download it.').first(),
  ).toBeVisible();
  await expect(
    page.getByText('Lunar information is unavailable for this date.', { exact: true }),
  ).toBeVisible();
  passed.push('Offline shell with evicted pack shows unavailable instead of fabricated data');
  directory = join(temporary, 'N');
  const automatic = await browser.newContext();
  const free = await automatic.newPage();
  await free.goto(origin + '/calendar/');
  await free.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await free.evaluate(() => caches.open('another-app-v1'));
  const reader = await automatic.newPage();
  await reader.goto(origin + '/calendar/');
  await reader.getByRole('button', { name: 'Settings', exact: true }).first().click();
  await expect(reader.locator('dialog[open]')).toBeVisible();
  directory = join(temporary, 'N1');
  await free.evaluate(async () => {
    await (await navigator.serviceWorker.getRegistration()).update();
  });
  await expect(free.locator('.update-banner')).toBeVisible();
  await free.waitForTimeout(11000);
  await expect(free.locator('[data-build]')).toHaveAttribute('data-build', builds[0]);
  await expect(reader.locator('[data-build]')).toHaveAttribute('data-build', builds[0]);
  await expect(reader.locator('dialog[open]')).toBeVisible();
  passed.push('An open panel in one tab holds the automatic update back in every tab');
  await reader.close();
  await expect(free.locator('[data-build]')).toHaveAttribute('data-build', builds[1], { timeout: 20000 });
  await expect(free.locator('.update-banner')).toHaveCount(0);
  assert.equal(await free.evaluate(() => caches.has('another-app-v1')), true);
  await automatic.close();
  passed.push('A free calendar installs N+1 without a click and keeps the caches of other apps');
  const cold = await browser.newContext({ offline: true });
  const coldPage = await cold.newPage();
  await assert.rejects(coldPage.goto(origin + '/calendar/'));
  passed.push('Cold offline first visit is unavailable');
  await writeFile(
    join(output, 'evidence.json'),
    JSON.stringify(
      {
        verifiedAt: new Date().toISOString(),
        browser: browser.version(),
        builds,
        basePath: '/calendar/',
        passed,
      },
      null,
      2,
    ) + '\n',
  );
  for (const item of passed) console.log(`PASS ${item}`);
} finally {
  await browser?.close();
  if (server) await new Promise((resolve) => server.close(resolve));
  if (!temporary.startsWith(root + sep)) throw new Error('Unsafe cleanup path');
  await rm(temporary, { recursive: true, force: true });
}
