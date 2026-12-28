// @vitest-environment jsdom
import { act, createElement, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ChartReport } from './ChartReport';
import type { BaziResult, ZiweiResult } from './protocol';

type Props = ComponentProps<typeof ChartReport>;

// Synthetic display inputs, independent of WASM and any user-entered data.
const bazi: BaziResult = {
  pillars: [
    { stem: 0, branch: 4, element: 0, tenGod: 0, period: [2460344.852171, 2460710.09] },
    { stem: 2, branch: 2, element: 1, tenGod: 2, period: [2460344.852171, 2460374.6] },
    { stem: 0, branch: 4, element: 0, tenGod: null, period: null },
    { stem: 0, branch: 0, element: 0, tenGod: 0, period: null },
  ],
  hourBasis: 0,
};
const ziwei: ZiweiResult = {
  lunar: { year: 2024, month: 1, day: 1, leap: false },
  effectiveMonth: 1,
  hourBranch: 0,
  body: 2,
  bureau: 6,
  palaces: [2, 1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3].map((branch, id) => ({
    branch,
    stem: [2, 3, 2, 1, 0, 9, 8, 7, 6, 5, 4, 3][id]!,
  })),
  stars: [9, 8, 6, 5, 4, 1, 7, 8, 9, 10, 11, 0, 1, 5],
};
const defaults: Props = {
  bazi,
  ziwei,
  locale: 'en',
  date: '2024-02-10',
  clock: '00:30',
  place: 'Singapore',
  zone: 'Asia/Singapore',
  palace: 0,
  baziPolicy: 0,
  ziweiPolicy: 0,
  synthetic: true,
};
let host: HTMLElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
async function render(overrides: Partial<Props> = {}) {
  await act(async () => root.render(createElement(ChartReport, { ...defaults, ...overrides })));
}
async function click(selector: string) {
  await act(async () => host.querySelector<HTMLElement>(selector)!.click());
}

test.each(['en', 'zh-Hans', 'ms', 'ta'] as const)(
  'report in %s uses only the requested layers',
  async (locale) => {
    await render({ locale });
    await click('.pc-report-toggle');
    const sheet = host.querySelector('.pc-report-sheet')!;
    expect(sheet.getAttribute('lang')).toBe(locale);
    expect(sheet.querySelectorAll('dl > div')).toHaveLength(16);
    const parts = (selector: string, field: string) =>
      Array.from(sheet.querySelectorAll(selector), (node) => node.getAttribute(field));
    expect(parts('.bz-reading [data-reading]', 'data-reading')).toEqual([
      'main',
      'evidence',
      'meaning',
      'example',
      'check',
    ]);
    expect(parts('.zw-reading [data-zw-part]', 'data-zw-part')).toEqual([
      'main',
      'evidence',
      'meaning',
      'example',
      'check',
    ]);
    expect(sheet.querySelectorAll('.bz-reading [data-reading=evidence] dl > div')).toHaveLength(4);
    expect(sheet.querySelector('.pc-lesson,button,input,select')).toBeNull();
    expect(sheet.querySelector('.pc-stamp')).toBeTruthy();
    expect(sheet.querySelector('.pc-report-notes, small, .pc-report-decades')).toBeNull();
    const selects = host.querySelectorAll('select');
    expect(selects).toHaveLength(3);
    await act(async () => {
      selects.forEach((select, i) => {
        expect(select.value).toBe('');
        select.value = ['forward', 'reverse', '2025'][i]!;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });
      host.querySelectorAll('input').forEach((input) => input.click());
    });
    expect(sheet.querySelectorAll('.pc-report-notes')).toHaveLength(2);
    expect(sheet.querySelectorAll('.pc-report-decades li')).toHaveLength(8);
    expect(sheet.querySelectorAll('small').length).toBeGreaterThan(24);
    expect(sheet.textContent).toContain('2025');
    expect(sheet.textContent).not.toMatch(/undefined|null|NaN/);
    await click('.pc-report-toggle');
    await click('.pc-report-toggle');
    expect(host.querySelector('.pc-report-notes, .pc-report-decades')).toBeNull();
  },
);

test('confirmation precedes a report-only copy and afterprint clears it', async () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => {
    const sheet = document.querySelector('body > .pc-report-copy')!;
    expect(sheet.querySelector('button, input, select, .pc-stamp')).toBeNull();
    expect(sheet.textContent).toContain('2024-02-09 23:13');
    expect(sheet.textContent).toContain('00:30');
  });
  await render({
    synthetic: false,
    bazi: { ...bazi, solarMinute: 1393, solarDayShift: -1, correction: -77 },
  });
  await click('.pc-report-toggle');
  await click('.pc-report-print');
  await click('.pc-report-consent .pc-text');
  expect(document.querySelector('.pc-report-copy')).toBeNull();
  await click('.pc-report-print');
  expect(print).not.toHaveBeenCalled();
  await click('.pc-report-confirm');
  expect(print).toHaveBeenCalledOnce();
  await act(async () => {
    window.dispatchEvent(new Event('afterprint'));
  });
  expect(document.querySelector('.pc-report-copy')).toBeNull();
});

test('partial results preserve warnings and replacement cancels consent', async () => {
  await render({
    clock: null,
    bazi: { ...bazi, pillars: [...bazi.pillars.slice(0, 3), { unavailable: 'time' }], hourBasis: null },
    ziwei: undefined,
  });
  await click('.pc-report-toggle');
  expect(host.textContent).toContain('Zi Wei needs a birth hour.');
  expect(host.querySelector('select')).toBeNull();
  await click('.pc-report-print');
  await render({ ziwei: { unavailable: 'lunar' } });
  expect(host.querySelector('.pc-report-sheet')).toBeNull();
  await click('.pc-report-toggle');
  expect(host.textContent).toContain('Lunar date uncertain');
  expect(host.querySelector('.pc-report-confirm')).toBeNull();
});
