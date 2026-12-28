import { extensions } from './chart-extension-flows.mjs';
import assert from 'node:assert/strict';
import { expect } from '@playwright/test';
import { chartBrowser } from './chart-browser.mjs';

const { origin, entry, errors, open, fits, audit, stored, close } = await chartBrowser(
  'target/private-preview',
  '#birth-city',
);

try {
  const page = await open({ viewport: { width: 390, height: 844 } });
  const at = (s) => page.locator(s);
  const go = () => at('.pc-go').click();
  const change = () => at('.pc-result-head button').click();
  const blank = async () => {
    await expect(at('#birth-city')).toHaveValue('');
    await expect(at('#birth-date')).toHaveValue('');
    for (const part of ['year', 'month', 'day']) await expect(at('#birth-' + part)).toHaveValue('');
    await expect(at('.pc input:checked,.bz-chart,.zw-map')).toHaveCount(0);
  };
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const before = await stored(page);
  const withLanguage = {
    ...before,
    state: [...before.state, ['chart-locale', 'zh-Hans']].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  };
  assert.ok(before.caches.some((u) => u.includes('/wasm/private.wasm')));
  await blank();
  await audit(page);
  await go();
  await expect(at('#birth-city')).toBeFocused();
  await at('#birth-city').selectOption('SG');
  await at('#birth-date').fill('1899-12-31');
  await go();
  await expect(at('#birth-year')).toBeFocused();
  await at('#birth-year').fill('2024');
  await at('#birth-year').press('Enter');
  await at('#birth-month').selectOption('02');
  await at('#birth-day').selectOption('29');
  await expect(at('#birth-date')).toHaveValue('2024-02-29');
  await at('#birth-year').fill('2023');
  await at('#birth-year').press('Enter');
  await expect(at('#birth-day')).toHaveValue('');
  await expect(at('#birth-day option')).toHaveCount(29);
  await go();
  await expect(at('#birth-day')).toBeFocused();
  await at('#birth-date').fill('2024-02-10');
  await at('input[name=precision]').first().check();
  await go();
  await expect(at('#birth-time')).toBeFocused();
  await at('#birth-time').fill('00:30');
  await at('.pc-clock input').check();
  for (const locale of ['en', 'ms', 'ta', 'zh-Hans']) {
    await page.setViewportSize({ width: 320, height: 768 });
    await at('.pc-locale select').selectOption(locale);
    await fits(page, locale + ' form');
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await go();
  await expect(at('.pc-review dl')).toContainText('Asia/Singapore');
  await expect(at('.bz-chart')).toHaveCount(0);
  await go();
  await expect(at('.pc-solar')).toContainText('2024-02-09 23:11');
  await expect(at('.dy-track,.dy-reading')).toHaveCount(0);
  await at('.dy-directions button').first().click();
  await expect(at('.dy-track li')).toHaveCount(8);
  await expect(at('.dy-track li').first()).toContainText('丁卯');
  await at('.dy-directions button').last().click();
  await expect(at('.dy-track li').first()).toContainText('乙丑');
  await at('.dy-reading-toggle').click();
  await expect(at('.dy-reading dt').first()).toBeVisible();
  await audit(page);
  await at('#tab-ziwei').click();
  await go();
  await expect(at('.zw-map button')).toHaveCount(12);
  await at('.zw-layers summary').click();
  for (const id of ['hua', 'aux', 'decade', 'annual']) await at('[data-layer=' + id + ']').click();
  await at('.zw-direction select').selectOption('forward');
  await at('.zw-year select').selectOption('2039');
  await expect(at('.zw-map [data-kind=hua]')).toHaveCount(4);
  const current = (layer) => at('.zw-map button:has([data-kind=' + layer + '][data-current=true])');
  await expect(current('decade')).toContainText('父母');
  await expect(current('annual')).toContainText('交友');
  await at('.zw-direction select').selectOption('reverse');
  await expect(current('decade')).toContainText('兄弟');
  await audit(page);
  const charts = at('dialog.pc');
  const firstTheme = await charts.getAttribute('data-theme');
  await at('.pc-tools button.pc-text').click();
  const selected = firstTheme === 'light' ? 'dark' : 'light';
  await expect(charts).toHaveAttribute('data-theme', selected);
  await audit(page);
  await at('.pc-palette').click();
  await at('[data-appearance-palette="iris"]').click();
  await at('[data-appearance-density="tight"]').click();
  await expect(charts).toHaveAttribute('data-palette', 'iris');
  await expect(charts).toHaveAttribute('data-density', 'tight');
  await at('[data-appearance-close]').click();
  const withAppearance = {
    ...before,
    state: [...withLanguage.state, ['chart-appearance', 'iris:' + selected + ':tight']].sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0,
    ),
  };
  assert.deepEqual(await stored(page), withAppearance);
  await at('.pc-palette').click();
  await at('[data-appearance-reset]').click();
  await expect(charts).toHaveAttribute('data-theme', firstTheme);
  await expect(charts).toHaveAttribute('data-palette', 'amber');
  await expect(charts).toHaveAttribute('data-density', 'roomy');
  await page.keyboard.press('Escape');
  await expect(at('.pc-palette')).toBeFocused();
  await expect(at('.zw-map')).toBeVisible();
  assert.deepEqual(await stored(page), withLanguage);
  for (const locale of ['en', 'ms', 'ta', 'zh-Hans']) {
    await at('.pc-locale select').selectOption(locale);
    await fits(page, locale + ' layers');
  }
  await expect(page).toHaveURL(origin + '/');
  assert.deepEqual(await stored(page), withLanguage);
  console.log(
    'PASS Local review, midnight solar rollover, both decade directions, four layers, layout and axe',
  );
  await at('#tab-bazi').click();
  await change();
  await expect(at('#birth-time')).toHaveValue('00:30');
  await at('#birth-time').fill('01:19');
  await go();
  await go();
  await expect(at('.bz-gap')).toHaveCount(2);
  await change();
  await at('input[name=precision]').last().check();
  await expect(at('#birth-time, .pc-clock')).toHaveCount(0);
  await go();
  await go();
  await expect(at('.bz-chart')).toBeVisible();
  await expect(at('.dy-directions,.pc-solar')).toHaveCount(0);
  await at('#tab-ziwei').click();
  await expect(at('.pc-note').first()).toBeVisible();
  await expect(at('.zw-map')).toHaveCount(0);
  await at('.pc-switch button').last().click();
  await expect(at('.pc-picker')).toBeVisible();
  await at('.pc-switch button').first().click();
  await blank();
  await at('#birth-city').selectOption('MY-12');
  await at('#birth-date').fill('1984-11-23');
  await at('input[name=precision]').first().check();
  await at('#birth-time').fill('12:00');
  await go();
  await expect(at('.pc-review dl')).toContainText('Asia/Kuching');
  await go();
  await expect(at('.pc-blocked')).toBeVisible();
  await at('.pc-end').click();
  await expect(at('.pc-entry')).toBeFocused();
  await at('.pc-entry').click();
  await blank();
  await at('#birth-date').fill('2024-02-10');
  await page.keyboard.press('Escape');
  await expect(at('.pc-entry')).toBeFocused();
  await page.context().setOffline(true);
  await page.goto('about:blank');
  await page.goto(entry);
  await blank();
  await at('#birth-city').selectOption('MY-14');
  await at('#birth-date').fill('2024-02-10');
  await at('input[name=precision]').first().check();
  await at('#birth-time').fill('12:30');
  await go();
  await go();
  await expect(at('.bz-chart')).toBeVisible();
  await at('#tab-ziwei').click();
  await go();
  await expect(at('.zw-map button')).toHaveCount(12);
  assert.deepEqual(await stored(page), withLanguage);
  await page.reload();
  await expect(at('dialog.pc')).toHaveCount(0);
  await at('.nav-sky').click();
  await at('.pc-entry').click();
  await blank();
  console.log('PASS Uncertain boundaries, unknown time, local reset, worker cache and offline charts');
  await extensions(page, {
    audit: () => audit(page),
    fit: (label) => fits(page, label),
    shot: async () => {},
  });
  assert.deepEqual(errors, []);
} finally {
  await close();
}
