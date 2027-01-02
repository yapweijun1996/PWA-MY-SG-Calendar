import { expect, test } from 'vitest';
import { buildChart } from './facts';
import { lifeTrigram, sidesOf } from './house';
import { built, nodeEngine } from './nodeEngine.fixture';

test('opposite nine-year cycles, including both centre assignments', () => {
  for (let year = 1900; year <= 2100; year++) {
    const i = (year - 1900) % 9;
    expect(lifeTrigram(year, 'male')).toBe([1, 9, 8, 7, 6, 2, 4, 3, 2][i]);
    expect(lifeTrigram(year, 'female')).toBe([8, 6, 7, 8, 9, 1, 2, 3, 4][i]);
  }
});

const birth = {
  sex: 'male' as const,
  born: { year: 1984, month: 6, day: 1 },
  noon: { month: false, decades: false },
};

test('all eight trigrams clockwise from north, from 1987 to 1994', () => {
  const rows = [
    '07231654',
    '15320476',
    '70465312',
    '36102745',
    '24013567',
    '63574021',
    '42756130',
    '51647203',
  ];
  rows.forEach((row, i) => {
    const born = { ...birth.born, year: 1987 + i };
    expect(sidesOf({ ...birth, born, pillars: [{ stem: (i + 3) % 10, branch: i + 3 }] })).toEqual(
      [...row].map(Number),
    );
  });
});

test('a missing or mismatched year pillar gives no sides', () => {
  for (const pillars of [[], [{ stem: 0, branch: 2 }], [{ stem: 2, branch: 0 }]])
    expect(sidesOf({ ...birth, pillars })).toBeNull();
});

test.skipIf(!built)('the year follows the Li Chun crossing, never a noon guess', async () => {
  const engine = await nodeEngine();
  const at = (date: string, minute: number | null) =>
    buildChart(
      { date, minute, city: 'SG', sex: 'male', name: '', policy: 1, solar: false },
      engine,
      new AbortController().signal,
    );
  expect(sidesOf(await at('2024-02-04', 720))?.join('')).toBe('07231654');
  expect(sidesOf(await at('2024-02-04', 1200))?.join('')).toBe('15320476');
  const unknown = await at('2024-02-04', null);
  expect(unknown.noon.month).toBe(true);
  expect(sidesOf(unknown)).toBeNull();
  const march = await at('2024-03-05', null);
  expect(march.noon.month).toBe(true);
  expect(sidesOf(march)?.join('')).toBe('15320476');
});
