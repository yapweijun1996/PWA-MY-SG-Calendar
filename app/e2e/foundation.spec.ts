import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import type { SchoolHoliday } from '../src/domain/school-holidays';

for (const width of [390, 768, 1440]) {
  test(`calendar, keyboard and four locales at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to calendar' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByLabel('Go to date').fill('2026-02-17');
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Settings', exact: true })).toBeFocused();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('February 2026');
    await expect(page.locator('.lunar-detail')).toHaveText('Month 1 · Day 1');
    const chosen = page.locator('button[data-date="2026-02-17"]');
    await chosen.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('button[data-date="2026-02-18"]')).toBeFocused();
    await expect(page.locator('[aria-selected="true"] button')).toHaveAttribute('data-date', '2026-02-17');
    await page.keyboard.press('Enter');
    await expect(page.locator('[aria-selected="true"] button')).toHaveAttribute('data-date', '2026-02-18');
    for (const locale of ['zh-Hans', 'ms', 'ta', 'en']) {
      await page.locator('.language-label select').selectOption(locale);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(page.locator('[aria-selected="true"] button')).toHaveAttribute('data-date', '2026-02-18');
      await page.screenshot({
        path: test.info().outputPath(`calendar-${width}-${locale}.png`),
        fullPage: true,
      });
    }
    await page.reload();
    await expect(page.locator('[aria-selected="true"] button')).toHaveAttribute('data-date', '2026-02-18');
    // At rest a row can sit half under the fixed bottom navigation, which axe counts as a small
    // target. At the end of the page nothing may be left beneath the bar, so audit there.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
        .violations,
    ).toEqual([]);
    expect(errors).toEqual([]);
  });
}
test('unavailable date and failed refresh preserve prior data', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByLabel('Go to date').fill('2037-01-01');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(
    page.getByText('Lunar information is unavailable for this date.', { exact: true }),
  ).toBeVisible();
  await page.route('**/data/manifest.json', (route) =>
    route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }),
  );
  await page.getByRole('button', { name: 'Download / refresh data' }).click();
  await expect(page.getByRole('alert')).toContainText('failed validation');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
});
test('rapid region changes and reload retain date without cross-region holidays', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByLabel('Go to date').fill('2026-02-17');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.locator('[data-event-id="sg-chinese-new-year-2026-02-17"]')).toBeVisible();
  for (const region of ['MY-01', 'SG', 'MY-12', 'MY-16', 'SG', 'MY-01']) {
    await page.getByRole('combobox', { name: 'Region', exact: true }).selectOption(region);
    await expect(page.locator('.event')).toHaveCount(1);
    await expect(page.locator('.event')).toHaveAttribute(
      'data-event-id',
      `${region === 'SG' ? 'sg' : 'my'}-chinese-new-year-2026-02-17`,
    );
  }
  await page.locator('.language-label select').selectOption('zh-Hans');
  await page.reload();
  await expect(page.locator('.region-label select')).toHaveValue('MY-01');
  await expect(page.locator('[aria-selected="true"] button')).toHaveAttribute('data-date', '2026-02-17');
  await expect(page.locator('.event')).toHaveAttribute('data-event-id', 'my-chinese-new-year-2026-02-17');
});

test('MY amendments, incomplete coverage and source scope survive region and year changes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
  const jump = async (date: string) => {
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByLabel('Go to date').fill(date);
    await page.getByRole('button', { name: 'Close', exact: true }).click();
  };
  await page.locator('.region-label select').selectOption('MY-02');
  await jump('2026-06-21');
  await expect(page.locator('.event')).toHaveCount(0);
  await expect(page.locator('.limits summary')).toContainText(
    'No holiday recorded. Partial holiday coverage',
  );
  await page.locator('.limits summary').click();
  await expect(
    page.getByText('Annual holidays and selected amendments are included.', { exact: false }),
  ).toBeVisible();
  await expect(page.getByText('No public holiday listed for this date.', { exact: true })).toHaveCount(0);
  await jump('2026-07-05');
  await expect(page.locator('[data-event-id="my-kedah-sultan-birthday-2026-07-05"]')).toBeVisible();
  await page.locator('.sources > summary').click();
  await expect(page.locator('[data-source-id="my-kedah-birthday-amendment-2026"]')).toBeVisible();
  for (const locale of ['zh-Hans', 'ms', 'ta', 'en']) {
    await page.locator('.language-label select').selectOption(locale);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('.event h3')).not.toHaveText('kedah-sultan-birthday');
  }
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
      .violations,
  ).toEqual([]);
  await page.screenshot({ path: test.info().outputPath('kedah-corrected.png'), fullPage: true });
  await jump('2026-11-08');
  await page.locator('.region-label select').selectOption('MY-12');
  await expect(page.locator('[data-event-id="my-deepavali-2026-11-08"]')).toBeVisible();
  await page.locator('.region-label select').selectOption('MY-13');
  await expect(page.locator('.event')).toHaveCount(0);
  await expect(page.locator('[data-source-id="my-kedah-birthday-amendment-2026"]')).toHaveCount(0);
  await page.locator('.region-label select').selectOption('MY-02');
  await jump('2027-06-20');
  await expect(page.locator('[data-event-id="my-kedah-sultan-birthday-2027-06-20"]')).toBeVisible();
  await expect(page.locator('[data-source-id]')).toHaveCount(1);
  await expect(page.locator('[data-source-id="my-bkpp-2027"]')).toBeVisible();
  await page.reload();
  await expect(page.locator('.region-label select')).toHaveValue('MY-02');
  await expect(page.locator('[data-event-id="my-kedah-sultan-birthday-2027-06-20"]')).toBeVisible();
});
test('320px reflow, reduced motion, settings accessibility and storage denial', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'indexedDB', { value: undefined }));
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.lunar-detail')).toBeVisible();
  await expect(
    page.getByText('Session only — storage is unavailable. Offline data is not guaranteed.').first(),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
      .violations,
  ).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Settings', exact: true })).toBeFocused();
});
test('verification age stays stale after a fresh download', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-06-01T12:00:00Z'));
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
  await expect(
    page.getByText('The source verification is over 90 days old. Check for updates.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Download / refresh data' }).click();
  await expect(page.getByRole('button', { name: 'Download / refresh data' })).toBeEnabled();
  await expect(
    page.getByText('The source verification is over 90 days old. Check for updates.'),
  ).toBeVisible();
});
test('civil date and lunar result are invariant across device timezones', async ({ browser, baseURL }) => {
  for (const timezoneId of ['Pacific/Honolulu', 'UTC', 'Asia/Singapore']) {
    const context = await browser.newContext({ timezoneId });
    const page = await context.newPage();
    await page.goto(baseURL!);
    await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByLabel('Go to date').fill('2026-02-17');
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.locator('.lunar-detail')).toHaveText('Month 1 · Day 1');
    await expect(page.locator('[data-saka]')).toHaveAttribute('data-saka', '1947-11-28');
    await expect(page.locator('[data-hijri]')).toHaveAttribute('data-hijri', '1447-8-29');
    await context.close();
  }
});
test('calculated Hijri never creates or moves an official holiday', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByLabel('Go to date').fill('2026-03-20');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.locator('[data-hijri]')).toHaveAttribute('data-hijri', '1447-10-1');
  await expect(page.locator('.event')).toHaveCount(0);
  await expect(page.locator('.regional-details')).toContainText('Hijri (arithmetic estimate)');
  await page.locator('.sources > summary').click();
  await expect(page.getByText('Arithmetic estimate.', { exact: false })).toBeVisible();
  await page.locator('button[data-date="2026-03-21"]').click();
  await expect(page.locator('[data-hijri]')).toHaveAttribute('data-hijri', '1447-10-2');
  await expect(page.locator('[data-event-id="sg-hari-raya-puasa-2026-03-21"]')).toBeVisible();
});

// A pack stored by an earlier release (2026-2027, 730 days) must keep working, then upgrade.
const oldPack = JSON.parse(
  readFileSync(new URL('../../tests/fixtures/chinese-pack-2026-2027.json', import.meta.url), 'utf8'),
);
test('stored 2026-2027 pack keeps working while the server is unreachable, then upgrades by itself', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
  // Simulate a device that still holds the previous release's pack.
  await page.evaluate(
    (pack) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('my-sg-calendar', 1);
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction('state', 'readwrite');
          const store = tx.objectStore('state');
          store.delete('previous-chinese');
          store.put(pack, 'active-chinese');
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    oldPack,
  );
  // The startup check cannot reach the server: the stored pack must keep answering, with no error shown.
  await page.route('**/data/manifest.json', (route) => route.abort());
  await page.reload();
  await page.locator('.sources > summary').click();
  await expect(page.locator('.version').filter({ hasText: oldPack.version })).toBeVisible();
  // Old pack still answers 2027 and does not invent 2028.
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByLabel('Go to date').fill('2027-02-06');
  await expect(page.locator('.lunar-detail')).toHaveText('Month 1 · Day 1');
  await page.getByLabel('Go to date').fill('2028-06-23');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(
    page.getByText('Lunar information is unavailable for this date.', { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  // Once the server is reachable the next launch replaces the pack without a manual refresh.
  await page.unroute('**/data/manifest.json');
  await page.reload();
  await page.locator('.sources > summary').click();
  await expect(page.locator('.version').filter({ hasText: 'lunar-2026-2036' })).toBeVisible();
  await expect(page.locator('.lunar-detail')).toContainText('Month 5');
  await expect(page.locator('.lunar-detail')).toContainText('Leap');
  // The prior pack is kept as a validated recovery copy, and survives a reload.
  const stored = await page.evaluate(
    () =>
      new Promise<{ active: string; previous: string }>((resolve, reject) => {
        const open = indexedDB.open('my-sg-calendar', 1);
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const store = db.transaction('state', 'readonly').objectStore('state');
          const a = store.get('active-chinese'),
            p = store.get('previous-chinese');
          setTimeout(() => {
            db.close();
            resolve({ active: a.result?.version, previous: p.result?.version });
          }, 50);
        };
      }),
  );
  expect(stored.active).toMatch(/^lunar-2026-2036-/);
  expect(stored.previous).toBe(oldPack.version);
  await page.reload();
  await page.locator('.sources > summary').click();
  await expect(page.locator('.version').filter({ hasText: 'lunar-2026-2036' })).toBeVisible();
});

async function goToDate(page: import('@playwright/test').Page, date: string) {
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByLabel('Go to date').fill(date);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
}

test('solar terms and moon phases show as computed facts, in four languages, with the uncertainty note', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
  await goToDate(page, '2026-12-22');
  await expect(page.locator('[data-solar-term="270"]')).toContainText('Winter Solstice');
  await page.locator('.sources > summary').click();
  await expect(page.locator('.sources')).toContainText('not public holidays or observances');
  await page.locator('.language-label select').selectOption('zh-Hans');
  await expect(page.locator('[data-solar-term="270"]')).toContainText('冬至');
  await page.locator('.language-label select').selectOption('ms');
  await expect(page.locator('[data-solar-term="270"]')).toContainText('Solstis Disember');
  await page.locator('.language-label select').selectOption('en');
  await goToDate(page, '2026-12-09');
  await expect(page.locator('[data-moon-phase="new"]')).toContainText('New Moon');
  await goToDate(page, '2026-12-10');
  await expect(page.getByText('No solar term or principal moon phase on this day.')).toBeVisible();
  // Yushui 2026-02-18 is within the error margin of midnight in Beijing time and must say so.
  await goToDate(page, '2026-02-18');
  await expect(page.locator('[data-solar-term="330"]')).toHaveAttribute('data-uncertain', 'true');
  await expect(page.locator('[data-solar-term="330"]')).toContainText(
    'this date may be one day earlier or later',
  );
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze())
      .violations,
  ).toEqual([]);
});

test.describe('without the astronomy module', () => {
  // Otherwise the production service worker can serve its precached copy before routing sees it.
  test.use({ serviceWorkers: 'block' });

  test('when the astronomy engine cannot load the calendar still works and says so', async ({ page }) => {
    let intercepted = false;
    await page.route('**/wasm/calendar_wasm.wasm', (route) => {
      intercepted = true;
      return route.abort();
    });
    await page.goto('/');
    await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
    await goToDate(page, '2026-12-22');
    await expect(page.getByText('Astronomical details are not available on this device.')).toBeVisible();
    expect(intercepted).toBe(true);
    await expect(page.locator('[data-solar-term]')).toHaveCount(0);
    await goToDate(page, '2027-02-06');
    await expect(page.locator('.lunar-detail')).toHaveText('Month 1 · Day 1');
  });
});

test('a holiday that not everyone gets names its audience and stays out of long weekends', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-05-20T04:00:00Z'));
  await page.goto('/');
  await expect(page.locator('[data-date]').first()).toBeVisible();
  await page.locator('.region-label select').selectOption('MY-01');
  await page.locator('button[data-date="2026-05-25"]').click();
  await expect(page.locator('[data-event-id="my-johor-malaysia-cup-2026-05-25"]')).toContainText(
    'Optional for private employers',
  );
  await page.getByRole('button', { name: 'Long weekends', exact: true }).click();
  await expect(page.locator('.plan').first()).toBeVisible();
  await expect(page.locator('.plans')).not.toContainText(/25 May|May 25/);
});

test('school holiday dates stay on this computer, the app links to the official pages', async ({
  page,
}, info) => {
  // The dates are not in the repository; without the local file development also shows the links only.
  const file = new URL('../src/data/school-holidays.local.json', import.meta.url);
  const records: SchoolHoliday[] =
    info.project.name === 'development' && existsSync(file)
      ? JSON.parse(readFileSync(file, 'utf8')).records
      : [];
  // A day on which one Malaysian group is on break and the other is not.
  const covers = (r: SchoolHoliday, id: string, date: string) =>
    r.subdivisionIds.includes(id) && r.startDate <= date && r.endDate >= date;
  const early = records.find(
    (r) => covers(r, 'MY-02', r.startDate) && !records.some((other) => covers(other, 'MY-01', r.startDate)),
  );
  const date = early?.startDate ?? '2026-12-04';
  await page.clock.setFixedTime(new Date(`${date}T04:00:00Z`));
  await page.goto('/');
  await expect(page.locator('[data-date]').first()).toBeVisible();
  const region = page.locator('.region-label select');
  const day = page.locator('.school-day');
  await region.selectOption('MY-02');
  if (early) {
    await expect(day.locator(`[data-school-id="${early.id}"]`)).toBeVisible();
    // Johor schools are in the other KPM group and still have lessons.
    await region.selectOption('MY-01');
    await expect(day).toHaveCount(0);
    await region.selectOption('MY-02');
  }
  // The holiday panel is complete before an absence is checked.
  await page.getByRole('button', { name: 'Holidays', exact: true }).click();
  await expect(page.locator('.holiday-row').first()).toBeVisible();
  const list = page.locator('.school-list');
  await list.locator('summary').click();
  await expect(list.locator('a')).toHaveCount(4);
  await region.last().selectOption('SG');
  await expect(list.locator('a')).toHaveCount(2);
  await expect(list.locator('a').first()).toHaveAttribute('href', /^https:\/\/www\.moe\.gov\.sg\//);
  if (early) await expect(list).toContainText('Local preview, not published');
  else {
    await expect(list).toContainText('See the dates on the official pages');
    await expect(list).not.toContainText('Local preview');
    await expect(page.locator('.school-day, .school-list li')).toHaveCount(0);
  }
});

test('phone holiday filters keep state substitutions and school groups separate', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.clock.setFixedTime(new Date('2026-12-27T04:00:00Z'));
  await page.goto('/');
  await page.getByRole('button', { name: 'Holidays', exact: true }).click();
  const dialog = page.locator('dialog');
  const region = dialog.locator('.region-label select');
  const summary = dialog.locator('.school-list summary');
  await region.selectOption('MY-07');
  await expect(summary).toContainText('Group B');
  await summary.click();
  await expect(dialog.locator('.school-list a').first()).toContainText('2027');
  await expect(dialog.locator('.school-list a').first()).toHaveAttribute(
    'href',
    /^https:\/\/www\.moe\.gov\.my\//,
  );
  await summary.click();
  const filter = dialog.locator('.holiday-period');
  await filter.getByText('2027').click();
  const dates = dialog.locator('.plans .holiday-row');
  await expect(dates.filter({ hasText: /Jun 8, 2027/ })).toHaveCount(1);
  await region.selectOption('MY-02');
  await expect(summary).toContainText('Group A');
  await expect(dates.filter({ hasText: /Jun 8, 2027/ })).toHaveCount(0);
  await region.selectOption('MY-01');
  await filter.getByText('2026').click();
  await expect(dates.filter({ hasText: /Mar 24, 2026/ })).toHaveCount(1);
  await expect(dialog.locator('.plans')).not.toContainText('2027');
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await filter.locator('button').first().click();
  await expect(dates.filter({ hasText: /Mar 24, 2026/ })).toHaveCount(0);
});
