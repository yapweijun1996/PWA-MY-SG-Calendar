// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { chineseLookup, lunarMonthLength, validateChinesePack } from './chinese-calendar';
import { normalizeHko } from '../../../scripts/hko-normalize.mjs';

const raw = JSON.parse(
  readFileSync(new URL('../../public/data/chinese-2026-2036.json', import.meta.url), 'utf8'),
);
const pack = validateChinesePack(raw);
// Expected values are transcribed from HKO annual PDF tables, not generated from CSV.
const references = [
  ['2026-01-01', 11, 13],
  ['2026-01-19', 12, 1],
  ['2026-02-16', 12, 29],
  ['2026-02-17', 1, 1],
  ['2026-03-19', 2, 1],
  ['2027-01-01', 11, 24],
  ['2027-01-08', 12, 1],
  ['2027-02-05', 12, 29],
  ['2027-02-06', 1, 1],
  ['2027-03-08', 2, 1],
] as const;
test.each(references)('PDF reference %s matches normalized lunar %i/%i', (date, month, day) => {
  const result = chineseLookup(date, pack);
  expect(result.status).toBe('available');
  if (result.status === 'available') expect([result.record.month, result.record.day]).toEqual([month, day]);
});
test('all 4018 days resolve and out-of-range cells stay unavailable', () => {
  for (const row of pack.records) expect(chineseLookup(row.date, pack).status).toBe('available');
  expect(chineseLookup('2025-12-31', pack)).toEqual({ status: 'unavailable', reason: 'outside-range' });
  expect(chineseLookup('2037-01-01', pack)).toEqual({ status: 'unavailable', reason: 'outside-range' });
  expect(chineseLookup('2026-02-17', null)).toEqual({ status: 'unavailable', reason: 'not-downloaded' });
});
// 2028 comes from the pinned HKO CSV and was independently reproduced by the experimental
// Rust astronomical core (cargo test); it is not cross-checked against the HKO PDF table.
test('2028 boundary and leap month are present and explicit', () => {
  expect(chineseLookup('2028-01-25', pack)).toMatchObject({
    status: 'available',
    record: { month: 12, day: 29 },
  });
  expect(chineseLookup('2028-01-26', pack)).toMatchObject({
    status: 'available',
    record: { month: 1, day: 1, yearCycle: '戊申年' },
  });
  const leap = pack.records.filter((r) => r.leapMonth && r.date.startsWith('2028'));
  expect(leap).toHaveLength(29);
  expect(leap.every((r) => r.month === 5)).toBe(true);
});
test('computed 2029-2036 boundaries and leap months match HKO legacy verification', () => {
  expect(chineseLookup('2029-01-01', pack)).toMatchObject({
    status: 'available',
    record: { month: 11, day: 17, yearCycle: '戊申年', zodiac: '猴' },
  });
  expect(chineseLookup('2029-02-13', pack)).toMatchObject({
    status: 'available',
    record: { month: 1, day: 1, yearCycle: '己酉年', zodiac: '雞' },
  });
  for (const [date, month] of [
    ['2031-04-22', 3],
    ['2033-12-22', 11],
    ['2036-07-23', 6],
  ] as const) {
    expect(chineseLookup(date, pack)).toMatchObject({
      status: 'available',
      record: { month, day: 1, leapMonth: true },
    });
  }
  expect(
    pack.records
      .filter((row) => row.leapMonth && row.day === 1 && !row.date.startsWith('2028'))
      .map((row) => [row.date, row.month]),
  ).toEqual([
    ['2031-04-22', 3],
    ['2033-12-22', 11],
    ['2036-07-23', 6],
  ]);
});
test('a 2026-2027 pack already saved on a device still validates', () => {
  const old = structuredClone(raw);
  old.version = 'hko-2026-2027-' + old.version.slice(-12);
  old.method = 'hko-table';
  old.end = '2027-12-31';
  old.sources = old.sources.slice(0, 2);
  old.records = old.records.slice(0, 730);
  expect(validateChinesePack(old).records).toHaveLength(730);
  const legacyWithoutKind = structuredClone(old);
  for (const source of legacyWithoutKind.sources) delete source.kind;
  expect(validateChinesePack(legacyWithoutKind).method).toBe('hko-table');
  const mixed = structuredClone(old);
  mixed.records = raw.records.slice(0, 1096);
  expect(() => validateChinesePack(mixed)).toThrow();
});
test('year-cycle data changes at lunar new year, not January 1', () => {
  expect(pack.records.find((r) => r.date === '2026-02-16')?.yearCycle).toBe('乙巳年');
  expect(pack.records.find((r) => r.date === '2026-02-17')?.yearCycle).toBe('丙午年');
  expect(pack.records.find((r) => r.date === '2029-02-12')?.yearCycle).toBe('戊申年');
  expect(pack.records.find((r) => r.date === '2029-02-13')?.yearCycle).toBe('己酉年');
});
test('invalid, duplicate and unproven records are rejected', () => {
  for (const mutate of [
    (p: typeof raw) => {
      p.records[1] = p.records[0];
    },
    (p: typeof raw) => {
      p.records[0].day = 31;
    },
    (p: typeof raw) => {
      p.sources[0].sha256 = 'bad';
    },
    (p: typeof raw) => {
      p.sources[3].sha256 = 'bad';
    },
    (p: typeof raw) => {
      p.sources[3].kind = 'hko-csv';
    },
    (p: typeof raw) => {
      p.records.pop();
    },
  ]) {
    const next = structuredClone(raw);
    mutate(next);
    expect(() => validateChinesePack(next)).toThrow();
  }
});
test('normalizer rejects unknown labels and preserves an explicit synthetic leap month', () => {
  const csv = readFileSync(new URL('../../../data/raw/hko/2026.csv', import.meta.url), 'utf8');
  expect(() => normalizeHko(csv.replace('十一月', 'unknown'), 2026)).toThrow();
  expect(normalizeHko(csv.replace('十一月', '閏十一月'), 2026)[0]?.leapMonth).toBe(true);
  expect(() => normalizeHko(csv.replace('1-Jan-26', '31-Feb-26'), 2026)).toThrow();
});

test('the pack range comes from its version, and a mismatched or out-of-range range is rejected', () => {
  const packFile = JSON.parse(
    readFileSync(new URL('../../public/data/chinese-2026-2036.json', import.meta.url), 'utf8'),
  );
  expect(validateChinesePack(packFile).end).toBe('2036-12-31');
  const hash = packFile.version.slice(-12);
  expect(() => validateChinesePack({ ...packFile, version: `lunar-2026-2029-${hash}` })).toThrow();
  expect(() => validateChinesePack({ ...packFile, version: `lunar-2027-2036-${hash}` })).toThrow();
  expect(() => validateChinesePack({ ...packFile, version: `lunar-1899-2036-${hash}` })).toThrow();
  expect(() => validateChinesePack({ ...packFile, version: `hko-2026-2036-${hash}` })).toThrow();
});

// Lengths follow from the month starts of the HKO tables above, such as 2026-02-17 and 2026-03-19.
test.each([
  ['2026-02-16', 29],
  ['2026-02-17', 30],
  ['2026-03-18', 30],
  ['2026-12-23', 30],
  ['2027-01-08', 29],
])('the lunar month of %s has %i days', (date, length) => {
  const result = chineseLookup(date, pack);
  expect(result.status === 'available' && lunarMonthLength(result.record, pack)).toBe(length);
});
test('gives no length for a month that runs past the pack', () => {
  const last = chineseLookup(pack.end, pack);
  expect(
    last.status === 'available' && last.record.day < 29 && lunarMonthLength(last.record, pack),
  ).toBeNull();
  expect(last.status === 'available' && lunarMonthLength(last.record, null)).toBeNull();
});
