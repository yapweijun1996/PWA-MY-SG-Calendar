import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
const names = ['a-paper-almanac', 'b-festival-night', 'c-clean-planner', 'd-malaysia'];
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const name of names) {
    await page.goto(new URL(`./${name}.html`, import.meta.url).href);
    await page.screenshot({ path: fileURLToPath(new URL(`${name}-1440.png`, import.meta.url)) });
  }
} finally { await browser.close(); }
