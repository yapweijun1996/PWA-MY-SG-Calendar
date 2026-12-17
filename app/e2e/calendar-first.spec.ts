import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const sizes = [
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
] as const;
async function start(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.setFixedTime(new Date('2026-02-17T04:00Z'));
  await page.goto('/');
  await expect(page.locator('[data-moon-phase="new"]')).toBeVisible();
  await page.locator('.region-label select').selectOption('MY-01');
  await page.locator('.layer-group .comparison input').check();
  await page.mouse.move(0, 0);
}
async function inspect(page: Page) {
  return page.evaluate(() => {
    const problems: string[] = [];
    if (document.documentElement.scrollWidth > innerWidth) problems.push('page overflow');
    const cells = [...document.querySelectorAll<HTMLElement>('.day')];
    cells.forEach((cell, i) => {
      const rect = cell.getBoundingClientRect();
      if (
        rect.width < 44 ||
        rect.height < 44 ||
        Math.abs(rect.left - cells[i % 7]!.getBoundingClientRect().left) > 1
      )
        problems.push('alignment ' + cell.dataset.date);
      const top = cell.querySelector('.cell-top')!.getBoundingClientRect();
      for (const marker of cell.querySelectorAll('.marker,.markers small,.lunar-day')) {
        const m = marker.getBoundingClientRect();
        if (
          m.width &&
          (m.right > rect.right + 1 ||
            m.left < rect.left - 1 ||
            m.bottom > rect.bottom + 1 ||
            (!marker.matches('.lunar-day') && m.top < top.bottom - 1))
        )
          problems.push('marker ' + cell.dataset.date);
      }
    });
    for (const el of document.querySelectorAll<HTMLElement>(
      '.sidebar,.toolbar,.day,.marker,.marker span,.lunar-day,.day-detail,.date-head,nav button,.upcoming,dialog',
    )) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 1)
        problems.push(`${el.className} overflow ${el.scrollWidth - el.clientWidth}`);
    }
    for (const parent of document.querySelectorAll('.toolbar,.sidebar,nav,.utilities')) {
      const boxes = [...parent.children]
        .map((child) => child.getBoundingClientRect())
        .filter((b) => b.width && b.height);
      for (const [i, a] of boxes.entries())
        for (const b of boxes.slice(i + 1)) {
          if (
            Math.min(a.right, b.right) > Math.max(a.left, b.left) + 1 &&
            Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) + 1 &&
            parent.className !== 'sidebar'
          )
            problems.push('overlap ' + parent.className);
        }
    }
    if (/MY-\d\d/.test(document.body.innerText)) problems.push('raw jurisdiction');
    return [...new Set(problems)];
  });
}
for (const theme of ['light', 'dark'])
  test(`calendar-first reflow, comparison and combined states: ${theme}`, async ({ page }) => {
    test.setTimeout(90000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await start(page);
    if (theme === 'dark') await page.locator('.utilities button').click();
    const selected = page.locator('.selected.today.holiday');
    await expect(selected).toHaveAttribute('aria-current', 'date');
    await expect(selected).toHaveAccessibleName(/Singapore.*Johor.*New Moon/);
    await expect(selected.locator('.markers small')).toContainText('+1');
    await expect(page.locator('.event')).toHaveCount(2);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      for (const locale of ['zh-Hans', 'ta', 'ms', 'en']) {
        await page.locator('.language-label select').selectOption(locale);
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        await expect(selected).toHaveAttribute('data-date', '2026-02-17');
        if (locale === 'zh-Hans') await expect(page.locator('.lunar-detail')).toHaveText('正月初一');
        if (locale === 'en')
          expect(await page.locator('.date-head').innerText()).not.toMatch(/\p{Script=Han}/u);
        await page.evaluate(() => window.scrollTo(0, 0));
        expect.soft(await inspect(page), `${width} ${height} ${theme} ${locale}`).toEqual([]);
      }
      await page.mouse.move(0, 0);
      await page.screenshot({
        path: test.info().outputPath(`${theme}-${width}x${height}.png`),
        animations: 'disabled',
      });
      if ([390, 1024, 1440].includes(width)) {
        const result = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect
          .soft(
            result.violations.map((v) => [v.id, v.nodes[0]?.failureSummary, v.nodes[0]?.target]),
            String(width),
          )
          .toEqual([]);
      }
      await page.locator('[data-date="2026-02-18"]').click();
      if (width <= 960) {
        await page.locator('.expand').click();
        await expect(page.locator('dialog')).toBeVisible();
      }
      await expect(page.locator('[data-solar-term="330"]')).toHaveAttribute('data-uncertain', 'true');
      if (width <= 960) {
        await page.keyboard.press('Escape');
        await expect(page.locator('.expand')).toBeFocused();
      }
      await selectedDate(page, '2026-02-17');
    }
    expect(errors).toEqual([]);
  });
test('long local names, festival visibility and unknown coverage stay distinct', async ({ page }) => {
  await start(page);
  await page.locator('.layer-group .comparison input').uncheck();
  await page.locator('.region-label select').selectOption('MY-05');
  const jump = async (date: string) => {
    await page.locator('.nav-settings').click();
    await page.getByLabel('Go to date').fill(date);
    await page.keyboard.press('Escape');
  };
  await jump('2026-01-14');
  for (const [width, height] of [
    [768, 1024],
    [1440, 900],
    [360, 800],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const locale of ['ms', 'ta', 'zh-Hans', 'en']) {
      await page.locator('.language-label select').selectOption(locale);
      const name = await page.locator('.event h3').innerText();
      expect(name.length).toBeGreaterThan(5);
      await expect(page.locator('.selected')).toHaveAttribute('title', new RegExp(name));
      expect(await inspect(page)).toEqual([]);
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('.region-label select').selectOption('SG');
  await jump('2026-06-19');
  await expect(page.locator('.selected .festivals')).toBeVisible();
  const festival = page.locator('.layer-group .festivals input');
  await festival.uncheck();
  await expect(page.locator('.marker.festivals')).toHaveCount(0);
  await expect(page.locator('.event')).toContainText('Dragon Boat Festival');
  await festival.check();
  await expect(page.locator('.selected .festivals')).toBeVisible();
  await jump('2029-01-03');
  await expect(page.locator('.event-section')).toContainText('Holiday coverage is not verified');
  await expect(page.locator('.event-section')).not.toContainText('No public holiday listed');
});
async function selectedDate(page: Page, date: string) {
  await page.locator(`[data-date="${date}"]`).click();
  await expect(page.locator('.selected')).toHaveAttribute('data-date', date);
}

test('calendar boundaries, panels, layers, and independent source records', async ({ page }) => {
  await start(page);
  await page.locator('.sources > summary').click();
  const sg = page.locator('.sources [data-source-id]').filter({ hasText: 'Ministry of Manpower' }).first();
  await sg.locator('summary').click();
  await expect(sg.locator('a').first()).toHaveAttribute('href', /^https:/);
  await expect(sg).toContainText('Source verified');
  await page.locator('.sources > summary').click();
  for (const layer of ['sky', 'holidays', 'lunar']) {
    const control = page.locator(`.layer-group .${layer} input`),
      selector = layer === 'sky' ? '.marker.phase' : layer === 'lunar' ? '.lunar-day' : '.marker.holidays';
    await control.uncheck();
    await expect(page.locator(selector)).toHaveCount(0);
    await control.check();
    await expect(page.locator(selector).first()).toBeVisible();
  }
  await page.getByRole('button', { name: 'Week', exact: true }).click();
  const width = () => page.locator('table').evaluate((el) => el.clientWidth);
  const initial = await width();
  await page.locator('.collapse').click();
  const middle = await width();
  expect(middle).toBeGreaterThan(initial);
  await page.locator('.panel-toggle').click();
  expect(await width()).toBeGreaterThan(middle);
  await page.locator('.language-label select').selectOption('zh-Hans');
  await expect(page.locator('.day')).toHaveCount(7);
  await page.locator('.panel-toggle').click();
  await page.locator('.collapse').click();
  await expect(page.locator('.selected')).toHaveAttribute('data-date', '2026-02-17');
  await page.locator('.language-label select').selectOption('en');
  for (const [date, rows] of [
    ['2027-02-01', 5],
    ['2026-03-01', 6],
    ['2028-02-29', 5],
    ['2026-12-31', 5],
  ] as const) {
    await page.locator('.nav-settings').click();
    await page.getByLabel('Go to date').fill(date);
    await page.keyboard.press('Escape');
    await expect(page.locator('tbody tr')).toHaveCount(rows);
    await expect(page.locator('.selected')).toHaveAttribute('data-date', date);
  }
  await page.locator('.selected').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-date="2027-01-01"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.selected')).toHaveAttribute('data-date', '2027-01-01');
});
