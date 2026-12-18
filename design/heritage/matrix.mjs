// Viewport matrix: every layout at 320-1920 px must not overflow, keep 44 px targets and log no console errors.
// Also times a layout switch. Usage: APP_URL=http://127.0.0.1:5195/ node design/heritage/matrix.mjs
import { chromium } from '@playwright/test';
const url = process.env.APP_URL ?? 'http://127.0.0.1:5173/';
const names = ['Classic', 'Focus', 'Compact', 'Comparison', 'Planner', 'Cultural', 'Malaysia Heritage'];
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.clock.setFixedTime(new Date('2026-12-18T05:00:00Z'));
await page.goto(url);
await page.getByText('Saved on this device', { exact: true }).waitFor();
let bad = 0;
const times = [];
for (const name of names) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('button', { name: 'Layout', exact: true }).click();
  const t0 = Date.now();
  await page.getByRole('radio', { name: new RegExp(name) }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  await page.locator('button.day').first().waitFor();
  times.push([name, Date.now() - t0]);
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(80);
    const m = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      small: [...document.querySelectorAll('button.day')].filter((b) => {
        const r = b.getBoundingClientRect();
        return r.height < 44 || r.width < 44;
      }).length,
    }));
    if (m.overflow || m.small) bad++;
    console.log(name.padEnd(18), String(width).padStart(4), m.overflow ? 'OVERFLOW' : 'ok', m.small ? `small targets: ${m.small}` : '');
  }
}
console.log('layout switch ms (click to grid visible, incl. dialog close):', JSON.stringify(times));
console.log('console errors:', errors.length ? errors : 'none');
console.log(bad ? `FAIL ${bad}` : 'ALL PASS');
await browser.close();
