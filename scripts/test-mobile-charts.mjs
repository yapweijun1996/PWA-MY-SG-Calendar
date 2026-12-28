import { extensions } from './chart-extension-flows.mjs';
// Only synthetic values are used. This checks an already served HTTPS mobile preview.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const lab = process.argv.includes('--local')
  ? await (await import('./test-mobile-release.mjs')).localMobile()
  : null;
const origin = lab?.origin ?? process.env.VITE_CHART_ORIGIN;
assert.ok(
  origin && origin.startsWith('https://') && new URL(origin).origin === origin,
  'Set VITE_CHART_ORIGIN',
);
const entry = origin + '/#charts';
const home = origin + '/#home';
const output = lab?.output ?? 'target/mobile-evidence';
await mkdir(output, { recursive: true });
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', args: lab?.args });
  if (lab) await lab.run(browser);
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
    timezoneId: 'America/New_York',
  });
  const page = await ctx.newPage();
  const at = (selector) => page.locator(selector);
  const click = async (selector) => at(selector).click();
  const failures = [];
  page.setDefaultTimeout(30000);
  page.on('pageerror', (e) => failures.push(e.name));
  ctx.on('request', (r) => {
    const url = new URL(r.url());
    if (
      url.origin !== origin ||
      r.method() !== 'GET' ||
      r.postData() !== null ||
      url.search ||
      /2024-02-10|Asia%2F|12:30/.test(url.pathname)
    )
      failures.push('Unexpected request');
  });
  async function shot(name, selector) {
    if (selector)
      await at(selector)
        .first()
        .evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await page.screenshot({ path: output + '/' + name + '.png', animations: 'disabled' });
  }
  async function fit(label) {
    const overflow = await at('dialog.pc').evaluate((el) =>
      [
        el,
        ...el.querySelectorAll(
          'button, .pc-panel,.pc-date-controls,.pc-report-sheet,.bd-layer,.zw-depth,.pc-private',
        ),
      ]
        .filter((n) => n.clientWidth && n.scrollWidth > n.clientWidth + 2)
        .map((n) => [n.className, n.scrollWidth, n.clientWidth]),
    );
    assert.deepEqual(overflow, [], label + JSON.stringify(overflow));
  }
  async function audit() {
    const { violations } = await new AxeBuilder({ page })
      .include('dialog.pc')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    assert.deepEqual(
      violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      [],
    );
  }
  await page.goto(entry);
  await at('#birth-year').waitFor();
  await at('.pc-install [data-ready=true]').waitFor();
  await expect(at('#birth-city optgroup option')).toHaveCount(17);
  const manifest = await page.evaluate(async () => await (await fetch('manifest.webmanifest')).json());
  assert.equal(manifest.display, 'standalone');
  assert.equal(new URL(manifest.start_url, origin + '/').href, home);
  assert.ok(manifest.icons.some((i) => i.sizes === '512x512'));
  await shot('empty');
  await click('.pc-install button');
  await expect(at('#pc-install-help')).toContainText('iPhone');
  await expect(at('#pc-install-help')).toContainText('Android');
  await audit();
  await ctx.setOffline(true);
  await page.goto('about:blank');
  await page.goto(home);
  await at('.pc-install [data-ready=true]').waitFor();
  await expect(at('.pc-routes button')).toHaveCount(3);
  await expect(at('#birth-date')).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await shot('home');
  await click('.pc-library .pc-vault-toggle');
  await expect(at('.pc-library .pc-vault-panel')).toContainText('尚无档案');
  await click('.pc-library .pc-vault-toggle');
  await audit();
  await page.setViewportSize({ width: 320, height: 740 });
  for (const locale of ['ta', 'en', 'ms', 'zh-Hans']) {
    await at('.pc-locale select').selectOption(locale);
    await fit(locale + ' home');
  }
  for (const [width, height] of [
    [864, 382],
    [700, 320],
    [912, 268],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    for (const locale of ['en', 'ms', 'ta', 'zh-Hans']) {
      await at('.pc-locale select').selectOption(locale);
      await fit(locale + ' landscape home ' + width);
      const layout = await at('.pc-home').evaluate((home) => {
        const cover = home.querySelector('.pc-moon').getBoundingClientRect();
        const routes = Array.from(home.querySelectorAll('.pc-routes button'), (e) =>
          e.getBoundingClientRect(),
        );
        return {
          alongside: routes.every((r) => r.left >= cover.right && r.height >= 44),
          first: routes[0].top,
          bottom: routes.at(-1).bottom,
          overflow: home.scrollWidth - home.clientWidth,
        };
      });
      assert(
        layout.alongside && layout.first < height && layout.overflow <= 1,
        locale + ' home ' + JSON.stringify(layout),
      );
      if (locale === 'zh-Hans' || width === 864)
        assert(
          layout.bottom <= height + 1,
          locale + ' chart entry below fold ' + width + ' ' + JSON.stringify(layout),
        );
      if (width === 864) await shot('landscape-home-' + locale);
    }
  }
  console.log(
    'PASS All three home choices are visible together in the Android landscape fixture across four languages',
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await shot('home-desktop');
  await click('[data-route=ziwei]');
  await expect(at('#tab-ziwei')).toBeFocused();
  await click('.pc-home-link');
  await click('[data-route=pair]');
  await expect(at('.pair-sample')).toBeVisible();
  await click('.pc-home-link');
  await click('[data-route=bazi]');
  await at('#birth-city').selectOption('SG');
  await click('.pc-home-link');
  await click('.pc-resume');
  await expect(at('#birth-city')).toHaveValue('SG');
  await page.goto('about:blank');
  await page.goto(entry);
  await at('.pc-install [data-ready=true]').waitFor();
  await page.setViewportSize({ width: 912, height: 268 });
  await fit('short landscape');
  const field = await at('.pc-fields h2').boundingBox();
  assert.ok(field && field.y + field.height < 268, 'Landscape opening should reveal the form heading');
  await shot('landscape');
  await click('.pc-install button');
  await fit('short landscape install');
  await click('.pc-install button');
  await page.setViewportSize({ width: 320, height: 740 });
  await at('#birth-city').selectOption('SG');
  await at('#birth-year').fill('202');
  await expect(at('#birth-year-listbox [role=option]')).toHaveCount(10);
  await at('#birth-year').press('ArrowDown');
  await at('#birth-year').press('Escape');
  await expect(at('#birth-year')).toBeFocused();
  await expect(at('#birth-year-listbox')).toHaveCount(0);
  await at('#birth-year').fill('2024');
  await at('#birth-year').press('Enter');
  await at('#birth-month').selectOption('02');
  await at('#birth-day').selectOption('10');
  await expect(at('#birth-date')).toHaveValue('2024-02-10');
  await at('input[name=precision]').first().check();
  await at('#birth-time').fill('12:30');
  await at('.pc-clock input').check();
  await shot('date320');
  for (const locale of ['ta', 'en', 'ms', 'zh-Hans']) {
    await at('.pc-locale select').selectOption(locale);
    await fit(locale + ' birth');
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('birth');
  await click('.pc-go');
  await click('.pc-go');
  await at('.bz-chart').waitFor();
  await expect(at('.pc-result-head')).toContainText('2024年2月10日');
  await expect(at('.bd-result')).toHaveCount(0);
  await expect(at('#pc-view > .bz-reading')).toContainText('甲辰');
  await expect(at('.bz-reading [data-pillar-index]')).toHaveCount(3);
  await expect(at('#pc-view > .bz-reading .bz-reading-scene').first()).toBeVisible();
  await shot('bazi-reading', '.bz-reading');
  await click('.bd-toggle');
  await expect(at('.bd-result')).toContainText('藏干');
  await click('[data-jump=details]');
  await expect(at('#pc-view > .bz-reading h3')).toBeFocused();
  await expect(at('#pc-view > .bz-reading .bz-reading-scene')).toBeInViewport();
  await expect(at('#pc-view > .bz-reading')).not.toContainText(/晚饭|炒菜|汤还没好|看着锅/);
  await expect(at('[data-jump=details]')).toHaveAttribute('aria-current', 'location');
  await click('[data-jump=chart]');
  await expect(at('.bz-chart button[aria-controls][aria-pressed=true]')).toBeFocused();
  await fit('BaZi');
  await shot('depth', '.bd-layer');
  await audit();
  await click('#tab-ziwei');
  await click('.pc-go');
  await at('.zw-map').waitFor();
  await at('.zw-modes button').first().click();
  const dial = at('.zw-pointer');
  const firstBranch = await dial.getAttribute('data-branch');
  await at('.zw-map button[aria-pressed=false]').first().click();
  await expect(dial).not.toHaveAttribute('data-branch', firstBranch);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await dial.evaluate((el) => getComputedStyle(el).transitionDuration), '0s');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await click('[data-jump=chart]');
  await shot('dial', '.zw-map');
  await expect(at('.zw-detail .zw-reading .zw-reply')).toBeVisible();
  await shot('palace-reading', '.zw-reading');
  await at('.zw-map button').first().click();
  await click('.zw-depth > summary');
  await expect(at('.zw-related .zw-depth-row')).toHaveCount(4);
  await expect(at('.zw-flight .zw-depth-row')).toHaveCount(4);
  await expect(at('.zw-map [data-kind=relation]')).toHaveCount(4);
  await at('.zw-related button').nth(1).click();
  await fit('Zi Wei');
  await shot('stars', '.zw-depth');
  await audit();
  console.log('PASS Mobile install guidance, offline reopening, date selection, BaZi and Zi Wei detail');
  await click('[data-jump=report]');
  await expect(at('.pc-report-toggle')).toBeFocused();
  await expect(at('.pc-report-content input[data-synthesis]')).not.toBeChecked();
  await expect(at('.pc-report-notes')).toHaveCount(0);
  await expect(at('.pc-report-copy')).toHaveCount(0);
  await expect(at('.pc-report-content input[data-path]')).not.toBeChecked();
  await expect(at('.personal-path')).toHaveCount(0);
  for (const box of await at('.pc-report-content input').all()) await box.check();
  const selects = at('.pc-report-content select');
  await selects.nth(0).selectOption('forward');
  await selects.nth(1).selectOption('reverse');
  await selects.nth(2).selectOption('2039');
  await expect(at('.pc-report-decades li')).toHaveCount(8);
  await expect(at('.pc-report-notes')).toHaveCount(2);
  await expect(at('.personal-path .path-topic')).toHaveCount(3);
  await expect(at('.path-stages[data-system=bazi] li')).toHaveCount(8);
  await expect(at('.path-stages[data-system=ziwei] li')).toHaveCount(3);
  await expect(at('.pc-synthesis .pcs-topic')).toHaveCount(4);
  await expect(at('.pc-synthesis .pcs-evidence')).toHaveCount(4);
  await at('.pc-reading-size button').last().click();
  await expect(at('.pc-reading-size')).toHaveAttribute('data-size', '2');
  await expect(at('.pc-synthesis .pcs-link')).toHaveCount(4);
  await expect(at('.pc-synthesis .pcs-bazi')).toHaveCount(4);
  await expect(at('.pc-synthesis')).not.toContainText(/晚饭|举个例子|可以这样说/);
  await expect(at('.pc-report-sheet .zw-reading .zw-reply')).toHaveCount(1);
  await expect(at('.pc-report-sheet .zw-reading .zw-trine-reading')).toHaveCount(2);
  await shot('synthesis', '.pc-synthesis');
  await fit('large print');
  await at('.pc-reading-size button').first().click();
  await shot('path', '.personal-path');
  await shot('report', '.pc-report');
  await audit();
  await at('.pc-tools button').first().click();
  await audit();
  for (const [width, locale] of [
    [320, 'ta'],
    [390, 'en'],
    [768, 'ms'],
    [1440, 'zh-Hans'],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    await at('.pc-locale select').selectOption(locale);
    await fit(locale + ' report');
  }
  await shot('desktop', '.pc-report');
  await expect(page).toHaveURL(origin + '/');
  await page.evaluate(() => {
    window.print = () => {
      window.printRequested = true;
    };
  });
  await click('.pc-report-print');
  await expect(at('.pc-report-copy')).toHaveCount(0);
  await click('.pc-report-confirm');
  await expect(at('.pc-report-copy')).toHaveCount(1);
  assert.ok(await page.evaluate(() => window.printRequested));
  await page.emulateMedia({ media: 'print' });
  await expect(at('.pc-report-copy')).toBeVisible();
  await expect(at('.pc-report-copy .pcs-topic')).toHaveCount(4);
  await expect(at('.pc-report-copy .pc-reading-size')).toHaveCount(0);
  await expect(at('dialog.pc')).toBeHidden();
  const pdf = await page.pdf({ format: 'A4', path: output + '/sample.pdf', printBackground: true });
  assert.ok(pdf.length > 10000);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(at('.pc-report-copy')).toHaveCount(0);
  await page.emulateMedia({ media: 'screen' });
  await click('.pc-end');
  await click('.pc-entry');
  await click('[data-route=bazi]');
  await expect(at('#birth-year')).toHaveValue('');
  await expect(at('.pc-report')).toHaveCount(0);
  await at('#birth-city').selectOption('SG');
  await at('#birth-date').fill('2024-02-10');
  await at('[name=precision]').first().check();
  await at('#birth-time').fill('12:30');
  await click('.pc-go');
  await click('.pc-together');
  await expect(at('.pc-synthesis')).toBeFocused();
  await expect(at('.pcs-evidence')).toHaveCount(4);
  await expect(at('[data-synthesis]')).toBeChecked();
  await expect(at('.pc-history-toggle')).toHaveCount(1);
  await click('.pc-report-toggle');
  await click('.pc-report-toggle');
  await expect(at('[data-synthesis]')).not.toBeChecked();
  await page.reload();
  await click('[data-route=bazi]');
  await expect(at('#birth-date')).toHaveValue('');
  await extensions(page, {
    audit,
    fit,
    shot,
    pdf: async (name) => {
      const data = await page.pdf({
        format: 'A4',
        path: output + '/' + name + '.pdf',
        printBackground: true,
      });
      assert.ok(data.length > 10000);
    },
  });
  // Open a fresh document with the network still offline. This exercises
  // the guide artwork and interaction behind a real, controlling worker.
  await page.setViewportSize({ width: 402, height: 714 });
  await page.emulateMedia({ media: 'screen', reducedMotion: 'reduce' });
  await page.goto('about:blank');
  await page.goto(home);
  await at('.pc-install [data-ready=true]').waitFor();
  assert.equal(await page.evaluate(() => navigator.onLine), false);
  await at('.pc-locale select').selectOption('zh-Hans');
  await click('[data-route=pair]');
  await click('.pair-sample');
  await click('.pair-go');
  await click('.pair-guide-button');
  await expect(at('[data-guide-action="ask"]')).toHaveCount(0);
  await click('[data-guide-action="next"]');
  await expect(at('.pair-guide-line p')).toContainText(/庚.*乙.*辰.*酉/);
  await at('.pair-guide-portrait').evaluate(async (node) => {
    const image = new Image();
    image.src = getComputedStyle(node).backgroundImage.match(/url\("([^"]+)"\)/)[1];
    await image.decode();
  });
  await shot('guided-reading');
  await click('[data-guide-action="close"]');
  await click('[data-view="board"]');
  await click('[data-board-topic="1"]');
  await expect(at('.pair-board-note h3 b')).toHaveText(['辛巳', '丙辰']);
  await fit('Offline pair board');
  await shot('guided-board');
  await audit();
  await click('.pc-end');
  assert.deepEqual(failures, []);
  lab?.assertPrivate();
  console.log('PASS Fresh offline guided reading, portrait, local-only controls and board topic');
  console.log('PASS Four locales, light/dark, report choices, print consent, offline A4 PDF and reset');
} finally {
  await browser?.close();
  await lab?.close();
}
