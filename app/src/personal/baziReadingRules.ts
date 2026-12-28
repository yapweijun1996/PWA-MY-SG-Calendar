import type { BaziResult, Pillar } from './protocol';
import { known } from './baziStrengthRules';
import { transitGod } from './timelineRules';

// A relationship on the reference pillar itself contradicts the native chart contract.
export function readingMaster(result: BaziResult | null) {
  const day = result?.pillars[2];
  return day && known(day) && day.tenGod === null ? day : null;
}

export function readingGod(result: BaziResult, pillar: Pillar) {
  return known(pillar) && pillar.tenGod !== null && transitGod(result, pillar) === pillar.tenGod
    ? pillar.tenGod
    : null;
}
