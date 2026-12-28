import type { Locale } from '../data/repository';
import { cycleName } from '../domain/day-cycle';
import { compareZiwei, annualPalaces, type Charts } from './pairZiweiRules';
import { pairZiweiLabels } from './pairZiweiLabels';
import { ziweiLabels } from './ziweiLabels';
import { natalFocus, pairFocus } from './pairZiweiInsight';
import { ziweiInsight } from './ziweiInsight';

export function spouseEvidence(charts: Charts, locale: Locale, year: number | null) {
  const { sides, shared } = compareZiwei(charts, locale, 2);
  const annual = year === null ? null : annualPalaces(charts, locale, year, 2);
  const { names } = pairZiweiLabels(locale);
  const { stars } = ziweiLabels(locale);
  const people = sides.map((side, i) => {
    if ('reason' in side) return side;
    const other = charts[1 - i]!;
    // Match by native star ID, then use the other chart's own branch order.
    const traces =
      shared === null || 'unavailable' in other
        ? null
        : side.primary.ids.map((star) => {
            const id = other.palaces.findIndex((p) => p.branch === other.stars[star]);
            const cell = other.palaces[id]!;
            return {
              star,
              name: stars[star]!,
              id,
              palace: names[id]!,
              pair: cycleName(cell.stem, cell.branch).name,
              meaning: natalFocus(other, locale, id),
            };
          });
    const overlay = annual?.[i];
    const projection =
      overlay && 'primary' in overlay
        ? {
            ...overlay,
            match: side.rows.find((row) => row.id === overlay.primary.id),
            meaning: natalFocus(charts[i]!, locale, overlay.primary.id),
          }
        : overlay;
    return { ...side, traces, projection, reading: ziweiInsight(charts[i]!, locale, 2) };
  });
  return { people, focus: pairFocus(charts, locale, 2), shared: shared?.map((id) => stars[id]) ?? null };
}
