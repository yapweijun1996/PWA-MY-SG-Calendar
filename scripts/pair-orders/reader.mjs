import { chromium, webkit, firefox } from '@playwright/test';
import assert from 'node:assert/strict';
import { ledger } from './ledger.mjs';
import { readBuild, serve } from './server.mjs';

// A clean loopback origin serves the built client with its normal headers.
const db = ledger(':memory:');
const site = await serve({ db, build: readBuild('target/order-preview') });
const url = site.origin + '/#pair';
try {
  for (const engine of [chromium, webkit, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'chrome' } : {});
    try {
      const context = await browser.newContext({
        viewport: { width: 402, height: 708 },
        locale: 'zh-CN',
        timezoneId: 'Asia/Singapore',
        reducedMotion: 'reduce',
        hasTouch: true,
        serviceWorkers: 'block',
      });
      const page = await context.newPage();
      page.setDefaultTimeout(9000);
      await page.goto(url);
      const at = (s) => page.locator(s);
      for (const key of ['.pair-sample', '.pair-go', '[data-open=report]']) {
        await at(key).tap();
        await page.waitForTimeout(320);
      }
      const sizes = [
        [402, 708],
        [320, 568],
        [560, 608],
        [768, 880],
      ];
      let checked = 0;
      for (const lang of ['zh-Hans', 'en', 'ms', 'ta']) {
        await at('.pc-locale select').selectOption(lang);
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height });
          await page.waitForTimeout(130);
          await at('[data-read=main]').tap();
          await at('.pb-progress').waitFor();
          await page.waitForTimeout(140);
          const stats = await page.evaluate(() => {
            const head = document.querySelector('.pc-nav').getBoundingClientRect();
            const dl = document.querySelector('.pb-download');
            const b = dl.getBoundingClientRect();
            const focused = document.activeElement.matches('.pb-reader');
            return {
              gap: b.top - head.bottom,
              hit: dl.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)),
              focused,
            };
          });
          assert.ok(stats.gap >= 0 && stats.focused && stats.hit, JSON.stringify({ lang, width, stats }));
          if (width === 402 || width === 320) {
            const b = await at('.pb-download').boundingBox();
            await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
            await at('.pb-confirm').waitFor();
            await page.waitForTimeout(120);
            const check = await page.evaluate(() => {
              const head = document.querySelector('.pc-nav').getBoundingClientRect();
              const warning = document.querySelector('.pb-consent p').getBoundingClientRect();
              const button = document.querySelector('.pb-confirm').getBoundingClientRect();
              return {
                gap: warning.top - head.bottom,
                bottom: button.bottom,
                focused: document.activeElement.matches('.pb-consent'),
              };
            });
            assert.ok(
              check.gap >= 0 && check.focused && check.bottom < height - 60,
              JSON.stringify({ engine: engine.name(), lang, width, check }),
            );
            await at('.pb-consent .pc-text').tap();
            await at('.pb-download').waitFor();
          }
          if (width === 402) {
            const top = () => at('.pb-reader').evaluate((el) => el.getBoundingClientRect().top);
            const before = await top();
            await page.mouse.move(200, 500);
            await page.mouse.wheel(0, 320);
            await page.waitForTimeout(350);
            const scrolled = await top();
            assert.ok(scrolled < before - 100, JSON.stringify({ lang, before, scrolled }));
            await page.mouse.wheel(0, -260);
            await page.waitForTimeout(350);
            assert.ok((await top()) > scrolled + 80, lang + ' reverse scroll');
          }
          checked++;
        }
      }
      console.log(engine.name(), checked, 'cases, visible download, reader focus and center tap passed');
      await context.close();
    } finally {
      await browser.close();
    }
  }
} finally {
  await site.close();
  db.close();
}
