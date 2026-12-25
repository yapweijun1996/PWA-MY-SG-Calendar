// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { capitals } from './capitals';
import { addDays } from './civil-date';
import { moonDay, vakyaPlaces, type MoonPart } from './moon-day';
import { sunTimes } from './sky-times';
import { ALMANAC } from './tamil-calendar';

const kualaLumpur = capitals['MY-14']!;
/** Minutes from a clock time, UTC+8, to the end of the part. */
const late = (part: MoonPart, date: string, minute: number) =>
  (Date.parse(part.date) - Date.parse(date)) / 60000 + part.minute - minute;

test('Vakya places repeat two worked examples of Warren, 1825', () => {
  const degrees = (sign: number, degree: number, minute: number) => sign * 30 + degree + minute / 60;
  // Kali days 1,798,147 and 1,799,313.
  const first = vakyaPlaces(1798147),
    second = vakyaPlaces(1799313);
  expect(first.moon).toBeCloseTo(degrees(11, 7, 22.5), 1);
  expect(first.sun).toBeCloseTo(degrees(11, 10, 56.7), 1);
  expect(second.moon).toBeCloseTo(degrees(7, 19, 5), 1);
  expect(second.sun).toBeCloseTo(degrees(1, 19, 6.8), 1);
});

test('Vakya follows 27 printed days of the Sringeri almanac', () => {
  const rows = readFileSync(
    new URL('../../../tests/fixtures/moon-days-sringeri-2026.csv', import.meta.url),
    'utf8',
  )
    .split('\n')
    .filter((line) => /^\d/.test(line))
    .map((line) => line.trim().split(','));
  expect(rows).toHaveLength(27);
  const errors: number[] = [];
  for (const [date, tithi, tithiEnd, star, starEnd] of rows) {
    const found = moonDay(date!, ALMANAC, 'vakya')!;
    expect([date, found.tithi.index, found.nakshatra.index]).toEqual([date, Number(tithi), Number(star)]);
    for (const [part, printed] of [
      [found.tithi, tithiEnd!],
      [found.nakshatra, starEnd!],
    ] as const) {
      const [ghatikas, vinadis = 0] = printed.split('.').map(Number);
      const minute = sunTimes(date!, ALMANAC)!.rise! + (ghatikas! + vinadis / 60) * 24;
      if (ghatikas === 60) expect(late(part, date!, minute)).toBeGreaterThan(0);
      else errors.push(Math.abs(late(part, date!, minute)));
    }
  }
  errors.sort((a, b) => a - b);
  expect(errors).toHaveLength(53);
  expect(errors[26]).toBeLessThanOrEqual(3);
  expect(errors.at(-1)).toBeLessThanOrEqual(10);
});

test('ends agree with the times on prohithar.com', () => {
  // Indian time, 2026.
  const near = (
    method: 'vakya' | 'modern',
    kind: 'tithi' | 'nakshatra',
    index: number,
    date: string,
    time: string,
    limit: number,
  ) => {
    const part = [addDays(date, -1), date]
      .map((day) => moonDay(day, ALMANAC, method)![kind])
      .find((found) => found.index === index)!;
    const minute = Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) + 150;
    expect(Math.abs(late(part, date, minute)), `${method} ${date}`).toBeLessThanOrEqual(limit);
  };
  near('modern', 'tithi', 18, '2026-08-31', '08:51', 3);
  near('modern', 'tithi', 19, '2026-09-01', '07:42', 3);
  near('modern', 'nakshatra', 13, '2026-09-13', '13:07', 3);
  near('modern', 'tithi', 4, '2026-09-15', '07:44', 3);
  near('modern', 'nakshatra', 25, '2026-11-20', '06:56', 3);
  // This site differs more from the calculation than the Sringeri almanac does.
  near('vakya', 'tithi', 19, '2026-09-01', '08:02', 25);
  near('vakya', 'nakshatra', 13, '2026-09-13', '15:33', 25);
  near('vakya', 'nakshatra', 16, '2026-09-16', '19:43', 25);
  near('vakya', 'nakshatra', 25, '2026-11-20', '04:17', 25);
});

test('parts run in order, end after sunrise and stop outside the range', () => {
  for (const method of ['vakya', 'modern'] as const) {
    let before = moonDay('2025-12-31', kualaLumpur, method)!;
    for (let date = '2026-01-01'; date < '2027-01-01'; date = addDays(date, 1)) {
      const now = moonDay(date, kualaLumpur, method)!,
        rise = sunTimes(date, kualaLumpur)!.rise!;
      for (const [kind, count] of [
        ['tithi', 30],
        ['nakshatra', 27],
      ] as const) {
        const step = (now[kind].index - before[kind].index + count) % count;
        expect(step, `${method} ${kind} ${date}`).toBeLessThanOrEqual(2);
        const left = late(now[kind], date, rise);
        expect(left).toBeGreaterThanOrEqual(-1);
        expect(left).toBeLessThan(1620);
        if (step === 0)
          expect(Math.abs(late(now[kind], before[kind].date, before[kind].minute))).toBeLessThan(2);
      }
      before = now;
    }
    expect(moonDay('2100-12-01', kualaLumpur, method)).not.toBeNull();
    expect(moonDay('2101-06-01', kualaLumpur, method)).toBeNull();
    expect(moonDay('nonsense', kualaLumpur, method)).toBeNull();
  }
});

test('the end time stays a clock minute of its day before 1970', () => {
  // Days before the Unix epoch count negatively; the minute of the day must not.
  for (const method of ['vakya', 'modern'] as const)
    for (const date of ['1900-06-15', '1950-01-01', '1969-12-31', '1970-01-01']) {
      const found = moonDay(date, kualaLumpur, method);
      expect(found, `${method} ${date}`).not.toBeNull();
      for (const part of [found!.tithi, found!.nakshatra]) {
        expect(part.minute, `${method} ${date}`).toBeGreaterThanOrEqual(0);
        expect(part.minute, `${method} ${date}`).toBeLessThan(1440);
        expect(part.date >= date, `${method} ${date} ends ${part.date}`).toBe(true);
      }
    }
});
