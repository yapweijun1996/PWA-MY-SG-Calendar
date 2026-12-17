import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const [label, url = 'http://127.0.0.1:5193/'] = process.argv.slice(2);
if (!['before', 'after'].includes(label)) throw Error('Use before or after');
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
await page.addInitScript(() => {
  window.stats = { formatters: 0, astro: 0 };
  Intl.DateTimeFormat = new Proxy(Intl.DateTimeFormat, {
    construct(target, args) {
      window.stats.formatters++;
      return new target(...args);
    },
  });
  const send = Worker.prototype.postMessage;
  Worker.prototype.postMessage = function (message, ...rest) {
    if (message.type === 'astro') window.stats.astro++;
    return send.call(this, message, ...rest);
  };
});
try {
  await page.clock.setFixedTime(new Date('2026-02-17T04:00Z'));
  await page.goto(url);
  await page.locator('[data-moon-phase="new"]').waitFor({ timeout: 6000 });
  await page.locator('.region-label select').selectOption('MY-01');
  await page.locator('.layer-group .comparison input').check();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.mouse.move(0, 0);
  const samples = await page.evaluate(async () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const results = [];
    for (let i = 0; i < 30; i++) {
      await frame();
      const start = performance.now();
      window.stats = { formatters: 0, astro: 0 };
      document.querySelector(`[data-date="2026-02-${i % 2 ? 17 : 18}"]`).click();
      await Promise.resolve();
      document.querySelector('table').getBoundingClientRect();
      const layout = performance.now() - start;
      await frame();
      if (i >= 6) results.push({ layout, frame: performance.now() - start, ...window.stats });
    }
    return results;
  });
  const report = { browser: browser.version(), nodes: await page.locator('*').count(), samples };
  for (const key of Object.keys(samples[0])) {
    const values = samples.map((s) => s[key]).sort((a, b) => a - b);
    report[key] = { median: values[12], p95: values[22] };
  }
  writeFileSync(new URL(`${label}.json`, import.meta.url), JSON.stringify(report, null, 2) + '\n');
  console.log({ ...report, samples: undefined });
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `design/calendar-first/${label}-${width}.png`, animations: 'disabled' });
  }
} finally {
  await browser.close();
}
