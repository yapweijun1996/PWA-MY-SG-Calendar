import { mod, type Chart, type Sex } from './facts';

/** Lo Shu number, with the centre assigned by sex. */
export function lifeTrigram(year: number, sex: Sex) {
  const male = sex === 'male';
  const n = mod(male ? 1 - year : year + 3, 9) + 1;
  return n === 5 ? (male ? 2 : 8) : n;
}

// Trigram lines by Lo Shu number (bottom bit first), then relation by changed lines.
const lines = [0, 2, 0, 1, 6, 0, 7, 3, 4, 5];
const relation = [3, 4, 7, 1, 0, 5, 6, 2];

export function sidesOf({ born, pillars, noon, sex }: Pick<Chart, 'born' | 'pillars' | 'noon' | 'sex'>) {
  const pillar = pillars[0];
  // Only the February month change also changes the year.
  if (!pillar || (noon.month && born.month === 2)) return null;
  const year = [born.year, born.year - 1].find(
    (y) => mod(y - 4, 10) === pillar.stem && mod(y - 4, 12) === pillar.branch,
  );
  if (year === undefined) return null;
  const own = lines[lifeTrigram(year, sex)]!;
  return [1, 8, 3, 4, 9, 2, 7, 6].map((side) => relation[own ^ lines[side]!]!);
}
