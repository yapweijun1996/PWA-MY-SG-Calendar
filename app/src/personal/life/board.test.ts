// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { addDays } from '../../domain/civil-date';
import { namePosition } from '../../domain/day-cycle';
import { solarTermOn } from '../../domain/sky-times';
import { blockOn, boardOf, layOut } from './board';

const stems = '甲乙丙丁戊己庚辛壬癸';
const board = (yang: boolean, ju: number, day: string, hour: string) => {
  const b = layOut(yang, ju, namePosition(day)! - 1, '子丑寅卯辰巳午未申酉戌亥'.indexOf(hour[1]!));
  expect(stems[b.hour.stem]).toBe(hour[0]);
  const find = (test: (c: (typeof b.cells)[number]) => boolean) => b.cells.find(test)!.palace;
  return {
    star: (home: number) => find((c) => c.star === home),
    gate: (home: number) => find((c) => c.gate === home),
    god: (n: number) => find((c) => c.god === n),
    sky: (stem: string) => find((c) => c.heaven.includes(stems.indexOf(stem))),
    lead: b.lead,
  };
};
// Boards worked out in 奇門遁甲統宗 and 遁甲演義 (Ming).
test('worked boards of the old books', () => {
  // 小滿中局, 陽二, 壬申日 丙午時: 天心 to 9, 開 with 丙 in 8, 丁 with 景 in 7, 乙 with 杜 in 2.
  let b = board(true, 2, '壬申', '丙午');
  expect([b.lead, b.star(6), b.gate(6), b.sky('丙'), b.sky('丁'), b.gate(9), b.sky('乙'), b.gate(4)]).toEqual(
    [6, 9, 8, 8, 7, 7, 2, 2],
  );
  // 夏至中局, 陰三, 辛丑日 丙申時: 天英 to 2 (丙 lodges there), 景 in 7.
  b = board(false, 3, '辛丑', '丙申');
  expect([b.lead, b.star(9), b.gate(9)]).toEqual([9, 2, 7]);
  // 陽一, 甲己日 丙寅時: 直符 8, 九天 1, 九地 6, 太陰 4, 六合 9.
  b = board(true, 1, '甲子', '丙寅');
  expect([b.star(1), b.god(0), b.god(7), b.god(6), b.god(2), b.god(3), b.gate(1)]).toEqual([
    8, 8, 1, 6, 4, 9, 3,
  ]);
  // 陰九, 甲己日 丙寅時: 直符 2, 九天 7, 九地 6, 太陰 4, 六合 3, 景 in 7.
  b = board(false, 9, '己巳', '丙寅');
  expect([b.god(0), b.god(7), b.god(6), b.god(2), b.god(3), b.gate(9)]).toEqual([2, 7, 6, 4, 3, 7]);
  // 飛鳥跌穴: 陽九 辛未時, 天英 to 3, 丙 to 9; 陽三 丁卯時, 天冲 to 9, 丙 to 3.
  b = board(true, 9, '甲子', '辛未');
  expect([b.star(9), b.sky('丙')]).toEqual([3, 9]);
  b = board(true, 3, '甲子', '丁卯');
  expect([b.star(3), b.sky('丙'), b.god(7), b.gate(8), b.sky('丁')]).toEqual([9, 3, 4, 7, 7]);
  // 朱雀投江: 陰三 壬申時, 天冲 to 8, 丁 over 癸 in 7.
  b = board(false, 3, '甲子', '壬申');
  expect([b.star(3), b.sky('丁')]).toEqual([8, 7]);
  // 螣蛇夭矯: 陽四 丙辛日 戊子時, 天心 to 4, 癸 over 丁 in 1.
  b = board(true, 4, '丙子', '戊子');
  expect([b.star(6), b.sky('癸')]).toEqual([4, 1]);
  // 刑格: 陽三 丙寅時, 天冲 to 1, 庚 over 己 in 4. 大格: 陰四 丙寅時, 天輔 to 6, 庚 over 癸 in 8.
  b = board(true, 3, '甲子', '丙寅');
  expect([b.star(3), b.sky('庚')]).toEqual([1, 4]);
  b = board(false, 4, '甲子', '丙寅');
  expect([b.star(4), b.sky('庚')]).toEqual([6, 8]);
  // 時格: 陽二 丙辛日 己丑時, 天輔 to 3. 青龍逃走: 陰二 丙辛日 己亥時, 天任 to 1, 乙 over 辛 in 8.
  b = board(true, 2, '丙子', '己丑');
  expect(b.star(4)).toBe(3);
  b = board(false, 2, '丙子', '己亥');
  expect([b.star(8), b.sky('乙')]).toEqual([1, 8]);
});

test('blocks follow the terms, with leaps only before the solstices', () => {
  let leaps = 0,
    before = blockOn('1950-01-01');
  let early = 0,
    late = 0;
  for (let date = '1950-01-02'; date < '2050-01-01'; date = addDays(date, 1)) {
    const b = blockOn(date);
    if (b.term === before.term && b.third === 0 && before.third === 2) {
      leaps++;
      expect([11, 23]).toContain(b.term);
      expect(b.leap).toBe(true);
    } else if (b.term !== before.term) {
      expect([b.term, b.third, before.third]).toEqual([(before.term + 1) % 24, 0, 2]);
      const longitude = (270 + 15 * b.term) % 360;
      const gap = Array.from({ length: 24 }, (_, i) => i - 9).find(
        (i) => solarTermOn(addDays(date, i)) === longitude,
      )!;
      early = Math.max(early, gap);
      late = Math.min(late, gap);
    } else expect(b.third - before.third).toBeOneOf([0, 1]);
    before = b;
  }
  // The books keep to ten days early, because their terms are equally long; true terms are longer in summer.
  expect([early, late]).toEqual([13, -7]);
  expect(leaps).toBeGreaterThan(30);
}, 180_000);

test('every board is whole', () => {
  for (const yang of [true, false])
    for (let ju = 1; ju < 10; ju++)
      for (let hour = 0; hour < 60; hour++) {
        const b = layOut(yang, ju, Math.floor(hour / 12), hour % 12);
        const all = (pick: (c: (typeof b.cells)[number]) => number[]) =>
          b.cells.flatMap(pick).sort((x, y) => x - y);
        expect(all((c) => c.earth)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        expect(all((c) => c.heaven)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        expect(all((c) => [c.star])).toEqual([1, 2, 3, 4, 6, 7, 8, 9]);
        expect(all((c) => [c.gate])).toEqual([1, 2, 3, 4, 6, 7, 8, 9]);
        expect(all((c) => [c.god])).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
      }
  expect(boardOf('2027-01-01', 0).cells).toHaveLength(8);
});

// Written by a second program, made from the rules alone. All 6,000 boards that were compared once agreed.
test('boards agree with an independent program, 1950 to 2097', () => {
  const lines = readFileSync(new URL('./board.fixture.txt', import.meta.url), 'utf8')
    .trim()
    .split('\n');
  expect(lines).toHaveLength(240);
  for (const line of lines) {
    const [date, branch] = line.split(' ');
    const b = boardOf(date!, Number(branch));
    const cells = [...b.cells].sort((x, y) => x.palace - y.palace);
    const text = (list: number[]) => list.map((n) => stems[n]).join('');
    const [one, two, ...rest] = cells.map((c) => c.earth);
    const [three, four, ...last] = rest;
    expect(
      [
        date,
        branch,
        b.yang ? 'yang' : 'yin',
        b.ju,
        text([one![0]!, two![0]!, three![0]!, four![0]!, two![1]!, ...last.map((e) => e[0]!)]),
        cells.map((c) => text(c.heaven)).join('/'),
        cells.map((c) => ' 蓬芮冲辅 心柱任英'[c.star]).join(''),
        cells.map((c) => ' 休死伤杜 开惊生景'[c.gate]).join(''),
        cells.map((c) => '符蛇阴合陈雀地天'[c.god]).join(''),
        cells.map((c) => (c.empty ? c.palace : '')).join(''),
      ].join(' '),
    ).toBe(line);
  }
});
