import { civilInstant } from './civil-date';
import { dayCycle } from './day-cycle';

// Unreviewed traditional tables. Sources and variants: docs/TONG-SHENG-TABLE-FIELDS.md.
export type Direction =
  'north' | 'northeast' | 'east' | 'southeast' | 'south' | 'southwest' | 'west' | 'northwest';
// Owner decision 2026-12-23: the scheme common in modern calendar software. No classical source was
// found, and 玉匣记 differs for nine of the ten stems.
const fortune: Direction[] = ['north', 'southwest', 'northwest', 'southeast', 'northeast'];
// 協紀 volume 7 and four other texts agree: 甲己 northeast, 乙庚 northwest, 丙辛 southwest, ...
const joy: Direction[] = ['northeast', 'northwest', 'southwest', 'south', 'southeast'];
const byStem = (table: Direction[], date: string) => {
  const cycle = dayCycle(date);
  return cycle ? (table[(cycle.position - 1) % 5] ?? null) : null;
};
// Owner decision 2026-12-23: the only complete scheme found, from 玉匣记; one entry per stem pair 甲乙, 丙丁, ...
const wealth: Direction[] = ['northeast', 'southwest', 'north', 'east', 'south'];
export function wealthDirection(date: string): Direction | null {
  const cycle = dayCycle(date);
  return cycle ? wealth[Math.floor(((cycle.position - 1) % 10) / 2)]! : null;
}
export const joyDirection = (date: string) => byStem(joy, date);
export const fortuneDirection = (date: string) => byStem(fortune, date);

/** Index of the 纳音 pair, 0 = 甲子乙丑 海中金. Years, months and days share the table. */
export const nayinPair = (position: number) => Math.floor((position - 1) / 2);
export function nayinIndex(date: string): number | null {
  const cycle = dayCycle(date);
  return cycle ? nayinPair(cycle.position) : null;
}

/** Elements of the day stem and branch: 0 wood, 1 fire, 2 earth, 3 metal, 4 water. */
export function dayElements(date: string): { stem: number; branch: number } | null {
  const cycle = dayCycle(date);
  if (!cycle) return null;
  const p = cycle.position - 1;
  return { stem: Math.floor((p % 10) / 2), branch: [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4][p % 12]! };
}

/** Zero-based stem and branch, the keys of the two 彭祖百忌 lines. */
export function dayStemBranch(date: string): { stem: number; branch: number } | null {
  const cycle = dayCycle(date);
  return cycle ? { stem: (cycle.position - 1) % 10, branch: (cycle.position - 1) % 12 } : null;
}

// Last sixty-day position of each block. 協紀 volume 3 gives these directions for 日遊神 and 鶴神; only
// modern tables apply them to 胎神.
const fetusBlocks: [last: number, inside: boolean, direction: Direction | 'centre'][] = [
  [2, false, 'southeast'],
  [7, false, 'south'],
  [13, false, 'southwest'],
  [18, false, 'west'],
  [24, false, 'northwest'],
  [29, false, 'north'],
  [34, true, 'north'],
  [36, true, 'centre'],
  [39, true, 'south'],
  [40, true, 'west'],
  [44, true, 'east'],
  [45, true, 'centre'],
  [51, false, 'northeast'],
  [56, false, 'east'],
  [60, false, 'southeast'],
];
/** 胎神占方: a place for the stem pair (甲己 = 0), a place for the branch pair (子午 = 0) and a direction. */
export function fetusPlace(date: string) {
  const cycle = dayCycle(date);
  if (!cycle) return null;
  const [, inside, direction] = fetusBlocks.find(([last]) => cycle.position <= last)!;
  return { stem: (cycle.position - 1) % 5, branch: (cycle.position - 1) % 6, inside, direction };
}

/**
 * Daily lodge, 0 = 角: an unbroken 28-day count, not the Moon's position. The same rule and years
 * as the native C1 contract (docs/TONG-SHENG-INTERFACES.md).
 */
export function mansionIndex(date: string): number | null {
  const year = Number(date.slice(0, 4));
  if (!dayCycle(date) || year < 2026 || year > 2028) return null;
  return (Math.floor(civilInstant(date).getTime() / 86400000) + 7) % 28;
}
