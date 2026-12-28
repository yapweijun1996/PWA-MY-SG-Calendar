import { expect, test } from 'vitest';
import { locales, type Locale } from '../data/repository';
import { stems, branches } from './common';
import { pairFirstLook } from './pairFirstLook';
import { guideSteps } from './pairGuideSteps';
import { pairFacts } from './pairInsightFacts';
import { pairBoard } from './pairBoardText';
import { pairPurpose, pairPurposes, type PairPurpose } from './pairPurpose';
import type { Couple } from './pairReadingRules';
import { pairSelection } from './pairSelection';
import type { Pillar } from './protocol';

function chart(signs: string[]): Couple[0] {
  const pillars = signs.map((code): Pillar => {
    if (code === '—') return { unavailable: 'time' };
    const stem = stems.indexOf(code[0]!);
    return {
      stem,
      branch: branches.indexOf(code[1]!),
      element: Math.floor(stem / 2),
      tenGod: null,
      period: null,
    };
  });
  return { pillars, hourBasis: null, solarMinute: null, solarDayShift: 0, correction: null };
}

// The reader and the board share the selection but only a board follows
// the cross-axis cell. No guide step may reuse a stale cell's caption.
function scenario(locale: Locale, left = '乙丑', right = '己未', hour = '壬申', row = 2, col = 2) {
  const pillars: [string[], string[]] = [
    ['壬申', '丙午', left, '辛巳'],
    ['甲戌', '乙亥', right, hour],
  ];
  const charts: Couple = [chart(pillars[0]), chart(pillars[1])];
  const facts = pairFacts(charts);
  const opening = pairFirstLook(facts, locale)!;
  const grid = facts.comparison.grid;
  const reading = pairSelection(
    charts[0].pillars[row]!,
    charts[1].pillars[col]!,
    row,
    col,
    grid[row]![col]!,
    locale,
  );
  const steps = (board = false, purpose: PairPurpose = 'open') =>
    guideSteps({
      locale,
      row,
      col,
      board,
      purpose,
      reading,
      pillars,
      opening,
      links: board ? grid[row]![col]! : grid[2]![2]!,
    });
  return { steps, reading, opening };
}

test.each(locales)('shows only confirmed signs in %s for the current day and hour', (locale) => {
  const example = scenario(locale);
  const steps = example.steps();
  expect(steps.map((s) => s.spot)).toEqual(['answer', 'finding', 'question']);
  expect(steps[0]!.caption).toMatch(/乙丑.+己未/);
  expect(steps[1]!.terms).toEqual(['丑', '未']);
  expect(steps[1]!.caption).toMatch(/丑.+未.+巳.+申/);
  const partial = scenario(locale, '乙丑', '己未', '—');
  expect(partial.steps()[1]!.caption).toMatch(/丑.+未/);
  expect(partial.steps()[1]!.caption).not.toMatch(/巳|申/);
  const union = scenario(locale, '庚辰', '乙酉');
  const match = union.steps();
  expect(match[1]!.caption).toMatch(/庚.+乙.+辰.+酉/);
  expect(match[1]!.terms).toEqual(['庚', '乙']);
  expect(match[0]!.excerpt).not.toEqual(steps[0]!.excerpt);
  expect(union.steps(false, 'introduce')[1]).toEqual(match[1]);
  expect(union.steps(false, 'introduce')[0]!.excerpt).not.toBe(match[0]!.excerpt);
  expect(match[2]!.excerpt).not.toEqual(steps[2]!.excerpt);
});

test.each(locales)(
  'aligns %s guide excerpts with all five purposes and all sixteen board cells',
  (locale) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const { steps, opening, reading } = scenario(locale, '乙丑', '己未', '壬申', i, j);
        for (const purpose of pairPurposes) {
          const board = pairBoard(locale, purpose, i, j, reading);
          const comparison = steps(true, purpose);
          expect(comparison.map((s) => s.spot)).toEqual(['left', 'right', 'conclusion']);
          expect(comparison.map((s) => s.excerpt)).toEqual([board.left, board.right, board.conclusion]);
          const reader = steps(false, purpose);
          const prompt = pairPurpose(locale, purpose);
          expect(reader.map((s) => s.excerpt)).toEqual([
            purpose === 'open'
              ? opening.answer
              : opening.lead + (locale === 'zh-Hans' ? '' : ' ') + prompt.answer,
            opening.finding,
            scenario(locale).steps(false, purpose)[2]!.excerpt,
          ]);
          for (const step of [...reader, ...comparison]) {
            expect(step.caption.trim().length).toBeGreaterThan(5);
            expect(Array.from(step.excerpt + '\n' + step.caption).length).toBeLessThanOrEqual(900);
            expect(step.caption).not.toMatch(
              /undefined|\bnull\b|相刑线索|五行|三刑|婚宴|预算|二人必|wedding|marriage/,
            );
          }
        }
      }
  },
);

test('does not treat missing positions as a neutral result or lose the day reading', () => {
  const { steps, reading } = scenario('zh-Hans', '乙丑', '己未', '—', 1, 3);
  const board = steps(true);
  expect(board[0]!.caption).toEqual(reading.reason);
  expect(board[2]!.caption).toEqual(reading.scope);
  expect(board.map((s) => s.caption).join('')).not.toMatch(/丙午|相合|配成一对/);
  expect(steps()[1]!.caption).toContain('半圈');
});
test('accounts for multiple readings and a link-free pair without inventing conflict', () => {
  expect(scenario('zh-Hans', '乙巳', '庚申').steps()[1]!.caption).toMatch(/乙.+庚.+巳.+申.+不能加减打分/);
  expect(scenario('zh-Hans', '癸巳', '癸卯').steps()[1]!.caption).toContain('没查到');
  expect(scenario('zh-Hans', '甲子', '乙丑').steps()[1]!.caption).toContain('子和丑');
  expect(scenario('zh-Hans', '戊申', '癸卯').steps()[1]!.caption).toContain('戊和癸');
});

test.each(locales)('a purpose never masks contrasting day comparisons in %s', (locale) => {
  const paired = scenario(locale, '庚辰', '乙酉');
  const opposed = scenario(locale);
  for (const purpose of pairPurposes) {
    expect(paired.steps(false, purpose)[0]!.excerpt).not.toEqual(opposed.steps(false, purpose)[0]!.excerpt);
    if (purpose !== 'open')
      expect(paired.steps(true, purpose)[1]!.excerpt).not.toEqual(opposed.steps(true, purpose)[1]!.excerpt);
  }
  expect(paired.reading.signal).toMatch(/庚.*乙.*辰.*酉/);
  expect(opposed.reading.signal).toMatch(/丑.*未/);
});

test.each(locales)('supports an independent comparison for the same birth days in %s', (locale) => {
  const read = (month: string) =>
    pairFirstLook(pairFacts([chart(['—', '丙午', '庚辰', '—']), chart(['—', month, '乙酉', '—'])]), locale)!;
  const opposed = read('丙子'),
    paired = read('丁未');
  expect(opposed.answer).not.toBe(paired.answer);
  expect(opposed.finding).toMatch(/庚.*乙.*辰.*酉.*午.*子/);
  expect(paired.finding).toMatch(/庚.*乙.*辰.*酉.*午.*未/);
  expect(opposed.context?.kind).toBe('tension');
  expect(paired.context?.kind).toBe('bond');
  const repeated = pairFirstLook(
    pairFacts([chart(['—', '甲子', '甲子', '—']), chart(['—', '乙丑', '乙丑', '—'])]),
    locale,
  )!;
  expect(repeated.context).toBeNull();
  const clash = scenario(locale),
    union = scenario(locale, '庚辰', '乙酉');
  for (const purpose of ['introduce', 'consider', 'unattached'] as const) {
    expect(clash.steps(false, purpose)[2]!.excerpt).not.toBe(union.steps(false, purpose)[2]!.excerpt);
    expect(union.steps(false, purpose)[2]!.excerpt).toBe(pairPurpose(locale, purpose).question);
  }
  expect(clash.steps(false, 'together')[2]!.excerpt).toBe(clash.opening.context!.scene.example);
  for (const angle of clash.opening.angles) expect(clash.steps()[0]!.caption).toContain(angle);
});

test('the mixed hour is never counted as simply cancelling out the opposed days', () => {
  const sample = scenario('zh-Hans');
  expect(sample.opening.finding).toMatch(/丑.*未.*巳.*申.*牵制/);
  expect(sample.steps()[1]!.caption).toContain('不能拿一个「合」抵消');
});
