import { test, expect, type Page } from '@playwright/test';

const style = (page: Page, name: string) => page.getByRole('radio', { name, exact: true });
const close = (page: Page) => page.getByRole('button', { name: 'Close', exact: true }).click();
const settings = (page: Page) => page.getByRole('button', { name: 'Settings', exact: true }).click();
const layout = (page: Page) => page.getByRole('button', { name: 'Layout', exact: true });
const day = (page: Page, date: string) => page.locator(`[data-date="${date}"]`);
const tearDate = (page: Page) => page.locator('.tear-date time');

async function start(page: Page, width = 1440) {
  await page.setViewportSize({ width, height: 940 });
  await page.clock.setFixedTime(new Date('2026-02-18T17:00:00Z'));
  await page.goto('/');
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
}
async function heritage(page: Page, name: string) {
  await layout(page).click();
  await page.getByRole('radio', { name: /Malaysia Heritage/ }).click();
  await style(page, name).click();
  await close(page);
  await expect(layout(page)).toBeFocused();
}
async function jump(page: Page, date: string) {
  await settings(page);
  await page.getByLabel('Go to date').fill(date);
  await close(page);
}

test.use({ timezoneId: 'America/Los_Angeles', reducedMotion: 'reduce' });

test.describe('without the astronomy module', () => {
  // Exercise the failed fetch rather than a production service worker's precached copy.
  test.use({ serviceWorkers: 'block' });

  test('tear-off D60 advances even when the WASM fetch fails', async ({ page }) => {
    let intercepted = false;
    await page.route('**/wasm/calendar_wasm.wasm', (route) => {
      intercepted = true;
      return route.abort();
    });
    await start(page);
    await jump(page, '2026-02-17');
    await expect(page.getByText('Astronomical details are not available on this device.')).toBeVisible();
    expect(intercepted).toBe(true);
    await heritage(page, 'Red tear-off calendar');
    await expect(page.locator('.tear-cycle strong')).toHaveText('壬戌');
    await page.getByRole('button', { name: 'Next day', exact: true }).click();
    await expect(page.locator('.tear-cycle strong')).toHaveText('癸亥');
  });
});

test('tear-off follows the selected civil day, crosses leap/year boundaries and keeps the saved grid view', async ({
  page,
}) => {
  await start(page);
  await jump(page, '2028-02-28');
  await page.getByRole('button', { name: 'Week', exact: true }).click();
  await heritage(page, 'Red tear-off calendar');
  await expect(page.getByRole('grid')).toHaveCount(0);
  await expect(tearDate(page)).toHaveAttribute('datetime', '2028-02-28');
  const next = page.getByRole('button', { name: 'Next day' });
  const prev = page.getByRole('button', { name: 'Previous day' });
  await next.focus();
  await next.press('Enter');
  await expect(next).toBeFocused();
  await expect(tearDate(page)).toHaveAttribute('datetime', '2028-02-29');
  await next.press('Space');
  await expect(tearDate(page)).toHaveAttribute('datetime', '2028-03-01');
  await expect(page.locator('.tear-details')).toContainText('Holiday coverage is not verified');
  await jump(page, '2027-12-31');
  await next.click();
  await expect(tearDate(page)).toHaveAttribute('datetime', '2028-01-01');
  await prev.click();
  await expect(tearDate(page)).toHaveAttribute('datetime', '2027-12-31');
  await jump(page, '2100-12-31');
  await expect(next).toBeDisabled();
  await jump(page, '1900-01-01');
  await expect(prev).toBeDisabled();
  await expect(page.locator('.tear-lunar')).toContainText('Lunar information is unavailable');
  await page.getByRole('button', { name: 'Today', exact: true }).click();
  await expect(tearDate(page)).toHaveAttribute('datetime', '2026-02-19');
  await page.reload();
  await expect(tearDate(page)).toHaveAttribute('datetime', '2026-02-19');
  await layout(page).click();
  await page.getByRole('radio', { name: /^Classic Navigation/ }).click();
  await close(page);
  await expect(page.getByRole('button', { name: 'Week', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(day(page, '2026-02-19').locator('..')).toHaveAttribute('aria-selected', 'true');
});

test('Tong Sheng explains gaps, follows the civil date and can be hidden independently', async ({
  page,
}, info) => {
  await start(page, 390);
  await heritage(page, 'Red tear-off calendar');
  const panel = page.getByRole('region', { name: '通胜 Tong Sheng', exact: true });
  const field = (id: string) => panel.locator(`[data-field="${id}"]`);
  const method = page.locator('.sources').getByText(/D60 v1/);
  const cycle = page.locator('.tear-cycle');
  await expect(field('day')).toContainText('甲子');
  await expect(cycle.locator('strong')).toHaveText('甲子');
  const text = (id: string) => page.locator(`.tear-sheet [data-field="${id}"]`);
  await expect(text('dayOfYear')).toHaveText('第50天 Day 50');
  await expect(text('week')).toHaveText('第8周 Week 8');
  await expect(text('lunar-date')).toHaveText('正月大初三 Month 1 · Day 3/30');
  await expect(text('cycle-order')).toHaveText(
    info.project.name === 'development' ? '第1/60 阳 No. 1/60 · Yang' : '第1/60 No. 1/60',
  );
  // Fields without a reviewed rule say so in Chinese and in the reader's language.
  if (info.project.name === 'development') {
    await expect(field('favour').locator('li b')).toHaveText(['祭祀', '入学', '沐浴']);
    await expect(field('avoid').locator('li').first()).toHaveText('冠带 Coming-of-age dress');
    await expect(field('hours').locator('[data-path="yellow"] b')).toHaveText([
      '甲子',
      '乙丑',
      '丁卯',
      '庚午',
      '壬申',
      '癸酉',
    ]);
    await expect(field('hours').locator('li').nth(6)).toContainText('吉 破');
  } else
    for (const id of ['favour', 'avoid', 'hours']) {
      await expect(field(id)).toHaveAttribute('data-state', 'pending');
      await expect(field(id)).toContainText('待核实');
      await expect(field(id)).toContainText('Not verified yet');
    }
  await expect(panel).toContainText('Traditional reference, not reviewed');
  // Unreviewed engine results may only appear in local development, never in a published build.
  const pilot = [
    ['year', '丙午'],
    ['month', '庚寅'],
    ['clash', '冲马 煞南'],
    ['good', '天恩 母仓 时阳 生气 益后 青龙'],
    ['bad', '灾煞 天火 四忌 八龙 复日'],
    ['officer', '开'],
    ['deity', '青龙'],
    ['fortune', '北'],
    ['joy', '东北'],
    ['nayin', '年天河水 月松柏木 日海中金'],
    ['mansion', '奎木狼'],
    ['elements', '干木 支水 纳音金'],
    ['wealth', '东北'],
    ['fetus', '占门碓 外东南'],
    ['pengzu', '甲不开仓 子不问卜'],
  ] as const;
  for (const [id, value] of pilot)
    await expect(field(id).locator('dd')).toContainText(
      info.project.name === 'development' ? value : '待核实',
    );
  // 胎神 and 彭祖百忌 touch on health, so the note stands wherever they are shown.
  await expect(panel.getByText('Not medical advice')).toHaveCount(
    info.project.name === 'development' ? 1 : 0,
  );
  // Between 立春 and 正月初一 both year names are printed; the hour notes carry the traditional marks.
  const notes = page.locator('.hour-notes');
  if (info.project.name === 'development') {
    await jump(page, '2026-02-10');
    await expect(field('year').locator('b').last()).toHaveText('立春丙午 · 初一乙巳');
    await expect(field('nayin').locator('b').last()).toHaveText('年天河水 年覆灯火 月松柏木 日大溪水');
    await jump(page, '2026-02-17');
    await expect(field('year').locator('b').last()).toHaveText('丙午');
    // The day before the winter solstice keeps the printed row and adds the book's own limit.
    await jump(page, '2026-12-21');
    await expect(field('special')).toContainText('四离日');
    await expect(field('favour').locator('li b')).toHaveText(['祭祀', '捕捉', '畋猎']);
    await jump(page, '2026-12-23');
    await expect(field('special')).toHaveCount(0);
    await expect(field('favour').locator('li b')).toHaveText(['伐木', '畋猎']);
    await expect(field('avoid').locator('li')).toHaveCount(46);
    await notes.locator('summary').press('Enter');
    await expect(notes.locator('tbody tr')).toHaveCount(12);
    await expect(notes.locator('[data-path="yellow"]')).toHaveCount(6);
    await expect(notes.locator('[data-hour="9"]')).toContainText('五不遇');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  } else await expect(notes).toHaveCount(0);
  await page.locator('.sources > summary').press('Enter');
  await expect(method).toBeVisible();
  await jump(page, '2024-02-04');
  await expect(field('day')).toContainText('戊戌');
  // The engine rules end in 2028 and start in 2026, and the printed table needs its month; directions, 纳音 and the day tables need the day only.
  for (const [id] of pilot)
    await expect(field(id)).toHaveAttribute(
      'data-state',
      info.project.name !== 'development'
        ? 'pending'
        : ['year', 'month', 'clash', 'officer', 'deity', 'mansion', 'good', 'bad'].includes(id)
          ? 'missing'
          : 'ready',
    );
  await settings(page);
  await page.getByLabel('Show Tong Sheng').press('Space');
  await close(page);
  await expect(panel).toHaveCount(0);
  await expect(cycle).toHaveCount(0);
  await expect(method).toHaveCount(0);
  await page.reload();
  await expect(tearDate(page)).toHaveAttribute('datetime', '2024-02-04');
  await expect(panel).toHaveCount(0);
  await settings(page);
  await expect(page.getByLabel('Show Tong Sheng')).not.toBeChecked();
  await page.getByLabel('Show Tong Sheng').check();
  await close(page);
  await expect(field('day')).toContainText('戊戌');
});

test('the sheet gives clock times for the capital of the chosen region and lists the festivals', async ({
  page,
}, info) => {
  await start(page, 390);
  await heritage(page, 'Red tear-off calendar');
  const region = page.getByRole('combobox', { name: 'Region', exact: true });
  const value = (id: string) => page.locator(`.tear-details [data-field="${id}"] dd`);
  await jump(page, '2026-12-22');
  await expect(value('term')).toHaveText('冬至 04:50 Winter Solstice');
  await expect(value('place')).toHaveText('新加坡 Singapore');
  await expect(page.locator('.tear-details [data-event-id="sg-winter-solstice-2026-12-22"]')).toBeVisible();
  await jump(page, '2026-12-23');
  // US Naval Observatory, 1.29 N 103.85 E.
  for (const [id, time] of [
    ['sunrise', '07:02'],
    ['sunset', '19:05'],
    ['moonrise', '18:21'],
    ['moonset', '05:52'],
    ['moonlight', '99%'],
  ] as const)
    await expect(value(id)).toHaveText(time);
  // Tamil: one line when both methods agree, two when they differ, local development only.
  if (info.project.name === 'development') {
    await expect(value('tamil')).toHaveText('9月8日（或差一天） Margazhi 8 · Parabhava (may be one day off)');
    await expect(value('tamil-modern')).toHaveCount(0);
    // Tithi and nakshatra at sunrise, with their ends, by both methods.
    await expect(value('tithiVakya')).toHaveText('月盈第14日 至12:58 Waxing Chaturdashi until 12:58');
    await expect(value('tithiModern')).toHaveText('月盈第14日 至13:18 Waxing Chaturdashi until 13:18');
    await expect(value('starVakya')).toHaveText('第4宿 至10:20 Rohini until 10:20');
    await expect(value('starModern')).toHaveText('第4宿 至10:27 Rohini until 10:27');
    await jump(page, '2026-08-17');
    await expect(value('tamil')).toHaveText('4月32日 Aadi 32 · Parabhava');
    await expect(value('tamil-modern')).toHaveText('5月1日 Aavani 1 · Parabhava');
    await expect(value('starModern')).toHaveText('第14宿 至次日07:29 Chithirai until 07:29 next day');
    await page.locator('.tamil-method > summary').press('Enter');
    await expect(page.locator('.tamil-method')).toContainText('not copied from a printed almanac');
  } else {
    await expect(value('tamil')).toContainText('待核实');
    await expect(value('tithiVakya')).toHaveCount(0);
    await expect(page.locator('.tamil-method')).toHaveCount(0);
  }
  await jump(page, '2027-01-15');
  await expect(value('moonset')).toHaveText('当天没有 Not on this day');
  await region.selectOption('MY-12');
  await expect(value('place')).toHaveText('亚庇 Kota Kinabalu');
  await jump(page, '2026-12-22');
  await expect(page.locator('.tear-details [data-event-id="my-winter-solstice-2026-12-22"]')).toBeVisible();
});

test('both heritage experiences share regional scope, lunar data and sources without merging holiday claims', async ({
  page,
}) => {
  await start(page);
  await heritage(page, 'Kalendar Kuda');
  const grid = page.getByRole('grid');
  const region = page.getByRole('combobox', { name: 'Region', exact: true });
  await expect(grid.getByRole('columnheader')).toHaveCount(7);
  await expect(grid.getByRole('columnheader').first()).toHaveAccessibleName('Monday');
  await expect(grid.locator('[data-weekday="0"]')).toHaveAccessibleName('Sunday');
  const date = '2026-02-19';
  await expect(day(page, date)).not.toHaveAccessibleName(/Beginning of Ramadan/);
  await region.selectOption('MY-01');
  await expect(day(page, date)).toHaveAccessibleName(/Public holiday: Provisional: Beginning of Ramadan/);
  await expect(day(page, date)).toHaveAccessibleName(/arithmetic estimate/);
  await expect(day(page, date).locator('.marker.holidays i')).toBeVisible();
  await settings(page);
  await page.getByLabel('Week starts on').selectOption('0');
  await close(page);
  await expect(grid.getByRole('columnheader').first()).toHaveAccessibleName('Sunday');
  await day(page, date).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(day(page, '2026-02-18')).toBeFocused();
  await expect(day(page, date).locator('..')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(day(page, '2026-02-18').locator('..')).toHaveAttribute('aria-selected', 'true');
  await day(page, date).click();
  await page.getByRole('button', { name: 'Next month', exact: true }).click();
  await expect(grid).toHaveAccessibleName('March 2026');
  await expect(page.locator('.date-head')).toContainText('February 19, 2026');
  await heritage(page, 'Red tear-off calendar');
  await expect(tearDate(page)).toHaveAttribute('datetime', date);
  await expect(page.locator('.tear-lunar')).toContainText('Month 1 · Day 3');
  const details = page.locator('.tear-details');
  await expect(details.locator('[data-event-id]').filter({ hasText: 'Beginning of Ramadan' })).toContainText(
    'Public holiday',
  );
  await expect(details).toContainText('Partial holiday coverage');
  await details.locator('.sources > summary').click();
  await expect(details.locator('.sources')).toContainText('Hong Kong Observatory');
  await expect(details.locator('.sources')).toContainText('Johor, Malaysia · 2026');
  await region.selectOption('SG');
  await expect(details.locator('[data-event-id]').filter({ hasText: 'Beginning of Ramadan' })).toHaveCount(0);
  await expect(details).toContainText('No public holiday listed for this date');
  await expect(details.locator('.sources')).not.toContainText('Johor, Malaysia · 2026');
});

test('daily sheet fits through the lunar row and remembers the larger scrolling view', async ({ page }) => {
  await start(page);
  await heritage(page, 'Red tear-off calendar');
  const size = page.getByRole('combobox', { name: 'Calendar size' });
  await layout(page).click();
  await expect(size).toHaveValue('fit');
  await close(page);
  for (const [width, height] of [
    [1280, 720],
    [768, 900],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    const lunar = (await page.locator('.tear-lunar').boundingBox())!;
    expect(lunar.y + lunar.height).toBeLessThan(height - 64);
    await expect(page.locator('.tear-prev')).toBeInViewport();
    await expect(page.locator('.tear-next')).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeInViewport();
  }
  const height = async () => (await page.locator('.tear-sheet').boundingBox())!.height;
  const fit = await height();
  await layout(page).click();
  await size.selectOption('scroll');
  await close(page);
  expect(await height()).toBeGreaterThan(fit);
  await page.reload();
  await expect(page.locator('.workspace')).toHaveAttribute('data-calendar-size', 'scroll');
  await expect(tearDate(page)).toHaveAttribute('datetime', '2026-02-19');
  await page.setViewportSize({ width: 320, height: 568 });
  await page.locator('.language-label select').selectOption('ta');
  const numeral = page.locator('.tear-number');
  await expect(numeral).toHaveText('19');
  expect(
    await numeral.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getClientRects().length === 1 && el.scrollWidth <= el.clientWidth;
    }),
  ).toBe(true);
  await page.locator('.tear-details summary').last().scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.locator('.language-label select').selectOption('en');
  await layout(page).click();
  await size.selectOption('fit');
  await expect(page.locator('.workspace')).toHaveAttribute('data-calendar-size', 'fit');
});

test('Kalendar Kuda releases the tablet detail gutter when collapsed and restores it when expanded', async ({
  page,
}) => {
  for (const width of [1149, 1024, 768, 390]) {
    await start(page, width);
    await heritage(page, 'Kalendar Kuda');
    const main = page.locator('main');
    const grid = page.locator('.kuda-month');
    const toggle = page.getByRole('button', { name: 'Show day details', exact: true });
    if (width >= 961) {
      await page.getByRole('button', { name: 'Hide day details', exact: true }).click();
      const collapsed = await grid.boundingBox();
      expect(await main.evaluate((el) => getComputedStyle(el).marginRight)).toBe('0px');
      await toggle.click();
      await expect(page.locator('.day-detail')).toBeVisible();
      const expanded = await grid.boundingBox();
      const detailGutter = Number.parseFloat(await main.evaluate((el) => getComputedStyle(el).marginRight));
      expect(detailGutter).toBeGreaterThan(0);
      expect(expanded!.width).toBeLessThan(collapsed!.width);
      await page.getByRole('button', { name: 'Hide day details', exact: true }).click();
      expect((await grid.boundingBox())!.width).toBeGreaterThan(expanded!.width);
    } else {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await expect(toggle).toHaveCount(0);
    }
  }
});

test('heritage reflows in four locales and both themes, with desktop and phone captures', async ({
  page,
}, info) => {
  await start(page);
  await jump(page, '2026-02-17');
  await page.getByRole('combobox', { name: 'Region', exact: true }).selectOption('MY-01');
  const language = page.locator('.language-label select');
  for (const [name, selector, slug] of [
    ['Kalendar Kuda', '.kuda-month', 'kalendar-kuda'],
    ['Red tear-off calendar', '.tear-off', 'red-tear-off'],
  ]) {
    await language.selectOption('en');
    await heritage(page, name!);
    const component = page.locator(selector!);
    for (const [width, locale, dark] of [
      [1440, 'en', false],
      [768, 'ms', false],
      [390, 'zh-Hans', true],
      [320, 'ta', true],
    ] as const) {
      await page.setViewportSize({ width, height: 940 });
      await language.selectOption(locale);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      const theme = page.locator('.utilities button');
      if ((await theme.getAttribute('aria-pressed')) !== String(dark)) await theme.click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', dark ? 'dark' : 'light');
      await expect(component).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (slug === 'kalendar-kuda') {
        await expect(component.locator('.day.selected')).toHaveAttribute('data-date', '2026-02-17');
        expect((await component.locator('.day.selected').boundingBox())!.height).toBeGreaterThanOrEqual(44);
      } else {
        await expect(tearDate(page)).toHaveAttribute('datetime', '2026-02-17');
        for (const button of await component.locator('.tear-date button, .tear-month button:visible').all()) {
          const bounds = (await button.boundingBox())!;
          expect(Math.min(bounds.width, bounds.height)).toBeGreaterThanOrEqual(44);
        }
      }
      if (info.project.name === 'production-preview' && (width === 1440 || width === 390)) {
        const path = info.outputPath(`${slug}-${width}.png`);
        if (width === 390) {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({ path });
        } else await component.screenshot({ path });
      }
    }
    const zoom = await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    expect(await component.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(
      (await component.boundingBox())!.width + 1,
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await zoom.evaluate((el) => el.parentNode?.removeChild(el));
  }
});
