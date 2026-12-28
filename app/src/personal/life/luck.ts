// Judges ten-year periods and years for one chart: smooth, mixed or heavy, why, and for which part of life. No wording here.
import { branchRelations, trines } from '../baziRelationsRules';
import { hidden } from '../baziStrengthRules';
import { mod, theme, type Chart, type Decade, type Pair } from './facts';
import { splits } from './themes';

export type Tone = 'smooth' | 'mixed' | 'heavy';
export type Sign = 'good' | 'bad' | 'flat';
/** A quarter of the scale from -1 to 1. Set before any chart was read, and not fitted to an example. */
const line = 0.25;
const toneOf = (score: number): Tone => (score >= line ? 'smooth' : score <= -line ? 'heavy' : 'mixed');
export const signOf = (value: number): Sign => (value >= 0.2 ? 'good' : value <= -0.2 ? 'bad' : 'flat');

/**
 * What each theme does for this chart, from -1 to 1. Two traditional rules vote:
 * - support or restrain (扶抑): a weak chart wants resources and peers, a strong one wants the other three;
 * - illness and remedy (病药): what is too heavy, and what feeds it, burdens; what drains or controls it helps.
 * Where the rules disagree the votes cancel, and the period reads as mixed.
 */
export function themeValues(chart: Chart): number[] {
  const { level, sure, shares, help } = chart;
  const trust = sure ? 1 : 0.5;
  const values = shares.map((_, t) => {
    const own = t === 0 || t === 4;
    if (level === 'even') return help.includes(t) ? 0.5 : 0;
    return (level === 'weak') === own ? trust : -trust;
  });
  const top = Math.max(...shares);
  const heavy = shares.indexOf(top);
  const weight = top >= 30 ? 1 : top > 25 ? 0.5 : 0;
  for (const [step, vote] of [
    [0, -1],
    [4, -1],
    [1, 1],
    [3, 1],
  ] as const)
    values[mod(heavy + step, 5)]! += vote * weight;
  // An element that the reading names as helpful is at worst neutral.
  return values.map((v, t) => (help.includes(t) ? Math.max(0, v) : v) / 2);
}

export type Side = { theme: number; value: number; sign: Sign };
function judge(chart: Chart, values: number[], p: Pair, branchWeight: number) {
  const side = (t: number, value: number): Side => ({ theme: t, value, sign: signOf(value) });
  const stemTheme = theme(chart.me, p.stem);
  const inside = hidden[p.branch]!;
  const split = splits[inside.length]!;
  const stem = side(stemTheme, values[stemTheme]!);
  const branch = side(
    theme(chart.me, inside[0]!),
    inside.reduce((sum, s, i) => sum + (values[theme(chart.me, s)]! * split[i]!) / 10, 0),
  );
  const score = stem.value * (1 - branchWeight) + branch.value * branchWeight;
  return { stem, branch, score, tone: toneOf(score) };
}

/** The branch of a ten-year period outweighs its stem, and the stem shows first. Both are common conventions. */
export function judgeDecade(chart: Chart, d: Decade) {
  const j = judge(chart, themeValues(chart), d, 0.6);
  return { ...j, backed: j.stem.theme === 3 && j.branch.theme === 4 && j.branch.sign === 'good' };
}

const isTrinePair = (a: number, b: number) =>
  a !== b && trines.some(({ branches: t }) => t.includes(a) && t.includes(b));
const middle = (n: number) => n % 3 === 0;
/** Peach blossom of a branch: the first branch after the start of its three-branch group. */
const blossom = (b: number) => mod([9, 6, 3, 0][b % 4]!, 12);
export const redPhoenix = (yearBranch: number) => mod(3 - yearBranch, 12);

export type LoveSign = 'star' | 'starInside' | 'join' | 'half' | 'arch' | 'phoenix' | 'joy' | 'blossom';
const loveWeight: Record<LoveSign, number> = {
  join: 3,
  star: 2,
  half: 2,
  phoenix: 2,
  starInside: 1,
  arch: 1,
  joy: 1,
  blossom: 1,
};
/** Traditional signals of a relationship year. One alone says little, so they are counted together. */
export function loveSigns(chart: Chart, p: Pair) {
  const partner = chart.sex === 'male' ? 2 : 3;
  const home = chart.pillars[2]!.branch;
  const born = chart.pillars[0]!.branch;
  const phoenix = redPhoenix(born);
  const signs: LoveSign[] = [];
  if (theme(chart.me, p.stem) === partner) signs.push('star');
  if (theme(chart.me, hidden[p.branch]![0]!) === partner) signs.push('starInside');
  if (branchRelations(p.branch, home).includes('combine')) signs.push('join');
  else if (isTrinePair(p.branch, home)) signs.push(middle(p.branch) || middle(home) ? 'half' : 'arch');
  if (p.branch === phoenix) signs.push('phoenix');
  if (p.branch === mod(phoenix + 6, 12)) signs.push('joy');
  if (p.branch === blossom(born) || p.branch === blossom(home)) signs.push('blossom');
  return { signs, score: signs.reduce((sum, s) => sum + loveWeight[s], 0) };
}

export type Seat = { kind: 'clash' | 'combine'; seat: number };
export function judgeYear(chart: Chart, year: number) {
  const i = mod(year - 4, 60);
  const pair = { stem: i % 10, branch: i % 12 };
  const values = themeValues(chart);
  const j = judge(chart, values, pair, 0.5);
  const seats = chart.pillars.flatMap((p, seat): Seat[] => {
    const kinds = branchRelations(pair.branch, p.branch);
    return kinds.includes('clash')
      ? [{ kind: 'clash', seat }]
      : kinds.includes('combine')
        ? [{ kind: 'combine', seat }]
        : [];
  });
  const has = (kind: Seat['kind'], seat: number) => seats.some((s) => s.kind === kind && s.seat === seat);
  const brings = (t: number) => j.stem.theme === t || j.branch.theme === t;
  const duty = brings(3) ? signOf(values[3]!) : 'flat';
  const work = has('clash', 1)
    ? j.score > 0
      ? 'move'
      : 'pushed'
    : duty === 'good' && j.tone !== 'heavy'
      ? 'rise'
      : duty === 'bad' && j.tone === 'heavy'
        ? 'press'
        : j.tone;
  const wealth = brings(2) ? signOf(values[2]!) : 'flat';
  const money =
    wealth === 'good' && j.tone !== 'heavy'
      ? 'gain'
      : wealth === 'bad'
        ? 'leak'
        : brings(0) && signOf(values[0]!) === 'bad'
          ? 'shared'
          : j.tone;
  const love = loveSigns(chart, pair);
  const strong = love.score >= 4;
  const loveKind = has('clash', 2)
    ? strong
      ? 'storm'
      : 'clash'
    : strong
      ? 'strong'
      : love.score >= 2
        ? 'near'
        : 'quiet';
  const decade = chart.decades.find((d) => d.start.getUTCFullYear() === year) ?? null;
  return { pair, ...j, year, seats, work, money, love: { ...love, kind: loveKind }, decade } as const;
}
export type YearLuck = ReturnType<typeof judgeYear>;
const areaGood = ['smooth', 'rise', 'move', 'gain'];
const areaBad = ['heavy', 'press', 'pushed', 'leak', 'shared'];
/** Whether a year helps or burdens one part of life. */
export const areaSign = (y: YearLuck, area: 'work' | 'money'): Sign =>
  areaGood.includes(y[area]) ? 'good' : areaBad.includes(y[area]) ? 'bad' : 'flat';

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
export const yearsOf = (chart: Chart, from: number, to: number) =>
  range(from, to).map((y) => judgeYear(chart, y));

/** The strongest relationship years of a span, strongest first and never more than `count`. */
export const loveYears = (chart: Chart, from: number, to: number, count: number) =>
  yearsOf(chart, from, to)
    .filter((y) => y.love.score >= 2)
    .sort((a, b) => b.love.score - a.love.score || a.year - b.year)
    .slice(0, count);

/** Past years worth asking about, each for one checkable reason, oldest first. */
export function pastYears(chart: Chart, thisYear: number, count = 3) {
  const list = yearsOf(chart, Math.max(chart.born.year + 18, thisYear - 10), thisYear - 1).map((y) => {
    const has = (kind: Seat['kind'], seat: number) => y.seats.some((s) => s.kind === kind && s.seat === seat);
    const [ask, weight] = has('clash', 2)
      ? (['clash', 5] as const)
      : has('clash', 1)
        ? (['moved', 4] as const)
        : has('combine', 2)
          ? (['join', 3] as const)
          : ([
              y.tone === 'smooth' ? 'smooth' : 'heavy',
              y.tone === 'mixed' ? 0 : 1 + Math.abs(y.score),
            ] as const);
    return { ...y, ask, weight };
  });
  const picked: typeof list = [];
  for (const y of list.filter((x) => x.weight > 0).sort((a, b) => b.weight - a.weight || b.year - a.year))
    if (picked.length < count && !picked.some((p) => p.ask === y.ask)) picked.push(y);
  return picked.sort((a, b) => a.year - b.year);
}
/** The year to talk about first: the running solar year, or the next one when under three months are left. */
export const focusYear = (now: Date) => {
  const solar =
    now.getMonth() === 0 || (now.getMonth() === 1 && now.getDate() < 4)
      ? now.getFullYear() - 1
      : now.getFullYear();
  return now >= new Date(solar, 10, 4) ? solar + 1 : solar;
};
