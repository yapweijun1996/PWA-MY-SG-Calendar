// Captures the Malaysia Heritage layout in each style against a running dev server (default http://127.0.0.1:5173/).
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
const base = process.env.APP_URL ?? 'http://127.0.0.1:5173/';
const styles = ['Classic Red', 'Classic Blue', 'Classic Yellow', 'Kalendar Kuda'];
const out = (name) => fileURLToPath(new URL(name, import.meta.url));
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    for (const dark of [false, true]) {
      const context = await browser.newContext({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light' });
      const page = await context.newPage();
      const errors = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await page.goto(base);
      await page.waitForSelector('table');
      if (dark) await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
      await page.getByRole('button', { name: 'Layout', exact: true }).first().click();
      await page.getByRole('radio', { name: /Malaysia Heritage/ }).click();
      for (const style of styles) {
        await page.getByRole('radio', { name: style }).click();
        await page.screenshot({ path: out(`switcher-${width}-${dark ? 'dark' : 'light'}.png`) });
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        await page.screenshot({ path: out(`${style.toLowerCase().replace(' ', '-')}-${width}-${dark ? 'dark' : 'light'}.png`) });
        console.log(width, dark ? 'dark' : 'light', style, overflow ? 'OVERFLOW' : 'ok');
        await page.getByRole('button', { name: 'Layout', exact: true }).first().click();
      }
      console.log('console errors:', errors.length ? errors : 'none');
      await context.close();
    }
  }
} finally { await browser.close(); }
