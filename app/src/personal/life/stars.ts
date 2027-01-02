// The Zi Wei side of one person: where the stars sit, without the birth date. It says nothing about their meaning.
// Star numbers are those of ziweiLayers.ts; palaces run from Life (0) through Parents (11). See docs/BAZI-LIFE.md.
import type { ZiweiResult } from '../protocol';
import { natalLayers } from '../ziweiLayers';

export type Stars = {
  /** The branch of the lunar year of birth: some small stars follow it. */
  year: number;
  /** The branch of every palace. */
  palaces: number[];
  /** The branch of every star; null for a month star of a leap month. */
  at: (number | null)[];
  /** The stars that the birth year turns into Lu, Quan, Ke and Ji. */
  changes: number[];
};
export type Seat = { stars: number[]; borrowed: boolean; ji: boolean };

export function starsOf(result: ZiweiResult): Stars | null {
  if ('unavailable' in result) return null;
  const { auxiliary, changes, branch } = natalLayers(result);
  return {
    year: branch,
    palaces: result.palaces.map((p) => p.branch),
    at: [...result.stars, ...auxiliary],
    changes: changes.map((c) => c.star),
  };
}
/** The major stars of a palace. An empty one borrows those of the palace opposite. */
export function seat({ palaces, at, changes }: Stars, id: number): Seat {
  const branch = palaces[id]!;
  const major = (x: number) => at.flatMap((b, star) => (star < 14 && b === x ? [star] : []));
  const own = major(branch);
  return {
    stars: own.length ? own : major((branch + 6) % 12),
    borrowed: !own.length,
    ji: at[changes[3]!] === branch,
  };
}
/** The palaces of `b` that receive the Lu and the Ji of the birth year of `a`. */
export function landing(a: Stars, b: Stars) {
  const palace = (change: number) => {
    const branch = b.at[a.changes[change]!];
    return typeof branch === 'number' ? b.palaces.indexOf(branch) : null;
  };
  return { lu: palace(0), ji: palace(3) };
}
