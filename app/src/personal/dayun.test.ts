// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import { Dayun } from './Dayun';
import { cycleBasis, decades, visibleRelations } from './dayunCycles';
import type { BaziResult } from './protocol';
import type { Locale } from '../data/repository';

// Synthetic Z1 with term instants from tests/fixtures/solar-terms-jpl-1900-2100.csv.
// These intentionally exercise reference boundaries independently of the Rust approximations.
function chart(): BaziResult {
  return {
    pillars: [
      { stem: 0, branch: 4, element: 0, tenGod: 0, period: [2460344.852171, 2460710.090604] },
      { stem: 2, branch: 2, element: 1, tenGod: 2, period: [2460344.852171, 2460374.599145] },
      { stem: 0, branch: 4, element: 0, tenGod: null, period: null },
      { stem: 0, branch: 0, element: 0, tenGod: 0, period: null },
    ],
    hourBasis: 0,
  };
}

const date = '2024-02-10';

test('uses exact civil instant, adjacent jie and month pillar in each direction', () => {
  const basis = cycleBasis(chart(), date, 30);
  if (typeof basis === 'string') throw new Error(basis);
  expect(basis.birth).toBe(2460350.1875);
  const forward = decades(basis, 'forward'),
    reverse = decades(basis, 'reverse');
  expect(forward.map((c) => c.name)).toEqual([
    '丁卯',
    '戊辰',
    '己巳',
    '庚午',
    '辛未',
    '壬申',
    '癸酉',
    '甲戌',
  ]);
  expect(reverse.map((c) => c.name)).toEqual([
    '乙丑',
    '甲子',
    '癸亥',
    '壬戌',
    '辛酉',
    '庚申',
    '己未',
    '戊午',
  ]);
  expect(forward.map((c) => c.earliest)).toEqual([98, 218, 338, 458, 578, 698, 818, 938]);
  expect(reverse[0]).toMatchObject({ earliest: 21, latest: 21 });
});

test('an interval crossing a rounding boundary preserves both estimates, including year carry', () => {
  const b = cycleBasis(chart(), date, 30);
  if (typeof b === 'string') throw new Error(b);
  b.month.period = [b.birth - 11.5 / 4, b.birth + 107.5 / 4];
  expect(decades(b, 'reverse')[0]).toMatchObject({ earliest: 11, latest: 12 });
  expect(decades(b, 'forward')[0]).toMatchObject({ earliest: 107, latest: 108 });
  expect(decades(b, 'forward')[7]).toMatchObject({ earliest: 947, latest: 948 });
});

test('withholds inconsistent context and overlapping terms on either side', () => {
  const c = chart();
  expect(cycleBasis(c, date, null)).toBe('time');
  expect(cycleBasis(c, '2024-02-30', 30)).toBe('context');
  expect(cycleBasis(c, date, 1440)).toBe('context');
  expect(cycleBasis(c, '2024-06-01', 30)).toBe('context');
  expect(cycleBasis(c, '2024-02-04', 16 * 60 + 28)).toBe('boundary');
  expect(cycleBasis(c, '2024-03-05', 10 * 60 + 10)).toBe('boundary');
  c.pillars[1] = { unavailable: 'boundary' };
  expect(cycleBasis(c, date, 30)).toBe('boundary');
  expect(visibleRelations(c)?.rows.map((r) => r.index)).toEqual([0, 3]);
  c.pillars[2] = { unavailable: 'time' };
  expect(visibleRelations(c)).toBeNull();
});

test('direction and reading need separate choices, persist across locales and reset on replacement', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const c = chart();
  const render = (locale: Locale, result = c, minute: number | null = 30) =>
    act(async () => {
      root.render(createElement(Dayun, { locale, result, date, minute }));
    });
  const click = (selector: string) =>
    act(async () => host.querySelector<HTMLButtonElement>(selector)!.click());
  try {
    await render('zh-Hans');
    expect(host.querySelector('[aria-pressed=true], .dy-track, .dy-reading')).toBeNull();
    await click('.dy-directions button:first-child');
    expect(host.querySelectorAll('.dy-track li')).toHaveLength(8);
    expect(host.querySelector('.dy-track li')?.textContent).toContain('丁卯8岁2个月');
    expect(host.querySelector('.dy-reading')).toBeNull();
    await click('.dy-reading-toggle');
    expect(host.querySelector('.dy-reading')?.textContent).toContain('食神');
    await click('.dy-directions button:last-child');
    expect(host.querySelector('.dy-track li')?.textContent).toContain('乙丑1岁9个月');
    for (const locale of ['en', 'ms', 'ta'] as const) {
      await render(locale);
      expect(host.querySelectorAll('.dy-reading dt')).toHaveLength(3);
      expect(host.querySelector('.dy-track li')?.textContent).toContain('乙丑');
      expect(host.textContent).not.toContain('undefined');
    }
    await click('.dy-reading-toggle');
    expect(host.querySelector('.dy-reading')).toBeNull();
    await click('.dy-reading-toggle');
    await render('zh-Hans', chart());
    expect(host.querySelector('[aria-pressed=true], .dy-track, .dy-reading')).toBeNull();
    const partial = chart();
    partial.pillars[2] = { unavailable: 'time' };
    await render('zh-Hans', partial, null);
    expect(host.querySelector('button')).toBeNull();
    expect(host.textContent).toContain('出生时间未知');
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
