import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function start(page: Page) {
  await page.clock.setFixedTime(new Date('2026-02-12T05:00:00Z'));
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
  await page.locator('[data-date="2026-02-17"]').click();
  await expect(page.locator('[data-moon-phase="new"]')).toBeVisible();
  await page.mouse.move(0, 0);
}

test('responsive workspace and both themes', async ({ page }) => {
  await start(page);
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') await page.getByRole('button', { name: 'Dark mode' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const metrics = await page.evaluate(() => {
        const cells = [...document.querySelectorAll('button.day')].map((el) => el.getBoundingClientRect());
        const grid = document.querySelector('table')!.getBoundingClientRect();
        const panel = document.querySelector('.day-detail')!.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          aligned: cells.every(
            (c, i) => Math.abs(c.left - cells[i % 7]!.left) < 1 && c.width >= 44 && c.height >= 44,
          ),
          overlap: innerWidth > 960 && grid.right > panel.left,
        };
      });
      expect(metrics, `${width} ${theme}`).toEqual({ overflow: false, aligned: true, overlap: false });
      await page.screenshot({
        path: test.info().outputPath(`${theme}-${width}.png`),
        animations: 'disabled',
      });
      if (theme === 'dark' && [320, 1440].includes(width)) {
        // At rest a row can sit half under the fixed bottom navigation, which axe counts as a small
        // target. At the end of the page nothing may be left beneath the bar, so audit there.
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        expect(
          (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
            .violations,
        ).toEqual([]);
        await page.evaluate(() => window.scrollTo(0, 0));
      }
    }
    await page.getByRole('button', { name: 'Dark mode' }).click();
  }
});

test('switch views and layers, compare independent regions and navigate from plans', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('Next month').click();
  await expect(page.locator('h1')).toHaveText('March 2026');
  await button('Previous month').click();
  await button('Week').click();
  await expect(page.locator('button.day')).toHaveCount(7);
  await button('Year').click();
  await expect(page.locator('.mini')).toHaveCount(12);
  await button('February').click();
  await page.locator('header .filters .holidays input').uncheck();
  await expect(page.locator('.marker.holidays')).toHaveCount(0);
  await page.locator('header .filters .holidays input').check();
  await page.locator('header .comparison input').check();
  await page.locator('header .comparison select').selectOption('MY-02');
  await expect(page.locator('.event')).toHaveCount(2);
  await expect(page.locator('.event-section').last()).toContainText('Kedah, Malaysia');
  await button('Collapse navigation').click();
  await expect(page.locator('.layer-group')).toBeHidden();
  await button('Expand navigation').click();
  await page.locator('.panel-toggle').click();
  await expect(page.locator('.day-detail')).toBeHidden();
  await page.locator('.panel-toggle').click();
  await button('Holidays').click();
  await expect(page.locator('dialog .plans section')).toHaveCount(2);
  await page.locator('dialog .switch').click();
  await expect(page.locator('dialog .plan').first()).toContainText('Leave needed');
  await page.locator('dialog .plan').first().click();
  await expect(page.locator('dialog')).toHaveCount(0);
  await button('Settings').click();
  // A checkbox sits beside its label, not above it.
  const row = page.locator('dialog label').filter({ hasText: 'Show Hijri calendar' });
  const [label, box] = await Promise.all([row.boundingBox(), row.locator('input').boundingBox()]);
  expect(Math.abs(box!.y + box!.height / 2 - (label!.y + label!.height / 2))).toBeLessThan(3);
  await expect(page.locator('dialog h3')).toHaveText([
    'View',
    'Calendar layers',
    'Other calendars',
    'Privacy',
    'About this calendar',
  ]);
  await expect(page.getByRole('dialog')).toContainText(
    'Clearing site data removes these settings and offline copies.',
  );
  // A press inside the dialog keeps it open; a click on the backdrop closes it.
  await page.locator('dialog h2').click();
  await expect(page.locator('dialog')).toHaveCount(1);
  await page.mouse.click(8, 8);
  await expect(page.locator('dialog')).toHaveCount(0);
  await button('Astronomy').click();
  await page.locator('dialog .plan').first().click();
  await expect(page.locator('[data-solar-term],[data-moon-phase]').first()).toBeVisible();
  await button('Today').click();
  await expect(page.locator('.selected')).toHaveAttribute('data-date', '2026-02-12');
});

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } });
  test('swipe without selecting and tap to expand the day sheet', async ({ page }) => {
    await start(page);
    const cdp = await page.context().newCDPSession(page);
    for (const [start, end, month] of [
      [300, 80, 'March'],
      [80, 300, 'February'],
    ] as const) {
      // Playwright's click scrolls its target into view by a layout-dependent amount; a swipe starts from the top.
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      const grid = await page.locator('.grid-wrap').boundingBox();
      const y = grid!.y + grid!.height / 2;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: start, y }] });
      for (let i = 1; i <= 5; i++) {
        const x = start + ((end - start) * i) / 5;
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + i }] });
      }
      // Without a pause the scripted swipe leaves at speed, Chrome starts a fling, and the next touch only stops
      // that fling (it fires pointer and touch events but no click). Reproduced in Linux Chrome; 120 ms is enough.
      await page.waitForTimeout(120);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await expect(page.locator('h1')).toHaveText(`${month} 2026`);
      await expect(page.locator('.date-head h2')).toContainText('17');
    }
    // The swipe above ends at speed 0 (see the hold before touchEnd), so Chrome starts no fling and this tap is
    // delivered as a click. The cell is already on screen, so tap its position rather than letting Playwright
    // scroll first.
    await page.evaluate(() => window.scrollTo(0, 0));
    const cell = await page.locator('[data-date="2026-02-18"]').boundingBox();
    await page.touchscreen.tap(cell!.x + cell!.width / 2, cell!.y + cell!.height / 2);
    await expect(page.locator('.date-head h2')).toContainText('18');
    await page.locator('.expand').tap();
    await expect(page.locator('dialog [data-solar-term="330"]')).toHaveAttribute('data-uncertain', 'true');
    await page.getByRole('button', { name: 'Close' }).tap();
    await page.locator('.region-label select').selectOption('MY-02');
    await page.locator('.nav-holidays').tap();
    await expect(page.locator('dialog .plans')).toContainText('Kedah, Malaysia');
  });
});
