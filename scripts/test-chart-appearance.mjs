// A real touch sequence is important here. A synthetic button.click() misses WebKit dialog focus.
import assert from 'node:assert/strict';
import { chromium, expect, firefox, webkit } from '@playwright/test';
import { chartBrowser } from './chart-browser.mjs';

const board = new URL('../design/personal-charts/reader/palette.html', import.meta.url);
const roleNames = ['paper', 'text', 'muted', 'ink', 'wash'];
const viewport = { width: 390, height: 844 };

async function checkRenderedColors(reader) {
  const { samples, selected, labels } = await reader.evaluate((root) => {
    const first = '.pc-swatch i:first-child';
    const background = (el) => getComputedStyle(el).backgroundColor;
    const color = (el) => getComputedStyle(el).color;
    return {
      samples: Array.from(root.querySelectorAll(first), background),
      selected: background(root.querySelector('[data-appearance-palette][aria-pressed=true] ' + first)),
      labels: Array.from(root.querySelectorAll('.pdl-side [aria-pressed=true]'), (button) => [
        color(button),
        color(button.querySelector('strong')),
        color(button.querySelector('small')),
        background(button),
      ]),
    };
  });
  assert.equal(new Set(samples).size, 3);
  await expect(reader.locator('#tab-pair')).toHaveCSS('color', selected);
  assert.equal(labels.length, 2);
  for (const [button, topic, pillar, background] of labels) {
    assert.equal(topic, button);
    assert.equal(pillar, button);
    assert.notEqual(button, background);
  }
  return selected;
}

async function checkReader(engine) {
  const run = await chartBrowser('target/private-preview', '#birth-city', engine);
  let study;
  try {
    const page = await run.open({ viewport, hasTouch: true, isMobile: engine !== firefox });
    const at = (selector) => page.locator(selector);
    const reader = at('dialog.pc');
    const menu = at('.pc-appearance');
    const tap = (selector) => at(selector).tap();
    const choose = async (key, value) => {
      const button = at('[data-appearance-' + key + '=' + value + ']');
      await button.tap();
      await expect(menu).toBeVisible();
      await expect(reader).toHaveAttribute('data-' + key, value);
      await expect(button).toHaveAttribute('aria-pressed', 'true');
    };
    const calendar = () =>
      page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent'));
    const before = await calendar();
    await tap('#tab-pair');
    await tap('.pair-sample');
    await tap('.pair-go');
    await expect(at('.pair-day')).toBeVisible();
    await at('.pair-intent select').selectOption('introduce');
    const evidence = await at('.pair-cross table').textContent();
    const positions = await at('.pdl-side [aria-pressed=true]').allTextContents();
    assert.equal(positions.length, 2);

    study = await run.browser.newPage({ viewport });
    study.on('pageerror', (error) => run.errors.push(error.message));
    await study.goto(board.href);
    await expect(study.locator('.chips code')).toHaveCount(10);
    await tap('.pc-palette');
    await choose('palette', 'iris');
    await choose('theme', 'dark');
    await choose('density', 'tight');
    const seen = new Set();
    let activeAccent;
    for (const palette of ['amber', 'iris', 'rose']) {
      await choose('palette', palette);
      await study.locator('button[data-palette=' + palette + ']').click();
      const meter = study.locator('.contrast');
      await expect(meter).not.toHaveAttribute('data-below', '');
      for (const theme of ['light', 'dark']) {
        await choose('theme', theme);
        const swatches = await study
          .locator('dialog[data-theme=' + theme + '] .chips code')
          .allTextContents();
        const actual = await reader.evaluate((element, roles) => {
          const styles = getComputedStyle(element);
          return roles.map((role) =>
            styles
              .getPropertyValue('--pc-' + role)
              .trim()
              .toUpperCase(),
          );
        }, roleNames);
        assert.deepEqual(swatches, actual);
        seen.add(actual[3]);
        for (const density of ['tight', 'roomy']) {
          await choose('density', density);
          activeAccent = await checkRenderedColors(reader);
          await run.fits(page, [engine.name(), palette, theme, density].join(' '));
          assert.equal(await calendar(), before);
          assert.equal(await at('.pair-cross table').textContent(), evidence);
          assert.deepEqual(await at('.pdl-side [aria-pressed=true]').allTextContents(), positions);
          await expect(at('.pair-intent select')).toHaveValue('introduce');
        }
      }
    }
    assert.equal(seen.size, 6);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(at('.pc-palette')).toBeFocused();
    for (const method of ['bazi', 'ziwei', 'pair']) {
      const tab = '#tab-' + method;
      await tap(tab);
      await expect(at(tab)).toHaveAttribute('aria-selected', 'true');
      await expect(at(tab)).toHaveCSS('color', activeAccent);
      await run.fits(page, engine.name() + ' ' + method);
      assert.equal(await calendar(), before);
    }
    await tap('.pc-palette');
    await tap('[data-appearance-reset]');
    await expect(reader).toHaveAttribute('data-palette', 'amber');
    await expect(reader).toHaveAttribute('data-density', 'roomy');
    await tap('[data-appearance-close]');
    await expect(menu).toBeHidden();
    // Break contrast in this isolated design tab to prove the meter reads live styling.
    await study.addStyleTag({ content: 'dialog.pc[data-theme=dark] .pair-day h2 { color:var(--pc-paper) }' });
    await study.locator('button[data-density=tight]').click();
    await expect(study.locator('.contrast')).toHaveAttribute('data-below', '');
    assert.deepEqual(run.errors, []);
    console.log(
      'PASS',
      engine.name(),
      'touch, 12 appearances, swatches, dial labels, all chart tabs, isolation, focus and contrast warning',
    );
  } finally {
    await study?.close();
    await run.close();
  }
}

for (const engine of [webkit, chromium, firefox]) await checkReader(engine);
