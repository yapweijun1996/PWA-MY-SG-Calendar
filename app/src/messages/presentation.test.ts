// @vitest-environment node
import { expect, test } from 'vitest';
import { locales } from '../data/repository';
import { regions } from '../domain/regions';
import { chineseLookup, validateChinesePack } from '../domain/chinese-calendar';
import { readFileSync } from 'node:fs';
import { regionName, lunarDate, yearSymbol } from './presentation';
import { eventName } from './events';
import { catalogs } from './catalogs';

const pack = validateChinesePack(
  JSON.parse(readFileSync(new URL('../../public/data/chinese-2026-2036.json', import.meta.url), 'utf8')),
);
test('names keep all official subdivisions distinct without exposing keys', () => {
  for (const locale of locales) {
    const labels = regions.map((r) => regionName(r.id, locale, true));
    expect(new Set(labels).size).toBe(17);
    expect(labels.join(' ')).not.toMatch(/MY-\d\d/);
    expect(eventName('test-missing-translation', locale)).not.toContain('test-missing');
  }
  expect(regionName('MY-01', 'en', true)).toBe('Johor, Malaysia');
  expect(regionName('MY-01', 'zh-Hans')).toBe('柔佛');
});
test('the shipped holiday pack has no untranslated labels', () => {
  const { records } = JSON.parse(
    readFileSync(new URL('../../public/data/holidays-2026-2027.json', import.meta.url), 'utf8'),
  ) as { records: { nameKey: string }[] };
  for (const locale of locales)
    for (const { nameKey } of records) {
      const label = eventName(nameKey, locale);
      expect(label).not.toBe(nameKey);
      expect(label).not.toBe(eventName('test-missing-translation', locale));
      if (locale === 'en') expect(label).not.toMatch(/\p{Script=Han}/u);
    }
});
test('lunar month, leap day and year boundary use the existing table', () => {
  for (const [date, expected] of [
    ['2026-02-16', '十二月廿九'],
    ['2026-02-17', '正月初一'],
    ['2028-06-23', '闰五月初一'],
  ] as const) {
    const result = chineseLookup(date, pack);
    if (result.status !== 'available') throw Error('Expected a covered date');
    expect(lunarDate(result.record, 'zh-Hans')).toBe(expected);
    expect(yearSymbol(result.record, 'en')).not.toMatch(/\p{Script=Han}/u);
  }
  expect(catalogs.en.phaseFull).toBe('Full Moon');
  expect(catalogs['zh-Hans'].phaseFull).toBe('满月');
});
test('every lunar year in the shipped pack has a complete year name in every locale', () => {
  const years = new Map(pack.records.map((record) => [record.yearCycle, record]));
  expect(years.size).toBe(12);
  for (const locale of locales) {
    const labels = [...years.values()].map((record) => yearSymbol(record, locale));
    expect(new Set(labels).size).toBe(12);
    for (const label of labels) {
      if (locale === 'zh-Hans') expect(label).toMatch(/^..年 · [鼠牛虎兔龙蛇马羊猴鸡狗猪]$/u);
      else {
        expect(label).toMatch(/^\p{L}+ · .+: .+$/u);
        expect(label).not.toMatch(/\p{Script=Han}/u);
      }
    }
  }
});
