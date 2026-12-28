import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { test, expect, vi } from 'vitest';
import { pairFocus, natalFocus } from './pairZiweiInsight';
import { PairZiwei, pairZiweiLines } from './PairZiwei';
import { annualPalaces, compareZiwei, pairYearRanges, type Charts } from './pairZiweiRules';
import { decode, type ZiweiResult } from './protocol';
import type { Locale } from '../data/repository';

// Built-in synthetic pair in private ABI 2. A second policy applies to the leap-month example.
function chart(row: number[]) {
  const result = decode('ziwei', row);
  if (!('palaces' in result)) throw Error('invalid synthetic fixture');
  return result;
}
const man = chart([
  1990, 4, 21, 0, 4, 5, 10, 6, 4, 0, 3, 11, 2, 10, 1, 9, 0, 8, 9, 7, 8, 6, 7, 5, 6, 4, 5, 3, 4, 2, 5, 1, 2, 1,
  11, 10, 9, 6, 2, 3, 4, 5, 6, 7, 8, 0,
]);
const woman = chart([
  1993, 3, 13, 1, 4, 8, 1, 3, 7, 9, 6, 8, 5, 7, 4, 6, 3, 5, 2, 4, 1, 3, 0, 2, 1, 1, 0, 0, 9, 11, 8, 10, 8, 7,
  5, 4, 3, 0, 8, 9, 10, 11, 0, 1, 2, 6,
]);
const kept = chart([
  1993, 3, 13, 1, 3, 8, 0, 3, 6, 8, 5, 7, 4, 6, 3, 5, 2, 4, 1, 3, 0, 2, 1, 1, 0, 0, 9, 11, 8, 10, 7, 9, 8, 7,
  5, 4, 3, 0, 8, 9, 10, 11, 0, 1, 2, 6,
]);
const pair: Charts = [man, woman];

test('Life and Spouse use separate natal rings, with stable positions and star IDs on swapping', () => {
  const life = compareZiwei(pair, 'zh-Hans', 0);
  expect(life.sides[0]).toMatchObject({ primary: { pair: '戊子', stars: '破军' } });
  expect(life.sides[1]).toMatchObject({ primary: { pair: '辛酉', stars: '太阴' } });
  const spouse = compareZiwei(pair, 'zh-Hans', 2);
  expect(spouse.sides[0]).toMatchObject({ primary: { pair: '丙戌', stars: '武曲', body: true } });
  expect(spouse.sides[1]).toMatchObject({ primary: { pair: '己未', stars: '天机' } });
  expect(compareZiwei([man, kept], 'zh-Hans', 2).sides[1]).toMatchObject({
    primary: { pair: '戊午', stars: '破军' },
  });
  for (let i = 0; i < 12; i++) {
    const { sides, shared } = compareZiwei(pair, 'en', i);
    const swapped = compareZiwei([woman, man], 'en', i);
    expect(swapped.sides).toEqual([sides[1], sides[0]]);
    expect(swapped.shared).toEqual(shared);
    for (const side of sides) {
      if ('reason' in side) throw Error('unexpected gap');
      expect(side.rows.map((r) => r.offset)).toEqual([0, 4, 8, 6]);
      expect(side.rows.map((r) => r.id)).toEqual([i, (i + 8) % 12, (i + 4) % 12, (i + 6) % 12]);
    }
  }
  expect(compareZiwei([woman, woman], 'ta', 0).shared).toEqual([7]);
  expect(compareZiwei([woman, woman], 'ta', 1).shared).toEqual([0, 6]);
});

test('the PDF excerpt keeps the two key palaces, leap policy result and all four independent gaps', () => {
  const lines = pairZiweiLines(pair, 'zh-Hans');
  expect(lines).toHaveLength(8);
  expect(lines[0]).toContain('怎么做决定');
  expect(lines[0]).toContain('男方破军看变通，女方太阴看长期投入');
  expect(lines[1]).toContain('男方的命宫在戊子，主星是破军');
  expect(lines[1]).toContain('官禄宫 庚辰、财帛宫 甲申、迁移宫 壬午');
  expect(lines[2]).toContain('女方的命宫在辛酉，主星是太阴');
  expect(lines[3]).toContain('两个人怎么相处');
  expect(lines[3]).toContain('男方武曲看长期投入，女方天机看变通');
  expect(lines[4]).toContain('男方的夫妻宫在丙戌，主星是武曲');
  expect(lines[5]).toContain('女方的夫妻宫在己未，主星是天机');
  expect(lines[6]).toContain('三方四正');
  expect(lines[6]).toContain('4 格和 8 格是三合，6 格是对宫');
  expect(lines[7]).toContain('不预测结果');
  expect(pairZiweiLines([man, kept], 'zh-Hans')[5]).toContain('戊午，主星是破军');
  for (const unavailable of ['time', 'lunar', 'rollover', 'context'] as const) {
    const gap: ZiweiResult = { unavailable };
    for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
      const view = compareZiwei([gap, woman], locale, 2);
      expect(view.shared).toBeNull();
      expect(view.sides[0]).toMatchObject({ reason: unavailable });
      const excerpt = pairZiweiLines([gap, woman], locale);
      expect(excerpt.join(' ')).not.toMatch(/undefined|null/);
      expect(excerpt.join(' ')).toContain('己未');
      expect(pairZiweiLines([gap, gap], locale)).toHaveLength(6);
    }
  }
  expect(compareZiwei([{ ...man, palaces: man.palaces.slice(1) }, woman], 'en', 2).shared).toBeNull();
});

test('interactive comparison preserves palace selection across translations and distinguishes an empty palace from missing data', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const render = async (locale: Locale, charts: Charts = pair) =>
    act(async () => root.render(createElement(PairZiwei, { locale, charts })));
  const click = async (selector: string) =>
    act(async () => host.querySelector<HTMLElement>(selector)!.click());
  try {
    await render('zh-Hans');
    expect(host.querySelectorAll('.pair-zw-picker button')).toHaveLength(12);
    expect(host.querySelectorAll('.pair-zw-key')).toHaveLength(4);
    expect(host.querySelector('.pair-zw-method')?.textContent).toContain('闰3 / 13');
    expect(host.querySelector('.pair-zw-readings')?.textContent).toContain('破军重拆旧重整');
    await click('[data-palace="2"]');
    expect(host.querySelector('.pair-zw-readings')?.textContent).toContain('武曲看实际投入');
    expect(host.querySelector('.pair-zw-readings')?.textContent).toContain('天机重应变');
    expect(host.querySelector('.pair-zw-readings')?.textContent).toContain('贪狼重尝试');
    expect(host.querySelector('.pair-zw-conclusion')?.textContent).toContain('改计划也要重算各自能给的时间');
    expect(host.querySelector('[data-offset="0"] [data-person="0"]')?.textContent).toContain('武曲');
    expect(host.querySelector('[data-offset="0"] [data-person="1"]')?.textContent).toContain('天机');
    for (const locale of ['en', 'ms', 'ta', 'zh-Hans'] as const) {
      await render(locale);
      expect(host.querySelector('.pair-zw-picker [aria-pressed=true]')?.getAttribute('data-palace')).toBe(
        '2',
      );
      expect(host.querySelectorAll('.pair-zw-related [data-offset]')).toHaveLength(4);
      expect(host.textContent).not.toMatch(/undefined|null/);
    }
    await click('[data-palace="1"]');
    await render('zh-Hans', [man, { unavailable: 'time' }]);
    expect(host.querySelector('.pair-zw-missing')?.textContent).toContain('时辰未知');
    expect(host.querySelector('.pair-zw-conclusion')).toBeNull();
    expect(host.querySelectorAll('.pair-zw-readings > div')).toHaveLength(1);
    expect(host.querySelector('.pair-zw-intro')?.textContent).not.toContain('没有共同主星');
    // Z1 from the independent single-chart example has no major star in Life.
    const z1 = chart([
      2024, 1, 1, 0, 1, 0, 2, 6, 2, 2, 3, 1, 2, 0, 1, 11, 0, 10, 9, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 9,
      8, 6, 5, 4, 1, 7, 8, 9, 10, 11, 0, 1, 5,
    ]);
    await render('zh-Hans', [z1, { unavailable: 'time' }]);
    await click('[data-palace="0"]');
    expect(host.querySelector('[data-offset="0"] [data-person="0"]')?.textContent).toContain('无主星');
    expect(host.querySelector('.pair-zw-readings')?.textContent).toContain('不能当作本宫主星');
    expect(host.querySelector('[data-offset="0"] [data-person="1"]')?.textContent).toContain('宫位未定');
    await render('zh-Hans', [{ unavailable: 'time' }, { unavailable: 'rollover' }]);
    expect(host.querySelectorAll('.pair-zw-missing')).toHaveLength(2);
    expect(host.querySelector('.pair-zw-picker')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

test('annual roles move to the year branch and retain each natal ring’s own stars, trines and opposite', () => {
  const annual = annualPalaces(pair, 'zh-Hans', 2026, 2);
  expect(annual[0]).toMatchObject({
    life: 6,
    age: 37,
    cycle: '丙午',
    primary: { id: 8, name: '官禄宫', pair: '庚辰', stars: '贪狼' },
  });
  expect(annual[1]).toMatchObject({
    life: 6,
    age: 34,
    primary: { id: 5, name: '疾厄宫', pair: '丙辰', stars: '武曲' },
  });
  for (let role = 0; role < 12; role++) {
    const sides = annualPalaces(pair, 'en', 2026, role);
    expect(annualPalaces([woman, man], 'en', 2026, role)).toEqual([...sides].reverse());
    for (const side of sides) {
      if ('reason' in side) throw Error('unexpected gap');
      expect(side.rows.map((row) => row.branch)).toEqual(
        [0, 4, 8, 6].map((delta) => (6 - role + delta + 12) % 12),
      );
    }
  }
  expect(pairZiweiLines(pair, 'zh-Hans', null)).toEqual(pairZiweiLines(pair, 'zh-Hans'));
  const lines = pairZiweiLines(pair, 'zh-Hans', 2026);
  expect(lines).toHaveLength(11);
  expect(lines[8]).toContain('农历 2026 年的流年夫妻宫');
  expect(lines[8]).toContain('同一格');
  expect(lines.slice(-2)).toEqual([
    '男方 · 官禄宫（庚辰，贪狼）。工作改流程时，不妨先分清哪些成果仍要照常交付。',
    '女方 · 疾厄宫（丙辰，武曲）。只看日常负荷，固定能留出的空当比偶尔的清闲更能说明节奏。',
  ]);
});

test('annual interpretations follow the twelve natal positions and omit unavailable placements', () => {
  const contrasts = new Set<string>();
  for (let y = 2020; y < 2032; y++) {
    const lines = pairZiweiLines(pair, 'zh-Hans', y);
    expect(lines.every((line) => line.length <= 48)).toBe(true);
    expect(lines.join('')).not.toMatch(/undefined|null|主星是无主星/);
    const male = lines[9]!;
    expect(male).toMatch(/。.+。$/);
    expect(lines.join('')).not.toMatch(/[？?]|晚饭/);
    contrasts.add(male.split('。')[1]!);
    expect(pairZiweiLines([woman, man], 'zh-Hans', y)[10]).toBe(male.replace('男方', '女方'));
  }
  expect(contrasts.size).toBe(12);
  expect(pairZiweiLines(pair, 'zh-Hans', 1991).at(-1)).toContain('还没出生');
  expect(pairZiweiLines(pair, 'zh-Hans', 2115).at(-1)).toContain('超出了');
  for (const locale of ['en', 'ms', 'ta'] as const) {
    const lines = pairZiweiLines(pair, locale, 2026);
    expect(lines).toHaveLength(11);
    expect(lines[9]).toContain('庚辰');
    expect(lines[10]).toContain('丙辰');
    expect(lines.join('')).not.toMatch(/落在本命|流年夫妻宫|一起看/);
  }
});

test('each annual interval has its own birth year, upper bound, invalid and missing states', () => {
  expect(pairYearRanges(pair).ranges).toEqual([
    { start: 1990, end: 2114 },
    { start: 1993, end: 2114 },
  ]);
  const later = { ...woman, lunar: { ...woman.lunar, year: 2100 } };
  const early = { ...man, lunar: { ...man.lunar, year: 1900 } };
  expect(pairYearRanges([early, later]).choices).not.toContain(2050);
  expect(annualPalaces(pair, 'en', 1991, 2)).toMatchObject([{ age: 2 }, { reason: 'before' }]);
  expect(annualPalaces(pair, 'en', 2114, 2)).toMatchObject([{ age: 125 }, { age: 122 }]);
  expect(annualPalaces(pair, 'en', 2115, 2)).toMatchObject([{ reason: 'outside' }, { reason: 'outside' }]);
  expect(annualPalaces(pair, 'en', 2026.1, 2)).toMatchObject([{ reason: 'invalid' }, { reason: 'invalid' }]);
  const gap: Charts = [man, { unavailable: 'time' }];
  expect(annualPalaces(gap, 'en', 2026, 2)).toMatchObject([{ age: 37 }, { reason: 'time' }]);
  expect(pairZiweiLines(gap, 'zh-Hans', 2026).at(-1)).toContain('时辰未知');
});

test('annual comparison can be controlled or local, links to Spouse, and preserves selections across languages', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const onYear = vi.fn();
  const render = async (locale: Locale, year?: number | null) =>
    act(async () => root.render(createElement(PairZiwei, { charts: pair, locale, year, onYear })));
  const change = async (value: string) =>
    act(async () => {
      const pick = host.querySelector<HTMLSelectElement>('.pair-zw-year select')!;
      pick.value = value;
      pick.dispatchEvent(new Event('change', { bubbles: true }));
    });
  const click = async (selector: string) =>
    act(async () => host.querySelector<HTMLElement>(selector)!.click());
  try {
    await render('zh-Hans');
    expect(host.querySelector('.pair-zw-annual')).toBeNull();
    await change('2026');
    expect(host.querySelector('[data-palace="2"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('.pair-zw-annual [data-person="1"]')?.textContent).toContain('武曲');
    await click('[data-palace="0"]');
    expect(
      host.querySelector('[data-offset="0"] [data-person="0"] [data-layer="annual"]')?.textContent,
    ).toContain('午');
    for (const locale of ['en', 'ms', 'ta', 'zh-Hans'] as const) {
      await render(locale);
      expect(host.querySelector('.pair-zw-annual')?.getAttribute('data-year')).toBe('2026');
      expect(host.querySelectorAll('.pair-zw-related [data-layer="annual"]')).toHaveLength(8);
      expect(host.textContent).not.toMatch(/undefined|null/);
    }
    await click('.pair-zw-spouse');
    expect(document.activeElement).toBe(host.querySelector('.pair-zw-intro h3'));
    expect(
      host.querySelector('[data-offset="0"] [data-person="0"] [data-layer="annual"]')?.textContent,
    ).toContain('贪狼');
    await click('.pair-zw-year-clear');
    expect(host.querySelector('.pair-zw-annual')).toBeNull();
    expect(onYear).toHaveBeenLastCalledWith(null);
    await render('en', 1991);
    expect(host.querySelectorAll('.pair-zw-annual-gap[data-reason="before"]')).toHaveLength(1);
    await change('2026');
    expect(onYear).toHaveBeenLastCalledWith(2026);
    expect(host.querySelector('.pair-zw-annual')?.getAttribute('data-year')).toBe('1991');
    await render('en', 2115);
    expect(host.querySelectorAll('.pair-zw-annual-gap[data-reason="outside"]')).toHaveLength(2);
    await render('en', null);
    expect(host.querySelector('.pair-zw-annual')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

test('matching stars with different companions are distinct from matching all stars or only an emphasis', () => {
  expect(pairFocus([woman, woman], 'zh-Hans', 1)).toContain('两盘同见紫微、天府');
  const shifted = { ...man, palaces: man.palaces.slice(8).concat(man.palaces.slice(0, 8)) };
  expect(pairFocus([man, shifted], 'zh-Hans', 0)).toContain('主星不同');
  const single = { ...woman, stars: woman.stars.map((b, i) => (i === 6 ? 9 : b)) };
  expect(pairFocus([woman, single], 'zh-Hans', 1)).toContain('同有紫微');
  expect(pairFocus([woman, { unavailable: 'time' }], 'zh-Hans', 1)).toBeNull();
  expect(natalFocus(woman, 'zh-Hans', 1)).not.toEqual(natalFocus(single, 'zh-Hans', 1));
});
