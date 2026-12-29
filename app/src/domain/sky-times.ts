// Clock times that need more than the engine's civil dates: the instant of a solar term, and sunrise,
// sunset, moonrise, moonset and the lit part of the Moon for one place. All civil times are UTC+8.
//
// Sun: heliocentric series of the Earth (VSOP87, terms as tabulated in the NREL solar position
// algorithm). Moon: main terms of Meeus, Astronomical Algorithms, chapter 47. Rise and set use the
// upper limb, 34' of refraction and a level horizon; hills, buildings and weather are not considered.
import { civilInstant } from './civil-date';

const rad = Math.PI / 180;
const sin = (degrees: number) => Math.sin(degrees * rad);
const cos = (degrees: number) => Math.cos(degrees * rad);
const turn = (degrees: number) => ((degrees % 360) + 360) % 360;
const half = (degrees: number) => turn(degrees + 180) - 180;

// [amplitude 1e-8 rad, phase rad, frequency rad per Julian millennium]
type Term = readonly [number, number, number];
const L0: Term[] = [
  [175347046, 0, 0],
  [3341656, 4.6692568, 6283.07585],
  [34894, 4.6261, 12566.1517],
  [3497, 2.7441, 5753.3849],
  [3418, 2.8289, 3.5231],
  [3136, 3.6277, 77713.7715],
  [2676, 4.4181, 7860.4194],
  [2343, 6.1352, 3930.2097],
  [1324, 0.7425, 11506.7698],
  [1273, 2.0371, 529.691],
  [1199, 1.1096, 1577.3435],
  [990, 5.233, 5884.927],
  [902, 2.045, 26.298],
  [857, 3.508, 398.149],
  [780, 1.179, 5223.694],
  [753, 2.533, 5507.553],
  [505, 4.583, 18849.228],
  [492, 4.205, 775.523],
  [357, 2.92, 0.067],
  [317, 5.849, 11790.629],
  [284, 1.899, 796.298],
  [271, 0.315, 10977.079],
  [243, 0.345, 5486.778],
  [206, 4.806, 2544.314],
  [205, 1.869, 5573.143],
  [202, 2.458, 6069.777],
  [156, 0.833, 213.299],
  [132, 3.411, 2942.463],
  [126, 1.083, 20.775],
  [115, 0.645, 0.98],
  [103, 0.636, 4694.003],
  [102, 0.976, 15720.839],
  [102, 4.267, 7.114],
];
const L1: Term[] = [
  [628331966747, 0, 0],
  [206059, 2.678235, 6283.07585],
  [4303, 2.6351, 12566.1517],
  [425, 1.59, 3.523],
  [119, 5.796, 26.298],
  [109, 2.966, 1577.344],
];
const L2: Term[] = [
  [52919, 0, 0],
  [8720, 1.0721, 6283.0758],
  [309, 0.867, 12566.152],
];
const series = (terms: Term[], t: number) =>
  terms.reduce((sum, [amplitude, phase, rate]) => sum + amplitude * Math.cos(phase + rate * t), 0);

const J2000 = 2451545;
/** Terrestrial minus Universal Time in days: Espenak and Meeus polynomials, as in the Rust engine. */
function deltaT(year: number) {
  const seconds = (() => {
    if (year < 1920) {
      const t = year - 1900;
      return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4;
    }
    if (year < 1941) {
      const t = year - 1920;
      return 21.2 + 0.84493 * t - 0.0761 * t ** 2 + 0.0020936 * t ** 3;
    }
    if (year < 1961) {
      const t = year - 1950;
      return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547;
    }
    if (year < 1986) {
      const t = year - 1975;
      return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718;
    }
    const t = year - 2000;
    if (year < 2005)
      return (
        63.86 +
        0.3345 * t -
        0.060374 * t ** 2 +
        0.0017275 * t ** 3 +
        0.000651814 * t ** 4 +
        0.00002373599 * t ** 5
      );
    if (year < 2050) return 62.92 + 0.32217 * t + 0.005589 * t ** 2;
    return -20 + 32 * ((year - 1820) / 100) ** 2 - 0.5628 * (2150 - year);
  })();
  return seconds / 86400;
}
const node = (t: number) => 125.04 - 1934.136 * t;
const nutation = (t: number) =>
  (-17.2 * sin(node(t)) - 1.32 * sin(2 * (280.4665 + 36000.7698 * t)) - 0.23 * sin(2 * moonMean(t))) / 3600;
const moonMean = (t: number) => 218.3164477 + 481267.88123421 * t;
const tilt = (t: number) => 23.4392911 - 0.0130042 * t + 0.00256 * cos(node(t));

/** Apparent longitude of the Sun, in degrees, at a Julian Ephemeris Day. */
function sunLongitude(jde: number) {
  const t = (jde - J2000) / 365250;
  const earth = (series(L0, t) + series(L1, t) * t + series(L2, t) * t * t) / 1e8;
  return turn(earth / rad + 180 - 0.000025 - 0.00569 + nutation(t * 10));
}

// [amplitude, multiples of D, M, M', F]; longitude in 1e-6 degree, distance in metres, latitude in 1e-6 degree
const moonLongitude = [
  [6288774, 0, 0, 1, 0],
  [1274027, 2, 0, -1, 0],
  [658314, 2, 0, 0, 0],
  [213618, 0, 0, 2, 0],
  [-185116, 0, 1, 0, 0],
  [-114332, 0, 0, 0, 2],
  [58793, 2, 0, -2, 0],
  [57066, 2, -1, -1, 0],
  [53322, 2, 0, 1, 0],
  [45758, 2, -1, 0, 0],
  [-40923, 0, 1, -1, 0],
  [-34720, 1, 0, 0, 0],
  [-30383, 0, 1, 1, 0],
  [15327, 2, 0, 0, -2],
  [-12528, 0, 0, 1, 2],
  [10980, 0, 0, 1, -2],
  [10675, 4, 0, -1, 0],
  [10034, 0, 0, 3, 0],
] as const;
const moonDistance = [
  [-20905355, 0, 0, 1, 0],
  [-3699111, 2, 0, -1, 0],
  [-2955968, 2, 0, 0, 0],
  [-569925, 0, 0, 2, 0],
  [246158, 2, 0, -2, 0],
  [-170733, 2, 0, 1, 0],
  [-152138, 2, -1, -1, 0],
] as const;
const moonLatitude = [
  [5128122, 0, 0, 0, 1],
  [280602, 0, 0, 1, 1],
  [277693, 0, 0, 1, -1],
  [173237, 2, 0, 0, -1],
  [55413, 2, 0, -1, 1],
  [46271, 2, 0, -1, -1],
  [32573, 2, 0, 0, 1],
  [17198, 0, 0, 2, 1],
] as const;
function moonPosition(jde: number) {
  const t = (jde - J2000) / 36525;
  const d = 297.8501921 + 445267.1114034 * t - 0.0018819 * t * t,
    m = 357.5291092 + 35999.0502909 * t,
    a = 134.9633964 + 477198.8675055 * t + 0.0087414 * t * t,
    f = 93.272095 + 483202.0175233 * t - 0.0036539 * t * t;
  const total = (terms: readonly (readonly number[])[], wave: (degrees: number) => number) =>
    terms.reduce((sum, [size, i, j, k, l]) => sum + size! * wave(i! * d + j! * m + k! * a + l! * f), 0) / 1e6;
  return {
    longitude: turn(moonMean(t) - 0.0015786 * t * t + total(moonLongitude, sin) + nutation(t)),
    latitude: total(moonLatitude, sin),
    kilometres: 385000.56 + total(moonDistance, cos) * 1000,
  };
}

/** Altitude of the centre above the horizon, in degrees, for ecliptic coordinates of date. */
function altitude(jd: number, longitude: number, latitude: number, place: Place) {
  const t = (jd - J2000) / 36525,
    e = tilt(t);
  const declination = Math.asin(sin(latitude) * cos(e) + cos(latitude) * sin(e) * sin(longitude)) / rad;
  const ascension =
    Math.atan2(sin(longitude) * cos(e) - Math.tan(latitude * rad) * sin(e), cos(longitude)) / rad;
  const sidereal = 280.46061837 + 360.98564736629 * (jd - J2000) + 0.000387933 * t * t + nutation(t) * cos(e);
  const hour = sidereal + place.longitude - ascension;
  return (
    Math.asin(sin(place.latitude) * sin(declination) + cos(place.latitude) * cos(declination) * cos(hour)) /
    rad
  );
}

export interface Place {
  latitude: number;
  longitude: number;
}
/** Minutes after local midnight, or null when it does not happen on this civil day. */
export interface RiseSet {
  rise: number | null;
  set: number | null;
}
export interface SkyTimes {
  sun: RiseSet;
  moon: RiseSet;
  /** Lit part of the Moon's disk at noon, 0 to 1. */
  illumination: number;
}

const inRange = (date: string) => date >= '1900-01-01' && date <= '2100-12-31';
/** Julian Day (UT) of local midnight, UTC+8. */
const midnight = (date: string) => civilInstant(date).getTime() / 86400000 + 2440587.5 - 8 / 24;

const STEP = 10;
function crossings(height: (minute: number) => number): RiseSet {
  const found: RiseSet = { rise: null, set: null };
  let before = height(0);
  for (let minute = STEP; minute <= 1440; minute += STEP) {
    const after = height(minute);
    if (before < 0 !== after < 0) {
      let low = minute - STEP,
        high = minute;
      while (high - low > 0.05) {
        const middle = (low + high) / 2;
        if (height(middle) < 0 === before < 0) low = middle;
        else high = middle;
      }
      const at = Math.round(low);
      // 24:00 belongs to the next day.
      if (at < 1440) found[after < 0 ? 'set' : 'rise'] ??= at;
    }
    before = after;
  }
  return found;
}

const REFRACTION = 34 / 60;
/** Sunrise and sunset only. */
export function sunTimes(date: string, place: Place): RiseSet | null {
  if (!inRange(date)) return null;
  const start = midnight(date),
    offset = deltaT(Number(date.slice(0, 4)));
  return crossings((minute) => {
    const jd = start + minute / 1440;
    return altitude(jd, sunLongitude(jd + offset), 0, place) + REFRACTION + 16 / 60;
  });
}
export function skyTimes(date: string, place: Place): SkyTimes | null {
  const sun = sunTimes(date, place);
  if (!sun) return null;
  const start = midnight(date),
    offset = deltaT(Number(date.slice(0, 4)));
  const moon = crossings((minute) => {
    const jd = start + minute / 1440,
      { longitude, latitude, kilometres } = moonPosition(jd + offset);
    const parallax = Math.asin(6378.14 / kilometres) / rad;
    return altitude(jd, longitude, latitude, place) - (0.7275 * parallax - REFRACTION);
  });
  const noon = start + 0.5 + offset,
    at = moonPosition(noon);
  const elongation = Math.acos(cos(at.latitude) * cos(at.longitude - sunLongitude(noon)));
  return { sun, moon, illumination: (1 - Math.cos(elongation)) / 2 };
}

/** Instant (Julian Day, UT) at which the Sun reaches `longitude`, searched around `date`. */
export function termInstant(date: string, longitude: number): number {
  const offset = deltaT(Number(date.slice(0, 4)));
  let jde = midnight(date) + 0.5;
  for (let pass = 0; pass < 8; pass += 1) jde += half(longitude - sunLongitude(jde)) / 0.98564736;
  return jde - offset;
}
/**
 * Mean Lahiri ayanamsa in degrees: 23°15'00.658" with nutation at 1956-03-21 0h TT, carried by the
 * IAU 2006 general precession. Subtract it, and nutation, from an apparent longitude.
 */
const precession = (t: number) => (5028.796195 * t + 1.1054348 * t * t) / 3600;
const LAHIRI = (2435553.5 - J2000) / 36525;
const ayanamsa = (t: number) => 23.25 + 0.658 / 3600 - nutation(LAHIRI) + precession(t) - precession(LAHIRI);
/** Instant (Julian Day, UT) at which the Sun reaches a sidereal `longitude`, searched around `date`. */
export function siderealInstant(date: string, longitude: number): number {
  const offset = deltaT(Number(date.slice(0, 4)));
  let jde = midnight(date) + 0.5;
  for (let pass = 0; pass < 8; pass += 1) {
    const t = (jde - J2000) / 36525;
    jde += half(longitude + ayanamsa(t) + nutation(t) - sunLongitude(jde)) / 0.98564736;
  }
  return jde - offset;
}
/** Sidereal longitudes of the Sun and the Moon, in degrees, at a Julian Day (UT). */
export function siderealPlaces(jd: number) {
  const jde = jd + deltaT(2000 + (jd - J2000) / 365.25),
    t = (jde - J2000) / 36525,
    shift = ayanamsa(t) + nutation(t);
  return { sun: turn(sunLongitude(jde) - shift), moon: turn(moonPosition(jde).longitude - shift) };
}
/** Minutes after local midnight of a solar term, or null if it does not fall on this civil day. */
export function termMinute(date: string, longitude: number): number | null {
  if (!inRange(date)) return null;
  const minute = (termInstant(date, longitude) - midnight(date)) * 1440;
  return minute >= 0 && minute < 1440 ? Math.min(1439, Math.round(minute)) : null;
}
/** Longitude of the solar term that falls on this civil day, or null. */
export function solarTermOn(date: string): number | null {
  if (!inRange(date)) return null;
  const longitude = sunLongitude(midnight(date) + deltaT(Number(date.slice(0, 4))));
  const next = (Math.ceil(longitude / 15) * 15) % 360;
  return termMinute(date, next) === null ? null : next;
}
/** Whether the new Moon, the first day of a Chinese lunar month, falls on this civil day. */
export function newMoonOn(date: string): boolean {
  if (!inRange(date)) return false;
  const lead = (jd: number) => {
    const { sun, moon } = siderealPlaces(jd);
    return half(moon - sun);
  };
  // The Moon only gains on the Sun, so the lead turns from minus to plus at new Moon alone.
  return lead(midnight(date)) < 0 && lead(midnight(date) + 1) >= 0;
}
export const clock = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
