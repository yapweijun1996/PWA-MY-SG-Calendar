import { act, createElement, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Timeline } from './Timeline';
import { calendarLabels, elementLine } from './timelineCalendarLabels';
import { dayCycle } from '../domain/day-cycle';
import { transitGod } from './timelineRules';
import type { Chart } from './ziweiLayers';
import type { BaziResult } from './protocol';
const chart: Chart = {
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
const bazi: BaziResult = {
  pillars: [0, 2, 0, 2].map((stem, i) => ({
    stem,
    branch: [4, 2, 4, 0][i]!,
    element: stem / 2,
    tenGod: null,
    period: null,
  })),
  hourBasis: 0,
};
const lunar = { year: 2026, month: 1, day: 1, leap: false };
let root: Root;
let host: HTMLDivElement;
const baziLookup = vi.fn(async (date: string): Promise<BaziResult> => {
  const n = dayCycle(date)!.position - 1;
  return {
    hourBasis: null,
    pillars: [
      [2, 6],
      [6, 2],
      [n % 10, n % 12],
    ].map(([s, b]) => ({ stem: s!, branch: b!, element: Math.floor(s! / 2), tenGod: null, period: null })),
  };
});
const lunarLookup = vi.fn(async () => lunar);
const onPalace = vi.fn();
const render = async (overrides: Partial<ComponentProps<typeof Timeline>> = {}) =>
  act(async () =>
    root.render(
      createElement(Timeline, {
        bazi,
        ziwei: chart,
        locale: 'zh-Hans',
        date: '2024-02-10',
        baziLookup,
        lunarLookup,
        onPalace,
        ...overrides,
      }),
    ),
  );
const find = (selector: string) => host.querySelector<HTMLElement>(selector);
const all = (selector: string) => Array.from(host.querySelectorAll<HTMLElement>(selector));
const click = async (selector: string) => act(async () => find(selector)!.click());
const key = async (key: string) =>
  act(async () => {
    find('.tl-day[aria-pressed=true]')!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  });
const selection = (d: string) => {
  expect(find('.tl-controls input')?.getAttribute('value')).toBe(d);
  expect(find('.tl-day[aria-pressed=true]')?.dataset.date).toBe(d);
  expect(find('.tl-strip [aria-pressed=true]')?.getAttribute('aria-label')).toBe(d);
  expect(find('.tl-context')?.textContent).toContain(d);
};
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.setSystemTime(new Date('2026-02-17T04:00:00Z'));
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  vi.useRealTimers();
});

test('one selected date drives month, date field, strip and readings without daily worker requests', async () => {
  await render();
  await click('.tl-toggle');
  selection('2026-02-17');
  expect(all('.tl-day')).toHaveLength(28);
  expect(find('.tl-day[aria-current=date]')?.textContent).toContain('壬戌');
  expect(find('.tl-day[aria-pressed=true]')?.dataset.god).toBe('8');
  expect(baziLookup).toHaveBeenCalledTimes(1);
  expect(lunarLookup).toHaveBeenCalledTimes(1);
  expect(find('[data-period=year] [data-source=bazi]')?.textContent).toContain('木生火');
  expect(find('[data-period=month] [data-source=bazi]')?.textContent).toContain('金克木');
  expect(find('[data-period=day] [data-source=bazi]')?.textContent).toContain('水生木');
  expect(find('[data-period=day] [data-source=ziwei]')?.textContent).toContain('太阳');
  expect(find('[data-period=day] [data-source=ziwei]')?.dataset.position).toBe('8');
  await click('.tl-day[data-date="2026-02-28"]');
  selection('2026-02-28');
  await click('.tl-strip button:nth-child(4)');
  selection('2026-03-01');
  await click('.tl-prev-month');
  selection('2026-02-01');
  await click('.tl-controls .pc-text');
  selection('2026-02-17');
  expect(baziLookup).toHaveBeenCalledTimes(5);
});

test('short months, leap days, partial birth month, keyboard focus and upper limit', async () => {
  vi.setSystemTime(new Date('2028-01-31T04:00:00Z'));
  await render({ date: '2028-01-25' });
  await click('.tl-toggle');
  expect(find('.tl-prev-month')?.hasAttribute('disabled')).toBe(true);
  expect(all('.tl-day:disabled')).toHaveLength(24);
  await key('PageUp');
  selection('2028-01-31');
  await key('Home');
  selection('2028-01-25');
  await key('End');
  selection('2028-01-31');
  await click('.tl-next-month');
  selection('2028-02-29');
  await key('ArrowRight');
  selection('2028-03-01');
  expect(document.activeElement).toBe(find('.tl-day[aria-pressed=true]'));
  await key('PageUp');
  selection('2028-02-01');
  await key('ArrowUp');
  selection('2028-01-25');
  await key('ArrowLeft');
  selection('2028-01-25');
  vi.setSystemTime(new Date('2100-12-31T04:00:00Z'));
  await render({ date: '2100-12-30' });
  selection('2100-12-31');
  expect(find('.tl-next-month')?.hasAttribute('disabled')).toBe(true);
  await key('PageDown');
  selection('2100-12-31');
});

test('localized text follows the available source and never guesses a missing palace or relationship', async () => {
  await render();
  await click('.tl-toggle');
  for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
    await render({ locale });
    expect(all('.tl-reading [data-source]')).toHaveLength(6);
    expect(host.textContent).not.toMatch(/undefined|null/);
    expect(find('[data-period=day] [data-source=bazi]')?.textContent).toContain(
      calendarLabels(locale).prompts[8],
    );
  }
  const noMaster: BaziResult = {
    ...bazi,
    pillars: bazi.pillars.map((p, i) => (i === 2 ? { unavailable: 'boundary' } : p)),
  };
  await render({ bazi: noMaster, lunarLookup: async () => ({ ...lunar, leap: true }) });
  expect(all('.tl-day[data-god]')).toHaveLength(0);
  expect(all('.tl-reading [data-source=bazi]')).toHaveLength(0);
  expect(all('.tl-reading [data-source=ziwei]')).toHaveLength(1);
  await render({
    ziwei: undefined,
    baziLookup: async () => ({
      ...bazi,
      pillars: bazi.pillars.map((p, i) => (i === 1 ? { unavailable: 'boundary' } : p)),
    }),
  });
  expect(all('.tl-reading [data-source=ziwei]')).toHaveLength(0);
  expect(find('[data-period=month] .tl-reading')).toBeNull();
  expect(all('.tl-reading [data-source=bazi]')).toHaveLength(2);
});

test('each element relationship follows the ten-god direction, not the order of the labels', () => {
  const expected = ['与日主同属木', '木生火', '木克土', '金克木', '水生木'];
  for (let stem = 0; stem < 10; stem++) {
    const god = transitGod(bazi, { stem, branch: stem })!;
    expect(elementLine('zh-Hans', god, '木', '木火土金水'[Math.floor(stem / 2)]!)).toBe(
      expected[Math.floor(stem / 2)],
    );
  }
});
