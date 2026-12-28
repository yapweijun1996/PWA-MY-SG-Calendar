import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { natalFocus } from './pairZiweiInsight';
import { PairDecade } from './PairDecade';
import { decode } from './protocol';
import { annualPalaces, type Charts } from './pairZiweiRules';
import type { Locale } from '../data/repository';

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

let root: Root;
let host: HTMLDivElement;
const onYear = vi.fn();
const find = (selector: string) => host.querySelector<HTMLElement>(selector);
const all = (selector: string) => Array.from(host.querySelectorAll<HTMLElement>(selector));
const render = async ({
  charts = pair,
  start = 2026,
  locale = 'zh-Hans' as Locale,
  year = 2026 as number | null,
  print = false,
} = {}) =>
  act(async () => root.render(createElement(PairDecade, { charts, start, locale, year, onYear, print })));

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  onYear.mockReset();
  vi.unstubAllGlobals();
});

test('ten inclusive lunar labels and controlled selection keep the window anchored', async () => {
  await render();
  expect(all('button[data-year]').map((el) => Number(el.dataset.year))).toEqual([
    2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035,
  ]);
  const first = find('[data-year="2026"]')!;
  expect(first.textContent).toContain('丙午');
  expect(first.textContent).toContain('官禄宫 庚辰 贪狼');
  expect(first.textContent).toContain('疾厄宫 丙辰 武曲');
  expect(first.textContent).toContain('工作改流程时');
  expect(first.textContent).toContain('只看日常负荷');
  expect(find('[data-year="2032"] [data-person="0"] .pair-decade-hua')?.textContent).toContain(
    '生年 · 武曲化权',
  );
  expect(find('[data-year="2031"] [data-person="1"] .pair-decade-hua')?.textContent).toContain(
    '生年 · 太阴化科',
  );
  await act(async () => find('[data-year="2035"]')!.click());
  expect(onYear).toHaveBeenCalledWith(2035);
  expect(first.getAttribute('aria-pressed')).toBe('true');
  await render({ year: 2035 });
  expect(find('[aria-pressed="true"]')?.dataset.year).toBe('2035');
  expect(find('[data-year="2026"]')).toBeTruthy();
  await render({ year: null });
  expect(find('[aria-pressed="true"]')).toBeNull();
});

test('each locale keeps the same year, palace, star and reading in the static print rows', async () => {
  for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
    await render({ locale });
    expect(all('.pair-decade-prompt')).toHaveLength(20);
    const content = all('[data-year]').map((row) => row.textContent);
    for (const row of all('[data-year]')) {
      const annual = annualPalaces(pair, locale, Number(row.dataset.year), 2);
      annual.forEach((side, i) => {
        if (!('primary' in side)) throw Error('expected synthetic placement');
        const cell = row.querySelectorAll('[data-person]')[i]!;
        expect(cell.textContent).toContain(side.primary.name);
        expect(cell.textContent).toContain(side.primary.pair);
        expect(cell.textContent).toContain(side.primary.stars);
        expect(cell.querySelector('.pair-decade-prompt')?.textContent).toBe(
          natalFocus(pair[i]!, locale, side.primary.id),
        );
        expect(cell.textContent).not.toMatch(/[?？]/);
      });
    }
    expect(host.textContent).not.toMatch(/undefined|null/);
    await render({ locale, print: true });
    expect(all('.pair-decade.is-print [data-year]').map((row) => row.textContent)).toEqual(content);
    expect(find('button,select,a,[tabindex]')).toBeNull();
    expect(find('[data-selected="true"]')?.dataset.year).toBe('2026');
  }
});

test('gaps never receive a reading, score or fallback placement, and partial years remain accessible', async () => {
  await render({ start: 1990 });
  expect(all('[data-person="1"] [data-reason="before"]')).toHaveLength(3);
  expect(find('[data-year="1990"]')?.hasAttribute('disabled')).toBe(false);
  for (const unavailable of ['time', 'lunar', 'rollover', 'context'] as const) {
    await render({ charts: [{ unavailable }, pair[1]] });
    expect(all('[data-reason="' + unavailable + '"]')).toHaveLength(10);
    expect(all('[data-person="0"] .pair-decade-prompt')).toHaveLength(0);
    expect(all('[data-person="1"] .pair-decade-prompt')).toHaveLength(10);
  }
  await render({ start: 2114, year: 2115 });
  expect(all('[data-reason="outside"]')).toHaveLength(18);
  expect(all('button:disabled')).toHaveLength(9);
  await act(async () => find('[data-year="2115"]')!.click());
  expect(onYear).not.toHaveBeenCalled();
  await render({ start: 2026.5 });
  expect(find('[data-year]')).toBeNull();
  expect(find('[role=status]')?.textContent).toContain('农历年份未定');
});

test('the same annual seat changes meaning with its own natal stars and fixed birth-year markers', async () => {
  const man = pair[0];
  if (!('stars' in man)) throw Error('missing chart');
  const changed = { ...man, stars: [...man.stars] };
  // Hold palace positions fixed and exchange two single stars to isolate their effect.
  [changed.stars[2], changed.stars[8]] = [changed.stars[8]!, changed.stars[2]!];
  await render({ charts: [man, changed] });
  const cells = all('[data-year="2026"] .pair-decade-person');
  expect(cells[0]?.textContent).toContain('官禄宫 庚辰 贪狼');
  expect(cells[1]?.textContent).toContain('官禄宫 庚辰 太阳');
  expect(cells[1]?.textContent).toContain('生年 · 太阳化禄');
  expect(cells[1]?.textContent).toContain('调整人手和进度');
  expect(cells[0]?.textContent).not.toContain('调整人手和进度');
  const expected = cells.map((cell) => cell.querySelector('.pair-decade-prompt')?.textContent).reverse();
  await render({ charts: [changed, man] });
  expect(all('[data-year="2026"] .pair-decade-prompt').map((x) => x.textContent)).toEqual(expected);
});

test('leap-dependent natal marks remain unresolved and never migrate to a fallback seat', async () => {
  const person = pair[1];
  if (!('lunar' in person)) throw Error('missing chart');
  const leap = { ...person, lunar: { ...person.lunar, year: 1988 } };
  await render({ charts: [pair[0], leap] });
  expect(find('.pair-decade-unresolved')?.textContent).toContain('女方 · 闰月右弼位置未定');
  expect(host.textContent).not.toContain('右弼化科');
  expect(find('[data-person="1"] .pair-decade-hua')).toBeTruthy();
  await render({ charts: [pair[0], leap], start: 2116 });
  expect(find('.pair-decade-unresolved,.pair-decade-hua,.pair-decade-prompt')).toBeNull();
});
