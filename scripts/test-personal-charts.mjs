import assert from 'node:assert/strict';
import { expect } from '@playwright/test';
import { chartBrowser } from './chart-browser.mjs';

const { origin, entry, browser, errors, open, fits, audit, stored, close } = await chartBrowser(
  'target/chart-preview',
  '.pc-picker select',
);

async function flows() {
  const page = await open();
  const at = (selector) => page.locator(selector);
  const method = (id) => at('#tab-' + id).click();
  const run = async (selector) => {
    await at('.pc-go').click();
    await at(selector).waitFor();
  };
  const choose = async (id) => {
    await at('.pc-result-head button').click();
    await at('.pc-picker select').selectOption(String(id));
  };
  const rule = (id) => at('.pc-rule select').selectOption(String(id));
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await expect(page).toHaveURL(origin + '/');
  const before = await stored(page);
  assert.ok(before.caches.some((url) => url.includes('/wasm/personal.wasm')));
  assert.ok(before.caches.some((url) => url.includes('/assets/pine-')));
  await expect(at('dialog.pc input, .pc-switch')).toHaveCount(0);
  assert.ok(!before.caches.some((url) => /private/i.test(url)));
  await audit(page);
  await at('#tab-bazi').focus();
  await page.keyboard.press('ArrowRight');
  await expect(at('#tab-ziwei')).toBeFocused();
  await expect(at('#tab-bazi')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(at('.pc-review')).toBeVisible();
  await method('bazi');
  await run('.bz-table');
  await expect(at('.bz-title h3')).toContainText('甲辰');
  await at('.bz-table button').nth(1).click();
  await expect(at('.bz-title h3')).toContainText('丙寅');
  await at('.bz-inspector summary').last().click();
  await expect(at('.bz-inspector details').last()).toContainText('2024-02');
  await audit(page);
  await method('ziwei');
  await run('.zw-map');
  await expect(at('.zw-map button')).toHaveCount(12);
  await expect(at('.zw-empty')).toBeVisible();
  await at('.zw-map button').nth(5).click();
  await expect(at('.zw-detail h3')).toContainText('疾厄');
  await expect(at('.zw-star')).toHaveCount(2);
  await at('.zw-modes button').last().click();
  await at('.zw-detail summary').first().click();
  await audit(page);
  await method('bazi');
  await expect(at('.bz-table button').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await method('ziwei');
  await expect(at('.zw-map button').nth(5)).toHaveAttribute('aria-pressed', 'true');
  await at('.pc-tools button').first().click();
  await audit(page);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    for (const locale of ['en', 'ms', 'ta', 'zh-Hans']) {
      await at('.pc-locale select').selectOption(locale);
      for (const kind of ['bazi', 'ziwei']) {
        await method(kind);
        await fits(page, kind + ' ' + locale + ' ' + width);
        const selected = kind === 'bazi' ? '.bz-chart button[aria-controls]' : '.zw-map button';
        await expect(at(selected).nth(kind === 'bazi' ? 1 : 5)).toHaveAttribute('aria-pressed', 'true');
      }
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addStyleTag({ content: 'html {font-size:200% !important}' });
  await fits(page, '200% Zi Wei');
  await method('bazi');
  await fits(page, '200% BaZi');
  await choose(1);
  await fits(page, '200% review');
  await page.addStyleTag({ content: 'html {font-size:100% !important}' });
  await expect(at('.pc-note')).toContainText('时辰未知');
  await run('.bz-chart');
  await expect(at('.bz-gap')).toHaveCount(3);
  await method('ziwei');
  await expect(at('.pc-note')).toContainText('需要出生时辰');
  await at('.pc-go').click();
  await expect(at('.pc-picker select')).toBeFocused();
  await at('.pc-picker select').selectOption('2');
  await method('bazi');
  for (const [i, pair] of ['庚子丙子', '庚子戊子', '辛丑戊子'].entries()) {
    if (i) await rule(i);
    await run('.bz-table');
    const cells = await at('.bz-table tbody td').allTextContents();
    assert.equal(cells[2] + cells[6] + cells[3] + cells[7], pair);
  }
  await choose(3);
  await method('ziwei');
  await run('.zw-map');
  await expect(at('.zw-axis')).toContainText('金四局');
  await rule(1);
  await run('.zw-map');
  await expect(at('.zw-axis')).toContainText('水二局');
  await choose(4);
  await run('.pc-blocked');
  await expect(at('.zw-map')).toHaveCount(0);
  await method('bazi');
  await run('.bz-chart');
  await expect(at('.bz-gap')).toHaveCount(0);
  await choose(5);
  await run('.bz-chart');
  await expect(at('.bz-gap')).toHaveCount(2);
  await method('ziwei');
  await run('.zw-map');
  assert.deepEqual(await stored(page), before);
  const sibling = await page.context().newPage();
  await sibling.goto(entry);
  await expect(sibling.locator('.pc-picker select')).toHaveValue('0');
  await expect(sibling.locator('.pc-layout')).toHaveCount(0);
  await sibling.close();
  await at('.pc-end').click();
  await expect(at('.pc-entry')).toBeFocused();
  await at('.pc-entry').click();
  await expect(at('.pc-picker select')).toHaveValue('0');
  await expect(at('.pc-layout')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(at('.pc-entry')).toBeFocused();
  console.log(
    'PASS Both charts, examples, rule changes, manual tabs, focus, end, four locales, layout and axe',
  );
  assert.deepEqual(await stored(page), before);
  await page.context().setOffline(true);
  await page.reload();
  await expect(at('dialog.pc')).toHaveCount(0);
  await page.goto('about:blank');
  await page.goto(entry);
  await at('.pc-picker select').waitFor();
  await run('.bz-chart');
  await method('ziwei');
  await run('.zw-map');
  await expect(at('.zw-map button')).toHaveCount(12);
  await at('.tl-toggle').click();
  const timelineDate = at('.tl-controls input[type=date]');
  await expect(timelineDate).toHaveAttribute('min', '2026-01-01');
  await expect(timelineDate).toHaveAttribute('max', '2028-12-31');
  await timelineDate.fill('2026-02-17');
  await expect(at('.tl-context')).toContainText('2026-02-17');
  await expect(at('.tl-cards [data-pillar]')).toHaveCount(3);
  await expect(at('.tl-cards [data-palace]')).toHaveCount(3);
  await at('.tl-toggle').click();
  await at('.zw-layers summary').click();
  await at('[data-layer=hua]').click();
  await expect(at('.zw-map [data-kind=hua]')).toHaveCount(4);
  await method('bazi');
  await at('.dy-directions button').first().click();
  await expect(at('.dy-track li')).toHaveCount(8);
  await method('ziwei');
  assert.ok(
    await at('.pc-inspector').evaluate(async (el) => {
      const bg = getComputedStyle(el, '::after').backgroundImage;
      const uri = bg.match(/url\("([^"]+)"\)/)?.[1];
      if (!uri) return false;
      const img = new Image();
      img.src = uri;
      await img.decode();
      return img.naturalWidth > 0;
    }),
  );
  console.log('PASS Offline reload and both real WASM charts from the worker cache');
}

async function failures() {
  const page = await open({ serviceWorkers: 'block' });
  const at = (selector) => page.locator(selector);
  const asset = '**/wasm/personal.wasm';
  // A silent worker lets us cancel before the reply without racing the network.
  const worker = '**/assets/personal.worker-*.js';
  await page.route(worker, (route) =>
    route.fulfill({ contentType: 'application/javascript', body: 'self.onmessage = () => {}' }),
  );
  const launched = page.waitForEvent('worker', (w) => w.url().includes('personal.worker-'));
  await at('.pc-go').click();
  const active = await launched;
  const closed = active.waitForEvent('close');
  await at('.pc-progress button').click();
  await closed;
  await expect(at('.pc-picker')).toBeVisible();
  await page.unroute(worker);
  await page.route(asset, (route) => route.abort());
  await at('.pc-go').click();
  await expect(at('.pc-note[role=alert]')).toContainText('联网');
  await page.unroute(asset);
  await page.route(asset, (route) => route.fulfill({ body: Buffer.from('0061736d01000000', 'hex') }));
  await at('.pc-go').click();
  await expect(at('.pc-note[role=alert]')).toContainText('不兼容');
  await page.unroute(asset);
  await at('.pc-go').click();
  await expect(at('.bz-chart')).toBeVisible();
  await page.reload();
  await expect(at('dialog.pc')).toHaveCount(0);
  console.log('PASS Cancellation, missing asset, incompatible engine, retry and session reset');
}
try {
  await flows();
  await failures();
  const bare = await browser.newPage({ serviceWorkers: 'block' });
  await bare.route('**/assets/ChartEntry-*.js', (route) => route.abort());
  await bare.goto(entry);
  await expect(bare.locator('.dialog-body [role=alert]')).toBeVisible();
  await bare.keyboard.press('Escape');
  await expect(bare.locator('#calendar-main')).toBeVisible();
  await bare.close();
  console.log('PASS Missing preview bundle leaves the calendar available');
  assert.deepEqual(errors, []);
} finally {
  await close();
}
