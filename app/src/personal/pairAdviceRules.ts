import type { Locale } from '../data/repository';
import { cycleName } from '../domain/day-cycle';
import { known } from './baziStrengthRules';
import { compareCharts } from './pairRules';
import type { Couple } from './pairReadingRules';

import { pairEveryday } from './pairEveryday';
import { pairFirstLook } from './pairFirstLook';
import { pairInsight } from './pairInsight';
import { insightLabels } from './pairInsightLabels';
import { adviceLabels } from './pairAdviceLabels';
export function adviceBasis(charts: Couple) {
  const [a, b] = [charts[0].pillars[2], charts[1].pillars[2]];
  if (!a || !b || !known(a) || !known(b)) return null;
  const { summary, grid, partial } = compareCharts(...charts);
  const links = grid[2]?.[2];
  if (summary === 'missing' || !links) return null;
  const kind =
    summary !== 'tension'
      ? summary
      : links.includes('clash')
        ? 'clash'
        : links.includes('harm')
          ? 'harm'
          : 'punish';
  return {
    kind,
    links,
    partial,
    days: [cycleName(a.stem, a.branch).name, cycleName(b.stem, b.branch).name],
  } as const;
}

export type AdviceKind = NonNullable<ReturnType<typeof adviceBasis>>['kind'] | 'missing';

// A cover can show one contrast. Preserve every link in each selected cell.
// Other positions can add context but cannot replace an unresolved day.
export function pairFocus(charts: Couple, locale: Locale) {
  const basis = adviceBasis(charts);
  const kind = basis?.kind ?? 'missing';
  const l = adviceLabels(locale, kind);
  if (!basis)
    return { l, kind, basis, action: l.action, reason: l.gap, context: '', practical: null, example: null };
  const { facts, takeaway } = pairInsight(charts, locale);
  const [a, b] = facts.sides;
  if (!a || !b || a.otherGod === null || b.otherGod === null)
    return { l, kind, basis, action: l.action, reason: l.gap, context: '', practical: null, example: null };
  const { focus, contrast } = insightLabels(locale);
  const key = [a.otherGod, b.otherGod]
    .map((x) => Math.floor(x / 2))
    .sort()
    .join('');
  // Keep the two orientations. A repeated role is one theme, not a second vote.
  const action = a.otherGod === b.otherGod ? l.action : [focus[a.otherGod], focus[b.otherGod]].join(' × ');
  return {
    l,
    kind,
    basis,
    action,
    practical: pairFirstLook(facts, locale),
    example: pairEveryday(facts, locale),
    reason: a.otherGod === b.otherGod ? takeaway : contrast[key]!,
    context: a.otherGod === b.otherGod ? '' : takeaway,
  };
}
