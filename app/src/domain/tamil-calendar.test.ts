// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { capitals } from './capitals';
import { addDays } from './civil-date';
import { tamilDate, tamilEntry, type TamilMethod } from './tamil-calendar';

const kualaLumpur = capitals['MY-14']!;
const at = (date: string, method: TamilMethod, place = kualaLumpur) => {
  const { month, day } = tamilDate(date, place, method)!;
  return `${month}/${day}`;
};
/** Solar month `month` (1 is Chithirai) of the Tamil year that begins in April of `year`. */
const index = (year: number, month: number) => (year + 3101) * 12 + month - 1;

test('Vakya gives every Tamil date of the Malaysia Hindu Sangam calendar for 2023', () => {
  const rows = readFileSync(
    new URL('../../../tests/fixtures/tamil-dates-mhs-2023.csv', import.meta.url),
    'utf8',
  )
    .split('\n')
    .filter((line) => /^\d/.test(line))
    .map((line) => line.trim().split(','));
  expect(rows).toHaveLength(24);
  const matches = (method: TamilMethod) =>
    rows.filter(([date, month, day]) => at(date!, method) === `${month}/${day}`).length;
  expect(matches('vakya')).toBe(24);
  // The modern method is another tradition, not a more exact copy of this one.
  expect(matches('modern')).toBe(19);
});

test('month entries agree with published times, UTC+8', () => {
  const near = (
    method: TamilMethod,
    year: number,
    month: number,
    date: string,
    time: string,
    limit: number,
  ) => {
    const entry = tamilEntry(method, index(year, month))!;
    expect(entry.date).toBe(date);
    const minutes = Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
    expect(Math.abs(entry.minute - minutes), `${method} ${date}`).toBeLessThanOrEqual(limit);
  };
  // Malaysia Hindu Sangam, then prohithar.com (Indian time plus 2:30).
  near('vakya', 2020, 1, '2020-04-13', '22:04', 7);
  near('vakya', 2026, 1, '2026-04-14', '11:15', 7);
  near('vakya', 2025, 10, '2026-01-14', '21:23', 7);
  near('vakya', 2025, 11, '2026-02-13', '08:19', 7);
  near('vakya', 2025, 12, '2026-03-15', '03:26', 7);
  near('vakya', 2026, 5, '2026-08-17', '21:06', 7);
  near('vakya', 2026, 6, '2026-09-17', '21:58', 7);
  near('modern', 2025, 11, '2026-02-13', '06:39', 1.5);
  near('modern', 2025, 12, '2026-03-15', '03:33', 1.5);
  near('modern', 2026, 5, '2026-08-17', '10:28', 1.5);
  near('modern', 2026, 6, '2026-09-17', '10:23', 1.5);
});

test('the methods differ where the almanacs differ', () => {
  expect([at('2026-01-15', 'vakya'), at('2026-01-15', 'modern')]).toEqual(['10/1', '10/2']);
  expect([at('2026-04-14', 'vakya'), at('2026-04-14', 'modern')]).toEqual(['1/1', '1/1']);
  // Mattu Pongal, the second day of Thai, in Singapore's Little India.
  expect(at('2026-01-16', 'vakya', capitals.SG)).toBe('10/2');
});

test('names the year and marks a month that begins close to sunset', () => {
  expect(tamilDate('2026-04-13', kualaLumpur, 'vakya')!.year).toBe(38);
  expect(tamilDate('2026-04-14', kualaLumpur, 'vakya')!.year).toBe(39);
  expect(tamilDate('2027-04-14', kualaLumpur, 'vakya')!.year).toBe(40);
  expect(tamilDate('2026-12-23', kualaLumpur, 'vakya')).toEqual({
    month: 9,
    day: 8,
    year: 39,
    uncertain: true,
  });
  expect(tamilDate('2026-11-23', kualaLumpur, 'vakya')!.uncertain).toBe(false);
});

test('days run on without a gap and stop outside the range', () => {
  for (const method of ['vakya', 'modern'] as const) {
    let before = tamilDate('2025-12-31', kualaLumpur, method)!;
    for (let date = '2026-01-01'; date < '2028-01-01'; date = addDays(date, 1)) {
      const now = tamilDate(date, kualaLumpur, method)!;
      if (now.day === 1) {
        expect(now.month).toBe((before.month % 12) + 1);
        expect(before.day).toBeGreaterThanOrEqual(29);
        expect(before.day).toBeLessThanOrEqual(32);
      } else expect([now.month, now.day]).toEqual([before.month, before.day + 1]);
      before = now;
    }
    expect(tamilDate('2100-12-31', kualaLumpur, method)).not.toBeNull();
    expect(tamilDate('1900-01-01', kualaLumpur, method)).toBeNull();
    expect(tamilDate('2101-06-01', kualaLumpur, method)).toBeNull();
    expect(tamilDate('nonsense', kualaLumpur, method)).toBeNull();
  }
});
