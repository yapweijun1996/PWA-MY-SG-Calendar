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
export const joyDirection = (date: string) => byStem(joy, date);
export const fortuneDirection = (date: string) => byStem(fortune, date);

/** Index of the 纳音 pair, 0 = 甲子乙丑 海中金. */
export function nayinIndex(date: string): number | null {
  const cycle = dayCycle(date);
  return cycle ? Math.floor((cycle.position - 1) / 2) : null;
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
