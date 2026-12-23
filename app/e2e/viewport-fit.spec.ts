import { test, expect, type Page } from '@playwright/test';

async function start(page: Page) {
  await page.clock.setFixedTime(new Date('2026-02-12T05:00:00Z'));
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
}
async function layout(page: Page, name: RegExp, style?: string) {
  await page.getByRole('button', { name: 'Layout', exact: true }).click();
  await page.getByRole('radio', { name }).click();
  if (style) await page.getByRole('radio', { name: style }).click();
  await page.getByRole('button', { name: 'Close' }).click();
}
async function dimensions(page: Page) {
  return page.evaluate(() => {
    const grid = document.querySelector('.grid-wrap.month')!;
    const rows = grid.querySelectorAll('tbody tr');
    const last = rows[rows.length - 1]!.getBoundingClientRect();
    const heading = grid.querySelector('thead')!.getBoundingClientRect();
    const nav = document.querySelector('.sidebar nav')!;
    const navTop =
      getComputedStyle(nav).position === 'fixed' && getComputedStyle(nav).display !== 'none'
        ? nav.getBoundingClientRect().top
        : innerHeight;
    return {
      heading: heading.bottom,
      last: last.bottom,
      limit: Math.min(innerHeight, navTop),
      rows: rows.length,
      target: grid.querySelector('button.day')!.getBoundingClientRect().height,
      mainScroll: document.querySelector('main')!.scrollHeight > document.querySelector('main')!.clientHeight,
    };
  });
}

test('fit measures five and six rows below the actual masthead at desktop and tablet sizes', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  for (const [name, style] of [
    [/Classic/, undefined],
    [/Malaysia Heritage/, 'Classic Blue'],
    [/Malaysia Heritage/, 'Kalendar Kuda'],
    [/Cultural/, undefined],
    [/Compact/, undefined],
    [/Planner/, undefined],
  ] as const) {
    await layout(page, name, style);
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
      [768, 800],
    ] as const) {
      await page.setViewportSize({ width, height });
      for (const [month, rows] of [
        ['February', 5],
        ['March', 6],
      ] as const) {
        if (month === 'March') await page.locator('.arrows button').last().click();
        // Let the resize observer and its scheduled measurement run, then assert
        // against one frame rather than mixing pre- and post-resize dimensions.
        await page.evaluate(
          () =>
            new Promise<void>((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
            ),
        );
        await expect(async () => {
          const d = await dimensions(page);
          expect(d.rows, `${name} ${style} ${width} ${month}`).toBe(rows);
          expect(d.heading).toBeLessThan(d.last);
          expect(d.last, `${name} ${style} ${width} ${month}: ${JSON.stringify(d)}`).toBeLessThanOrEqual(
            d.limit + 2,
          );
          expect(d.target).toBeGreaterThanOrEqual(44);
        }).toPass({ timeout: 5000 });
        if (month === 'March') await page.locator('.arrows button').first().click();
      }
      if (style === 'Kalendar Kuda' && width === 1440)
        await page.screenshot({ path: testInfo.outputPath('kuda-fit-1440.png') });
    }
  }
});

test('larger scroll mode persists and the central pane and side panels scroll independently', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 768 });
  await start(page);
  await layout(page, /Malaysia Heritage/, 'Kalendar Kuda');
  const select = page.getByLabel('Calendar size');
  await expect(select).toHaveValue('fit');
  await select.selectOption('scroll');
  await expect(page.locator('.workspace')).toHaveAttribute('data-calendar-size', 'scroll');
  const before = await dimensions(page);
  expect(before.last).toBeGreaterThan(before.limit);
  await page.screenshot({ path: testInfo.outputPath('kuda-scroll-1440.png') });
  await page.reload();
  await expect(select).toHaveValue('scroll');
  await page.setViewportSize({ width: 1440, height: 450 });
  if (await page.getByRole('button', { name: 'Expand navigation' }).isVisible())
    await page.getByRole('button', { name: 'Expand navigation' }).click();
  const positions = await page.evaluate(() => {
    const main = document.querySelector('main')!,
      left = document.querySelector('.sidebar')!,
      right = document.querySelector('.day-detail')!;
    main.scrollTop = 80;
    left.scrollTop = 80;
    right.scrollTop = 80;
    return [main.scrollTop, left.scrollTop, right.scrollTop];
  });
  expect(positions.every((n) => n > 0)).toBe(true);
  await select.selectOption('fit');
  await expect(select).toHaveValue('fit');
});

test('short phone and large text scroll rather than clip, keyboard date selection survives', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 620 });
  await start(page);
  await layout(page, /Malaysia Heritage/, 'Kalendar Kuda');
  await page.locator('.arrows button').last().click();
  await page.addStyleTag({ content: 'html { font-size: 24px } body { font-size: 20px }' });
  const d = await dimensions(page);
  expect(d.rows).toBe(6);
  expect(d.target).toBeGreaterThanOrEqual(44);
  expect(d.last).toBeGreaterThan(d.limit);
  await page.locator('[data-date="2026-03-10"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-date="2026-03-11"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-date="2026-03-11"]')).toHaveClass(/selected/);
});

test('zoom and four translations preserve usable targets and scrolling fallback', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await start(page);
  await layout(page, /Malaysia Heritage/, 'Kalendar Kuda');
  await page.locator('.arrows button').last().click();
  for (const locale of ['en', 'zh-Hans', 'ms', 'ta']) {
    await page.locator('.language-label select').selectOption(locale);
    await expect(page.locator('.grid-wrap.month tbody tr')).toHaveCount(6);
    expect((await dimensions(page)).target).toBeGreaterThanOrEqual(44);
  }
  await page.evaluate(() => {
    document.body.style.zoom = '1.5';
  });
  const zoomed = await dimensions(page);
  expect(zoomed.target).toBeGreaterThanOrEqual(44);
  expect(zoomed.rows).toBe(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('kuda-zoom-1024.png') });
});

const mainScroll = (page: Page) =>
  page.evaluate(() => [document.querySelector('main')!.scrollTop, window.scrollY]);
const settle = (page: Page) =>
  page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
const scrollDown = (page: Page, top: number) =>
  page.evaluate((top) => {
    document.querySelector('main')!.scrollTop = top;
    window.scrollTo(0, top);
  }, top);
const rowHeights = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.grid-wrap.month')].map((grid) =>
      Math.round(grid.querySelector('tbody td')!.getBoundingClientRect().height),
    ),
  );

test('calendar navigation and picking a holiday return to the top on desktop and phone', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await start(page);
  await layout(page, /Planner/);
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const trigger of ['.sidebar .nav-calendar', '.planner-pane .plan']) {
      await scrollDown(page, 600);
      expect(Math.max(...(await mainScroll(page))), `${width} ${trigger}`).toBeGreaterThan(0);
      // A DOM click does not scroll the target into view first, unlike locator.click().
      await page
        .locator(trigger)
        .first()
        .evaluate((button: HTMLElement) => button.click());
      await expect.poll(() => mainScroll(page), { message: `${width} ${trigger}` }).toEqual([0, 0]);
    }
  }
});

test('fit row height does not depend on the scroll position', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await start(page);
  const fitRow = () =>
    page
      .locator('.grid-wrap.month')
      .evaluate((grid: HTMLElement) => grid.style.getPropertyValue('--fit-row'));
  for (const [width, height] of [
    [1280, 720],
    [768, 800],
  ] as const) {
    await page.setViewportSize({ width, height });
    await scrollDown(page, 0);
    // The navigation is hidden for a moment while the app switches from the desktop rail to the
    // bottom bar, and the rows depend on where that bar starts.
    await expect(page.locator('.sidebar nav')).toBeVisible();
    // Measure again first: content above the grid can finish loading after the initial measurement.
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
    await settle(page);
    const before = await fitRow();
    await scrollDown(page, 201);
    expect(Math.max(...(await mainScroll(page))), `${width}`).toBeGreaterThan(0);
    await page.locator('[data-date="2026-02-17"]').evaluate((button: HTMLElement) => button.click());
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
    await settle(page);
    expect(await fitRow(), `${width}`).toBe(before);
  }
});

test('comparison grids share one row height, stacked and side by side', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await layout(page, /Comparison/);
  for (const [width, height] of [
    [390, 844],
    [768, 800],
    [1280, 720],
  ] as const) {
    await page.setViewportSize({ width, height });
    await expect(async () => {
      const [first, second] = await rowHeights(page);
      expect(second, `${width}: ${first} / ${second}`).toBe(first);
    }).toPass({ timeout: 3000 });
    test.info().annotations.push({ type: 'rows', description: `${width}: ${await rowHeights(page)}` });
  }
});

test('print does not clip the calendar pane to one viewport on wide paper', async ({ page }) => {
  await page.setViewportSize({ width: 1123, height: 794 }); // A4 landscape in CSS pixels
  await start(page);
  await layout(page, /Planner/);
  await page.emulateMedia({ media: 'print' });
  const clipped = await page.evaluate(() => {
    const problems: string[] = [];
    for (let el: Element | null = document.querySelector('main'); el; el = el.parentElement) {
      const overflow = getComputedStyle(el).overflowY;
      if (overflow !== 'visible' || el.scrollHeight > el.clientHeight + 1)
        if (el !== document.documentElement) problems.push(`${el.tagName} ${overflow}`);
    }
    return problems;
  });
  expect(clipped).toEqual([]);
  expect((await page.locator('main').boundingBox())!.height).toBeGreaterThan(794);
});
