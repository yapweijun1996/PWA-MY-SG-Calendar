// Public indices follow the shared Jia/Zi origin and Wood–Fire–Earth–Metal–Water order.
export const RELATION_VERSION = 'BZ-LINK-1';
export type BranchRelation = 'combine' | 'clash' | 'punish' | 'harm';
type Triple = readonly [number, number, number];

export const trines: readonly { branches: Triple; element: number }[] = [
  { branches: [8, 0, 4], element: 4 }, // Shen Zi Chen
  { branches: [11, 3, 7], element: 0 }, // Hai Mao Wei
  { branches: [2, 6, 10], element: 1 }, // Yin Wu Xu
  { branches: [5, 9, 1], element: 3 }, // Si You Chou
];
export const punishmentGroups: readonly Triple[] = [
  [2, 5, 8],
  [1, 10, 7],
];

function valid(value: number, size: number) {
  return Number.isInteger(value) && value >= 0 && value < size;
}

// The element identifies the traditional pairing. No transformation is assumed.
export function stemCombination(a: number, b: number): number | null {
  if (!valid(a, 10) || !valid(b, 10) || Math.abs(a - b) !== 5) return null;
  return [2, 3, 4, 0, 1][Math.min(a, b)]!;
}

// Compare two distinct positions, including repeated branch values.
// Within a triple, "punish" identifies an edge only. Check all three separately.
export function branchRelations(a: number, b: number): BranchRelation[] {
  if (!valid(a, 12) || !valid(b, 12)) return [];
  if (a === b) return [4, 6, 9, 11].includes(a) ? ['punish'] : [];
  const result: BranchRelation[] = [];
  const sum = (a + b) % 12;
  if (sum === 1) result.push('combine');
  if (Math.abs(a - b) === 6) result.push('clash');
  if (
    (Math.min(a, b) === 0 && Math.max(a, b) === 3) ||
    punishmentGroups.some((group) => group.includes(a) && group.includes(b))
  )
    result.push('punish');
  if (sum === 7) result.push('harm');
  return result;
}
