// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { dayAdvice, firstNames, specialDays, type AdvicePack } from './day-advice';

const pack = JSON.parse(
  readFileSync(new URL('../data/day-advice.json', import.meta.url), 'utf8'),
) as AdvicePack;
const zh = (names: [string, ...string[]][]) => names.map(([name]) => name);
const RAT = 0;

test('the whole table is present and never lists one activity on both sides', () => {
  expect(pack.rows).toHaveLength(720);
  for (const [suitable, avoid] of pack.rows) {
    expect(suitable.length + avoid.length).toBeGreaterThan(0);
    expect(suitable.filter((id) => avoid.includes(id))).toEqual([]);
  }
  for (const names of pack.activities) expect(names.every(Boolean) && names.length).toBe(4);
});
// Read separately from the scan before the table was transcribed: docs/TONG-SHENG-RULE-FIELDS.md.
test.each([
  [2, ['祈福', '嫁娶', '移徙', '修造动土', '安葬'], ['冠带', '栽种']],
  [3, ['出行', '开市', '修造动土'], ['祭祀', '结婚姻', '移徙']],
  [5, ['祭祀', '嫁娶', '修造动土'], ['解除', '栽种']],
  [7, [], ['诸事不宜']],
  [8, ['伐木', '畋猎'], ['祈福', '出行', '结婚姻', '嫁娶', '移徙', '安床', '修造动土', '开市', '安葬']],
  [9, ['嫁娶', '开市', '安葬'], ['安床', '修造动土', '破土']],
  [13, [], ['诸事不宜']],
])('子 month, day pillar %i', (position, suitable, avoid) => {
  const row = dayAdvice(pack, RAT, position)!;
  expect(zh(row.suitable)).toEqual(expect.arrayContaining(suitable));
  expect(zh(row.avoid)).toEqual(expect.arrayContaining(avoid));
  if (!suitable.length) expect(row.suitable).toEqual([]);
});
test('a long list opens with six to nine names, everyday matters before the others', () => {
  const { suitable, avoid } = dayAdvice(pack, RAT, 8)!;
  expect(firstNames(suitable)).toBeNull();
  expect(zh(avoid.filter((name) => firstNames(avoid)!.has(name)))).toEqual([
    '出行',
    '嫁娶',
    '移徙',
    '安床',
    '剃头',
    '求医疗病',
    '修造动土',
    '开市',
    '立券',
  ]);
  for (const row of pack.rows)
    for (const ids of [row[0], row[1]]) {
      const first = firstNames(ids.map((id) => pack.activities[id]!));
      expect(first === null).toBe(ids.length <= 12);
      if (first) expect(first.size >= 6 && first.size <= 9).toBe(true);
    }
});
test('good and bad spirits of the worked day', () => {
  const row = dayAdvice(pack, RAT, 8)!;
  expect(zh(row.good)).toEqual(['要安']);
  expect(zh(row.bad)).toEqual(['月煞', '月虚', '月害', '四击', '勾陈']);
  expect(dayAdvice(pack, RAT, 0)).toBeNull();
  expect(dayAdvice(pack, RAT, 61)).toBeNull();
});
test('special days come from the solar terms, the year stem and the lunar month', () => {
  const plain = { yearStem: 2, position: 1, lastLunarDay: false };
  expect(specialDays('2026-12-21', plain)).toEqual(['four-partings']);
  expect(specialDays('2026-12-22', plain)).toEqual([]);
  expect(specialDays('2026-02-03', plain)).toEqual(['four-severings']);
  expect(specialDays('2026-12-27', { ...plain, position: 12 })).toEqual(['shang-shuo']);
  expect(specialDays('2024-06-01', { yearStem: 0, position: 60, lastLunarDay: true })).toEqual([
    'shang-shuo',
    'month-end',
  ]);
});
