// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { clock, skyTimes, solarTermOn, termInstant, termMinute } from './sky-times';

const rows = (name: string) =>
  readFileSync(new URL(`../../../tests/fixtures/${name}`, import.meta.url), 'utf8')
    .split('\n')
    .filter((line) => /^[\w-]+,\d/.test(line))
    .map((line) => line.trim().split(','));
const minutes = (time: string) => (time ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) : null);

test('rise and set agree with the US Naval Observatory to one minute', () => {
  const sample = rows('rise-set-usno-sample.csv');
  expect(sample).toHaveLength(95);
  for (const [region, latitude, longitude, date, ...expected] of sample) {
    const got = skyTimes(date!, { latitude: Number(latitude), longitude: Number(longitude) })!;
    [got.sun.rise, got.sun.set, got.moon.rise, got.moon.set].forEach((value, i) => {
      const want = minutes(expected[i]!);
      if (want === null) expect(value, `${region} ${date} ${i}`).toBeNull();
      else expect(Math.abs(value! - want), `${region} ${date} ${i}`).toBeLessThanOrEqual(1);
    });
    expect(Math.abs(got.illumination * 100 - parseInt(expected[4]!)), `${region} ${date}`).toBeLessThan(1);
  }
});

test('solar terms agree with the JPL ephemeris', () => {
  const all = rows('solar-terms-jpl-1900-2100.csv');
  expect(all.length).toBeGreaterThan(4800);
  for (const [year, longitude, text] of all) {
    const jd = Number(text);
    const date = new Date((jd - 2440587.5 + 8 / 24) * 86400000).toISOString().slice(0, 10);
    const gap = Math.abs(termInstant(date, Number(longitude)) - jd) * 1440;
    // Later years also differ by the predicted rotation of the Earth.
    expect(gap, `${date} ${longitude}`).toBeLessThan(Number(year) < 2050 ? 1.1 : 3);
  }
});

test('a term has a time only on its own civil day', () => {
  expect(clock(termMinute('2026-12-22', 270)!)).toBe('04:50');
  expect(termMinute('2026-12-21', 270)).toBeNull();
  expect(termMinute('2026-12-23', 270)).toBeNull();
  expect(termMinute('1899-12-22', 270)).toBeNull();
  expect(['2026-12-21', '2026-12-22', '2026-12-23', '2027-03-21'].map(solarTermOn)).toEqual([
    null,
    270,
    null,
    0,
  ]);
  expect(skyTimes('2101-01-01', { latitude: 1.29, longitude: 103.85 })).toBeNull();
});
