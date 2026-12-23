import { expect, test } from 'vitest';
import sources from '../data/school-sources.json';
import { schoolName } from '../messages/school';
import { schoolOn, schoolSchedule, validateSchoolPack } from './school-holidays';

// Every date here is invented, for a year without notices. The real dates have no open licence and
// stay out of the repository, with their own tests in school-holidays.local.test.ts.
const raw = {
  schemaVersion: 1,
  kind: 'school-holidays',
  years: [2099],
  verifiedAt: '2026-12-23',
  sources,
  records: [
    {
      id: 'example-late',
      kind: 'break',
      nameKey: 'term-1',
      startDate: '2099-04-10',
      endDate: '2099-04-20',
      country: 'MY',
      subdivisionIds: ['MY-02', 'MY-03'],
      sourceRefs: ['kpm-2026'],
    },
    {
      id: 'example-early',
      kind: 'day-off',
      nameKey: 'deepavali',
      startDate: '2099-02-02',
      endDate: '2099-02-02',
      country: 'MY',
      subdivisionIds: ['MY-02'],
      sourceRefs: ['kpm-2026'],
    },
    {
      id: 'example-sg',
      kind: 'break',
      nameKey: 'june',
      startDate: '2099-04-15',
      endDate: '2099-04-16',
      country: 'SG',
      subdivisionIds: [],
      levels: ['primary', 'jc1'],
      sourceRefs: ['moe-2026'],
    },
  ],
};
const pack = validateSchoolPack(raw);
const on = (date: string, region: string) => schoolOn(pack, region, date).map((r) => r.id);

test('ranges include both ends and stay with their own region', () => {
  expect(on('2099-04-10', 'MY-02')).toEqual(['example-late']);
  expect(on('2099-04-20', 'MY-03')).toEqual(['example-late']);
  expect(on('2099-04-09', 'MY-02')).toEqual([]);
  expect(on('2099-04-21', 'MY-02')).toEqual([]);
  expect(on('2099-04-15', 'MY-01')).toEqual([]);
  expect(on('2099-04-15', 'SG')).toEqual(['example-sg']);
  expect(on('2099-04-15', 'nowhere')).toEqual([]);
  expect(schoolOn(null, 'SG', '2099-04-15')).toEqual([]);
});
test('the schedule of a region is in date order', () => {
  expect(schoolSchedule(pack, 'MY-02').map((r) => r.id)).toEqual(['example-early', 'example-late']);
});

test('every name exists in four languages', () => {
  for (const nameKey of (
    'term-1 mid-year term-2 year-end march june september youth-day teachers-day childrens-day ' +
    'after-national-day chinese-new-year christmas deepavali hari-raya-haji hari-raya-puasa labour-day vesak'
  ).split(' '))
    for (const locale of ['en', 'zh-Hans', 'ms', 'ta'] as const)
      expect(schoolName({ ...pack.records[1]!, nameKey }, locale)).not.toMatch(
        /unavailable|暂无|tidak tersedia|கிடைக்கவில்லை/,
      );
});

test('rejects a broken pack', () => {
  for (const change of [
    { endDate: '2099-01-01' },
    { startDate: '2099-02-30' },
    { subdivisionIds: [] },
    { subdivisionIds: ['MY-99'] },
    { country: 'SG' },
    { levels: ['university'] },
    { levels: [] },
    { kind: 'public-holiday' },
    { sourceRefs: ['moe-2026'] },
    { sourceRefs: [] },
    { id: raw.records[1]!.id },
  ]) {
    const next = structuredClone(raw) as { records: object[] };
    next.records[0] = { ...next.records[0], ...change };
    expect(() => validateSchoolPack(next), JSON.stringify(change)).toThrow('Invalid school record');
  }
});
