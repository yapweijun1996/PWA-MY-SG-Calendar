import type { Kind } from './circle';

// Stored indices in pairKinds. Keep the original six IDs and their order for older records.
const adultKinds = [0, 1, 2, 3, 4, 5];
const pupilKinds = [2, 6, 8, 5, 3, 7];
export function relations(minor: boolean, selected: number, otherMinor = false) {
  if (minor) return pupilKinds;
  const kinds = otherMinor ? adultKinds.slice(1) : adultKinds;
  // A sibling, classmate or grandparent can still be selected after the owner turns 18.
  return selected >= adultKinds.length ? [...kinds, selected] : kinds;
}

/** A changed birthday or an old record can leave an unavailable relationship selected. */
export function forOwner(kind: number, minor: boolean) {
  if (!minor || pupilKinds.includes(kind)) return kind;
  return kind === 1 ? 5 : 3;
}

/** The rule tables read siblings and grandparents as family, classmates as friends. */
export function ruleKind(kind: number) {
  return kind === 6 || kind === 8 ? 5 : kind === 7 ? 3 : kind;
}
export const canCompare = (kind: Kind, minor: boolean) => !minor || kind === 'family' || kind === 'friend';
