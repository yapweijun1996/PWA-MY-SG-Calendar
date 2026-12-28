import { expect, test } from 'vitest';
import { pairDay, pairYear } from './pairYearRules';
import type { Pillar } from './protocol';

const man: Pillar = { stem: 6, branch: 4, element: 3, tenGod: null, period: null };
const woman: Pillar = { stem: 1, branch: 9, element: 0, tenGod: null, period: null };
const gap: Pillar = { unavailable: 'time' };

test('one civil year respects birth coverage, century leap rules and the final day', () => {
  const months = (year: number, start = '1900-01-01') => pairYear(year, start, '2100-12-31', man, woman);
  for (const year of [1900, 2000, 2100]) {
    const yearDays = months(year);
    expect(yearDays).toHaveLength(12);
    expect(yearDays[1]).toHaveLength(year === 2000 ? 29 : 28);
    expect(new Set(yearDays.flat().map((day) => day.date)).size).toBe(year === 2000 ? 366 : 365);
  }
  const partial = months(1993, '1993-05-04');
  expect(partial[3]).toHaveLength(0);
  expect(partial[4]?.[0]?.date).toBe('1993-05-04');
  expect(
    months(2100, '2100-12-31')
      .flat()
      .map((d) => d.date),
  ).toEqual(['2100-12-31']);
});

test('day links keep concurrent observations, absent relationships and unknowns separate', () => {
  expect(pairDay('1993-05-04', man, woman)).toMatchObject({
    name: '乙酉',
    links: [['stem', 'combine'], ['punish']],
  });
  expect(pairDay('2026-02-17', man, woman)).toMatchObject({ name: '壬戌', links: [['clash'], ['harm']] });
  expect(pairDay('2028-02-29', man, gap)).toMatchObject({ name: '甲申', links: [[], null] });
  expect(pairDay('2100-12-31', man, woman)?.name).toBe('丁未');
  for (const date of ['1900-02-29', '2100-02-29', '2101-01-01', '1899-12-31', ''])
    expect(pairDay(date, man, woman)).toBeNull();
});
