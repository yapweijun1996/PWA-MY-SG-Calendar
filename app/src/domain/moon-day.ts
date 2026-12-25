// Tithi and nakshatra at sunrise, with the time each ends, by the two methods of the Tamil almanacs.
// Method, sources and checks: docs/TITHI-NAKSHATRA.md.
import { siderealPlaces, sunTimes, type Place } from './sky-times';
import { ALMANAC, EPOCH, UNIX, type TamilMethod } from './tamil-calendar';

export interface MoonPart {
  /** Tithi 1 to 30 (15 ends at full moon, 30 at new moon), or nakshatra 1 to 27 (1 is Aswini). */
  index: number;
  /** End of the part, UTC+8. */
  date: string;
  minute: number;
}
export interface MoonDay {
  tithi: MoonPart;
  nakshatra: MoonPart;
}

type Places = { sun: number; moon: number };
type Angle = (places: Places) => number;
const TITHI = 360 / 30;
const NAKSHATRA = 360 / 27;
const rad = Math.PI / 180;
const turn = (degrees: number) => ((degrees % 360) + 360) % 360;
const tithiAngle: Angle = ({ sun, moon }) => turn(moon - sun);
const starAngle: Angle = ({ moon }) => moon;

// Vakya: Warren, Kala Sankalita (Madras, 1825). Longitudes at sunrise of a day of the Kali era.
const sign = (signs: number, degrees: number, minutes: number, seconds: number) =>
  signs * 30 + degrees + minutes / 60 + seconds / 3600;
const CIVIL_DAYS = 1577917500; // in 4,320,000 years
const MOON = (57753336 / CIVIL_DAYS) * 360;
const ANOMALY = MOON - (488219 / CIVIL_DAYS) * 360;
const SUN = (4320000 / CIVIL_DAYS) * 360;
/** Table XXVI: the Moon `day` days after apogee. The formula gives the printed entries to about 1'. */
const moonTable = (day: number) => MOON * day - Math.asin((7 / 80) * Math.sin(ANOMALY * day * rad)) / rad;
// The Moon was at apogee on this day; the periods bring it back there, so much further on.
const FIRST_APOGEE = 1600984;
const FIRST_PLACE = sign(7, 2, 0, 7);
const PERIODS = [
  [12372, sign(9, 27, 48, 10)],
  [3031, sign(11, 7, 31, 1)],
  [248, sign(0, 27, 44, 6)],
] as const;
/** Table XLVII: minutes of arc from sunrise at Lanka to Tanjore, at the Sun's entry into each sign. */
const PLACE_CORRECTION = [21, 15, 10, 7, 8, 11, 17, 21, 28, 30, 29, 26];

export function vakyaPlaces(kaliDay: number): Places {
  const mean = turn(SUN * kaliDay);
  const sun = turn(mean - Math.asin((3 / 80) * Math.sin((mean - 78) * rad)) / rad);

  let rest = kaliDay - FIRST_APOGEE,
    moon = FIRST_PLACE,
    rounds = 0;
  for (const [period, step] of PERIODS) {
    rounds = Math.floor(rest / period);
    moon += rounds * step;
    rest -= rounds * period;
  }
  const motion = (moonTable(rest + 1) - moonTable(rest)) * 60;
  const month = Math.floor(sun / 30),
    from = PLACE_CORRECTION[month]!;
  const minutes =
    from +
    (PLACE_CORRECTION[(month + 1) % 12]! - from) * (sun / 30 - month) +
    // 32 thirds of a second for each 248-day round and each minute that the motion differs from 791'.
    (32 / 3600) * rounds * (motion - 791);
  return { sun, moon: turn(moon + moonTable(rest) + minutes / 60) };
}

// Below, a time is a count of days from 1970-01-01, UTC+8.
const isoDate = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10);
function sunrise(day: number, place: Place) {
  const rise = sunTimes(isoDate(day), place)?.rise;
  return rise == null ? null : day + rise / 1440;
}
interface End {
  part: number;
  at: number;
}
function modernEnd(at: number, angle: Angle, size: number): End {
  const now = (time: number) => angle(siderealPlaces(time + UNIX - 8 / 24));
  const part = Math.floor(now(at) / size);
  let end = at;
  for (let pass = 0; pass < 8; pass += 1) {
    const left = pass ? turn((part + 1) * size - now(end) + 180) - 180 : (part + 1) * size - now(end);
    end += left / 12.7;
  }
  return { part, at: end };
}
/** Almanacs share out the day's motion evenly from one sunrise in the Tamil country to the next. */
function vakyaEnd(at: number, angle: Angle, size: number): End | null {
  let day = Math.floor(at),
    start = sunrise(day, ALMANAC);
  if (start !== null && start > at) start = sunrise((day -= 1), ALMANAC);
  const place = (of: number) => angle(vakyaPlaces(of + UNIX - EPOCH));
  let from = place(day),
    part: number | null = null;
  for (;;) {
    const next = sunrise(day + 1, ALMANAC);
    if (start === null || next === null) return null;
    const gain = turn(place(day + 1) - from);
    part ??= Math.floor((from + (gain * (at - start)) / (next - start)) / size);
    const left = (part + 1) * size - from;
    if (left <= gain) return { part, at: start + (left / gain) * (next - start) };
    from += gain;
    start = next;
    day += 1;
  }
}

/** The tithi and nakshatra current at sunrise in `place`. */
export function moonDay(date: string, place: Place, method: TamilMethod): MoonDay | null {
  const day = Date.parse(date) / 86400000,
    rise = Number.isNaN(day) ? null : sunrise(day, place);
  if (rise === null) return null;
  const find = (angle: Angle, size: number): MoonPart | null => {
    const end = (method === 'vakya' ? vakyaEnd : modernEnd)(rise, angle, size);
    if (!end) return null;
    const minutes = Math.round(end.at * 1440);
    return {
      index: (end.part % Math.round(360 / size)) + 1,
      date: isoDate(Math.floor(minutes / 1440)),
      // Days before 1970 are negative, and the remainder of a negative number is too.
      minute: ((minutes % 1440) + 1440) % 1440,
    };
  };
  const tithi = find(tithiAngle, TITHI),
    nakshatra = find(starAngle, NAKSHATRA);
  return tithi && nakshatra && { tithi, nakshatra };
}
