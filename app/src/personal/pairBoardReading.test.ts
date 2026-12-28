import { expect, test } from 'vitest';
import { locales } from '../data/repository';
import { branches, stems } from './common';
import { pairBoardReading } from './pairBoardReading';
import { comparePillars } from './pairRules';
import type { Pillar } from './protocol';

function resolve(code: string): Pillar {
  if (code === '—') return { unavailable: 'time' };
  const stem = stems.indexOf(code[0]!);
  return {
    stem,
    branch: branches.indexOf(code[1]!),
    element: Math.floor(stem / 2),
    tenGod: null,
    period: null,
  };
}

function board(left: string[], right: string[]) {
  const pillars: [string[], string[]] = [left, right];
  const grid = left.map((a) => right.map((b) => comparePillars(resolve(a), resolve(b))));
  return { pillars, grid };
}

const day = { row: 2, col: 2 };
const hour = { row: 3, col: 3 };
const bond = board(['庚午', '辛巳', '庚辰', '辛巳'], ['癸酉', '丙辰', '乙酉', '甲申']);
const clash = board(['壬申', '丙午', '乙丑', '辛巳'], ['甲戌', '乙亥', '己未', '壬申']);

test.each(locales)(
  'a shared hour pairing gets a different interpretation when the day changes in %s',
  (locale) => {
    const a = pairBoardReading(locale, hour, bond)!;
    const b = pairBoardReading(locale, hour, clash)!;
    expect(a.headline).toBe(b.headline);
    expect(a.comparison).toMatch(/庚.*乙.*辰.*酉/u);
    expect(b.comparison).toMatch(/丑.*未/u);
    expect(a.explanation).not.toBe(b.explanation);
    for (const chart of [bond, clash]) {
      for (let row = 0; row < 4; row++)
        for (let col = 0; col < 4; col++) {
          const reading = pairBoardReading(locale, { row, col }, chart)!;
          expect(reading.headline).toBeTruthy();
          expect(reading.explanation).toBeTruthy();
          expect(Object.values(reading).join(' ')).not.toMatch(
            /undefined|\bNaN\b|%|婚礼|预算|wedding|budget/iu,
          );
        }
    }
  },
);

test('changing the second position changes interpretation with the same selected day', () => {
  const a = pairBoardReading('zh-Hans', day, bond)!;
  const b = pairBoardReading('zh-Hans', day, board(bond.pillars[0], ['癸酉', '丙辰', '乙酉', '—']))!;
  expect(a.headline).toBe(b.headline);
  expect(a.comparison).toMatch(/巳.*申/u);
  expect(b.comparison).toMatch(/辛.*丙/u);
  expect(b.comparison).not.toContain('长远计划');
  expect(a.explanation).not.toBe(b.explanation);
});

test('repeated evidence is identified, missing and stale comparisons are never inferred', () => {
  const data = board(['—', '—', '乙丑', '乙丑'], ['—', '—', '己未', '己未']);
  expect(pairBoardReading('zh-Hans', day, data)!.explanation).toContain('不能算成两次');
  expect(pairBoardReading('zh-Hans', { row: 1, col: 1 }, data)).toBeNull();
  data.grid[3]![3] = [];
  expect(pairBoardReading('zh-Hans', hour, data)).toBeNull();
  expect(pairBoardReading('zh-Hans', day, data)!.comparison).toBe('');
});

test('a neutral year cannot inherit a match or clash from the day', () => {
  const year = { row: 0, col: 0 };
  const a = pairBoardReading('zh-Hans', year, bond)!;
  const b = pairBoardReading('zh-Hans', year, clash)!;
  expect(a.explanation).toContain('不能说明两家习惯相同');
  expect(b.explanation).toContain('不能把出生日的差异归因于家庭');
});
