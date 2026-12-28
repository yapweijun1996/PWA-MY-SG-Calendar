// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Locale } from '../data/repository';
import { PairTiming } from './PairTiming';
import { noonPillars, type ReviewedBirth } from './birthCalendar';
import { decadeAt, timingCycle, timingEvidence } from './pairTimingRules';
import { cycleBasis, decades } from './dayunCycles';
import { addMonths } from '../domain/civil-date';
import type { PrivateBazi } from './privateAdapter';
import type { BaziResult, Pillar } from './protocol';
vi.mock('./birthCalendar', () => ({ noonPillars: vi.fn() }));

const birth: ReviewedBirth = {
  city: 'SG',
  data: { date: '2024-02-10', minute: 30, region: 'SG', longitude: null },
  offsetSeconds: 28800,
  lunar: null,
};
function pillar(stem: number, branch: number): Pillar {
  return { stem, branch, element: Math.floor(stem / 2), tenGod: null, period: null };
}
// Synthetic day pillars and sample term windows exercise independently labelled relationships.
function chart(day: Pillar): PrivateBazi {
  return {
    pillars: [
      { stem: 0, branch: 4, element: 0, tenGod: 0, period: [2460344.852171, 2460710.090604] },
      { stem: 2, branch: 2, element: 1, tenGod: 2, period: [2460344.852171, 2460374.599145] },
      day,
      { unavailable: 'time' },
    ],
    hourBasis: null,
    solarMinute: null,
    solarDayShift: 0,
    correction: null,
  };
}
const first = chart(pillar(0, 0)),
  second = chart(pillar(1, 9));
const selected = chart(pillar(5, 7));

test('the noon chart never supplies its own day master, and simultaneous links stay separate', () => {
  const evidence = timingEvidence([first, second], selected, 'zh-Hans');
  expect(evidence.transits[2]).toMatchObject({ value: '己未', gods: ['男方 · 正财', '女方 · 偏财'] });
  expect(evidence.links[0]).toEqual({ title: '男方 · 甲子 × 己未', text: '天干五合 · 地支六害' });
  expect(evidence.links[1]?.text).toBe('这里没有查到天干五合、地支六合、冲、刑或害。');
  const partial = chart({ unavailable: 'time' });
  const unknown = timingEvidence([first, partial], selected, 'zh-Hans');
  expect(unknown.links[1]?.text).toContain('日柱未定');
  expect(unknown.transits[1]?.gods[1]).toContain('资料未定');
  expect(timingEvidence([first, second], partial, 'zh-Hans').links[0]?.text).toBe('资料未定');
});

test('decades respect the historical offset, unknown minutes and both ends of a transition', () => {
  const basis = cycleBasis(first, birth.data.date, birth.data.minute, birth.offsetSeconds);
  if (typeof basis === 'string') throw new Error(basis);
  const series = decades(basis, 'forward');
  const at = (n: number) => decadeAt(series, birth.data.date, addMonths(birth.data.date, n));
  const { earliest, latest } = series[0]!;
  expect(at(earliest - 1)).toBe('outside');
  expect(at(earliest)).toBe('overlap');
  expect(at(latest + 1)).toBe(0);
  expect(at(earliest + 120)).toBe('overlap');
  expect(at(latest + 121)).toBe(1);
  expect(at(earliest + 960)).toBe('overlap');
  expect(at(latest + 961)).toBe('outside');
  expect(
    timingCycle(first, { ...birth, data: { ...birth.data, minute: null } }, 'forward', '', 'en').disabled,
  ).toBe(true);
  const edge = { ...birth, data: { ...birth.data, date: '2024-02-04', minute: 16 * 60 + 27 } };
  expect(timingCycle(first, edge, 'forward', '', 'en').disabled).toBe(true);
  expect(timingCycle(first, { ...edge, offsetSeconds: 7 * 3600 }, 'forward', '', 'en').disabled).toBe(false);
});

let host: HTMLElement;
let root: Root;
const report = vi.fn<(lines: string[]) => void>();
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  report.mockReset();
  vi.mocked(noonPillars).mockReset().mockResolvedValue(selected);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});
async function render(locale: Locale = 'en', a = birth) {
  await act(async () =>
    root.render(
      createElement(PairTiming, { charts: [first, second], births: [a, birth], locale, onReport: report }),
    ),
  );
}
async function set(selector: string, value: string, index = 0) {
  const el = host.querySelectorAll<HTMLInputElement | HTMLSelectElement>(selector)[index]!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')!.set!.call(el, value);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
async function click(selector: string) {
  await act(async () => host.querySelector<HTMLButtonElement>(selector)!.click());
}

test('each side opts in independently and fresh parent tuples cannot loop the report callback', async () => {
  await render();
  await render();
  expect(report).toHaveBeenCalledTimes(1);
  expect(report).toHaveBeenCalledWith([]);
  expect(noonPillars).not.toHaveBeenCalled();
  expect(host.querySelector('.pt-steps')).toBeNull();
  await set('.pt-direction', 'forward');
  expect(host.querySelectorAll('.pt-steps li')).toHaveLength(8);
  await set('.pt-direction', 'reverse', 1);
  expect(host.querySelectorAll('.pt-steps li')).toHaveLength(16);
  expect(host.querySelectorAll('.pt-steps b')[0]?.textContent).toBe('丁卯');
  expect(host.querySelectorAll('.pt-steps b')[8]?.textContent).toBe('乙丑');
  await set('.pt-date', '2036-01-31');
  expect(host.querySelectorAll('.pt-transit')).toHaveLength(3);
  expect(host.querySelectorAll('.pt-wedding > div')).toHaveLength(2);
  expect(report.mock.lastCall![0]).toHaveLength(10);
  const calls = report.mock.calls.length;
  await render();
  expect(report).toHaveBeenCalledTimes(calls);
  await set('.pt-unit', '1');
  await click('.pt-next');
  expect(noonPillars).toHaveBeenLastCalledWith('2036-02-29', expect.any(AbortSignal));
  await set('.pt-unit', '0');
  await click('.pt-next');
  expect(noonPillars).toHaveBeenLastCalledWith('2037-02-28', expect.any(AbortSignal));
  for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
    await render(locale);
    expect(host.querySelector('.pair-timing')?.getAttribute('lang')).toBe(locale);
    expect(report.mock.lastCall![0].join(' ')).not.toMatch(/undefined|NaN|null/);
  }
  expect(noonPillars).toHaveBeenCalledTimes(3);
  await click('.pt-clear');
  expect(host.querySelector('.pt-wedding')).toBeNull();
  expect(report.mock.lastCall![0].join(' ')).not.toContain('2037-02-28');
});

test('stale and failed requests never leak old day links into the current report', async () => {
  let resolve!: (chart: BaziResult) => void;
  vi.mocked(noonPillars)
    .mockImplementationOnce(
      () =>
        new Promise((r) => {
          resolve = r;
        }),
    )
    .mockRejectedValueOnce(new Error('offline'));
  await render('en', { ...birth, data: { ...birth.data, minute: null } });
  expect(host.querySelector<HTMLSelectElement>('.pt-direction')?.disabled).toBe(true);
  await set('.pt-date', '2024-02-09');
  expect(noonPillars).not.toHaveBeenCalled();
  await set('.pt-date', '2024-02-10');
  expect(report.mock.lastCall![0]).toEqual([]);
  expect(host.querySelector<HTMLButtonElement>('.pt-prev')?.disabled).toBe(true);
  const signal = vi.mocked(noonPillars).mock.calls[0]![1];
  await click('.pt-next');
  expect(signal.aborted).toBe(true);
  expect(host.querySelector('.pt-retry')).toBeTruthy();
  expect(report.mock.lastCall![0]).toEqual([]);
  await click('.pt-retry');
  await act(async () => resolve(chart(pillar(4, 6))));
  expect(host.querySelector('.pt-wedding')?.textContent).toContain('己未');
  expect(report.mock.lastCall![0].join(' ')).not.toContain('戊午');
  await set('.pt-date', '2100-12-31');
  expect(host.querySelector<HTMLButtonElement>('.pt-next')?.disabled).toBe(true);
});

test('a chosen direction stays on screen but never exports while a date is pending, invalid or failed', async () => {
  await render();
  await set('.pt-direction', 'forward');
  expect(report.mock.lastCall![0]).toHaveLength(6);
  await set('.pt-date', '2025-01-01');
  expect(report.mock.lastCall![0]).toHaveLength(10);
  vi.mocked(noonPillars)
    .mockImplementationOnce(() => new Promise(() => {}))
    .mockRejectedValueOnce(new Error('offline'));
  await set('.pt-date', '2025-01-02');
  expect(host.querySelector('[role=status]')).toBeTruthy();
  expect(report.mock.lastCall![0]).toEqual([]);
  await click('.pt-next');
  expect(host.querySelector('.pt-retry')).toBeTruthy();
  expect(report.mock.lastCall![0]).toEqual([]);
  expect(host.querySelectorAll('.pt-steps li')).toHaveLength(8);
  await set('.pt-date', '2000-01-01');
  expect(report.mock.lastCall![0]).toEqual([]);
  await click('.pt-clear');
  expect(report.mock.lastCall![0]).toHaveLength(6);
});

test('month previews, boundary navigation and arrow keys do not launch noon lookups', async () => {
  await render('zh-Hans');
  await set('.py-year', '2024');
  expect(host.querySelectorAll('.py-month')).toHaveLength(12);
  expect(host.querySelector<HTMLButtonElement>('.py-month[data-month="1"]')?.disabled).toBe(true);
  await click('.py-month[data-month="2"]');
  expect(host.querySelector<HTMLButtonElement>('.py-prev')?.disabled).toBe(true);
  expect(host.querySelectorAll('.py-day')).toHaveLength(20);
  const day = host.querySelector<HTMLButtonElement>('.py-day')!;
  expect(day.dataset.date).toBe('2024-02-10');
  day.focus();
  for (const [key, target] of [
    ['End', '29'],
    ['ArrowUp', '28'],
    ['Home', '10'],
    ['ArrowDown', '11'],
  ] as const) {
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    expect(document.activeElement?.getAttribute('data-date')).toBe('2024-02-' + target);
  }
  await click('.py-month[data-month="12"]');
  await click('.py-next');
  expect(host.querySelector<HTMLSelectElement>('.py-year')?.value).toBe('2025');
  expect(host.querySelector('.py-day')?.getAttribute('data-date')).toBe('2025-01-01');
  await click('.py-prev');
  expect(host.querySelector('.py-day')?.getAttribute('data-date')).toBe('2024-12-01');
  await set('.py-year', '2100');
  await click('.py-month[data-month="12"]');
  expect(host.querySelector<HTMLButtonElement>('.py-next')?.disabled).toBe(true);
  expect(noonPillars).not.toHaveBeenCalled();
  expect(report.mock.lastCall![0]).toEqual([]);
});

test('shared date, one selected lookup and a stale response do not conflict with the preview', async () => {
  const onDate = vi.fn();
  async function shared(date: string) {
    await act(async () =>
      root.render(
        createElement(PairTiming, {
          charts: [first, second],
          births: [birth, birth],
          locale: 'en',
          date,
          onDate,
          onReport: report,
        }),
      ),
    );
  }
  await shared('');
  await set('.py-year', '2028');
  await click('.py-month[data-month="2"]');
  const leap = '.py-day[data-date="2028-02-29"]';
  expect(host.querySelector(leap)?.getAttribute('aria-label')).toContain('甲申');
  await click(leap);
  expect(onDate).toHaveBeenLastCalledWith('2028-02-29');
  expect(noonPillars).not.toHaveBeenCalled();
  vi.mocked(noonPillars).mockResolvedValueOnce(chart(pillar(0, 8)));
  await shared('2028-02-29');
  expect(noonPillars).toHaveBeenCalledTimes(1);
  expect(host.querySelector<HTMLInputElement>('.pt-date')!.value).toBe('2028-02-29');
  expect(host.querySelector(leap)?.getAttribute('aria-pressed')).toBe('true');
  expect(host.querySelector('.pt-wedding')!.textContent).toContain('甲申');
  const lines = report.mock.lastCall![0];
  await click('.py-next');
  expect(report.mock.lastCall![0]).toEqual(lines);
  expect(noonPillars).toHaveBeenCalledTimes(1);
  vi.mocked(noonPillars).mockImplementation(() => new Promise(() => {}));
  await shared('2029-01-01');
  expect(host.querySelector<HTMLSelectElement>('.py-year')!.value).toBe('2029');
  expect(host.querySelector('.py-day[aria-pressed=true]')?.getAttribute('data-date')).toBe('2029-01-01');
  expect(report.mock.lastCall![0]).toEqual([]);
  await shared('2028-02-29');
  expect(host.querySelector('.pt-wedding')).toBeNull();
  expect(report.mock.lastCall![0]).toEqual([]);
  await click('.pt-clear');
  expect(onDate).toHaveBeenLastCalledWith('');
});

test('Chinese timing notes explain the exact day links and keep the date and technical references', async () => {
  const man = chart(pillar(6, 4));
  const woman = chart(pillar(1, 9));
  const noon = chart(pillar(8, 10));
  noon.pillars[0] = pillar(2, 6);
  noon.pillars[1] = pillar(6, 2);
  vi.mocked(noonPillars).mockResolvedValueOnce(noon);
  await act(async () =>
    root.render(
      createElement(PairTiming, {
        charts: [man, woman],
        births: [birth, birth],
        locale: 'zh-Hans',
        onReport: report,
      }),
    ),
  );
  await set('.pt-date', '2026-02-17');
  const notes = report.mock.lastCall![0];
  expect(notes[0]).toContain('2026-02-17 是壬戌日');
  expect(notes[1]).toBe('男方的日柱是庚辰。辰和戌在十二地支中相对（地支六冲）。');
  expect(notes[2]).toContain('女方的日柱是乙酉。酉和戌在传统上叫“相害”（地支六害）');
  expect(notes[3]).toContain('核对预算和家人的行程');
  expect(notes.join('')).toContain('流年丙午、流月庚寅、流日壬戌');
  expect(notes.join('')).toContain('男方七杀、比肩、食神，女方伤官、正官、正印');
  expect(notes.join('')).not.toMatch(/吉日|评分|宜嫁娶|忌嫁娶|2024-02-10/);
  expect(notes.length).toBeLessThanOrEqual(9);
  await set('.pt-direction', 'forward');
  await set('.pt-direction', 'reverse', 1);
  expect(report.mock.lastCall![0].join('')).toContain('男方顺排，所选月份不在这八段大运内');
  expect(report.mock.lastCall![0].join('')).toContain('女方逆排，所选月份属于乙丑运');
  expect(report.mock.lastCall![0]).toHaveLength(9);
  expect(report.mock.lastCall![0].join('')).toContain('DY-JIE-1');
  await click('.pt-clear');
  const sequences = report.mock.lastCall![0].join('');
  expect(sequences).toContain('大运每十年一段');
  expect(sequences).toContain('丁卯、戊辰、己巳');
  expect(sequences).not.toMatch(/婚期|壬戌日|十神/);
});

test('Chinese notes keep mixed links, unavailable days, no match and handover months distinct', async () => {
  const basis = cycleBasis(first, birth.data.date, birth.data.minute, birth.offsetSeconds);
  if (typeof basis === 'string') throw new Error(basis);
  const month = addMonths(birth.data.date, decades(basis, 'reverse')[0]!.earliest);
  await render('zh-Hans', { ...birth, data: { ...birth.data, minute: null } });
  await set('.pt-direction', 'reverse', 1);
  await set('.pt-date', month);
  const notes = report.mock.lastCall![0].join('');
  expect(notes).toContain('甲和己相合（天干五合），子和未在传统上叫“相害”（地支六害）');
  expect(notes).toContain('女方的日柱是乙酉。与这天对照，没查到合、冲、刑或害');
  expect(notes).toContain('男方出生时间未知');
  expect(notes).toContain('可能正逢大运交接');
  vi.mocked(noonPillars).mockResolvedValueOnce(chart({ unavailable: 'context' }));
  await click('.pt-next');
  expect(report.mock.lastCall![0].join('')).toContain('干支未定，无法对照');
  expect(report.mock.lastCall![0].join('')).not.toContain('没查到');
  const repeated = timingEvidence([second, chart({ unavailable: 'time' })], second, 'zh-Hans');
  expect(repeated.comparisons[0]).toContain('两个酉有“自刑”的说法');
  expect(repeated.comparisons[1]).toContain('女方的日柱还不能确定');
});
