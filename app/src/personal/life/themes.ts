import { hourStem } from '../../domain/day-hours';
import { branchRelations } from '../baziRelationsRules';
import { hidden, known } from '../baziStrengthRules';
import type { BaziResult } from '../protocol';
import { themeIds, type Analyse, type Band, type Evidence, type Relation, type Theme } from './contract';

type Pair = { stem: number; branch: number };
export const splits = [[], [10], [7, 3], [6, 3, 1]];
const mainWeight = 2;

export function band(points: number, total: number): Band {
  if (100 * points < 13 * total) return 'low';
  if (100 * points > 25 * total) return 'high';
  return 'mid';
}

function readPillars(result: BaziResult) {
  if (!Array.isArray(result?.pillars) || result.pillars.length !== 4) return null;
  const pillars: Pair[] = [];
  for (const [index, p] of result.pillars.entries()) {
    if (!p || typeof p !== 'object') return null;
    if ('unavailable' in p) {
      if (index !== 3 || 'stem' in p || 'branch' in p) return null;
      if (!['time', 'boundary', 'context'].includes(p.unavailable)) return null;
    } else {
      if (!known(p)) return null;
      pillars.push({ stem: p.stem, branch: p.branch });
    }
  }
  return pillars;
}

function relations(pillars: Pair[]) {
  const result: Relation[] = [];
  for (const [a, first] of pillars.entries()) {
    for (let b = a + 1; b < pillars.length; b++) {
      for (const kind of branchRelations(first.branch, pillars[b]!.branch)) result.push({ kind, a, b });
    }
  }
  return result;
}

function parts({ stem, branch }: Pair, pillar: number) {
  const items: Evidence[] = [];
  if (pillar !== 2) items.push({ pillar, part: 'stem', stem, points: 10 });
  const group = hidden[branch]!;
  const split = splits[group.length]!;
  for (const [i, s] of group.entries()) {
    items.push({ pillar, part: 'branch', stem: s, points: split[i]! });
  }
  return items;
}

function candidateHours(dayStem: number, policy: number) {
  const hours = hidden.map((_, branch) => ({ stem: hourStem(dayStem, branch), branch }));
  if (policy === 1) hours.push({ stem: hourStem(dayStem + 1, 0), branch: 0 });
  return hours;
}

function leader(points: number[]) {
  const max = Math.max(...points);
  const index = points.indexOf(max);
  return points.lastIndexOf(max) === index ? themeIds[index]! : null;
}

export const analyse: Analyse = (result, policy) => {
  if (policy !== 0 && policy !== 1 && policy !== 2) return null;
  const pillars = readPillars(result);
  if (!pillars) return null;
  const hourKnown = pillars.length === 4;
  const day = pillars[2]!;
  const master = Math.floor(day.stem / 2);
  const index = (stem: number) => (Math.floor(stem / 2) - master + 5) % 5;
  const evidence = themeIds.map((): Evidence[] => []);
  const fixed = themeIds.map(() => 0);
  const month = themeIds.map(() => 0);
  for (const item of pillars.flatMap(parts)) {
    const i = index(item.stem);
    if (item.pillar === 1 && item.part === 'branch') {
      month[i]! += item.points;
      item.points *= mainWeight;
    } else fixed[i]! += item.points;
    evidence[i]!.push(item);
  }

  // Keep candidate hours out of the known evidence and relations.
  const bases = hourKnown
    ? [fixed]
    : candidateHours(day.stem, policy).map((hour) => {
        const points = [...fixed];
        for (const item of parts(hour, 3)) points[index(item.stem)]! += item.points;
        return points;
      });
  function atWeight(weight: number) {
    return bases.map((base) => {
      const points = base.map((value, i) => value + weight * month[i]!);
      return { points, total: points.reduce((sum, value) => sum + value, 0) };
    });
  }

  const main = atWeight(mainWeight);
  const all = [...main, ...atWeight(1), ...atWeight(1.5)];
  const themes = themeIds.map((id, i): Theme => {
    const shares = main.map(({ points, total }) => (100 * points[i]!) / total);
    const maxShare = Math.max(...shares);
    const mainBand = band(main[0]!.points[i]!, main[0]!.total);
    const varies = all.some(({ points, total }) => band(points[i]!, total) !== mainBand);
    return {
      id,
      element: (master + i) % 5,
      state: maxShare === 0 ? 'absent' : !hourKnown && varies ? 'open' : mainBand,
      borderline: hourKnown && maxShare > 0 && varies,
      share: [Math.min(...shares), maxShare],
      evidence: evidence[i]!,
    };
  });
  const [first, ...others] = hourKnown ? all.map(({ points }) => leader(points)) : [];
  return {
    pillars: hourKnown ? pillars : [...pillars, null],
    hourKnown,
    themes,
    leading: first && others.every((id) => id === first) ? first : null,
    relations: relations(pillars),
  };
};
