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
  // The size control sits in the Layout panel for every layout.
  const select = page.getByLabel('Calendar size');
  const size = async (from: string, to: string) => {
    await page.getByRole('button', { name: 'Layout', exact: true }).click();
    await expect(select).toHaveValue(from);
    await select.selectOption(to);
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.locator('.workspace')).toHaveAttribute('data-calendar-size', to);
  };
  await expect(page.locator('.toolbar').getByLabel('Calendar size')).toHaveCount(0);
  await size('fit', 'scroll');
  const before = await dimensions(page);
  expect(before.last).toBeGreaterThan(before.limit);
  await page.screenshot({ path: testInfo.outputPath('kuda-scroll-1440.png') });
  await page.reload();
  await expect(page.locator('.workspace')).toHaveAttribute('data-calendar-size', 'scroll');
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
  await size('scroll', 'fit');
});

test('fit names events where cells have room and keeps the legend and one toolbar row on screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  const grid = page.locator('.grid-wrap.month');
  const name = page.locator('[data-date="2026-02-17"] .marker span').first();
  const fits = () =>
    page.evaluate(() => {
      const legend = document.querySelector('.legend')!.getBoundingClientRect();
      const inside = [...document.querySelectorAll('button.day')].every((day) => {
        const box = day.getBoundingClientRect();
        return [...day.querySelectorAll('.marker')].every(
          (marker) => marker.getBoundingClientRect().bottom <= box.bottom + 1,
        );
      });
      // The page itself must not scroll on desktop: only the central pane does.
      return {
        legend: legend.bottom <= innerHeight,
        inside,
        page: document.documentElement.scrollHeight <= innerHeight,
      };
    });
  // Once Heritage is chosen the panel also lists Classic Red, Blue and Yellow.
  const classic = /Classic Navigation/;
  for (const layoutName of [classic, /Focus/, /Malaysia Heritage/]) {
    await layout(page, layoutName, layoutName.source.includes('Heritage') ? 'Classic Red' : undefined);
    await expect(grid, `${layoutName}`).toHaveAttribute('data-names', /^[12]$/);
    await expect(name).toBeVisible();
    expect(await fits(), `${layoutName}`).toEqual({ legend: true, inside: true, page: true });
  }
  // A printed wall calendar names the month in its masthead, so the toolbar title is not drawn twice.
  expect((await page.locator('.toolbar h1').boundingBox())!.width).toBeLessThan(2);
  await layout(page, classic);
  // Malay has the longest toolbar labels and must still take one row.
  await page.locator('.language-label select').selectOption('ms');
  await expect(page.locator('h1')).toHaveText('Februari 2026');
  expect((await page.locator('.toolbar').boundingBox())!.height).toBeLessThan(64);
  await page.locator('.language-label select').selectOption('en');
  // Compact retains dots. A phone can fit a short label but never the full desktop block.
  await layout(page, /Compact/);
  await expect(grid).not.toHaveAttribute('data-names');
  await expect(name).toBeHidden();
  await layout(page, classic);
  await expect(name).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(grid).not.toHaveAttribute('data-names');
  await expect(name).toBeHidden();
  // Phone tools carry a caption each, and the toolbar is two rows, not three.
  await expect(page.locator('.toolbar .tool-label')).toHaveText(['Layout', 'Layers']);
  expect((await page.locator('.toolbar').boundingBox())!.height).toBeLessThan(112);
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

test('mobile fit keeps selected date and the next heading above the bottom bar when space allows', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  for (const [width, height] of [
    [360, 740],
    [390, 844],
    [768, 1024],
  ] as const) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(() =>
        page.evaluate(() => {
          const bottom = document.querySelector('nav')!.getBoundingClientRect().top;
          const date = document.querySelector('.day-detail .date-head')!.getBoundingClientRect();
          const next = document.querySelector('.upcoming > .plain')!.getBoundingClientRect();
          return date.bottom <= bottom && (next.top >= bottom || next.bottom <= bottom);
        }),
      )
      .toBe(true);
    expect((await dimensions(page)).target).toBeGreaterThanOrEqual(44);
  }
  await page.setViewportSize({ width: 912, height: 381 });
  await expect
    .poll(() => page.locator('nav').evaluate((n) => n.getBoundingClientRect().height))
    .toBeLessThan(55);
  expect((await dimensions(page)).target).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('phone month labels fit beside secondary markers and keep complete date descriptions', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await page.locator('.region-label select').selectOption('MY-07');
  const day = page.locator('[data-date="2026-02-17"]');
  await expect(day.locator('.brief')).toBeVisible();
  await expect(day.locator('.brief')).toHaveText('CNY');
  await expect(day.locator('.phase i')).toBeVisible();
  await expect(day).toHaveAccessibleName(/Chinese New Year.*New Moon/);
  const observed = page.locator('[data-date="2026-02-02"]');
  await expect(observed.locator('.brief')).toHaveText('Obs.');
  await expect(observed).toHaveAccessibleName(/Thaipusam.*Observed public holiday/);
  const lang = page.locator('.language-label select');
  await lang.selectOption('zh-Hans');
  await expect(observed.locator('.brief')).toHaveText('补假');
  await expect(day.locator('.brief')).toHaveText('春节');
  await expect(page.locator('[data-date="2026-02-16"] .brief')).toHaveText('除夕');
  for (const locale of ['zh-Hans', 'ms', 'ta', 'en']) {
    await lang.selectOption(locale);
    for (const [width, height] of [
      [320, 700],
      [390, 844],
      [430, 932],
    ] as const) {
      await page.setViewportSize({ width, height });
      await expect
        .poll(() =>
          page.evaluate(() =>
            [...document.querySelectorAll<HTMLElement>('.month[data-brief] .brief[data-visible]')].every(
              (el) => {
                const rect = el.getBoundingClientRect(),
                  box = el.closest('.day')!.getBoundingClientRect();
                return (
                  rect.left >= box.left &&
                  rect.right <= box.right &&
                  rect.bottom <= box.bottom &&
                  el.scrollWidth <= el.clientWidth
                );
              },
            ),
          ),
        )
        .toBe(true);
    }
  }
  await page.setViewportSize({ width: 912, height: 381 });
  await expect(day.locator('.brief')).toBeHidden();
  await expect(day.locator('.holidays i')).toBeVisible();
});
