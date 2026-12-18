import { expect, test } from 'vitest';
import { solarTermLongitudes, solarTermName } from './solar-terms';
import { locales } from '../data/repository';

test('all 24 terms have a name in every locale, with stable multiples of 15 as ids', () => {
  expect(solarTermLongitudes).toEqual(Array.from({ length: 24 }, (_, i) => i * 15));
  for (const locale of locales) {
    const names = solarTermLongitudes.map((longitude) => solarTermName(longitude, locale));
    expect(names.every((name) => name.length > 0)).toBe(true);
    expect(new Set(names).size).toBe(24);
  }
  expect(solarTermName(270, 'zh-Hans')).toBe('冬至');
  expect(solarTermName(270, 'en')).toBe('Winter Solstice');
  expect(solarTermName(255, 'en')).toBe('Major Snow');
  expect(solarTermName(7, 'en')).toBe('');
});
