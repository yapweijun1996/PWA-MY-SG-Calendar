// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { buildChart, type Birth, type Engine } from './facts';
import { built, nodeEngine } from './nodeEngine.fixture';
import { landing, seat } from './stars';

const signal = new AbortController().signal;
const birth = (date: string, time: string, patch: Partial<Birth> = {}): Birth => ({
  name: '',
  sex: 'male',
  city: 'SG',
  date,
  minute: Number(time.slice(0, 2)) * 60 + Number(time.slice(3)),
  solar: false,
  policy: 1,
  ...patch,
});
describe.skipIf(!built)('Zi Wei placements beside the pillars', () => {
  // Life palaces that another engine gave for the same invented births, by the civil clock.
  test.each([
    ['2000-06-15', '09:15', 'SG', 1],
    ['2000-06-15', '10:45', 'SG', 1],
    ['1991-03-08', '22:59', 'MY-07', 3],
    ['1991-03-08', '23:01', 'MY-07', 2],
  ])('%s %s in %s', async (date, time, city, life) => {
    const { stars } = await buildChart(birth(date, time, { city }), await nodeEngine(), signal);
    expect(stars!.palaces[0]).toBe(life);
  });
  test('the changes follow the lunar year, which can differ from the year pillar', async () => {
    const engine = await nodeEngine();
    const of = async (date: string) =>
      (await buildChart(birth(date, '12:00'), engine, signal)).stars!.changes;
    // Both dates are after the solar term and before the lunar new year.
    expect(await of('1996-02-12')).toEqual([1, 11, 0, 7]);
    expect(await of('2027-02-05')).toEqual([4, 1, 16, 5]);
  });
  test('one person has one birth hour, also by solar time across midnight', async () => {
    const real = await nodeEngine();
    let hour = -1;
    const engine: Engine = {
      ...real,
      ziwei: async (data, abort) => {
        const result = await real.ziwei(data, abort);
        if (!('unavailable' in result)) hour = result.hourBranch;
        return result;
      },
    };
    for (let minute = 0; minute < 1440; minute += 7) {
      const input = { ...birth('1992-04-17', '00:00', { city: 'MY-14', solar: true }), minute };
      expect((await buildChart(input, engine, signal)).pillars[3]!.branch).toBe(hour);
    }
  });
  test('without a birth time, or when it fails, the BaZi chart stays', async () => {
    const real = await nodeEngine();
    const input = birth('1992-04-17', '14:30');
    expect((await buildChart({ ...input, minute: null }, real, signal)).stars).toBeNull();
    const broken: Engine = { ...real, ziwei: () => Promise.reject(new Error('timeout')) };
    const { stars, ...rest } = await buildChart(input, broken, signal);
    const { stars: placed, ...same } = await buildChart(input, real, signal);
    expect(stars).toBeNull();
    expect(rest).toEqual(same);
    // Placements only: the lunar birth date stays out of the chart that tools read.
    expect(Object.keys(placed!).sort()).toEqual(['at', 'changes', 'palaces', 'year']);
  });
  test('what one person sends to another lands on a palace of the other', async () => {
    const engine = await nodeEngine();
    const a = (await buildChart(birth('1992-04-17', '14:30'), engine, signal)).stars!;
    const b = (await buildChart(birth('1994-08-12', '09:20'), engine, signal)).stars!;
    const { lu, ji } = landing(a, b);
    expect(b.palaces[lu!]).toBe(b.at[a.changes[0]!]);
    expect(b.palaces[ji!]).toBe(b.at[a.changes[3]!]);
    for (let id = 0; id < 12; id++) expect(seat(a, id).stars.length).toBeGreaterThan(0);
  });
});
