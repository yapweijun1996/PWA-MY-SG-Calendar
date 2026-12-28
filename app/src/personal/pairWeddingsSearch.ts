import { weekday } from '../domain/civil-date';
import type { Pillar } from './protocol';
import { pairDay, type PairDay } from './pairYearRules';

export const dayOptions = ['all', 'weekday', 'weekend', 'friSat', 'sat', 'sun'] as const;
export const linkOptions = [
  'all',
  'either',
  'both',
  'none',
  'stem',
  'combine',
  'clash',
  'punish',
  'harm',
] as const;
export type WeddingFilters = {
  days: (typeof dayOptions)[number];
  away: [number | null, number | null];
  tradition: (typeof linkOptions)[number];
};
export const initialFilters: WeddingFilters = { days: 'all', away: [null, null], tradition: 'all' };

function acceptsWeekday(day: number, mode: WeddingFilters['days']) {
  switch (mode) {
    case 'all':
      return true;
    case 'weekday':
      return day >= 1 && day <= 5;
    case 'weekend':
      return day === 6 || day === 0;
    case 'friSat':
      return day === 5 || day === 6;
    case 'sat':
      return day === 6;
    case 'sun':
      return day === 0;
  }
}

export function matchesTradition(links: PairDay['links'], mode: WeddingFilters['tradition']) {
  // null is an unresolved pillar. Only an empty array is a verified absence of links.
  switch (mode) {
    case 'all':
      return true;
    case 'either':
      return links.some((side) => side && side.length > 0);
    case 'both':
      return links.every((side) => side && side.length > 0);
    case 'none':
      return links.every((side) => side?.length === 0);
    default:
      return links.some((side) => side?.includes(mode));
  }
}

export function searchMonth(
  days: string[],
  month: string,
  start: string,
  end: string,
  pillars: [Pillar, Pillar],
  filters: WeddingFilters,
) {
  const prefix = month.slice(0, 7);
  return days.flatMap((date) => {
    if (!date.startsWith(prefix) || date < start || date > end) return [];
    const day = weekday(date);
    if (!acceptsWeekday(day, filters.days) || filters.away.includes(day)) return [];
    const candidate = pairDay(date, ...pillars);
    return candidate && matchesTradition(candidate.links, filters.tradition) ? [candidate] : [];
  });
}

export function householdPrompt(day: number) {
  if (day === 6) return 'sat';
  if (day === 0) return 'sun';
  if (day === 5) return 'fri';
  return 'weekday';
}
