import { known } from './baziStrengthRules';
import { stemCombination, branchRelations, trines, type BranchRelation } from './baziRelationsRules';
import type { BaziResult, Pillar } from './protocol';

export type PairLink = 'stem' | BranchRelation;
export function comparePillars(a: Pillar, b: Pillar) {
  if (!known(a) || !known(b)) return null;
  const links: PairLink[] = branchRelations(a.branch, b.branch);
  if (stemCombination(a.stem, b.stem) !== null) links.unshift('stem');
  return links;
}

export function compareCharts(first: BaziResult, second: BaziResult) {
  const grid = first.pillars.map((a) => second.pillars.map((b) => comparePillars(a, b)));
  const day = grid[2]?.[2];
  const union = day?.some((x) => x === 'stem' || x === 'combine');
  const tension = day?.some((x) => x !== 'stem' && x !== 'combine');
  const summary = !day
    ? 'missing'
    : union && tension
      ? 'mixed'
      : tension
        ? 'tension'
        : union
          ? 'union'
          : 'neutral';
  const left = first.pillars.filter(known).map((p) => p.branch);
  const right = second.pillars.filter(known).map((p) => p.branch);
  // A cross-chart trio needs both people. Omit configurations complete in either chart alone.
  const joined = trines.filter(
    ({ branches }) =>
      branches.every((b) => left.includes(b) || right.includes(b)) &&
      !branches.every((b) => left.includes(b)) &&
      !branches.every((b) => right.includes(b)),
  );
  return { grid, summary, joined, partial: left.length < 4 || right.length < 4 } as const;
}

// Start with like-for-like pillars. The order is for reading, not strength.
// Keep both paths into a mixed cell, without counting its labels as separate matches.
export function pairHighlights(grid: ReturnType<typeof compareCharts>['grid']) {
  const order = [2, 1, 0, 3];
  const positions = order.flatMap((i) => order.map((j) => ({ i, j })));
  const hits = positions
    .flatMap(({ i, j }) => {
      const links = grid[i]?.[j];
      if (!links?.length) return [];
      return [{ i, j, links }];
    })
    .sort((a, b) => Number(a.i !== a.j) - Number(b.i !== b.j));
  const bond = (id: PairLink) => id === 'stem' || id === 'combine';
  return {
    bond: hits.filter(({ links }) => links.some(bond)),
    friction: hits.filter(({ links }) => links.some((id) => !bond(id))),
  };
}
