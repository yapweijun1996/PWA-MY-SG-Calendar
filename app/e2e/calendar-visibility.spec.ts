import { expect, test } from '@playwright/test';
import { catalogs } from '../src/messages/catalogs';
import { words } from '../src/messages/workspace';

for (const locale of ['en', 'zh-Hans', 'ms', 'ta'] as const) {
  test(`calendar visibility follows settings across layouts and reloads (${locale})`, async ({ page }) => {
    const t = catalogs[locale],
      w = words(locale);
    await page.setViewportSize({ width: 1440, height: 940 });
    await page.clock.setFixedTime(new Date('2026-02-19T04:00:00Z'));
    await page.goto('/');
    await page.locator('.language-label select').selectOption(locale);
    const button = (name: string) => page.getByRole('button', { name, exact: true });
    const hijri = page.getByRole('checkbox', { name: w.showHijri, exact: true });
    const saka = page.getByRole('checkbox', { name: w.showSaka, exact: true });
    async function choose(layout: string, style?: string) {
      await button(w.layout).click();
      await page.locator('.layout-option').filter({ hasText: layout }).click();
      if (style) await page.getByRole('radio', { name: style, exact: true }).click();
      await button(t.close).click();
    }
    async function checkDetails(h: boolean, s: boolean) {
      const details = page.locator('.tear-details');
      await expect(details).toBeVisible();
      await expect(details.getByRole('region', { name: w.dates, exact: true })).toHaveCount(Number(h || s));
      await expect(details.locator('[data-field="hijri"]')).toHaveCount(Number(h));
      await expect(details.locator('[data-field="saka"]')).toHaveCount(Number(s));
      const sources = details.locator('.sources');
      const summary = sources.locator(':scope > summary');
      await summary.click();
      await expect(sources.getByText(t.hijriDayBoundary)).toHaveCount(Number(h));
      await expect(sources.getByText(t.sakaNote)).toHaveCount(Number(s));
      await expect(sources.getByRole('link', { name: /^USNO ·/ })).toHaveCount(Number(h));
      await expect(sources.getByRole('link', { name: /^IMD ·/ })).toHaveCount(Number(s));
      await expect(sources.getByText(t.astronomyNote)).toBeVisible();
      await summary.click();
    }
    async function checkGrid(h: boolean, s: boolean) {
      const cell = page.locator('[data-date="2026-02-19"]');
      await expect(cell).toBeVisible();
      for (const [selector, label, enabled] of [
        ['.hijri-day', t.hijri, h],
        ['.saka-day', t.saka, s],
      ] as const) {
        await expect(cell.locator(selector)).toHaveCount(Number(enabled));
        expect((await cell.getAttribute('aria-label'))?.includes(label)).toBe(enabled);
      }
    }
    await choose(w.layoutHeritage, w.styleRedTearOff);
    await checkDetails(true, true);
    for (const [h, s] of [
      [false, true],
      [false, false],
      [true, false],
    ] as const) {
      await button(t.settings).click();
      await hijri.setChecked(h);
      await saka.setChecked(s);
      await button(t.close).click();
      await checkDetails(h, s);
      await page.reload();
      await checkDetails(h, s);
      await button(t.settings).click();
      await expect(hijri).toBeChecked({ checked: h });
      await expect(saka).toBeChecked({ checked: s });
      await button(t.close).click();
      await choose(w.layoutHeritage, w.styleKalendarKuda);
      await checkGrid(h, false);
      await expect(page.locator('.kuda-key')).toHaveCount(Number(h));
      await choose(w.layoutCultural);
      await checkGrid(h, s);
      await choose(w.layoutHeritage, w.styleRedTearOff);
    }
  });
}
