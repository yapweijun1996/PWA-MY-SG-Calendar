// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { composeSelf, wordsFor } from './compose';
import { buildChart, type Birth, type Engine } from './facts';
import { built, nodeEngine } from './nodeEngine.fixture';
import { decodeSigns } from './signs';

const signal = new AbortController().signal;
const birth = (date: string, minute: number | null, patch: Partial<Birth> = {}): Birth => ({
  name: '',
  sex: 'male',
  city: 'SG',
  date,
  minute,
  solar: false,
  policy: 1,
  ...patch,
});

test('a reply with impossible signs is refused', () => {
  const none = [-1, -1, -1, -1];
  expect(decodeSigns([0, 1, 5, -1, 11, 0, 3, -1, 4, 3], true)).toEqual({
    sun: { sign: 0, near: [1] },
    moon: { sign: 5, near: [] },
    rising: { sign: 11, near: [0] },
    venus: { sign: 3, near: [] },
    mars: { sign: 4, near: [3] },
  });
  expect(decodeSigns([0, 1, 5, -1, -1, -1, 4, 3, -1, -1], false)).toMatchObject({
    sun: { sign: null, near: [0, 1] },
    venus: { sign: null, near: [4, 3] },
    mars: null,
  });
  // A page beside the engine of an earlier release loses only the planets.
  expect(decodeSigns([0, 1, 5, -1, 11, 0, NaN, NaN, NaN, NaN], true)).toMatchObject({
    moon: { sign: 5 },
    venus: null,
    mars: null,
  });
  for (const [row, known] of [
    [[0, NaN, 5, -1, 11, 0, ...none], true],
    [[NaN, NaN, 5, -1, 11, 0, ...none], true],
    [[0, 2, 5, -1, 11, 0, ...none], true],
    [[12, -1, 5, -1, 11, 0, ...none], true],
    [[0, -1, -1, -1, 11, 0, ...none], true],
    [[0, -1, 5, -1, -1, -1, ...none], true],
    [[0, -1, 5, -1, 3, -1, ...none], false],
    [[0, -1, 5, -1, 11, 0, 2, 5, -1, -1], true],
    [[0, -1, 5, -1, 11, 0], true],
    ['fetch-failed', false],
  ] as const)
    expect(() => decodeSigns(row, known)).toThrow('invalid-reply');
});

describe.skipIf(!built)('Western signs beside the pillars', () => {
  test('follow the civil clock and the place, never solar time or the 23:00 rule', async () => {
    const engine = await nodeEngine();
    const of = async (b: Birth) => (await buildChart(b, engine, signal)).signs;
    for (const minute of [5, 870, 1400]) {
      const plain = await of(birth('1992-04-17', minute, { city: 'MY-14' }));
      expect(plain!.rising!.sign).not.toBeNull();
      for (const policy of [0, 1, 2])
        expect(await of(birth('1992-04-17', minute, { city: 'MY-14', solar: true, policy }))).toEqual(plain);
    }
  });
  test('Venus and Mars cover 1925 to 2045, and a day of change names both signs', async () => {
    const engine = await nodeEngine();
    const of = async (date: string, minute: number | null = 720) =>
      (await buildChart(birth(date, minute), engine, signal)).signs!;
    for (const date of ['1924-12-31', '2046-01-01']) {
      const s = await of(date).catch(() => null);
      if (s) expect([s.venus, s.mars, s.sun.sign === null]).toEqual([null, null, false]);
    }
    // Between the NASA JPL samples of February and May 1992, Venus is mid Aries and Mars mid Pisces.
    expect(await of('1992-04-17')).toMatchObject({
      venus: { sign: 0, near: [] },
      mars: { sign: 11, near: [] },
    });
    // Retrograde: both go back into the sign before.
    expect((await of('2025-03-27', null)).venus).toEqual({ sign: null, near: [0, 11] });
    expect((await of('2025-01-06', null)).mars).toEqual({ sign: null, near: [4, 3] });
  });
  test('the rising sign goes round the whole zodiac in one day', async () => {
    const engine = await nodeEngine();
    const seen = new Set<number>();
    for (let minute = 0; minute < 1440; minute += 20)
      seen.add((await buildChart(birth('1992-04-17', minute), engine, signal)).signs!.rising!.sign!);
    expect(seen.size).toBe(12);
  });
  test('an unknown time gives no rising sign, and no sign that changed on that day', async () => {
    const engine = await nodeEngine();
    let open = 0;
    for (let day = 1; day <= 28; day++) {
      const date = `1993-04-${String(day).padStart(2, '0')}`;
      const { sun, moon, rising } = (await buildChart(birth(date, null), engine, signal)).signs!;
      expect(rising).toBeNull();
      for (const s of [sun, moon]) expect(s.near).toHaveLength(s.sign === null ? 2 : 0);
      if (day === 20) expect(sun).toEqual({ sign: null, near: [0, 1] });
      if (moon.sign !== null) continue;
      open++;
      // The first and the last minute of that day are the two signs that the page names.
      const [early, late] = await Promise.all(
        [0, 1439].map(async (m) => (await buildChart(birth(date, m), engine, signal)).signs!.moon.sign),
      );
      expect([early, late]).toEqual(moon.near);
    }
    expect(open).toBeGreaterThan(9);
  });
  test('a failure costs only the signs, and other languages do not show them', async () => {
    const real = await nodeEngine();
    const broken: Engine = { ...real, signs: () => Promise.reject(new Error('timeout')) };
    const input = birth('1992-04-17', 870);
    const { signs, ...rest } = await buildChart(input, broken, signal);
    const { signs: placed, ...same } = await buildChart(input, real, signal);
    expect(signs).toBeNull();
    expect(rest).toEqual(same);
    expect(placed!.sun.sign).toBe(0);
    const now = new Date('2026-12-28T04:00:00Z');
    for (const lang of ['en', 'ms'])
      expect(
        composeSelf(await buildChart(input, real, signal), wordsFor(lang), now, { job: null, love: null })
          .sky,
      ).toBeNull();
  });
});
