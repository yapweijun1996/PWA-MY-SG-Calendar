// Turns birth details into one chart. Every screen, card and agent tool reads this object only.
// Pillars, solar time and solar terms come from the Rust engine; nothing here repeats them.
import { civilParts } from '../../domain/civil-date';
import { capitals } from '../../domain/capitals';
import { cycleBasis, decades as cycleDecades } from '../dayunCycles';
import { hidden, natalEvidence } from '../baziStrengthRules';
import type { PrivateBazi } from '../privateAdapter';
import { birthRegion, type PrivateBirth } from '../privateInput';
import type { ZiweiResult } from '../protocol';
import type { Signs } from './signs';
import { starsOf, type Stars } from './stars';
import type { ThemeChart } from './contract';
import { analyse } from './themes';

export type Sex = 'male' | 'female';
export type Pair = { stem: number; branch: number };
/** What the reader typed. `solar` asks for apparent solar time; it needs a known birth time. */
export type Birth = {
  name: string;
  sex: Sex;
  city: string;
  date: string;
  minute: number | null;
  solar: boolean;
  /** Rule for 23:00 to 23:59: 0 same day, 1 next day for the hour stem only (the usual rule), 2 next day. */
  policy: number;
};
export type Decade = Pair & { theme: number; start: Date; end: Date; age: number };
/** What the reader said about themselves: indexes in w.situations and w.loves, null before they say. */
export type Reader = { job: number | null; love: number | null };
export type Level = 'strong' | 'even' | 'weak' | 'follow';
export type Chart = {
  /** Year, month, day and, when known, hour. */
  pillars: Pair[];
  /** Day stem. */
  me: number;
  /** Rounded percent per theme from the known pillars. */
  shares: number[];
  /** Percent on the reader's side: peers plus support. */
  side: number;
  level: Level;
  sex: Sex;
  /** Stable across month weights and no uncertainty about following. */
  sure: boolean;
  /** True when the stricter month rule (BZ-MONTH-1) reaches the same answer by itself. */
  firm: boolean;
  /** The month rule agrees on strength and names a helpful element. */
  helpAgreed: boolean;
  contested: boolean;
  /** Helpful themes, most helpful first. */
  help: number[];
  /** Pillars that hide the reader's own element. */
  roots: number[];
  /** Empty when the birth is too close to a solar term to count from. */
  decades: Decade[];
  born: { year: number; month: number; day: number };
  hourKnown: boolean;
  /** Apparent solar clock used for the day and hour, or null for the civil clock. */
  solar: { minute: number; shift: number; correction: number } | null;
  /** Noon stood in for an unknown time when counting the decades or the month. */
  noon: { decades: boolean; month: boolean };
  /** Solar time falls within two minutes of a change of hour or day, so a small error in the record matters. */
  solarEdge: boolean;
  /** Zi Wei placements for the same hour as the pillars; null when they cannot be named, as without a birth time. */
  stars: Stars | null;
  /** Sun, Moon and rising sign, always from the civil clock; null when the calculation failed. */
  signs: Signs | null;
  result: PrivateBazi;
};
export type Engine = {
  chart: (data: PrivateBirth, policy: number, signal: AbortSignal) => Promise<PrivateBazi>;
  offset: (city: string, data: PrivateBirth, signal: AbortSignal) => Promise<number>;
  ziwei: (data: PrivateBirth, signal: AbortSignal) => Promise<ZiweiResult>;
  signs: (city: string, data: PrivateBirth, signal: AbortSignal) => Promise<Signs>;
};

/** Same day, but the hour stem follows the next day: what common chart programs do. */
export const usualPolicy = 1;

export const mod = (n: number, m: number) => ((n % m) + m) % m;
export const theme = (me: number, stem: number) => mod(Math.floor(stem / 2) - Math.floor(me / 2), 5);

export function birthData(b: Birth): PrivateBirth {
  return {
    date: b.date,
    minute: b.minute,
    region: birthRegion(b.city),
    longitude: b.solar && b.minute !== null ? capitals[b.city]!.longitude : null,
  };
}

const missing = (r: PrivateBazi, i: number) => 'unavailable' in r.pillars[i]!;
const firstThree = (r: PrivateBazi) => [0, 1, 2].every((i) => !missing(r, i));

/**
 * The engine names no pillar when solar time is within two minutes of a change of hour or day. Take the side the
 * calculated time falls on: one degree of longitude is four minutes, so this steps clear of the edge.
 */
export async function solarChart(data: PrivateBirth, policy: number, engine: Engine, signal: AbortSignal) {
  const result = await engine.chart(data, policy, signal);
  const solarEdge =
    data.longitude !== null && result.solarMinute !== null && (missing(result, 2) || missing(result, 3));
  if (!solarEdge) return { result, solarEdge };
  const away = result.solarMinute! % 60 < 30 ? 1 : -1;
  const clear = await engine.chart({ ...data, longitude: data.longitude! + away }, policy, signal);
  return { result: { ...result, pillars: clear.pillars, hourBasis: clear.hourBasis }, solarEdge };
}

/** Follows the clock of the pillars, so that nobody has two birth hours. A failure here never costs the BaZi chart. */
async function placeStars(data: PrivateBirth, clock: PrivateBazi, engine: Engine, signal: AbortSignal) {
  if (data.minute === null) return null;
  let { date, minute } = data;
  if (clock.solarMinute !== null) {
    const { year, month, day } = civilParts(date)!;
    date = new Date(Date.UTC(year, month - 1, day + clock.solarDayShift)).toISOString().slice(0, 10);
    minute = clock.solarMinute;
  }
  try {
    return starsOf(await engine.ziwei({ ...data, date, minute, longitude: null }, signal));
  } catch (error) {
    if (signal.aborted) throw error;
    return null;
  }
}

/** The sky does not follow solar time or the 23:00 rule. A failure here never costs the BaZi chart either. */
async function placeSigns({ city }: Birth, data: PrivateBirth, engine: Engine, signal: AbortSignal) {
  try {
    return await engine.signs(city, { ...data, longitude: null }, signal);
  } catch (error) {
    if (signal.aborted) throw error;
    return null;
  }
}

export function strengthOf(analysis: ThemeChart) {
  const pillars = analysis.pillars.filter((p) => p !== null);
  const me = pillars[2]!.stem;
  const points = analysis.themes.map((t) => t.evidence.reduce((sum, e) => sum + e.points, 0));
  const total = points.reduce((a, b) => a + b, 0);
  const shares = points.map((p) => Math.round((100 * p) / total));
  const side = shares[0]! + shares[4]!;
  const roots = natalRoots(pillars, me);
  const rootPoints = roots.reduce((sum, i) => {
    if (i < 2) return sum;
    const { branch } = pillars[i]!;
    const main = theme(me, hidden[branch]![0]!) === 0;
    const clashed = analysis.relations.some(({ kind, a, b }) => kind === 'clash' && (a === i || b === i));
    return sum + (main ? 8 : 4) * (clashed ? 0.5 : 1);
  }, 0);
  const strength = (score: number): Level => (score >= 53 ? 'strong' : score <= 47 ? 'weak' : 'even');
  const score = side + rootPoints;
  const unrooted = side <= 20 && rootPoints === 0;
  const level: Level = analysis.hourKnown && unrooted ? 'follow' : strength(score);
  const lead = shares.indexOf(Math.max(...shares.slice(1, 4)), 1);
  const help = (
    {
      strong: [1, 2],
      weak: [4, 0],
      even: [shares.indexOf(Math.min(...shares))],
      follow: [lead, lead === 2 ? 1 : 2],
    } satisfies Record<Level, number[]>
  )[level];
  // The month counts double in the shares. Counting it once or one and a half times must not change the answer.
  const own = (t: number) => t === 0 || t === 4;
  const monthly = analysis.themes.map((t) =>
    t.evidence.reduce((sum, e) => sum + (e.pillar === 1 && e.part === 'branch' ? e.points : 0), 0),
  );
  const sideAt = (cut: number) => {
    const left = points.map((p, t) => p - cut * monthly[t]!);
    return (100 * left.reduce((sum, p, t) => sum + (own(t) ? p : 0), 0)) / left.reduce((a, b) => a + b, 0);
  };
  const sure = !unrooted && [0.5, 0.25].every((c) => strength(sideAt(c) + rootPoints) === level);
  const contested =
    level !== 'follow' &&
    level !== 'even' &&
    (level === 'strong') !== own(theme(me, hidden[pillars[1]!.branch]![0]!));
  return { pillars, me, shares, side, roots, score, help, level, sure, contested };
}

export function agreesWithMonth(level: Level, natal: ReturnType<typeof natalEvidence>) {
  return !!natal && ((level === 'strong' && natal.stronger) || (level === 'weak' && natal.weaker));
}

/** Rejects with 'boundary' when the birth is too close to a solar term to name the year or month. */
export async function buildChart(birth: Birth, engine: Engine, signal: AbortSignal): Promise<Chart> {
  const data = birthData(birth);
  const offset = await engine.offset(birth.city, data, signal);
  const { result: first, solarEdge } = await solarChart(data, birth.policy, engine, signal);
  let result = first;
  const noon = { decades: false, month: false };
  let counted = result;
  if (birth.minute === null) {
    // A full unknown day can straddle a solar term. Noon is the usual stand-in and is labelled as one.
    counted = await engine.chart({ ...data, minute: 720 }, birth.policy, signal);
    noon.decades = true;
    if (!firstThree(result)) {
      noon.month = true;
      result = {
        ...counted,
        pillars: [...counted.pillars.slice(0, 3), { unavailable: 'time' }],
        hourBasis: null,
      };
    }
  }
  const analysis = analyse(result, birth.policy);
  if (!analysis) throw new Error('boundary');
  const { pillars, me, shares, side, roots, help, level, sure, contested } = strengthOf(analysis);
  const natal = natalEvidence(result);
  const firm = agreesWithMonth(level, natal);
  const { year, month, day } = civilParts(birth.date)!;
  const basis = cycleBasis(counted, birth.date, birth.minute ?? 720, offset);
  const forward = (pillars[0]!.stem % 2 === 0) === (birth.sex === 'male');
  const decades =
    typeof basis === 'string'
      ? []
      : cycleDecades(basis, forward ? 'forward' : 'reverse', 10).map(({ stem, branch, earliest }): Decade => {
          const start = new Date(Date.UTC(year, month - 1 + earliest, 1));
          const end = new Date(Date.UTC(year, month - 1 + earliest + 120, 1));
          return { stem, branch, theme: theme(me, stem), start, end, age: Math.floor(earliest / 12) };
        });
  const { solarMinute, solarDayShift, correction } = result;
  const [stars, signs] = await Promise.all([
    placeStars(data, result, engine, signal),
    placeSigns(birth, data, engine, signal),
  ]);
  return {
    pillars,
    me,
    shares,
    side,
    level,
    sex: birth.sex,
    sure,
    firm,
    help,
    helpAgreed: firm && typeof natal?.use === 'number',
    contested,
    roots,
    decades,
    born: { year, month, day },
    hourKnown: analysis.hourKnown,
    solar:
      solarMinute === null || correction === null
        ? null
        : { minute: solarMinute, shift: solarDayShift, correction },
    noon,
    solarEdge,
    stars,
    signs,
    result,
  };
}

function natalRoots(pillars: Pair[], me: number) {
  return pillars.flatMap((p, i) => (hidden[p.branch]!.some((s) => theme(me, s) === 0) ? [i] : []));
}
export const ageIn = (chart: Pick<Chart, 'born'>, now: Date) => {
  const { year, month, day } = chart.born;
  const before = now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day) ? 1 : 0;
  return now.getFullYear() - year - before;
};
