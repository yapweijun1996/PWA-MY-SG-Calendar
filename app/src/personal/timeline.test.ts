import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import type { ChinesePack } from '../domain/chinese-calendar';
import type { BaziResult } from './protocol';
import type { Chart } from './ziweiLayers';
import { Timeline } from './Timeline';
import {
  pilotLunar,
  pilotNoon,
  timelineBounds,
  timelinePalaces,
  timelineStep,
  transitGod,
  type Lunar,
} from './timelineRules';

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

test('Gregorian timeline steps clamp month ends, handle leap days and constrain chart dates', () => {
  expect(timelineStep('2024-02-29', 0, 1)).toBe('2025-02-28');
  expect(timelineStep('2028-01-31', 1, 1)).toBe('2028-02-29');
  expect(timelineStep('2026-01-01', 2, -1)).toBe('2025-12-31');
  expect(timelineBounds('1988-02-15', false)).toEqual({ start: '2026-01-01', end: '2028-12-31' });
  expect(timelineBounds('1988-02-15', true)).toEqual({ start: '1988-02-15', end: '2100-12-31' });
  expect(timelineBounds('2101-01-01', true)).toBeNull();
  expect(timelineBounds('2025-02-29', true)).toBeNull();
  expect(pilotNoon('2000-01-01')).toBeCloseTo(2451545 - 8 / 24, 7);
});

test('pilot matches HKO cycle across Lunar New Year and refuses inconsistent references', () => {
  const rows = [
    { date: '2026-02-16', yearCycle: '乙巳年', month: 12, day: 29, leapMonth: false, sourceId: 'hko-2026' },
    { date: '2026-02-17', yearCycle: '丙午年', month: 1, day: 1, leapMonth: false, sourceId: 'hko-2026' },
    { date: '2026-02-18', yearCycle: '甲子年', month: 1, day: 2, leapMonth: false, sourceId: 'hko-2026' },
  ];
  const pack = { start: '2026-01-01', end: '2026-12-31', records: rows } as ChinesePack;
  expect(pilotLunar('2026-02-16', pack)?.year).toBe(2025);
  expect(pilotLunar('2026-02-17', pack)).toEqual(lunar);
  expect(pilotLunar('2026-02-18', pack)).toBeNull();
  expect(pilotLunar('2026-02-17', null)).toBeNull();
});

test('all ten transit relationships are anchored to the natal day stem', () => {
  for (let stem = 0; stem < 10; stem++) expect(transitGod(bazi, { stem, branch: stem })).toBe(stem);
  expect(transitGod(bazi, { unavailable: 'boundary' })).toBeNull();
  expect(transitGod({ ...bazi, pillars: [] }, { stem: 1, branch: 1 })).toBeNull();
  const yi = { ...bazi, pillars: bazi.pillars.map((p, i) => (i === 2 ? { ...p, stem: 1, branch: 5 } : p)) };
  expect(transitGod(yi, { stem: 6, branch: 6 })).toBe(7);
});

test('Dou Jun starts month one, day one coincides, and a leap month does not guess a palace', () => {
  expect(timelinePalaces(chart, lunar)).toEqual({ age: 3, cycle: '丙午', leap: false, ids: [8, 8, 8] });
  expect(timelinePalaces(chart, { ...lunar, month: 2, day: 3 })?.ids).toEqual([8, 7, 5]);
  const other = { ...chart, lunar: { ...chart.lunar, month: 7 }, hourBranch: 5 };
  expect(timelinePalaces(other, { ...lunar, day: 13 })?.ids).toEqual([8, 9, 9]);
  expect(timelinePalaces(chart, { ...lunar, leap: true })?.ids).toEqual([8, null, null]);
  expect(timelinePalaces({ ...chart, lunar: { ...chart.lunar, leap: true } }, lunar)?.ids).toEqual([
    8,
    null,
    null,
  ]);
  expect(timelinePalaces(chart, { ...lunar, year: 2023 })).toBeNull();
  expect(timelinePalaces(chart, { ...lunar, year: 2149 })).toBeNull();
  expect(timelinePalaces(chart, { ...lunar, day: 31 })).toBeNull();
});

test('timeline is opt-in, ignores late results, links to each chart and closes without retaining a date', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.setSystemTime(new Date('2026-02-17T04:00:00Z'));
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const click = async (selector: string) =>
    act(async () => host.querySelector<HTMLElement>(selector)!.click());
  const late = Promise.withResolvers<Lunar>();
  const lunarLookup = vi.fn(async (date: string, signal: AbortSignal) => {
    if (signal.aborted) throw new Error('aborted');
    if (date === '2026-02-17') return late.promise;
    if (date === '2026-02-19') throw new Error('unavailable');
    return { ...lunar, day: 2 };
  });
  const baziLookup = vi.fn(async () => bazi);
  const onPalace = vi.fn(),
    onPillar = vi.fn();
  const props = { date: '2024-02-10', bazi, ziwei: chart, lunarLookup, baziLookup, onPalace, onPillar };
  const render = async (locale: 'zh-Hans' | 'en' | 'ms' | 'ta') =>
    act(async () => root.render(createElement(Timeline, { ...props, locale })));
  try {
    await render('zh-Hans');
    expect(lunarLookup).not.toHaveBeenCalled();
    expect(baziLookup).not.toHaveBeenCalled();
    await click('.tl-toggle');
    expect(host.querySelector('.tl-controls input')?.getAttribute('value')).toBe('2026-02-17');
    await click('.tl-strip button:nth-child(4)');
    expect(lunarLookup.mock.calls[0]?.[1].aborted).toBe(true);
    await act(async () => late.resolve(lunar));
    expect(host.querySelector('.tl-context')?.textContent).toContain('2026 / 1 / 2');
    await click('.tl-cards section:last-child [data-palace]');
    await click('.tl-cards section:first-child [data-pillar]');
    expect(onPalace).toHaveBeenCalledWith(7);
    expect(onPillar).toHaveBeenCalledWith(0);
    for (const locale of ['en', 'ms', 'ta', 'zh-Hans'] as const) {
      await render(locale);
      expect(host.querySelectorAll('.tl-cards button')).toHaveLength(6);
      expect(host.textContent).not.toMatch(/undefined|null/);
    }
    await click('.tl-strip button:nth-child(4)');
    expect(host.querySelector('[data-palace]')).toBeNull();
    expect(host.querySelectorAll('[data-pillar]')).toHaveLength(3);
    expect(host.querySelector('[role=status]')?.textContent).toContain('重试');
    await click('.tl-controls .pc-switch button:first-child');
    expect(host.querySelector('.tl-strip button:nth-child(4)')?.getAttribute('aria-label')).toBe(
      '2027-02-19',
    );
    await click('.tl-toggle');
    expect(host.querySelector('.tl-context')).toBeNull();
    await click('.tl-toggle');
    expect(host.querySelector('.tl-context')?.textContent).toContain('2026-02-17');
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
