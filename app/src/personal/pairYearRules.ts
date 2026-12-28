import { formatCivil, monthDays } from '../domain/civil-date';
import { dayCycle } from '../domain/day-cycle';
import { comparePillars } from './pairRules';
import type { Pillar } from './protocol';

export function pairDay(date: string, first: Pillar, second: Pillar) {
  const cycle = dayCycle(date);
  if (!cycle) return null;
  const index = cycle.position - 1;
  const stem = index % 10;
  const day = {
    stem,
    branch: index % 12,
    element: Math.floor(stem / 2),
    tenGod: null,
    period: null,
  };
  return {
    date,
    name: cycle.name,
    pinyin: cycle.pinyin,
    links: [comparePillars(first, day), comparePillars(second, day)] as const,
  };
}

export type PairDay = NonNullable<ReturnType<typeof pairDay>>;

// Keep the actual day of the month so the first partial month's marks stay in place.
export function pairYear(year: number, start: string, end: string, first: Pillar, second: Pillar) {
  return Array.from({ length: 12 }, (_, i) => {
    const month = formatCivil(year, i + 1, 1).slice(0, 7);
    return monthDays(month + '-01', 1).flatMap((date) => {
      if (date < start || date > end || !date.startsWith(month)) return [];
      return pairDay(date, first, second) ?? [];
    });
  });
}
