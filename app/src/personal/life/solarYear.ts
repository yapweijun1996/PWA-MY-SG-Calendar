// The BaZi year begins at Li Chun, when the sun reaches 315 degrees. Used for dates of use, never for pillars:
// those come from the engine. Low-precision solar position, Meeus chapter 25, good to about a quarter of an hour.
const rad = Math.PI / 180;
function sunLongitude(ms: number) {
  const t = (ms / 86400000 + 2440587.5 - 2451545 + 0.0008) / 36525;
  const m = (357.52911 + 35999.05029 * t) * rad;
  const center =
    (1.914602 - 0.004817 * t) * Math.sin(m) + 0.019993 * Math.sin(2 * m) + 0.000289 * Math.sin(3 * m);
  const node = (125.04 - 1934.136 * t) * rad;
  return 280.46646 + 36000.76983 * t + center - 0.00569 - 0.00478 * Math.sin(node);
}
export function liChun(year: number): Date {
  let ms = Date.UTC(year, 1, 4);
  for (let i = 0; i < 4; i++) {
    const away = ((((sunLongitude(ms) - 315 + 180) % 360) + 360) % 360) - 180;
    ms -= (away / 0.98565) * 86400000;
  }
  return new Date(ms);
}
export const solarYear = (d: Date) => (d >= liChun(d.getFullYear()) ? d.getFullYear() : d.getFullYear() - 1);
/** The solar year in which a ten-year period starts. Its start is known by month: January is still the old year. */
export const startYear = (d: { start: Date }) =>
  d.start.getUTCFullYear() - (d.start.getUTCMonth() === 0 ? 1 : 0);
/** How much of that solar year has passed when the period starts, in twelfths from February. */
export const startShare = (d: { start: Date }) => ((d.start.getUTCMonth() + 11) % 12) / 12;
