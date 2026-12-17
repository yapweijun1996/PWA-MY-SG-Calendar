import { expect, test } from 'vitest';
import { breaks, distance } from './planning';

test('a Thursday bridges to Saturday with one explicit day of leave', () => {
  expect(breaks(new Set(['2026-01-01']), 6, '2026-01-01')).toEqual([
    { start: '2026-01-01', end: '2026-01-04', leave: '2026-01-02', length: 4 },
  ]);
});
test('changing the weekend changes the bridge without inventing an observed date', () => {
  expect(breaks(new Set(['2026-01-01']), 5, '2026-01-01')).toEqual([
    { start: '2026-01-01', end: '2026-01-03', leave: null, length: 3 },
  ]);
  expect(breaks(new Set(['2026-01-03']), 6, '2026-01-01')).toEqual([]);
});
test('adjacent holidays are merged, counted once and never start in the past', () => {
  expect(breaks(new Set(['2026-01-01', '2026-01-02']), 6, '2026-01-01')).toEqual([
    { start: '2026-01-01', end: '2026-01-04', leave: null, length: 4 },
  ]);
  expect(distance('2026-12-31', '2027-01-01')).toBe(1);
  expect(breaks(new Set(['2026-01-01']), 6, '2026-01-02')).toEqual([]);
});
