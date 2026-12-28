// Theme counting contract (BZ-THEME-1). Specification: docs/BAZI-THEME-SPEC.md.
import type { BranchRelation } from '../baziRelationsRules';
import type { BaziResult } from '../protocol';

// Order = (theme element - day element + 5) % 5, with elements Wood, Fire, Earth, Metal, Water.
export const themeIds = ['peers', 'expression', 'wealth', 'work', 'support'] as const;
export type ThemeId = (typeof themeIds)[number];
export type Band = 'low' | 'mid' | 'high';
// 'absent' has no points at all. 'open' depends on an unknown birth time.
export type ThemeState = 'absent' | Band | 'open';

/** One counted character. `pillar` is 0 year, 1 month, 2 day, 3 hour. `points` uses the month weight 2. */
export type Evidence = { pillar: number; part: 'stem' | 'branch'; stem: number; points: number };
export type Theme = {
  id: ThemeId;
  /** Element 0 to 4: Wood, Fire, Earth, Metal, Water. */
  element: number;
  state: ThemeState;
  /** Known birth time only: the band changes with the month weight. */
  borderline: boolean;
  /** Percent, lowest and highest. Equal when the birth time is known. */
  share: readonly [number, number];
  /** From known pillars, in year, month, day, hour order, stem before branch. */
  evidence: Evidence[];
};
/** `a < b` are pillar positions. */
export type Relation = { kind: BranchRelation; a: number; b: number };
export type ThemeChart = {
  /** Stem and branch per pillar, null when unknown. The day pillar is always present. */
  pillars: readonly ({ stem: number; branch: number } | null)[];
  hourKnown: boolean;
  /** All five, in themeIds order. */
  themes: readonly Theme[];
  leading: ThemeId | null;
  /** Every relation between known branches. */
  relations: readonly Relation[];
};
/** Null when the year, month or day pillar is unknown. */
export type Analyse = (result: BaziResult, policy: number) => ThemeChart | null;
