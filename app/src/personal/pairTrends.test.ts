import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { test, expect, vi } from 'vitest';
import type { Locale } from '../data/repository';
import { PairTrends } from './PairTrends';
import { natalFocus } from './pairZiweiInsight';
import { pairTrends } from './pairTrendsRules';
import { trendLabels } from './pairTrendsLabels';
import { decode } from './protocol';
import { annualPalaces, type Charts } from './pairZiweiRules';

// Synthetic private ABI examples from the single-year comparison.
function chart(values: number[]) {
  const result = decode('ziwei', values);
  if (!('palaces' in result)) throw Error('unexpected synthetic chart');
  return result;
}

const pair: Charts = [
  chart([
    1990, 4, 21, 0, 4, 5, 10, 6, 4, 0, 3, 11, 2, 10, 1, 9, 0, 8, 9, 7, 8, 6, 7, 5, 6, 4, 5, 3, 4, 2, 5, 1, 2,
    1, 11, 10, 9, 6, 2, 3, 4, 5, 6, 7, 8, 0,
  ]),
  chart([
    1993, 3, 13, 1, 4, 8, 1, 3, 7, 9, 6, 8, 5, 7, 4, 6, 3, 5, 2, 4, 1, 3, 0, 2, 1, 1, 0, 0, 9, 11, 8, 10, 8,
    7, 5, 4, 3, 0, 8, 9, 10, 11, 0, 1, 2, 6,
  ]),
];

function chapter(locale: Locale = 'zh-Hans', charts = pair, start = 2026) {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(createElement(PairTrends, { charts, locale, start, print: true }));
  return host;
}

test('all three annual roles agree with the independent role selection and compare consecutive years', () => {
  const rows = pairTrends(pair, 'zh-Hans', 2026);
  expect(rows.map((row) => row.year)).toEqual([2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035]);
  expect(rows[0]?.sides[0]).toMatchObject({
    alignment: 'swapped',
    spouse: { id: 8, pair: '庚辰', stars: '贪狼' },
    career: { id: 2, pair: '丙戌', stars: '武曲' },
    home: { id: 3, branch: 9, pair: '乙酉', stars: '天同' },
    previous: { home: { branch: 8 }, spouse: { branch: 3 }, career: { branch: 9 } },
  });
  expect(rows[0]?.sides[1]).toMatchObject({
    alignment: null,
    spouse: { id: 5, stars: '武曲' },
    career: { id: 11 },
    home: { id: 0, branch: 9, pair: '辛酉', stars: '太阴' },
  });
  expect(rows[6]?.sides[0]).toMatchObject({ alignment: 'aligned' });
  const swapped = pairTrends([pair[1], pair[0]], 'zh-Hans', 2026);
  for (const [index, row] of rows.entries()) {
    expect(swapped[index]?.sides).toEqual([...row.sides].reverse());
    const projected = annualPalaces(pair, 'zh-Hans', row.year, 8);
    for (const [slot, side] of row.sides.entries()) {
      const career = projected[slot]!;
      if (!('primary' in career) || side.kind !== 'positions') throw Error('missing placement');
      // The same natal position is opposite Spouse when read from Spouse.
      expect(side.career).toEqual({ ...career.primary, offset: 6, role: '对宫', annualName: '官禄宫' });
      expect((side.career.branch - side.spouse.branch + 12) % 12).toBe(6);
      expect(side.readings.career?.application).toBe(natalFocus(pair[slot]!, 'zh-Hans', side.career.id));
      expect((side.home.branch - side.career.branch + 12) % 12).toBe(11);
      expect(side.readings.home?.application).toBe(natalFocus(pair[slot]!, 'zh-Hans', side.home.id));
      if (index > 0)
        expect(rows[index - 1]?.sides[slot]).toMatchObject({
          spouse: side.previous?.spouse,
          career: side.previous?.career,
          home: side.previous?.home,
        });
    }
  }
});

test('missing current or previous years never substitute other people or other years', () => {
  const rows = pairTrends(pair, 'en', 1992);
  expect(rows[0]?.sides[1]).toMatchObject({ reason: 'before' });
  expect(rows[1]?.sides[1]).toMatchObject({ kind: 'positions', previous: null });
  expect(pairTrends(pair, 'en', 2026.5)).toEqual([]);
  expect(chapter('en', pair, 2114).querySelectorAll('.ptr-gap[data-reason="outside"]')).toHaveLength(18);
  const partial = chapter('zh-Hans', [{ unavailable: 'time' }, pair[1]]);
  expect(partial.querySelectorAll('[data-person="0"] .ptr-gap[data-reason="time"]')).toHaveLength(10);
  expect(partial.querySelectorAll('[data-person="0"] .ptr-prompt')).toHaveLength(0);
  expect(partial.querySelectorAll('[data-person="1"] .ptr-prompt')).toHaveLength(10);
  expect(partial.textContent).not.toMatch(/undefined|null/);
});

test('interactive year changes update both people and three roles without changing the printed window', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
      await act(async () => root.render(createElement(PairTrends, { charts: pair, locale, start: 2026 })));
      expect(host.querySelectorAll('.ptr-years button')).toHaveLength(10);
      const print = chapter(locale);
      expect(print.querySelector('button,input,select')).toBeNull();
      expect(print.querySelectorAll('.ptr-row')).toHaveLength(10);
      expect(print.querySelectorAll('.ptr-row [data-role]')).toHaveLength(60);
      expect(print.querySelectorAll('.ptr-prompt')).toHaveLength(20);
      expect(print.textContent).not.toMatch(/undefined|null/);
      for (const year of [2026, 2032, 2035]) {
        await act(async () =>
          host.querySelector<HTMLButtonElement>('button[data-year="' + year + '"]')!.click(),
        );
        expect(host.querySelector('[aria-pressed="true"]')?.getAttribute('data-year')).toBe(String(year));
        const row = print.querySelector('.ptr-row[data-year="' + year + '"]')!;
        const active = host.querySelector('.ptr-focus[data-year="' + year + '"]')!;
        expect(active.querySelectorAll('.ptr-before')).toHaveLength(6);
        const text = (node: Element) => Array.from(node.querySelectorAll('.ptr-now'), (e) => e.textContent);
        expect(text(active)).toEqual(text(row));
      }
    }
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

test('ten columns select years and show both natal positions in each topic, including overlap and unknowns', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const render = async (charts: Charts, locale: Locale = 'zh-Hans') =>
    act(async () => root.render(createElement(PairTrends, { charts, locale, start: 2026 })));
  const click = async (selector: string) =>
    act(async () => host.querySelector<HTMLButtonElement>(selector)!.click());
  try {
    for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
      await render(pair, locale);
      expect(host.querySelectorAll('.ptr-chart button[data-year]')).toHaveLength(10);
      expect(host.querySelectorAll('.ptr-legend [data-symbol]')).toHaveLength(2);
      const rows = pairTrends(pair, locale, 2026);
      for (const role of ['spouse', 'career', 'home'] as const) {
        await click('.ptr-topics [data-topic="' + role + '"]');
        expect(host.querySelector('.ptr-chart')?.getAttribute('data-topic')).toBe(role);
        const points = host.querySelectorAll('.ptr-chart .ptr-point');
        expect(points).toHaveLength(20);
        for (const [n, row] of rows.entries()) {
          for (const [i, side] of row.sides.entries()) {
            if (side.kind === 'gap') throw Error('unexpected gap');
            const point = points[n * 2 + i]!;
            expect(point.getAttribute('data-palace')).toBe(String(side[role].id));
            expect(point.getAttribute('data-person')).toBe(String(i));
          }
        }
        await click('.ptr-chart [data-year="2033"]');
        expect(host.querySelector('.ptr-years [aria-pressed=true]')?.getAttribute('data-year')).toBe('2033');
        expect(host.querySelectorAll('.ptr-focus [data-active=true][data-role="' + role + '"]')).toHaveLength(
          2,
        );
        const sample = rows[7]!.sides[0]!;
        if (sample.kind === 'gap') throw Error('unexpected gap');
        expect(host.querySelector('.ptr-prompt')?.textContent).toContain(sample.readings[role]?.application);
      }
      expect(host.textContent).not.toMatch(/undefined|null/);
    }
    await render([pair[0], pair[0]]);
    expect(host.querySelectorAll('.ptr-point[data-together=true]')).toHaveLength(20);
    await render([pair[0], { unavailable: 'time' }]);
    expect(host.querySelectorAll('.ptr-point[data-palace=unknown]')).toHaveLength(10);
    expect(host.querySelectorAll('.ptr-focus .ptr-prompt')).toHaveLength(1);
    expect(host.querySelector('.ptr-chart button')?.getAttribute('aria-label')).toContain('出生时辰未知');
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

test('relationship timeline follows the same selected year and compares real adjacent topics', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const render = async (charts: Charts, start = 2026, locale: Locale = 'zh-Hans') =>
    act(async () => root.render(createElement(PairTrends, { key: start, charts, locale, start })));
  const click = async (selector: string) =>
    act(async () => host.querySelector<HTMLButtonElement>(selector)!.click());
  const text = (selector: string) => host.querySelector(selector)?.textContent;
  try {
    await render(pair);
    expect(text('.ptr-rail [data-year="2026"] [data-slot="0"]')).toContain('田宅宫 → 官禄宫');
    expect(text('.ptr-rail [data-year="2026"] [data-slot="1"]')).toContain('迁移宫 → 疾厄宫');
    expect(text('.ptr-talk [data-slot="0"]')).toContain('2025 田宅宫 → 2026 官禄宫');
    expect(text('.ptr-talk [data-slot="1"]')).toContain('武曲看实际投入');
    expect(text('.ptr-talk [data-slot="0"] .ptr-action')).toContain('贪狼重尝试和往来');
    expect(text('.ptr-talk [data-slot="0"] .ptr-was')).toContain('太阴重细处的照料');
    expect(text('.ptr-timeline')).not.toMatch(/[？?]|晚饭/);
    expect(host.querySelector('.ptr-joint[data-match=false]')).not.toBeNull();
    expect(host.querySelector('.ptr-steps [data-step="-1"]:disabled')).not.toBeNull();
    for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
      await render(pair, 2026, locale);
      expect(host.querySelectorAll('.ptr-timeline button[data-year]')).toHaveLength(10);
      await click('.ptr-timeline [data-year="2035"]');
      expect(host.querySelector('.ptr-steps [data-step="1"]:disabled')).not.toBeNull();
      expect(host.querySelector('.ptr-focus[data-year="2035"]')).not.toBeNull();
      expect(host.querySelector('.ptr-years [data-year="2035"][aria-pressed=true]')).not.toBeNull();
      const before = text('.ptr-talk .ptr-action');
      await click('.ptr-steps [data-step="-1"]');
      expect(host.querySelector('.ptr-chart [data-year="2034"][aria-current=true]')).not.toBeNull();
      expect(text('.ptr-talk .ptr-action')).not.toEqual(before);
      await click('.ptr-chart [data-year="2026"]');
      expect(host.querySelector('.ptr-talk[data-year="2026"]')).not.toBeNull();
      await click('.ptr-steps [data-step="1"]');
      expect(host.querySelector('.ptr-rail [data-year="2027"][aria-current=true]')).not.toBeNull();
      await click('.ptr-topics [data-topic=home]');
      expect(host.querySelector('.ptr-timeline')).toBeNull();
      await click('.ptr-topics [data-topic=spouse]');
      expect(host.querySelectorAll('.ptr-talk[data-year="2027"] .ptr-action')).toHaveLength(2);
      expect(text('.ptr-timeline')).not.toMatch(/undefined|null/);
      expect(chapter(locale).querySelector('.ptr-timeline')).toBeNull();
    }
    await render([pair[0], pair[0]]);
    expect(host.querySelector('.ptr-joint[data-match=true]')).not.toBeNull();
    expect(text('.ptr-joint')).toContain('同见主星');
    await render([{ unavailable: 'time' }, pair[1]], 1993);
    expect(host.querySelector('.ptr-talk [data-slot="0"] [data-reason=time]')).not.toBeNull();
    expect(host.querySelectorAll('.ptr-action')).toHaveLength(1);
    expect(host.querySelector('.ptr-joint')).toBeNull();
    expect(text('.ptr-talk [data-slot="1"]')).toContain(trendLabels('zh-Hans').missing);
    expect(text('.ptr-talk')).not.toContain('→');
    await render(pair, 2115);
    expect(host.querySelectorAll('.ptr-talk [data-reason=outside]')).toHaveLength(2);
    expect(host.querySelector('.ptr-action,.ptr-joint')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

test('selected-year Spouse and Career use distinct natal seats and never annualise Si Hua', () => {
  const rows = pairTrends(pair, 'zh-Hans', 2026);
  const first = rows[0]!.sides[0]!;
  const later = rows[6]!.sides[0]!;
  if (first.kind === 'gap' || later.kind === 'gap') throw Error('missing annual entries');
  expect(first.readings.career?.marks).toBe('生年 · 武曲化权');
  expect(first.readings.spouse?.marks).toBeNull();
  expect(later.readings.spouse).toEqual(first.readings.career);
  expect(later.previous?.readings.spouse?.marks).toBe('生年 · 天同化忌');
  expect(first.readings.home?.meaning).toContain('天同看相处是否自在');
  expect(first.readings.home?.application).toContain('晚辈');
  expect(chapter().textContent).not.toMatch(/[？?]|晚饭|流年四化/);
});
