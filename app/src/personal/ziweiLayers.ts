import type { ZiweiResult } from './protocol';

// Native chart indices, then Zuo Fu, You Bi, Wen Chang, Wen Qu, Tian Kui, Tian Yue.
// Conventions and variant readings are pinned in docs/ZIWEI-LAYERS.md.
export const layerMethod = 'ziwei-layers/v2';
export type Chart = Exclude<ZiweiResult, { unavailable: string }>;
export type Direction = 'forward' | 'reverse';
export type Layer = 'aux' | 'hua' | 'decade' | 'annual';

// Order: Lu, Quan, Ke, Ji. Volume 2, revision 1963110, including Geng and Ren.
export const fourChanges = [
  [5, 13, 3, 2],
  [1, 11, 0, 7],
  [4, 1, 16, 5],
  [7, 4, 1, 9],
  [8, 7, 15, 1],
  [3, 8, 11, 17],
  [2, 3, 7, 4],
  [9, 2, 17, 16],
  [11, 0, 6, 3],
  [13, 9, 7, 8],
] as const;
const kuiYue = [
  [1, 7],
  [0, 8],
  [11, 9],
  [11, 9],
  [1, 7],
  [0, 8],
  [1, 7],
  [6, 2],
  [3, 5],
  [3, 5],
] as const;

const mod = (n: number, base = 12) => ((n % base) + base) % base;
const stemOf = (year: number) => mod(year - 1984, 10);
const isBranch = (n: number | undefined): n is number =>
  n !== undefined && Number.isInteger(n) && n >= 0 && n < 12;

export function natalLayers({ lunar, hourBranch, stars }: Chart) {
  const stem = stemOf(lunar.year);
  // Leap handling for Life and Body does not settle the two month stars.
  const month = lunar.month - 1;
  const auxiliary = [
    lunar.leap ? null : mod(4 + month),
    lunar.leap ? null : mod(10 - month),
    mod(10 - hourBranch),
    mod(4 + hourBranch),
    ...kuiYue[stem]!,
  ];
  const placements = [...stars, ...auxiliary];
  const changes = fourChanges[stem]!.map((star) => ({ star, branch: placements[star] ?? null }));
  return { stem, branch: mod(lunar.year - 1984), auxiliary, changes };
}

// A lunar year label is not a Gregorian date. The year selector covers the
// first twelve decade periods plus the earlier years before the first period.
export function yearCount(chart: Chart) {
  return chart.bureau - 1 + 12 * 10;
}

// The order of the twelve roles is independent of decade travel direction.
function rolesAtLife(chart: Chart, life: number) {
  return chart.palaces.map((p) => mod(life - p.branch));
}

export function annualLayer(chart: Chart, year: number | null) {
  if (year === null || !Number.isInteger(year)) return null;
  const age = year - chart.lunar.year + 1;
  if (age < 1 || age > yearCount(chart)) return null;
  const branch = mod(year - 1984);
  return { age, year, stem: stemOf(year), branch, roles: rolesAtLife(chart, branch) };
}

export function decadeLayer(chart: Chart, direction: Direction | null) {
  const life = chart.palaces[0]?.branch;
  if (!isBranch(life) || (direction !== 'forward' && direction !== 'reverse')) return null;
  return chart.palaces.map(({ branch }) => {
    const offset = direction === 'forward' ? mod(branch - life) : mod(life - branch);
    const first = chart.bureau + 10 * offset;
    const year = chart.lunar.year + first - 1;
    return { first, last: first + 9, year, end: year + 9 };
  });
}

export function activeDecade(chart: Chart, periods: ReturnType<typeof decadeLayer>, age: number | undefined) {
  if (!periods || age === undefined || !Number.isInteger(age)) return null;
  const id = periods.findIndex((period) => age >= period.first && age <= period.last);
  const branch = chart.palaces[id]?.branch;
  if (!isBranch(branch)) return null;
  return { id, roles: rolesAtLife(chart, branch), period: periods[id]! };
}
