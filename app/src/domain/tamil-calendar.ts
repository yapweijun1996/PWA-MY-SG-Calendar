// Tamil solar calendar by two methods. A month begins on the day the Sun enters the next sidereal
// sign if that happens before sunset, otherwise on the following day. Method, sources and checks:
// docs/TAMIL-CALENDAR.md.
import { addDays } from './civil-date';
import { siderealInstant, sunTimes, type Place } from './sky-times';

export type TamilMethod = 'vakya' | 'modern';
export interface TamilDate {
  /** 1 is Chithirai. */
  month: number;
  day: number;
  /** Place in the sixty-year cycle, 0 is Prabhava. */
  year: number;
  /** The Sun changed sign so close to sunset that the whole month may be one day off. */
  uncertain: boolean;
}

// Vakya: a fixed year and fixed month lengths in days, ghatikas and vinadis (Warren, Kala Sankalita,
// 1825). Panguni takes the rest of the year.
const days = (day: number, ghatika: number, vinadi: number, para = 0) =>
  day + ghatika / 60 + vinadi / 3600 + para / 216000;
const YEAR = days(365, 15, 31, 15);
const SODHYA = days(2, 8, 51, 15);
const LENGTHS = [
  days(30, 55, 32),
  days(31, 24, 12),
  days(31, 36, 38),
  days(31, 28, 12),
  days(31, 2, 10),
  days(30, 27, 22),
  days(29, 54, 7),
  days(29, 30, 24),
  days(29, 20, 53),
  days(29, 27, 16),
  days(29, 48, 24),
];
export const EPOCH = 588465.5; // Julian Day at the start of 18 February 3102 BCE, day 0 of the Kali era
export const UNIX = 2440587.5;
/** Published times fit when ghatikas run from the real sunrise in southern Tamil Nadu: Madurai. */
export const ALMANAC: Place = { latitude: 9.93, longitude: 78.12 };
/** Minutes around sunset that each method cannot settle. */
const TOLERANCE = { vakya: 10, modern: 2 };

const isoDate = (jd: number) => new Date((jd - UNIX) * 86400000).toISOString().slice(0, 10);
interface Moment {
  date: string;
  /** After midnight, UTC+8. */
  minute: number;
}

/** Vakya entry of the Sun into a sign, in days of the Kali era. `index` counts its solar months. */
const kaliEntry = (index: number) =>
  Math.floor(index / 12) * YEAR -
  SODHYA +
  LENGTHS.slice(0, index % 12).reduce((sum, length) => sum + length, 0);
function vakyaEntry(index: number): Moment | null {
  const at = kaliEntry(index);
  const date = isoDate(EPOCH + Math.floor(at)),
    rise = sunTimes(date, ALMANAC)?.rise;
  if (rise == null) return null;
  const minute = rise + (at % 1) * 1440;
  return minute < 1440 ? { date, minute } : { date: addDays(date, 1), minute: minute - 1440 };
}
export function tamilEntry(method: TamilMethod, index: number): Moment | null {
  const vakya = vakyaEntry(index);
  if (method === 'vakya' || !vakya) return vakya;
  const local = siderealInstant(vakya.date, (index % 12) * 30) + 8 / 24;
  return { date: isoDate(local), minute: ((local + 0.5) % 1) * 1440 };
}

export function tamilDate(date: string, place: Place, method: TamilMethod): TamilDate | null {
  const kaliDay = Date.parse(date) / 86400000 + UNIX - EPOCH;
  if (Number.isNaN(kaliDay)) return null;
  for (let index = Math.floor(((kaliDay + SODHYA) / YEAR) * 12) + 1; ; index -= 1) {
    // The two methods are less than a day apart, so a later sign cannot have begun yet.
    if (Math.floor(kaliEntry(index)) > kaliDay + 1) continue;
    const entry = tamilEntry(method, index),
      set = entry && sunTimes(entry.date, place)?.set;
    if (!entry || set == null) return null;
    const first = entry.minute <= set ? entry.date : addDays(entry.date, 1);
    if (first > date) continue;
    return {
      month: (index % 12) + 1,
      day: (Date.parse(date) - Date.parse(first)) / 86400000 + 1,
      year: (Math.floor(index / 12) + 12) % 60,
      uncertain: Math.abs(entry.minute - set) <= TOLERANCE[method],
    };
  }
}
