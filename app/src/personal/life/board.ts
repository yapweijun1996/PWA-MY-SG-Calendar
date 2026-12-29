// The Qi Men board (奇门遁甲) of one double hour: 时家奇门, turning plates (转盘), leap blocks (置闰), the centre
// lodged in palace 2. Sources: 遁甲演義 and 奇門遁甲統宗; other schools give other boards.
// What a board means is in circle.ts, like the other private rules.
import { addDays } from '../../domain/civil-date';
import { dayCycle } from '../../domain/day-cycle';
import { solarTermOn } from '../../domain/sky-times';
import { mod, type Pair } from './facts';

/** Palaces 1 to 9 without the centre. Stems 0 to 9. Stars and gates by home palace; gods 0 符 to 7 天. */
export type Cell = {
  palace: number;
  earth: number[];
  heaven: number[];
  star: number;
  gate: number;
  god: number;
  empty: boolean;
};
export type Board = {
  yang: boolean;
  ju: number;
  /** 0 is the winter solstice, 1 the term after it. */
  term: number;
  /** Upper, middle, lower. */
  third: number;
  day: Pair;
  hour: Pair;
  /** Home palaces of the leading star and gate. */
  lead: number;
  cells: Cell[];
  /** The stem that hides the 甲 of this double hour. */
  head: number;
  /** The stem that stands for the day; a 甲 day is hidden under another stem. */
  self: number;
  /** The same for the hour. */
  other: number;
};
/** Clockwise round the outside, from the north. */
const ring = [1, 8, 3, 4, 9, 2, 7, 6];
const sequence = [4, 5, 6, 7, 8, 9, 3, 2, 1];
/** Board numbers of the upper, middle and lower third of the 24 terms from the winter solstice. */
const numbers =
  '174 285 396 852 963 174 396 417 528 417 528 639 936 825 714 258 147 936 714 693 582 693 582 471'.split(
    ' ',
  );
const palaceOf = [1, 8, 8, 3, 4, 4, 9, 2, 2, 7, 6, 6];
const nine = (n: number) => mod(n - 1, 9) + 1;
const outer = (palace: number) => (palace === 5 ? 2 : palace);

const position = (date: string) => {
  const cycle = dayCycle(date);
  if (!cycle) throw new Error('outside-range');
  return cycle.position - 1;
};
const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;
/** First day of the block of the solstice in this month: its head is at most 8 days early, or up to 6 days late. */
function anchor(year: number, month: 6 | 12) {
  for (let day = 18; day < 26; day++) {
    const date = `${year}-${String(month).padStart(2, '0')}-${day}`;
    if (solarTermOn(date) !== (month === 6 ? 90 : 270)) continue;
    const early = position(date) % 15;
    return addDays(date, early > 8 ? 15 - early : -early);
  }
  throw new Error('outside-range');
}
/** The block of 15 days that a day belongs to. A 13th block in a half year repeats its last term (置闰). */
export function blockOn(date: string) {
  const place = position(date) % 15,
    head = addDays(date, -place),
    year = Number(date.slice(0, 4));
  for (const [y, month] of [
    [year, 12],
    [year, 6],
    [year - 1, 12],
  ] as const) {
    const start = anchor(y, month);
    if (head < start) continue;
    const block = days(start, head) / 15;
    return {
      term: (month === 6 ? 12 : 0) + Math.min(block, 11),
      third: Math.floor(place / 5),
      leap: block > 11,
    };
  }
  throw new Error('outside-range');
}

/** `date` is the day after its change at 23:00; `branch` is the double hour, 0 = 子. */
export function boardOf(date: string, branch: number): Board {
  const { term, third } = blockOn(date);
  return layOut(term < 12, Number(numbers[term]![third]), position(date), branch, term, third);
}
export function layOut(yang: boolean, ju: number, day: number, branch: number, term = 0, third = 0): Board {
  const way = yang ? 1 : -1;
  const earth: number[] = [];
  sequence.forEach((stem, i) => (earth[nine(ju + way * i)] = stem));
  const hour = (day * 12 + branch) % 60;
  /** Every ten hours or days hide their 甲 under the next stem, from 戊. */
  const hidden = (place: number) => (place % 10 ? place % 10 : 4 + Math.floor(place / 10));
  const lead = earth.indexOf(4 + Math.floor(hour / 10));
  const other = hidden(hour);
  const target = outer(earth.indexOf(other));
  const at = (palace: number) => ring.indexOf(palace);
  const turned = at(target) - at(outer(lead));
  const opened = at(outer(nine(lead + way * (hour % 10)))) - at(outer(lead));
  const gone = mod(10 - 2 * Math.floor(hour / 10), 12);
  const empty = [palaceOf[gone], palaceOf[gone + 1]];
  const stems = (palace: number) => (palace === 2 ? [earth[2]!, earth[5]!] : [earth[palace]!]);
  return {
    yang,
    ju,
    term,
    third,
    day: { stem: day % 10, branch: day % 12 },
    hour: { stem: hour % 10, branch },
    lead,
    head: 4 + Math.floor(hour / 10),
    self: hidden(day),
    other,
    cells: ring.map((palace, i) => {
      const star = ring[mod(i - turned, 8)]!;
      return {
        palace,
        earth: stems(palace),
        heaven: stems(star),
        star,
        gate: ring[mod(i - opened, 8)]!,
        god: mod(way * (i - at(target)), 8),
        empty: empty.includes(palace),
      };
    }),
  };
}
