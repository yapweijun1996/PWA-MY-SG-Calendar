import { expect, test } from 'vitest';
import { activeDecade, annualLayer, decadeLayer, natalLayers, type Chart } from './ziweiLayers';
import { starNames } from './ziweiLabels';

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

test('all ten natal stems select the documented Lu, Quan, Ke and Ji targets and Kui/Yue pairs', () => {
  const names = [...starNames, '左辅', '右弼', '文昌', '文曲', '天魁', '天钺'];
  const expected = [
    '廉贞破军武曲太阳',
    '天机天梁紫微太阴',
    '天同天机文昌廉贞',
    '太阴天同天机巨门',
    '贪狼太阴右弼天机',
    '武曲贪狼天梁文曲',
    '太阳武曲太阴天同',
    '巨门太阳文曲文昌',
    '天梁紫微天府武曲',
    '破军巨门太阴贪狼',
  ];
  const pairs = ['丑未', '子申', '亥酉', '亥酉', '丑未', '子申', '丑未', '午寅', '卯巳', '卯巳'];
  for (const [stem, targets] of expected.entries()) {
    const result = natalLayers({ ...chart, lunar: { ...chart.lunar, year: 1984 + stem } });
    expect(result.changes.map((c) => names[c.star]).join('')).toBe(targets);
    expect(
      result.auxiliary
        .slice(4)
        .map((n) => '子丑寅卯辰巳午未申酉戌亥'[n!])
        .join(''),
    ).toBe(pairs[stem]);
  }
});

test('a leap month withholds only month-derived stars and dependent Si Hua', () => {
  for (const effectiveMonth of [2, 3]) {
    const natal = natalLayers({
      ...chart,
      lunar: { year: 1988, month: 2, day: 16, leap: true },
      hourBranch: 4,
      effectiveMonth,
    });
    expect(natal.auxiliary).toEqual([null, null, 6, 8, 1, 7]);
    expect(natal.changes.map((c) => c.branch)).toEqual([9, 8, null, 8]);
  }
});

test('each decade covers ten sui years exactly once in either direction for every bureau', () => {
  for (let bureau = 2; bureau <= 6; bureau++) {
    const input = { ...chart, bureau };
    expect(decadeLayer(input, null)).toBeNull();
    for (const direction of ['forward', 'reverse'] as const) {
      const periods = decadeLayer(input, direction)!;
      expect(periods).toHaveLength(12);
      expect(periods[0]?.first).toBe(bureau);
      expect(periods[direction === 'forward' ? 11 : 1]?.first).toBe(bureau + 10);
      for (let i = 0; i < 120; i++) {
        const age = bureau + i;
        const year = 2024 + age - 1;
        const matches = periods.filter((d) => year >= d.year && year <= d.end);
        expect(matches).toHaveLength(1);
        expect(matches[0]!.first).toBe(bureau + Math.floor(i / 10) * 10);
        const annual = annualLayer(input, year)!;
        expect(annual.age).toBe(age);
        expect(new Set(annual.roles).size).toBe(12);
      }
    }
    for (const year of [null, 2023, 2024.5, 2024 + bureau + 119]) expect(annualLayer(input, year)).toBeNull();
  }
});

test('year labels start at sui age one and cycle across the pre-1984 boundary', () => {
  const early = { ...chart, lunar: { ...chart.lunar, year: 1981 } };
  expect(annualLayer(early, 1981)).toMatchObject({ age: 1, stem: 7, branch: 9 });
  expect(annualLayer(early, 1984)).toMatchObject({ age: 4, stem: 0, branch: 0 });
});

test('a decade direction moves Life but does not reverse the twelve-role sequence', () => {
  const forward = decadeLayer(chart, 'forward');
  const reverse = decadeLayer(chart, 'reverse');
  expect(activeDecade(chart, null, 16)).toBeNull();
  for (const age of [undefined, -1, 1, 5, 6.5, 126]) expect(activeDecade(chart, forward, age)).toBeNull();
  expect(activeDecade(chart, forward, 15)?.roles).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  expect(activeDecade(chart, forward, 16)?.roles).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0]);
  expect(activeDecade(chart, reverse, 16)?.roles).toEqual([11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  expect(annualLayer(chart, 2039)?.roles).toEqual([5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4]);
  for (const periods of [forward, reverse]) {
    for (let age = 6; age <= 125; age++) {
      const active = activeDecade(chart, periods, age)!;
      expect(active.roles[active.id]).toBe(0);
      expect(active.roles[(active.id + 1) % 12]).toBe(1);
      expect(new Set(active.roles).size).toBe(12);
    }
  }
});
