import { hourStem } from '../domain/day-hours';
import { readingGod, readingMaster } from './baziReadingRules';
import { branchRelations, punishmentGroups } from './baziRelationsRules';
import { hidden, known, natalEvidence } from './baziStrengthRules';
import { stemRelation, type BaziResult } from './protocol';

export type Placement = {
  index: number;
  stem: number;
  branch: number;
  god: number;
  family: number;
};

function placement(index: number, branch: number, stem: number, god: number): Placement {
  return { index, stem, branch, god, family: Math.floor(god / 2) };
}

// Keep visible and hidden witnesses distinct. A bad non-day row cannot supply
// an apparently valid root, month command, or branch link to another row.
export function baziInsight(result: BaziResult) {
  const day = readingMaster(result);
  if (!day) return null;
  const visible: Placement[] = [];
  const concealed: Placement[] = [];
  for (const index of [0, 1, 2, 3]) {
    const p = result.pillars[index];
    if (!p || !known(p)) continue;
    if (index !== 2) {
      const god = readingGod(result, p);
      if (god === null) continue;
      const basis = result.hourBasis;
      if (
        index === 3 &&
        (basis === null ||
          !Number.isInteger(basis) ||
          basis < 0 ||
          basis > 9 ||
          p.stem !== hourStem(basis, p.branch))
      )
        continue;
      visible.push(placement(index, p.branch, p.stem, god));
    }
    for (const stem of hidden[p.branch]!) {
      concealed.push(placement(index, p.branch, stem, stemRelation(day.stem, stem)));
    }
  }
  const complete = visible.length === 3 && result.pillars.length === 4;
  const whole = complete ? natalEvidence(result) : null;
  const monthMain = concealed.find((p) => p.index === 1) ?? null;
  const dayMain = concealed.find((p) => p.index === 2)!;
  const roots = whole?.roots ?? [...new Set(concealed.filter((p) => p.family === 0).map((p) => p.index))];
  const links = monthMain ? branchRelations(monthMain.branch, day.branch) : [];
  const group =
    monthMain && links.includes('punish')
      ? punishmentGroups.find((g) => g.includes(day.branch) && g.includes(monthMain.branch))
      : undefined;
  const missingBranch = group?.find((b) => !concealed.some((p) => p.branch === b));
  return {
    day,
    visible,
    hidden: concealed,
    monthMain,
    dayMain,
    roots,
    complete,
    links,
    group,
    missingBranch,
    supportingSeason:
      whole?.supported ?? (monthMain ? monthMain.family === 0 || monthMain.family === 4 : null),
    tendency: whole?.stronger ? 'stronger' : whole?.weaker ? 'weaker' : null,
  } as const;
}

export type BaZiInsight = NonNullable<ReturnType<typeof baziInsight>>;
