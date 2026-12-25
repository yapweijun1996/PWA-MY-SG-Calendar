import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const styles = [
  'Classic Red',
  'Classic Blue',
  'Classic Yellow',
  'Kalendar Kuda',
  'Red tear-off calendar',
] as const;
const styleIds = ['classic-red', 'classic-blue', 'classic-yellow', 'kalendar-kuda', 'red-tear-off'] as const;

async function start(page: Page) {
  await page.clock.setFixedTime(new Date('2026-02-12T05:00:00Z'));
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
}
const openSwitcher = (page: Page) => page.getByRole('button', { name: 'Layout', exact: true }).click();

test('switcher offers all seven layouts and Heritage persists across reload', async ({ page }) => {
  await start(page);
  await openSwitcher(page);
  for (const name of [
    'Classic',
    'Focus',
    'Compact',
    'Comparison',
    'Planner',
    'Cultural',
    'Malaysia Heritage',
  ])
    await expect(page.getByRole('radio', { name: new RegExp(name) })).toBeEnabled();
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
  await expect(page.locator('[data-date="2026-02-17"]').locator('xpath=..')).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await openSwitcher(page);
  await page
    .getByRole('radio', { name: /Classic/ })
    .first()
    .click();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('.heritage-frame')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Week', exact: true })).toBeVisible();
});

test('every Heritage style passes layout and accessibility checks in both themes', async ({ page }) => {
  test.setTimeout(120_000); // 20 axe passes across the two sizes and themes
  await start(page);
  await openSwitcher(page);
  await page.getByRole('radio', { name: /Malaysia Heritage/ }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of ['light', 'dark']) {
      const dark = (await page.locator('html').getAttribute('data-theme')) === 'dark';
      if ((theme === 'dark') !== dark)
        await page.getByRole('button', { name: /Dark mode|Light mode/ }).click();
      for (const [i, style] of styles.entries()) {
        await openSwitcher(page);
        await page.getByRole('radio', { name: style }).click();
        await page.getByRole('button', { name: 'Close' }).click();
        if (style === 'Red tear-off calendar') await expect(page.locator('.tear-off')).toBeVisible();
        else await expect(page.locator('.heritage-frame')).toHaveAttribute('data-style', styleIds[i]!);
        const label = `${style} ${theme} ${width}`;
        expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), label).toBe(
          false,
        );
        expect(
          (
            await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
          ).violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target.join(' ')).join(' | ')),
          label,
        ).toEqual([]);
      }
    }
  }
});

async function choose(page: Page, name: RegExp) {
  await openSwitcher(page);
  await page.getByRole('radio', { name }).click();
  await page.getByRole('button', { name: 'Close' }).click();
}

test('Comparison forces SG/MY compare, keeps Week, drops Year and releases on Classic', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  await choose(page, /Comparison/);
  const compare = page.getByLabel('Compare SG / MY');
  await expect(compare).toBeChecked();
  await expect(compare).toBeDisabled();
  await expect(page.locator('.comparison-label')).toContainText('Singapore');
  const grids = page.getByRole('grid');
  await expect(grids).toHaveCount(2);
  await expect(grids.nth(0)).toHaveAccessibleName(/Singapore/);
  await expect(grids.nth(1)).toHaveAccessibleName(/Johor|Malaysia/);
  const [a, b] = await Promise.all([grids.nth(0).boundingBox(), grids.nth(1).boundingBox()]);
  expect(Math.abs(a!.y - b!.y)).toBeLessThan(2); // side by side
  expect(b!.x).toBeGreaterThan(a!.x + a!.width - 1);
  await expect(page.getByRole('button', { name: 'Year', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Week', exact: true }).click();
  await expect(page.locator('button.day')).toHaveCount(7);
  await expect(page.getByRole('grid')).toHaveCount(1);
  await choose(page, /Classic/);
  await expect(compare).not.toBeChecked();
  await expect(compare).toBeEnabled();
});

test('Comparison stacks the two grids on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await choose(page, /Comparison/);
  const grids = page.getByRole('grid');
  await expect(grids).toHaveCount(2);
  const [a, b] = await Promise.all([grids.nth(0).boundingBox(), grids.nth(1).boundingBox()]);
  expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

test('Planner shows the planner inline and Compact collapses the rail, both persist', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  // Classic lists the next holidays at the foot of the day panel; Planner shows its own pane instead.
  await expect(page.locator('.day-detail .upcoming')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Month', exact: true })).toBeVisible();
  await choose(page, /Planner/);
  await expect(page.locator('.planner-pane')).toBeVisible();
  await expect(page.locator('.upcoming')).toHaveCount(0);
  // Planner has the month view only, so there is nothing to switch.
  await expect(page.locator('.views, .view-select')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.planner-pane')).toBeVisible();
  await choose(page, /Compact/);
  await expect(page.locator('.workspace')).toHaveAttribute('data-layout', 'compact');
  await expect(page.locator('.workspace.compact')).toBeVisible();
  await expect(page.locator('.planner-pane')).toHaveCount(0);
});

test('Compact, Comparison and Planner pass layout and accessibility checks', async ({ page }) => {
  test.setTimeout(120_000);
  await start(page);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const name of [/Compact/, /Comparison/, /Planner/, /Cultural/]) {
      await choose(page, name);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        `${name} ${width}`,
      ).toBe(false);
      expect(
        (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations.map(
          (v) => v.id + ': ' + v.nodes.map((n) => n.target.join(' ')).join(' | '),
        ),
        `${name} ${width}`,
      ).toEqual([]);
    }
  }
});

test('Cultural shows lunar, Hijri and Saka labels and Dense density persists', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  await choose(page, /Cultural/);
  await expect(page.locator('.hijri-day').first()).toBeVisible();
  await expect(page.locator('.saka-day').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Week', exact: true })).toHaveCount(0);
  await choose(page, /Classic/);
  await expect(page.locator('.saka-day')).toHaveCount(0);
  await page.getByRole('button', { name: 'Settings' }).first().click();
  await page.getByLabel('Density').selectOption('dense');
  await expect(page.locator('.workspace')).toHaveAttribute('data-density', 'dense');
  await page.reload();
  await expect(page.locator('.workspace')).toHaveAttribute('data-density', 'dense');
});

test('Compact on a phone has shorter rows than Classic and still meets the 44 px target', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  const rowHeight = () =>
    page
      .locator('button.day')
      .first()
      .evaluate((el) => el.getBoundingClientRect().height);
  const classic = await rowHeight();
  await choose(page, /Compact/);
  const compact = await rowHeight();
  expect(compact).toBeLessThan(classic);
  expect(compact).toBeGreaterThanOrEqual(44);
  await expect(page.locator('.lunar-day').first()).toBeHidden();
});

test('Cultural cell prefixes follow the language', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  await choose(page, /文化|Cultural/);
  const prefixes = { en: ['H', 'S'], 'zh-Hans': ['回', '萨'], ms: ['H', 'S'], ta: ['ஹி', 'ச'] };
  for (const [locale, [hijri, saka]] of Object.entries(prefixes)) {
    await page.locator('.language-label select').selectOption(locale);
    await expect(page.locator('.hijri-day').first()).toHaveText(new RegExp(`^${hijri}\\d+·\\d+$`));
    await expect(page.locator('.saka-day').first()).toHaveText(new RegExp(`^${saka}\\d+·\\d+$`));
  }
});

test('view, layers and comparison survive a reload', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  await page.getByRole('button', { name: 'Week', exact: true }).click();
  await page.locator('.sidebar .filters').getByLabel('Chinese lunar').uncheck();
  await page.locator('.sidebar').getByLabel('Compare SG / MY').check();
  await expect(page.locator('button.day')).toHaveCount(7);
  await page.reload();
  await expect(page.locator('button.day')).toHaveCount(7);
  await expect(page.locator('.sidebar .filters').getByLabel('Chinese lunar')).not.toBeChecked();
  await expect(page.locator('.sidebar').getByLabel('Compare SG / MY')).toBeChecked();
  await expect(page.locator('.lunar-day')).toHaveCount(0);
});

test('Kedah tints Friday and Saturday as the weekend; Singapore tints Saturday and Sunday', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  // 2026-02-13 is a Friday, 02-14 a Saturday, 02-15 a Sunday.
  const tinted = (date: string) =>
    page.locator(`[data-date="${date}"]`).evaluate((el) => el.classList.contains('weekend'));
  expect([await tinted('2026-02-13'), await tinted('2026-02-14'), await tinted('2026-02-15')]).toEqual([
    false,
    true,
    true,
  ]);
  await page.locator('.sidebar').getByLabel('Region').selectOption('MY-02');
  await expect(page.locator('[data-date="2026-02-13"]')).toHaveClass(/weekend/);
  expect([await tinted('2026-02-14'), await tinted('2026-02-15')]).toEqual([true, false]);
});

test('layout radios follow the arrow keys', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  await openSwitcher(page);
  await page.getByRole('radio', { name: /Classic/ }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: /Focus/ })).toBeChecked();
  await expect(page.getByRole('radio', { name: /Focus/ })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('radio', { name: /Classic/ })).toBeChecked();
});
