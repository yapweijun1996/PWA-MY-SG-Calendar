// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { beforeEach, afterEach, expect, test, vi } from 'vitest';
import type { Locale } from '../data/repository';
import { BaziStrength } from './BaziStrength';
import type { BaziResult } from './protocol';

// Synthetic example with repeated Jia Chen pillars, a branch containing
// multiple elements, and no Metal in either visible or hidden stems.
function sample(): BaziResult {
  return {
    pillars: [
      { stem: 0, branch: 4, element: 0, tenGod: 0, period: null },
      { stem: 2, branch: 2, element: 1, tenGod: 2, period: null },
      { stem: 0, branch: 4, element: 0, tenGod: null, period: null },
      { stem: 0, branch: 0, element: 0, tenGod: 0, period: null },
    ],
    hourBasis: 0,
  };
}
let host: HTMLElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});
async function render(result: BaziResult, locale: Locale) {
  await act(async () => root.render(createElement(BaziStrength, { locale, result })));
}
test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'the %s chart preserves pillar positions and separate counts',
  async (locale) => {
    await render(sample(), locale);
    expect(host.querySelectorAll('.bs-table li')).toHaveLength(5);
    const buttons = host.querySelectorAll<HTMLButtonElement>('.bs-element');
    expect(buttons).toHaveLength(5);
    const expected = [
      ['1011', '1110'],
      ['0100', '0100'],
      ['0000', '1110'],
      ['0000', '0000'],
      ['0000', '1011'],
    ];
    for (const [index, button] of buttons.entries()) {
      const expectedRows = expected[index]!;
      expect(button.getAttribute('aria-label')).toContain(button.querySelector('strong')!.textContent);
      const tracks = button.querySelectorAll('.bs-track');
      expect(tracks).toHaveLength(2);
      for (const [i, track] of tracks.entries()) {
        const hits = Array.from(track.querySelectorAll('i'), (el) =>
          el.dataset.hit === 'true' ? '1' : '0',
        ).join('');
        expect(hits).toBe(expectedRows[i]);
        expect(track.textContent).toBe(String(hits.split('1').length - 1));
      }
      await act(async () => button.click());
      expect(host.querySelectorAll('[aria-pressed=true]')).toHaveLength(1);
      expect(button.getAttribute('aria-pressed')).toBe('true');
      const evidence = host.querySelector('.bs-evidence')!;
      expect(button.getAttribute('aria-controls')).toBe(evidence.id);
      expect(evidence.textContent).not.toMatch(/undefined|NaN|%/);
      if (index === 0)
        expect(Array.from(evidence.querySelectorAll('b'), (el) => el.textContent)).toEqual([
          '甲',
          '甲',
          '甲',
          '辰 → 乙',
          '寅 → 甲',
          '辰 → 乙',
        ]);
      if (index === 3) expect(evidence.querySelectorAll('b')).toHaveLength(0);
    }
  },
);
test('selection persists through translation and resets for another calculation', async () => {
  const original = sample();
  await render(original, 'zh-Hans');
  await act(async () => host.querySelectorAll<HTMLButtonElement>('.bs-element')[1]!.click());
  await render(original, 'en');
  expect(host.querySelector('[aria-pressed=true] strong')?.textContent).toBe('Fire');
  await render(sample(), 'en');
  expect(host.querySelector('[aria-pressed=true] strong')?.textContent).toBe('Wood');
});
test('incomplete or inconsistent pillars do not create a chart of zeroes', async () => {
  const result = sample();
  result.pillars[3] = { unavailable: 'time' };
  await render(result, 'en');
  expect(host.querySelector('.bs-elements')).toBeNull();
  result.pillars[3] = { stem: 0, branch: 0, element: 1, tenGod: 0, period: null };
  await render(result, 'zh-Hans');
  expect(host.querySelector('.bs-elements')).toBeNull();
});
