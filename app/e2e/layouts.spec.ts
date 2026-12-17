import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const styles = ['Classic Red', 'Classic Blue', 'Classic Yellow', 'Kalendar Kuda'] as const;
const styleIds = ['classic-red', 'classic-blue', 'classic-yellow', 'kalendar-kuda'] as const;

async function start(page: Page) {
  await page.clock.setFixedTime(new Date('2026-02-12T05:00:00Z'));
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
}
const openSwitcher = (page: Page) => page.getByRole('button', { name: 'Layout', exact: true }).click();

test('switcher offers only available layouts and Heritage persists across reload', async ({ page }) => {
  await start(page);
  await openSwitcher(page);
  for (const name of ['Compact', 'Comparison', 'Planner', 'Cultural'])
    await expect(page.getByRole('radio', { name: new RegExp(name) })).toBeDisabled();
  await page.getByRole('radio', { name: /Malaysia Heritage/ }).click();
  await page.getByRole('radio', { name: 'Kalendar Kuda' }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  const frame = page.locator('.heritage-frame');
  await expect(frame).toHaveAttribute('data-style', 'kalendar-kuda');
  await expect(frame.locator('.heritage-month')).toHaveText('2');
  await expect(frame.locator('.hijri-day').first()).toBeVisible();
  await page.reload();
  await expect(page.locator('.heritage-frame')).toHaveAttribute('data-style', 'kalendar-kuda');
});

test('Heritage has no week view and Classic restores it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  await page.locator('[data-date="2026-02-17"]').click();
  await page.getByRole('button', { name: 'Week', exact: true }).click();
  await expect(page.locator('button.day')).toHaveCount(7);
  await openSwitcher(page);
  await page.getByRole('radio', { name: /Malaysia Heritage/ }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('button', { name: 'Week', exact: true })).toHaveCount(0);
  await expect(page.locator('.heritage-frame')).toBeVisible();
  await expect(page.locator('button.day')).toHaveCount(35);
  await expect(page.locator('[data-date="2026-02-17"]').locator('xpath=..')).toHaveAttribute('aria-selected', 'true');
  await openSwitcher(page);
  await page.getByRole('radio', { name: /Classic/ }).first().click();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('.heritage-frame')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Week', exact: true })).toBeVisible();
});

test('every Heritage style passes layout and accessibility checks in both themes', async ({ page }) => {
  test.setTimeout(120_000); // 16 axe passes: ~25s alone, slower under a full run
  await start(page);
  await openSwitcher(page);
  await page.getByRole('radio', { name: /Malaysia Heritage/ }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of ['light', 'dark']) {
      const dark = (await page.locator('html').getAttribute('data-theme')) === 'dark';
      if ((theme === 'dark') !== dark) await page.getByRole('button', { name: /Dark mode|Light mode/ }).click();
      for (const [i, style] of styles.entries()) {
        await openSwitcher(page);
        await page.getByRole('radio', { name: style }).click();
        await page.getByRole('button', { name: 'Close' }).click();
        await expect(page.locator('.heritage-frame')).toHaveAttribute('data-style', styleIds[i]!);
        const label = `${style} ${theme} ${width}`;
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
          label,
        ).toBe(false);
        expect(
          (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations.map(
            (v) => v.id + ': ' + v.nodes.map((n) => n.target.join(' ')).join(' | '),
          ),
          label,
        ).toEqual([]);
      }
    }
  }
});
