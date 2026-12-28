import { hidden, known } from './baziStrengthRules';
import { compareCharts, type PairLink } from './pairRules';
import type { Couple } from './pairReadingRules';
import { stemRelation, type Pillar } from './protocol';

type Resolved = Exclude<Pillar, { unavailable: string }>;
type Site = { index: number; value: Pick<Resolved, 'stem' | 'branch' | 'element'> };
type Cell = { left: Site; right: Site; links: PairLink[] };

function site(charts: Couple, side: 0 | 1, index: number) {
  const value = charts[side].pillars[index];
  if (!value || !known(value)) return null;
  const { stem, branch, element } = value;
  return { index, value: { stem, branch, element } };
}

function viewpoint(day: Site | null, other: Site | null) {
  if (!day) return null;
  const { stem, branch } = day.value;
  const principal = hidden[branch]![0]!;
  return {
    day: day.value,
    principal,
    palaceGod: stemRelation(stem, principal),
    other: other?.value ?? null,
    otherGod: other ? stemRelation(stem, other.value.stem) : null,
  };
}

export function linkKind(links: PairLink[]) {
  const bond = links.includes('stem') || links.includes('combine');
  const tension = links.some((link) => link !== 'stem' && link !== 'combine');
  return bond && tension ? 'mixed' : bond ? 'bond' : tension ? 'tension' : 'none';
}

// The same stem or branch pair in a new position is a recurrence, not another vote.
function signatures({ left, right, links }: Cell) {
  return links.map((link) => {
    const field = link === 'stem' ? 'stem' : 'branch';
    const a = left.value[field],
      b = right.value[field];
    return link + '-' + Math.min(a, b) + '-' + Math.max(a, b);
  });
}

function order({ left, right }: Cell) {
  const code = (s: Site) => [[3, 1, 0, 2][s.index], s.value.stem, s.value.branch].join('');
  return [code(left), code(right)].sort().join('/');
}

export function pairFacts(charts: Couple) {
  const comparison = compareCharts(...charts);
  const a = site(charts, 0, 2),
    b = site(charts, 1, 2);
  const sides = [viewpoint(a, b), viewpoint(b, a)] as const;
  const links = comparison.grid[2]?.[2] ?? null;
  const day = a && b && links ? { left: a, right: b, links } : null;
  const others: Cell[] = [];
  for (const [i, row] of comparison.grid.entries()) {
    for (const [j, found] of row.entries()) {
      if (!found || (i === 2 && j === 2)) continue;
      if (found.length) others.push({ left: site(charts, 0, i)!, right: site(charts, 1, j)!, links: found });
    }
  }
  const seen = new Set(day ? signatures(day) : []);
  const distinct = (cell: Cell) => signatures(cell).some((s) => !seen.has(s));
  const kind = linkKind(links ?? []);
  const priority = (cell: Cell) => {
    const other = linkKind(cell.links);
    if (other === 'mixed') return 0;
    if ((kind === 'bond' && other === 'tension') || (kind === 'tension' && other === 'bond')) return 1;
    return 2;
  };
  // Choose a counterexample before a parallel. The tie-break uses the two
  // positions symmetrically, so swapping people does not change the topic.
  others.sort(
    (x, y) =>
      Number(distinct(y)) - Number(distinct(x)) ||
      priority(x) - priority(y) ||
      order(x).localeCompare(order(y)),
  );
  const first = others[0];
  const repeated = first !== undefined && !distinct(first);
  if (first) for (const signature of signatures(first)) seen.add(signature);
  const second =
    first && linkKind(first.links) !== 'mixed'
      ? others.find((cell) => distinct(cell) && linkKind(cell.links) !== linkKind(first.links))
      : undefined;
  // An unlinked position can still have a meaningful visible stem comparison.
  const otherSite = (side: 0 | 1) => site(charts, side, 1) ?? site(charts, side, 3) ?? site(charts, side, 0);
  const background = [otherSite(0), otherSite(1)] as const;
  return { comparison, sides, day, first, second, repeated, background };
}
export type PairFacts = ReturnType<typeof pairFacts>;
