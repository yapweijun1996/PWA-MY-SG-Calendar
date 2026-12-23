import { expect, it } from 'vitest';
import { addDays } from './civil-date';
import { cycleName, cyclePosition, dayCycle, namePosition } from './day-cycle';

it.each([
  ['2012-12-27', '壬戌'], // 6tail Lunar.test.js test22
  ['2019-01-29', '丙寅'], // cnlunar get_day8Char base
  ['2022-03-12', '甲子'], // lunisolar SB0_DATE
  ['1900-01-01', '甲戌'],
  ['2024-02-03', '丁酉'],
  ['2024-02-04', '戊戌'], // Start of Spring does not reset the day cycle
  ['2024-02-05', '己亥'],
  ['2027-12-31', '甲申'],
  ['2028-01-01', '乙酉'],
  ['2028-02-29', '甲申'],
  ['2100-12-31', '丁未'],
])('names civil day %s as %s', (date, name) => {
  expect(dayCycle(date)?.name).toBe(name);
});

it('matches the Calendrical Calculations fixed-day rule throughout the range', () => {
  // Independent Gregorian ordinal enumeration, not UTC elapsed milliseconds.
  let rd = 693596; // 1900-01-01, RD 1 = 0001-01-01
  for (let year = 1900; year <= 2100; year++) {
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const lengths = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    for (const [month, length] of lengths.entries()) {
      for (let day = 1; day <= length; day++, rd++) {
        const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const cycle = dayCycle(date);
        if (cycle?.position !== ((rd - 46) % 60) + 1) throw new Error(date);
      }
    }
  }
  expect(rd - 693596).toBe(73414);
});

it.each(['1899-12-31', '2101-01-01', '2100-02-29', '2026-02-17T23:00', ''])('rejects %s', (date) => {
  expect(dayCycle(date)).toBeNull();
});

it('finds the position of every stem and branch pair, and of no other', () => {
  for (let day = 0; day < 60; day += 1) {
    const { name, position } = dayCycle(addDays('2000-01-07', day))!;
    expect(cyclePosition(day % 10, day % 12)).toBe(position);
    expect(cycleName(day % 10, day % 12).name).toBe(name);
    expect(namePosition(name)).toBe(position);
  }
  expect(cyclePosition(0, 1)).toBeNull();
  expect(namePosition('甲丑')).toBeNull();
  expect(namePosition('')).toBeNull();
});
