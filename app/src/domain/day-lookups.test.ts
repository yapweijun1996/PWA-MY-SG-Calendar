import { expect, it } from 'vitest';
import { addDays, weekday } from './civil-date';
import { dayCycle } from './day-cycle';
import { fortuneDirection, joyDirection, mansionIndex, nayinIndex } from './day-lookups';
import { almanacNames } from '../messages/almanac';

const nayin = (date: string) => almanacNames.nayin[nayinIndex(date)!]![0];

it.each([
  ['2026-12-16', '海中金', 'northeast'], // 甲子
  ['2026-12-23', '路旁土', 'southwest'], // 辛未
  ['2027-01-15', '沙中金', 'northeast'], // 甲午
  ['2027-01-30', '大驿土', 'northeast'], // 己酉
  ['2027-02-13', '大海水', 'southeast'], // 癸亥
])('matches the researched tables on %s', (date, name, joy) => {
  expect(nayin(date)).toBe(name);
  expect(joyDirection(date)).toBe(joy);
});

it('agrees with the arithmetic check recorded in 協紀 volume 1 for all thirty pairs', () => {
  const stem = [9, 8, 7, 6, 5],
    branch = [9, 8, 7, 6, 5, 4];
  // The remainder names an element; the pair takes the element that one generates.
  const generated: Record<number, string> = { 1: '木', 2: '土', 3: '火', 4: '水', 0: '金' };
  for (let day = 0; day < 60; day += 2) {
    const date = addDays('2026-12-16', day);
    const sum = [0, 1].reduce((total, i) => {
      const p = dayCycle(addDays(date, i))!.position - 1;
      return total + stem[p % 5]! + branch[p % 6]!;
    }, 0);
    expect(nayin(date).slice(-1)).toBe(generated[(49 - sum) % 5]);
  }
});

it('counts the lodges without a break, each on the weekday of its luminary', () => {
  for (let date = '2026-01-01'; date <= '2028-12-30'; date = addDays(date, 1)) {
    const index = mansionIndex(date)!;
    expect(almanacNames.mansions[index]![0][1]).toBe('日月火水木金土'[weekday(date)]);
    expect(mansionIndex(addDays(date, 1))).toBe((index + 1) % 28);
  }
  expect(almanacNames.mansions[mansionIndex('2026-12-23')!]![0]).toBe('壁水貐');
});

it('gives the chosen fortune direction and nothing outside the supported range', () => {
  expect(fortuneDirection('2026-12-22')).toBe('southwest');
  expect(fortuneDirection('2026-12-23')).toBe('northwest');
  expect(fortuneDirection('2101-01-01')).toBeNull();
  expect(nayinIndex('2101-01-01')).toBeNull();
  expect(mansionIndex('2025-12-31')).toBeNull();
  expect(mansionIndex('2029-01-01')).toBeNull();
});
