import { expect, test } from 'vitest';
import { branches, cycleName, stems } from '../../domain/day-cycle';
import { hourStem } from '../../domain/day-hours';
import { stemRelation, type BaziResult, type Pillar } from '../protocol';
import { themeIds, type Theme } from './contract';
import { demos } from './examples.fixture';
import { strengthOf } from './facts';
import { analyse, band } from './themes';

function chart(names: string): BaziResult {
  const pairs = names.split(' ');
  const day = stems.indexOf(pairs[2]![0]!);
  const pillars = pairs.map((pair, i): Pillar => {
    if (pair === '?') return { unavailable: 'time' };
    const stem = stems.indexOf(pair[0]!);
    return {
      stem,
      branch: branches.indexOf(pair[1]!),
      element: Math.floor(stem / 2),
      tenGod: i === 2 ? null : stemRelation(day, stem),
      period: null,
    };
  });
  return { pillars, hourBasis: pairs[3] === '?' ? null : day };
}

// Score = rounded peers + rounded support + day and hour bonuses.
test.each([
  ['壬辰 壬子 丙寅 癸巳', 34, 'weak'], // 11 + 11 + 4 + 8
  ['己巳 癸酉 丙寅 庚寅', 38, 'weak'], // 15 + 15 + 4 + 4
  ['戊午 己未 壬申 辛亥', 45, 'weak'], // 13 + 20 + 4 + 8
  ['辛丑 癸巳 丙子 丁酉', 28, 'weak'], // 28 + 0
  ['辛酉 辛丑 己酉 丙寅', 36, 'weak'], // 16 + 16 + 0 + 4
  ['甲申 甲戌 甲寅 甲戌', 53, 'strong'], // 45 + 4 + 8/2 (申 clashes with 寅)
] as const)('%s includes day and hour roots', (names, score, level) => {
  expect(strengthOf(analyse(chart(names), 1)!)).toMatchObject({ score, level });
});

test('an unknown hour adds no roots and still allows a stable verdict', () => {
  // 28/60 rounds to 47. The two 寅 roots are outside the day and hour.
  expect(strengthOf(analyse(chart('戊寅 甲寅 甲午 ?'), 1)!)).toMatchObject({
    score: 47,
    level: 'weak',
    sure: true,
    contested: true,
    roots: [0, 1],
  });
  // 10 + 32 + 8 for 申. Removing half the month leaves 19/50 × 100 + 8 = 46.
  expect(strengthOf(analyse(chart('癸未 丙辰 庚申 ?'), 1)!)).toMatchObject({
    score: 50,
    level: 'even',
    sure: false,
    contested: false,
  });
});

function points(theme: Theme) {
  return theme.evidence.reduce((sum, item) => sum + item.points, 0);
}

test('the worked example accounts for all 60 known points in pillar order', () => {
  const result = analyse(chart('丙子 乙未 丙午 ?'), 0)!;
  expect(result.pillars).toEqual([
    { stem: 2, branch: 0 },
    { stem: 1, branch: 7 },
    { stem: 2, branch: 6 },
    null,
  ]);
  expect(result.themes.map(points)).toEqual([23, 15, 0, 10, 12]);
  expect(result.themes.map((theme) => theme.evidence)).toEqual([
    [
      { pillar: 0, part: 'stem', stem: 2, points: 10 },
      { pillar: 1, part: 'branch', stem: 3, points: 6 },
      { pillar: 2, part: 'branch', stem: 3, points: 7 },
    ],
    [
      { pillar: 1, part: 'branch', stem: 5, points: 12 },
      { pillar: 2, part: 'branch', stem: 5, points: 3 },
    ],
    [],
    [{ pillar: 0, part: 'branch', stem: 9, points: 10 }],
    [
      { pillar: 1, part: 'stem', stem: 1, points: 10 },
      { pillar: 1, part: 'branch', stem: 1, points: 2 },
    ],
  ]);
});

test('both band borders are inclusive without rounding', () => {
  expect(band(1299, 10000)).toBe('low');
  expect(band(13, 100)).toBe('mid');
  expect(band(20, 80)).toBe('mid');
  expect(band(2501, 10000)).toBe('high');
});

test('a stable leader can coexist with themes that change band as the month weight changes', () => {
  const { themes, hourKnown, leading } = analyse(demos[0]!.result, 0)!;
  expect(hourKnown).toBe(true);
  expect(leading).toBe('support');
  // At weight 1, Metal gets 6 + 6 from Shen, 10 from the hour stem and 1 from Si.
  // Wood falls from 10/70 to 10/80, while Fire rises from 16/70 to 22/80.
  expect(themes.map(points)).toEqual([16, 10, 22, 8, 24]);
  expect(themes.map((t) => [t.element, t.state, t.borderline, t.share])).toEqual([
    [4, 'mid', false, [20, 20]],
    [0, 'low', true, [12.5, 12.5]],
    [1, 'high', true, [27.5, 27.5]],
    [2, 'low', false, [10, 10]],
    [3, 'high', false, [30, 30]],
  ]);
  expect(themes[4]!.evidence).toEqual([
    { pillar: 0, part: 'branch', stem: 6, points: 6 },
    { pillar: 1, part: 'branch', stem: 6, points: 2 },
    { pillar: 3, part: 'stem', stem: 6, points: 10 },
    { pillar: 3, part: 'branch', stem: 6, points: 6 },
  ]);
});

test('a tie at any weight rules out a leader and an absent theme is never borderline', () => {
  const result = analyse(chart('甲子 丁卯 丙子 丁酉'), 0)!;
  // Fire, Water and Wood start tied at 20. Only Wood gains the extra 10 from Mao.
  expect(result.themes.map(points)).toEqual([20, 0, 10, 20, 30]);
  expect(result.themes[0]).toMatchObject({ state: 'mid', borderline: true, share: [25, 25] });
  expect(result.themes[1]).toMatchObject({ state: 'absent', borderline: false, share: [0, 0] });
  expect(result.leading).toBeNull();
  const tied = analyse(chart('甲子 丁卯 丙子 癸巳'), 0)!;
  expect(tied.themes.map(points)).toEqual([16, 3, 1, 30, 30]);
  expect(tied.leading).toBeNull();
});

test('a change of leader from Water to Wood is not a stable lead', () => {
  // Water stays at 31 while Wood has 23, 28 and 33 points.
  const result = analyse(chart('甲子 丁卯 丙子 壬辰'), 0)!;
  expect(result.themes.map(points)).toEqual([10, 6, 0, 31, 33]);
  expect(result.leading).toBeNull();
});

test('unknown hours use all weights for state but only weight 2 for the range', () => {
  const input = chart('甲午 丙寅 壬午 ?');
  const result = analyse(input, 0)!;
  expect(result.hourKnown).toBe(false);
  expect(result.leading).toBeNull();
  expect(result.themes.map(points)).toEqual([0, 22, 30, 8, 0]);
  // Each minimum adds zero. The maxima add 10, 13, 17, 11 and 13 respectively.
  // Water reaches mid at 10/70 even though its whole weight-2 range is low.
  expect(result.themes.map((t) => [t.state, t.borderline, t.share])).toEqual([
    ['open', false, [0, 12.5]],
    ['open', false, [27.5, 43.75]],
    ['high', false, [37.5, 58.75]],
    ['open', false, [10, 23.75]],
    ['open', false, [0, 16.25]],
  ]);
  expect(result.relations).toEqual([{ a: 0, b: 2, kind: 'punish' }]);
  expect(analyse(input, 2)).toEqual(result);

  // Only policy 1 adds Ren Zi, giving Water 10 for the stem and 10 for the branch.
  const late = analyse(input, 1)!;
  expect(late.themes[0]).toMatchObject({ share: [0, 25], state: 'open', evidence: [] });
  expect(late.themes.slice(1)).toEqual(result.themes.slice(1));
  expect(late.relations).toEqual(result.relations);
  expect(late.leading).toBeNull();
});

test('an unknown hour precludes a leader even when every candidate favours Water', () => {
  // The three Zi branches give Water at least 30. No other element can exceed 27.
  const result = analyse(chart('甲子 丙子 壬子 ?'), 0)!;
  expect(result.themes[0]).toMatchObject({ state: 'high', share: [50, 62.5] });
  expect(result.leading).toBeNull();
});

test('every simultaneous relation is ordered by pillar pair and kind without changing any points', () => {
  const { relations, themes } = analyse(chart('己巳 壬申 甲寅 乙亥'), 0)!;
  expect(relations).toEqual([
    { a: 0, b: 1, kind: 'combine' },
    { a: 0, b: 1, kind: 'punish' },
    { a: 0, b: 2, kind: 'punish' },
    { a: 0, b: 2, kind: 'harm' },
    { a: 0, b: 3, kind: 'clash' },
    { a: 1, b: 2, kind: 'clash' },
    { a: 1, b: 2, kind: 'punish' },
    { a: 1, b: 3, kind: 'harm' },
    { a: 2, b: 3, kind: 'combine' },
  ]);
  expect(themes.map(points)).toEqual([19, 9, 16, 13, 23]);
  expect(themes.map((t) => t.share[0])).toEqual([23.75, 11.25, 20, 16.25, 28.75]);
});

test('invalid policy, wrong pillar count, unknown required pillar or malformed hour returns null', () => {
  for (const policy of [-1, 0.5, 3, NaN]) expect(analyse(demos[0]!.result, policy)).toBeNull();
  const input = chart('丙子 乙未 丙午 戊子');
  expect(analyse({ ...input, pillars: input.pillars.slice(0, 3) }, 0)).toBeNull();
  for (const i of [0, 1, 2]) {
    const pillars = [...input.pillars];
    pillars[i] = { unavailable: 'boundary' };
    expect(analyse({ ...input, pillars }, 0)).toBeNull();
  }
  const hour = input.pillars[3]!;
  for (const malformed of [
    null,
    1,
    {},
    { unavailable: 'other' },
    { ...hour, unavailable: 'time' },
    { ...hour, stem: 10 },
    { ...hour, branch: 12 },
    { ...hour, branch: 1 },
    { ...hour, element: 3 },
  ]) {
    input.pillars[3] = malformed as Pillar;
    expect(analyse(input, 0)).toBeNull();
  }
});

test('a sample covering all 60 days preserves theme order, total share and evidence points', () => {
  for (let i = 0; i < 60; i++) {
    const day = cycleName(i % 10, i % 12).name;
    const branch = (5 * i) % 12;
    const hour = cycleName(hourStem(i % 10, branch), branch).name;
    const { themes } = analyse(chart(`甲子 丁卯 ${day} ${hour}`), 0)!;
    expect(themes.map((t) => t.id)).toEqual(themeIds);
    expect(themes.reduce((sum, t) => sum + t.share[0], 0)).toBe(100);
    expect(themes.reduce((sum, t) => sum + points(t), 0)).toBe(80);
    for (const theme of themes) {
      const share = (100 * points(theme)) / 80;
      expect(theme.share).toEqual([share, share]);
    }
  }
});

test.each([
  ['丙寅 庚寅 壬午 乙巳', 14, 'follow', false],
  ['辛巳 癸丑 乙酉 丙戌', 20, 'follow', false],
  // An hour branch with hidden 壬 vetoes following even though 庚 is principal.
  ['丙寅 丙寅 壬午 戊申', 12, 'weak', true],
  // Round peers and support separately: 10/80 and 6/80 give 13 + 8.
  ['辛巳 辛丑 乙酉 乙酉', 21, 'weak', true],
  // 寅 and 辰 supply seven earth points, in addition to ten metal points.
  ['壬寅 辛亥 辛亥 壬辰', 22, 'weak', true],
  // Both 戌 hide 丁. Two points out of 80 round to 3%.
  ['壬子 壬子 丙戌 戊戌', 3, 'weak', true],
  ['戊戌 丁巳 甲寅 己巳', 8, 'weak', true],
  ['丙寅 庚寅 壬午 ?', 17, 'weak', false],
] as const)('%s checks rounded support and roots before strength', (names, side, level, sure) => {
  expect(strengthOf(analyse(chart(names), 1)!)).toMatchObject({ side, level, sure });
});
