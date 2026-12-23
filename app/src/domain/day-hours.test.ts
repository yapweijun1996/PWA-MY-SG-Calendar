import { expect, it } from 'vitest';
import { addDays } from './civil-date';
import { branches } from './day-cycle';
import { dayHours, fortuneDirection, hourTimes } from './day-hours';
import { almanacNames } from '../messages/almanac';
import { deities } from '../wasm/research';

const zh = (date: string) =>
  dayHours(date)!.map((hour) => hour.marks.map((mark) => almanacNames.marks[mark][0]).sort());
const yellow = (date: string) =>
  dayHours(date)!
    .filter((hour) => hour.yellow)
    .map((hour) => branches[hour.branch])
    .join('');

it.each([
  ['2026-12-22', '子丑卯午申酉'], // 庚午
  ['2026-12-23', '寅卯巳申戌亥'], // 辛未
  ['2026-12-24', '子丑辰巳未戌'], // 壬申
  ['2026-12-16', '子丑卯午申酉'], // 甲子
  ['2026-12-17', '寅卯巳申戌亥'], // 乙丑
])('lists the yellow hours printed in 協紀 volume 32 for %s', (date, hours) => {
  expect(yellow(date)).toBe(hours);
});

it('matches every mark printed for 辛未', () => {
  expect(zh('2026-12-23')).toEqual(
    [
      ['日害'],
      ['日破', '日刑'],
      ['天乙贵人'],
      [],
      ['路空'],
      ['日马', '天官贵人', '福星贵人', '路空'],
      ['日合', '天乙贵人'],
      ['日建'],
      ['喜神'],
      ['日禄', '五不遇'],
      ['旬空'],
      ['旬空'],
    ].map((marks) => marks.sort()),
  );
});

it('matches the distinctive cells printed for the neighbouring days', () => {
  expect(zh('2026-12-22')[6]).toEqual(['天官贵人', '福星贵人', '日建', '路空', '日刑'].sort());
  expect(zh('2026-12-24')[8]).toEqual(['日建', '五不遇'].sort());
  expect(zh('2026-12-16')[6]).toEqual(['日破', '五不遇'].sort());
  expect(zh('2026-12-17')[0]).toEqual(['天乙贵人', '日合'].sort());
});

it('keeps the deity order and paths of the engine', () => {
  expect(Object.keys(almanacNames.deities)).toEqual(deities.map(([id]) => id));
  for (let day = 0; day < 60; day++)
    for (const hour of dayHours(addDays('2026-01-01', day))!)
      expect(hour.yellow).toBe(deities[hour.deity]![1] === 'yellow');
});

it('joins neighbouring hours and splits 子 at midnight', () => {
  expect(hourTimes([2, 3, 5, 8, 10, 11])).toBe('03–07, 09–11, 15–17, 19–23');
  expect(hourTimes([0, 1, 11])).toBe('00–03, 21–24');
});

it('gives the chosen fortune direction and nothing outside the supported range', () => {
  expect(fortuneDirection('2026-12-22')).toBe('southwest');
  expect(fortuneDirection('2026-12-23')).toBe('northwest');
  expect(fortuneDirection('2101-01-01')).toBeNull();
  expect(dayHours('2026-02-30')).toBeNull();
});
