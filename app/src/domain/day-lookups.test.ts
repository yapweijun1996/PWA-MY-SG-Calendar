import { expect, it } from 'vitest';
import { addDays, weekday } from './civil-date';
import { dayCycle } from './day-cycle';
import {
  dayElements,
  dayStemBranch,
  fetusPlace,
  fortuneDirection,
  joyDirection,
  mansionIndex,
  nayinIndex,
  wealthDirection,
} from './day-lookups';
import { almanacNames, fetusName, pengzuText } from '../messages/almanac';

const nayin = (date: string) => almanacNames.nayin[nayinIndex(date)!]![0];

it.each([
  ['2026-12-16', '海中金', 'northeast'], // 甲子
  ['2026-12-23', '路旁土', 'southwest'], // 辛未
  ['2027-01-15', '沙中金', 'northeast'], // 甲午
  ['2027-01-30', '大驿土', 'northeast'], // 己酉
  ['2027-02-13', '大海水', 'southeast'], // 癸亥
])('matches the researched tables on %s', (date, name, joy) => {
  expect(nayin(date)).toBe(name);
  expect(joyDirection(date)).toBe(joy);
});

it('agrees with the arithmetic check recorded in 協紀 volume 1 for all thirty pairs', () => {
  const stem = [9, 8, 7, 6, 5],
    branch = [9, 8, 7, 6, 5, 4];
  // The remainder names an element; the pair takes the element that one generates.
  const generated: Record<number, string> = { 1: '木', 2: '土', 3: '火', 4: '水', 0: '金' };
  for (let day = 0; day < 60; day += 2) {
    const date = addDays('2026-12-16', day);
    const sum = [0, 1].reduce((total, i) => {
      const p = dayCycle(addDays(date, i))!.position - 1;
      return total + stem[p % 5]! + branch[p % 6]!;
    }, 0);
    expect(nayin(date).slice(-1)).toBe(generated[(49 - sum) % 5]);
  }
});

it('counts the lodges without a break, each on the weekday of its luminary', () => {
  for (let date = '2026-01-01'; date <= '2028-12-30'; date = addDays(date, 1)) {
    const index = mansionIndex(date)!;
    expect(almanacNames.mansions[index]![0][1]).toBe('日月火水木金土'[weekday(date)]);
    expect(mansionIndex(addDays(date, 1))).toBe((index + 1) % 28);
  }
  expect(almanacNames.mansions[mansionIndex('2026-12-23')!]![0]).toBe('壁水貐');
});

it('gives the chosen fortune direction and nothing outside the supported range', () => {
  expect(fortuneDirection('2026-12-22')).toBe('southwest');
  expect(fortuneDirection('2026-12-23')).toBe('northwest');
  expect(fortuneDirection('2101-01-01')).toBeNull();
  expect(nayinIndex('2101-01-01')).toBeNull();
  expect(mansionIndex('2025-12-31')).toBeNull();
  expect(mansionIndex('2029-01-01')).toBeNull();
});

// Worked rows of docs/TONG-SHENG-TABLE-FIELDS.md, section "Test vectors".
it.each([
  ['2026-12-16', '木水', 'northeast', '甲不开仓 子不问卜'], // 甲子
  ['2026-12-22', '金火', 'east', '庚不经络 午不苫盖'], // 庚午
  ['2026-12-23', '金土', 'east', '辛不合酱 未不服药'], // 辛未
  ['2026-12-31', '土木', 'north', '己不破券 卯不穿井'], // 己卯
  ['2027-01-15', '木火', 'northeast', '甲不开仓 午不苫盖'], // 甲午
  ['2027-01-30', '土金', 'north', '己不破券 酉不会客'], // 己酉
  ['2027-02-13', '水水', 'south', '癸不词讼 亥不嫁娶'], // 癸亥
])('gives the elements, wealth direction and taboo lines on %s', (date, elements, wealth, taboo) => {
  const { stem, branch } = dayElements(date)!;
  expect([stem, branch].map((i) => almanacNames.elements[i]![0]).join('')).toBe(elements);
  expect(wealthDirection(date)).toBe(wealth);
  const key = dayStemBranch(date)!;
  expect(pengzuText(key.stem, key.branch, 'en')[0]).toBe(taboo);
});

it('starts every taboo line with its own stem or branch', () => {
  for (let day = 0; day < 60; day += 1) {
    const date = addDays('2026-12-16', day);
    const { stem, branch } = dayStemBranch(date)!;
    const [first, last] = pengzuText(stem, branch, 'zh-Hans')[0].split(' ');
    expect(first![0]! + last![0]!).toBe(dayCycle(date)!.name);
  }
});

// The sixty cells of modern tables as recorded in the research, from 甲子.
const fetusTable = `
  占门碓外东南 碓磨厕外东南 厨灶炉外正南 仓库门外正南 房床栖外正南 占门床外正南
  占碓磨外正南 厨灶厕外西南 仓库炉外西南 房床门外西南 占门栖外西南 碓磨床外西南
  厨灶碓外西南 仓库厕外正西 房床炉外正西 占大门外正西 碓磨栖外正西 厨灶床外正西
  仓库碓外西北 房床厕外西北 占门炉外西北 碓磨门外西北 厨灶栖外西北 仓库床外西北
  房床碓外正北 占门厕外正北 碓磨炉外正北 厨灶门外正北 仓库栖外正北 占房床房内北
  占门碓房内北 碓磨厕房内北 厨灶炉房内北 仓库门房内北 房床栖房内中 占门床房内中
  占碓磨房内南 厨灶厕房内南 仓库炉房内南 房床门房内西 占门栖房内东 碓磨床房内东
  厨灶碓房内东 仓库厕房内东 房床炉房内中 占大门外东北 碓磨栖外东北 厨灶床外东北
  仓库碓外东北 房床厕外东北 占门炉外东北 碓磨门外正东 厨灶栖外正东 仓库床外正东
  房床碓外正东 占门厕外正东 碓磨炉外东南 厨灶门外东南 仓库栖外东南 占房床外东南
`;
it('builds the sixty 胎神 cells from the place and direction rules', () => {
  const { directions, fetusAreas } = almanacNames;
  const built = Array.from({ length: 60 }, (_, day) => {
    const f = fetusPlace(addDays('2026-12-16', day))!;
    const side = f.direction === 'centre' ? '中' : directions[f.direction][0];
    const area = fetusAreas[f.inside ? 'inside' : 'outside'][0];
    return fetusName(f.stem, f.branch, 'en')[0] + area + (!f.inside && side.length === 1 ? '正' : '') + side;
  });
  expect(built).toEqual(fetusTable.trim().split(/\s+/));
});

it('has no four-field value outside the supported range', () => {
  for (const lookup of [wealthDirection, dayElements, dayStemBranch, fetusPlace])
    expect(lookup('2101-01-01')).toBeNull();
});
