// The Western side of one person: Sun, Moon, rising sign, Venus and Mars. Names only, never degrees, because degrees would give
// away the birth time. It says nothing about their meaning. See docs/WESTERN-SIGNS.md.

/** Signs count from Aries (0) to Pisces (11). */
export type Sign = {
  /** Null when the birth time is unknown and the sign changed on that day. */
  sign: number | null;
  /** The sign next door when the birth is close to a border; both signs when `sign` is null. */
  near: number[];
};
export type Signs = {
  sun: Sign;
  moon: Sign;
  /** Null without a birth time. */
  rising: Sign | null;
  /** Null for a birth outside 1925 to 2045. */
  venus: Sign | null;
  mars: Sign | null;
};

export function decodeSigns(data: unknown, timeKnown: boolean): Signs {
  const bad = () => new Error('invalid-reply');
  if (!Array.isArray(data) || data.length !== 10) throw bad();
  const read = (i: number): Sign | null => {
    const [sign, other] = [data[i], data[i + 1]] as [number, number];
    const ok = (n: number) => Number.isInteger(n) && n >= 0 && n < 12;
    // An engine kept from an earlier release has no fields for the planets.
    if ((sign === -1 && other === -1) || (i > 4 && Number.isNaN(sign))) return null;
    if (!ok(sign) || (other !== -1 && (!ok(other) || ![1, 11].includes((other - sign + 12) % 12))))
      throw bad();
    if (other === -1) return { sign, near: [] };
    return timeKnown ? { sign, near: [other] } : { sign: null, near: [sign, other] };
  };
  const [sun, moon, rising, venus, mars] = [read(0), read(2), read(4), read(6), read(8)];
  if (!sun || !moon || !!rising !== timeKnown) throw bad();
  return { sun, moon, rising, venus, mars };
}
