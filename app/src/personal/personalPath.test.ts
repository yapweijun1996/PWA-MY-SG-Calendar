// @vitest-environment jsdom
import { act, createElement, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ChartReport } from './ChartReport';
import type { BaziResult } from './protocol';
import type { Chart } from './ziweiLayers';
import { pathLabels } from './personalPathLabels';
import { dayunLabels } from './dayunLabels';
import { reportLabels } from './reportLabels';

// Isolated display inputs with both relevant Ten Gods families.
const bazi: BaziResult = {
  pillars: [
    { stem: 0, branch: 4, element: 0, tenGod: 6, period: [2460344.852171, 2460710.09] },
    { stem: 2, branch: 2, element: 1, tenGod: 8, period: [2460344.852171, 2460374.6] },
    { stem: 4, branch: 4, element: 2, tenGod: null, period: null },
    { stem: 8, branch: 0, element: 4, tenGod: 4, period: null },
  ],
  hourBasis: 4,
};
const ziwei: Chart = {
  lunar: { year: 2024, month: 1, day: 1, leap: false },
  effectiveMonth: 1,
  hourBranch: 0,
  body: 2,
  bureau: 6,
  palaces: [2, 1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3].map((branch, index) => ({
    branch,
    stem: [2, 3, 2, 1, 0, 9, 8, 7, 6, 5, 4, 3][index]!,
  })),
  stars: [9, 8, 6, 5, 4, 1, 7, 8, 9, 10, 11, 0, 1, 5],
};
type Props = ComponentProps<typeof ChartReport>;
const defaults: Props = {
  locale: 'zh-Hans',
  bazi,
  ziwei,
  clock: '00:30',
  date: '2024-02-10',
  place: 'Sample',
  zone: 'Asia/Singapore',
  palace: 0,
  synthetic: true,
  baziPolicy: 0,
  ziweiPolicy: 0,
};
let root: Root, host: HTMLElement;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const click = (selector: string) => {
  act(() => host.querySelector<HTMLElement>(selector)!.click());
};
function open(overrides: Partial<Props> = {}) {
  act(() => root.render(createElement(ChartReport, { ...defaults, ...overrides })));
  click('.pc-report-toggle');
  expect(host.querySelector('.personal-path')).toBeNull();
  click('input[data-path]');
  return host.querySelector('.personal-path')!;
}
function select(index: number, value: string) {
  const el = host.querySelectorAll('select')[index]!;
  act(() => {
    el.value = value;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

test.each(['en', 'ms', 'zh-Hans', 'ta'] as const)(
  'path chapter in %s respects existing independent cycle choices and resets with preview',
  (locale) => {
    const l = pathLabels(locale),
      path = open({ locale });
    expect(path.querySelectorAll('.path-topic')).toHaveLength(3);
    expect(path.querySelector('button,input,select')).toBeNull();
    expect(path.textContent).toContain(l.dyGap);
    expect(path.textContent).toContain(l.dxGap);
    expect(path.querySelector('.path-stages')).toBeNull();
    expect(path.textContent).toContain(l.career.focus);
    expect(path.textContent).toContain(l.wealth.focus);
    select(0, 'forward');
    const cycles = '[data-system="bazi"] li';
    expect(path.querySelectorAll(cycles)).toHaveLength(8);
    expect(path.querySelector(cycles)!.textContent).toContain('丁卯');
    expect(path.textContent).toContain(l.dxGap);
    select(1, 'reverse');
    const spans = '[data-system="ziwei"] li';
    expect(path.querySelectorAll(spans)).toHaveLength(3);
    expect(path.querySelector(spans)!.textContent).toContain('6–15 (2029–2038)');
    select(0, 'reverse');
    expect(path.querySelector(cycles)!.textContent).toContain('乙丑');
    select(0, '');
    expect(path.querySelector(cycles)).toBeNull();
    expect(path.querySelectorAll(spans)).toHaveLength(3);
    expect(path.textContent).not.toMatch(/undefined|null|NaN/);
    click('.pc-report-toggle');
    click('.pc-report-toggle');
    expect(host.querySelector('.personal-path')).toBeNull();
  },
);

test('career and wealth use separate natal positions, and the print copy is static and opt-in', () => {
  const path = open();
  const career = path.querySelector('[data-path-topic="career"]')!,
    wealth = path.querySelector('[data-path-topic="wealth"]')!;
  expect(career.textContent).toContain('年柱 甲 七杀');
  expect(career.textContent).toContain('官禄宫 午 · 太阳');
  expect(wealth.textContent).toContain('时柱 壬 偏财');
  expect(wealth.textContent).toContain('财帛宫 戌 · 巨门');
  expect(path.textContent).not.toContain('Sample');
  vi.spyOn(window, 'print').mockImplementation(() => {});
  click('.pc-report-print');
  expect(document.querySelector('.pc-report-copy')).toBeNull();
  click('.pc-report-confirm');
  const copy = document.querySelector('.pc-report-copy .personal-path')!;
  expect(copy.textContent).toBe(path.textContent);
  expect(copy.querySelector('button,input,select')).toBeNull();
  act(() => {
    window.dispatchEvent(new Event('afterprint'));
  });
  expect(document.querySelector('.pc-report-copy')).toBeNull();
});

test('unknown time excludes the hour from wealth evidence and withholds both timelines', () => {
  const path = open({
    bazi: { pillars: [...bazi.pillars.slice(0, 3), { unavailable: 'time' }], hourBasis: null },
    clock: null,
    ziwei: undefined,
  });
  expect(path.textContent).toContain('时柱');
  expect(path.textContent).toContain(dayunLabels('zh-Hans').missing.time);
  expect(path.textContent).toContain(reportLabels('zh-Hans').needed);
  expect(path.textContent).toContain(pathLabels('zh-Hans').wealth.general);
  expect(path.textContent).toContain(pathLabels('zh-Hans').career.focus);
  expect(path.querySelector('.path-stages')).toBeNull();
});

test('unknown day suppresses relationships but leaves elapsed ages and known Zi Wei stars intact', () => {
  const path = open({
    bazi: {
      ...bazi,
      pillars: [bazi.pillars[0]!, bazi.pillars[1]!, { unavailable: 'boundary' }, bazi.pillars[3]!],
    },
  });
  expect(path.textContent).toContain('日主未定');
  expect(path.querySelectorAll('.path-source')).toHaveLength(2);
  select(0, 'forward');
  expect(path.querySelectorAll('.path-stages li')).toHaveLength(8);
  expect(path.querySelector('.path-stages')!.textContent).not.toContain(' · 七杀');
});

test('a Zi Wei-only result can show a decade summary and distinguishes an empty palace', () => {
  const path = open({
    bazi: undefined,
    ziwei: { ...ziwei, stars: ziwei.stars.map((v) => (v === 6 ? 0 : v)) },
  });
  expect(path.textContent).toContain('官禄宫 午 · 无主星');
  select(0, 'forward');
  expect(path.querySelector('[data-system="bazi"]')).toBeNull();
  expect(path.querySelectorAll('[data-system="ziwei"] li')).toHaveLength(3);
});
