// Screenshots the all seven layouts at desktop and phone widths.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const url = process.env.APP_URL ?? 'http://127.0.0.1:5173/';
const out = new URL('./', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
for (const [width, height] of [[1440, 900], [390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.clock.setFixedTime(new Date('2026-12-18T05:00:00Z'));
  await page.goto(url);
  await page.getByText('Saved on this device', { exact: true }).waitFor();
  for (const name of ['Classic', 'Focus', 'Compact', 'Comparison', 'Planner', 'Cultural', 'Malaysia Heritage']) {
    await page.getByRole('button', { name: 'Layout', exact: true }).click();
    await page.getByRole('radio', { name: new RegExp(name) }).click();
    await page.getByRole('button', { name: 'Close' }).click();
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    await page.screenshot({ path: `${out}layout-${name.toLowerCase().replace(' ', '-')}-${width}.png` });
    console.log(width, name, overflow ? 'OVERFLOW' : 'ok');
  }
  console.log('console errors:', errors.length ? errors : 'none');
  await page.close();
}
await browser.close();
