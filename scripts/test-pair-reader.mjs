// Exercise the ordinary offline bundle with its built-in example only.
import assert from 'node:assert/strict';
import { chromium, expect, firefox, webkit } from '@playwright/test';
import { chartBrowser } from './chart-browser.mjs';

const viewport = { width: 390, height: 844 };
const beyondPageDelay = 30_000;

// Install the guards before the first document runs. The separate offline
// restart test covers the service worker, which otherwise intercepts routes.
async function guardedPage(run, engine) {
  const context = await run.browser.newContext({
    viewport,
    locale: 'zh-CN',
    hasTouch: true,
    isMobile: engine !== firefox,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  await context.route('**/*', (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (
      url.origin !== run.origin ||
      request.method() !== 'GET' ||
      url.searchParams.has('date') ||
      /1990-05-15|1993-05-04|Asia%2F|Asia\//.test(request.url())
    ) {
      run.errors.push('Unexpected reader request');
      return route.abort();
    }
    return route.continue();
  });
  await context.routeWebSocket('**/*', (socket) => {
    run.errors.push('Unexpected reader socket');
    return socket.close();
  });
  await context.addInitScript(() => {
    window.readerMediaCalls = 0;
    if (navigator.mediaDevices) {
      Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
        value: async () => {
          window.readerMediaCalls++;
          throw new DOMException('Audio capture is disabled', 'NotAllowedError');
        },
      });
    }
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => run.errors.push(error.message));
  await page.clock.install();
  await page.goto(run.entry);
  await page.locator('#birth-city').waitFor();
  return page;
}

async function checkReader(engine) {
  const run = await chartBrowser('target/private-preview', '#birth-city', engine);
  try {
    const page = await guardedPage(run, engine);
    const at = (selector) => page.locator(selector);
    const tap = (selector) => at(selector).tap();
    const title = at('.pair-day h2');
    const purpose = at('.pair-intent select');
    const trigger = at('.pair-guide-button');
    const tray = at('.pair-guide-tray');
    const bar = at('.pc-jump');
    const mark = at('.pair-guide-mark path').first();
    const action = (name) => tray.locator('[data-guide-action="' + name + '"]');
    const cell = (pos) => at('.pair-cross [data-position="' + pos + '"]');
    const topic = (index) => at('[data-board-topic="' + index + '"]');
    const proof = (pos) => at('.pair-proof-link[data-proof="' + pos + '"]');
    const spot = (name) => at('.pair-day [data-guide-spot="' + name + '"]');

    // Use viewport geometry, not the SVG path string. A correct path can be
    // translated to the wrong line after the dialog scrolls or reflows.
    async function step(n, name) {
      await expect(tray).toHaveAttribute('data-guide-step', String(n));
      await expect(action('ask')).toHaveCount(0);
      await expect(bar).toBeHidden();
      await expect(mark).toBeVisible();
      await expect(spot(name)).toHaveCount(1);
      await expect
        .poll(
          () =>
            mark.evaluate((node, key) => {
              const box = node.getBoundingClientRect();
              // A wrapped phrase has multiple loops. The center of their
              // combined bounds can fall in the gap between two lines.
              const { x, y } = node.getPointAtLength(0).matrixTransform(node.getScreenCTM());
              const text = document.querySelector('.pair-day [data-guide-spot="' + key + '"]');
              const top = document.querySelector('.pc-nav').getBoundingClientRect().bottom;
              const bottom = document.querySelector('.pair-guide-tray').getBoundingClientRect().top;
              return (
                box.width > 0 &&
                box.height > 0 &&
                box.top >= top &&
                box.bottom <= bottom &&
                Array.from(text.getClientRects()).some(
                  (r) => x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 10 && y <= r.bottom + 6,
                )
              );
            }, name),
          { message: engine.name() + ' guide mark over ' + name },
        )
        .toBe(true);
    }
    async function closed() {
      await expect(tray).toBeHidden();
      await expect(mark).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(bar).toBeVisible();
    }
    async function visibleReaderActions(size) {
      await page.setViewportSize(size);
      await at('.pair-day').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
      for (const selector of ['.pair-reason summary', '.pair-start']) {
        await expect
          .poll(
            () =>
              at(selector).evaluate((el) => {
                const box = el.getBoundingClientRect();
                const bottom = document.querySelector('.pc-jump').getBoundingClientRect().top;
                return (
                  box.height >= 44 &&
                  box.bottom + 5 <= bottom &&
                  el.contains(document.elementFromPoint(box.left + 10, box.bottom - 5))
                );
              }),
            { message: `${selector} clears the bottom bar at ${size.width} × ${size.height}` },
          )
          .toBe(true);
      }
    }
    async function inspect(pos) {
      await proof(pos).tap();
      await expect(cell(pos)).toBeFocused();
      await expect(cell(pos)).toHaveAttribute('aria-pressed', 'true');
      await tap('.pair-to-start');
      await expect(title).toBeFocused();
      await expect(title).toBeInViewport();
    }
    await tap('#tab-pair');
    await tap('.pair-sample');
    await tap('.pair-go');
    await expect(title).toBeVisible();
    await expect(bar).toBeVisible();
    await expect(purpose).toHaveValue('open');
    const matrix = await at('.pair-cross table').textContent();
    await trigger.tap();
    await step(1, 'answer');
    await expect(action('toggle')).toHaveAttribute('data-paused', 'true');
    await expect(action('previous')).toBeDisabled();
    await expect(tray).toContainText(/庚辰.*乙酉/);
    await page.clock.fastForward(beyondPageDelay);
    await step(1, 'answer');
    await action('next').tap();
    await step(2, 'finding');
    await action('previous').tap();
    await step(1, 'answer');
    await action('toggle').tap();
    await expect(action('toggle')).toHaveAttribute('data-paused', 'false');
    await page.clock.fastForward(beyondPageDelay);
    await step(2, 'finding');
    await action('next').tap();
    await step(3, 'question');
    await expect(action('next')).toBeDisabled();
    await page.keyboard.press('Escape');
    await closed();

    // Safari with both browser toolbars visible on the iPhone 17 simulator.
    const shortPhone = { width: 402, height: 714 };
    await visibleReaderActions(shortPhone);
    await tap('[data-view="board"]');
    await expect(topic(2)).toHaveAttribute('aria-pressed', 'true');
    await visibleReaderActions(shortPhone);
    const neutral = await spot('left').innerText();
    await purpose.selectOption('introduce');
    await expect(spot('left')).not.toHaveText(neutral);
    await expect(spot('conclusion')).toContainText('同意');
    await expect(at('.pair-board-note h3 b')).toHaveText(['庚辰', '乙酉']);
    await visibleReaderActions(shortPhone);
    await visibleReaderActions(viewport);
    await trigger.tap();
    await step(1, 'left');
    await action('next').tap();
    await step(2, 'right');
    await action('next').tap();
    await step(3, 'conclusion');
    await action('close').tap();
    await closed();

    await page.setViewportSize({ width: 320, height: 568 });
    await run.fits(page, engine.name() + ' narrow board');
    await tap('.pair-reason summary');
    for (const i of [0, 1, 2, 3]) {
      const pos = i + '-' + i;
      const button = topic(i);
      await button.press('Enter');
      await expect(button).toBeFocused();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(cell(pos)).toHaveAttribute('aria-pressed', 'true');
      await expect(proof(pos)).toBeVisible();
      const expected = await at('.pair-detail .pdl-selected').innerText();
      await expect(at('.pair-reason h3')).toHaveText(expected);
      const reason = await at('.pair-reason p').first().innerText();
      assert.ok(reason.trim());
      await expect(at('.pair-detail [data-selection=reason]')).toContainText(reason);
    }
    await page.setViewportSize(viewport);
    await purpose.selectOption('consider');
    await expect(topic(3)).toHaveAttribute('aria-pressed', 'true');
    await inspect('3-3');
    await cell('1-3').tap();
    await tap('.pair-to-start');
    await expect(title).toBeFocused();
    await expect(at('[data-board-topic][aria-pressed=true]')).toHaveCount(0);
    await expect(proof('1-3')).toBeVisible();
    await expect(at('.pair-board-note h3 b')).toHaveText(['辛巳', '甲申']);
    await tap('[data-view="reader"]');
    await expect(purpose).toHaveValue('consider');
    await expect(cell('1-3')).toHaveAttribute('aria-pressed', 'true');
    await inspect('2-2');
    assert.equal(await at('.pair-cross table').textContent(), matrix);
    await page.setViewportSize({ width: 320, height: 568 });
    await purpose.selectOption('introduce');
    for (const language of ['ta', 'en', 'ms', 'zh-Hans']) {
      await at('.pc-locale select').selectOption(language);
      await expect(purpose).toHaveValue('introduce');
      for (const board of [false, true]) {
        await tap(board ? '[data-view=board]' : '[data-view=reader]');
        await trigger.tap();
        await step(1, board ? 'left' : 'answer');
        await action('next').tap();
        await step(2, board ? 'right' : 'finding');
        const caption = tray.locator('.pair-guide-line p');
        await expect(tray).toHaveAttribute('lang', language);
        await expect
          .poll(() => caption.evaluate((p) => p.scrollHeight - p.clientHeight), {
            message: language + ' caption visible in full',
          })
          .toBeLessThanOrEqual(1);
        await expect(action('close')).toBeInViewport({ ratio: 1 });
        await action('close').tap();
        await closed();
      }
    }
    assert.equal(await page.evaluate(() => window.readerMediaCalls), 0);
    assert.deepEqual(run.errors, []);
    console.log(
      'PASS',
      engine.name(),
      'local pair guide, motion preference, mark targets, board, proof links, keyboard and privacy',
    );
  } finally {
    await run.close();
  }
}

for (const engine of [chromium, webkit, firefox]) await checkReader(engine);
