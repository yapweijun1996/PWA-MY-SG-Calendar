import type { Locale } from '../data/repository';
import { annualPalaces, type Charts } from './pairZiweiRules';
import { pairDecadeLabels } from './pairDecadeLabels';
import { annualSeatReader } from './pairDecadeReading';

export const trendRoles = ['spouse', 'career', 'home'] as const;
export type TrendRole = (typeof trendRoles)[number];
export function pairTrends(charts: Charts, locale: Locale, start: number) {
  if (!Number.isSafeInteger(start) || start < 1 || !Number.isSafeInteger(start + 9)) return [];
  const { gaps } = pairDecadeLabels(locale);
  const readers = charts.map((chart) => annualSeatReader(chart, locale));
  // Include one previous label solely for the first year-on-year comparison.
  const annual = Array.from({ length: 11 }, (_, i) => {
    const year = start + i - 1;
    const homes = annualPalaces(charts, locale, year, 9);
    return annualPalaces(charts, locale, year, 2).map((side, slot) => {
      if (!('primary' in side))
        return { kind: 'gap' as const, reason: side.reason, message: gaps[side.reason] ?? side.message };
      const read = readers[slot]!;
      const family = homes[slot]!;
      if (!('primary' in family))
        return {
          kind: 'gap' as const,
          reason: family.reason,
          message: gaps[family.reason] ?? family.message,
        };
      const home = family.primary;
      // Role 8 (Career) is opposite role 2 (Spouse) in the twelve-role ring.
      const spouse = side.primary;
      const career = side.rows.find((row) => row.offset === 6)!;
      const alignment =
        spouse.id === 2 && career.id === 8
          ? ('aligned' as const)
          : spouse.id === 8 && career.id === 2
            ? ('swapped' as const)
            : null;
      return {
        kind: 'positions' as const,
        spouse,
        career,
        home,
        alignment,
        readings: { spouse: read(spouse.id), career: read(career.id), home: read(home.id) },
      };
    });
  });
  return annual.slice(1).map((entries, i) => ({
    year: start + i,
    sides: entries.map((side, index) => {
      if (side.kind === 'gap') return side;
      const before = annual[i]![index]!;
      return { ...side, previous: before.kind === 'positions' ? before : null };
    }),
  }));
}
