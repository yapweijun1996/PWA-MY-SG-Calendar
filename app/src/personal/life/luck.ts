// Judges ten-year periods and years for one chart: smooth, mixed or heavy, why, and for which part of life. No wording here.
import { branchRelations, stemCombination, trines } from '../baziRelationsRules';
import { hidden } from '../baziStrengthRules';
import { mod, theme, type Chart, type Decade, type Pair } from './facts';
import { god } from './reading';
import { splits } from './themes';

export type Tone = 'smooth' | 'mixed' | 'heavy';
export type Sign = 'good' | 'bad' | 'flat';
/** A quarter of the scale from -1 to 1. Set before any chart was read, and not fitted to an example. */
const line = 0.25;
const near = 1e-9;
export const toneOf = (score: number): Tone =>
  score >= line - near ? 'smooth' : score <= near - line ? 'heavy' : 'mixed';
export const signOf = (value: number): Sign =>
  value >= 0.2 - near ? 'good' : value <= near - 0.2 ? 'bad' : 'flat';

const supports = (t: number) => t === 0 || t === 4;
/**
 * What each theme does for this chart, from -1 to 1. Two traditional rules are averaged:
 * - support or restrain (扶抑): a weak chart wants resources and peers, a strong one wants the other three;
 * - illness and remedy (病药): what is too heavy, and what feeds it, burdens; what drains or controls it helps.
 * The second rule stays out when the heaviest theme is the very help that the chart needs.
 */
export function themeValues(chart: Chart): number[] {
  const { level, sure, shares, help } = chart;
  const trust = sure ? 1 : 0.5;
  const wanted = (t: number) => (level === 'even' ? help.includes(t) : (level === 'weak') === supports(t));
  const values = shares.map((_, t) =>
    level === 'even' ? (wanted(t) ? 0.5 : 0) : wanted(t) ? trust : -trust,
  );
  const top = Math.max(...shares);
  const heavy = shares.indexOf(top);
  const weight = top >= 30 ? 1 : top > 25 ? 0.5 : 0;
  if (!weight || (level !== 'even' && wanted(heavy))) return values;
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

/** One character of a pair: the stem that speaks for it, and what it does for this chart. */
export type Side = { stem: number; god: number; theme: number; value: number; sign: Sign };
function judge(chart: Chart, values: number[], p: Pair, branchWeight: number) {
  const value = (s: number) => values[theme(chart.me, s)]!;
  const side = (s: number): Side => ({
    stem: s,
    god: god(chart.me, s),
    theme: theme(chart.me, s),
    value: value(s),
    sign: signOf(value(s)),
  });
  const inside = hidden[p.branch]!;
  const split = splits[inside.length]!;
  const parts = inside.map((s, i) => (value(s) * split[i]!) / 10);
  // The hidden stem that decides the branch speaks for it, so the words match the verdict. It is usually the main one.
  const strongest = parts.reduce((best, x, i) => (Math.abs(x) > Math.abs(parts[best]!) + near ? i : best), 0);
  const inner = parts.reduce((a, b) => a + b, 0);
  const score = value(p.stem) * (1 - branchWeight) + inner * branchWeight;
  return { stem: side(p.stem), branch: side(inside[strongest]!), score };
}

/** The branch of a ten-year period outweighs its stem, and the stem shows first. Both are common conventions. */
export function judgeDecade(chart: Chart, d: Decade) {
  const j = judge(chart, themeValues(chart), d, 0.6);
  return { ...j, tone: toneOf(j.score) };
}

/** A solar year begins at Li Chun, about 4 February. */
export const solarYear = (d: Date) =>
  d.getMonth() === 0 || (d.getMonth() === 1 && d.getDate() < 4) ? d.getFullYear() - 1 : d.getFullYear();
const solarYearUtc = (d: Date) =>
  d.getUTCMonth() === 0 || (d.getUTCMonth() === 1 && d.getUTCDate() < 4)
    ? d.getUTCFullYear() - 1
    : d.getUTCFullYear();
/** The period that starts inside a solar year. Months are the finest step that the periods have. */
export const decadeFrom = (chart: Chart, year: number) =>
  chart.decades.find((d) => solarYearUtc(d.start) === year) ?? null;
/** The period that runs for most of a solar year. */
const decadeOf = (chart: Chart, year: number) => {
  const middle = new Date(Date.UTC(year, 7, 4));
  return chart.decades.find((d) => middle >= d.start && middle < d.end) ?? null;
};
const same = (a: Pair, b: Pair) => a.stem === b.stem && a.branch === b.branch;

const isTrinePair = (a: number, b: number) =>
  a !== b && trines.some(({ branches: t }) => t.includes(a) && t.includes(b));
const middleBranch = (n: number) => n % 3 === 0;
/** Peach blossom of a branch: the first branch after the start of its three-branch group. */
const blossom = (b: number) => [9, 6, 3, 0][b % 4]!;
export const redPhoenix = (yearBranch: number) => mod(3 - yearBranch, 12);

export type LoveSign = 'bond' | 'star' | 'starInside' | 'phoenix' | 'joy' | 'blossom' | 'join' | 'half';
/** Signs of meeting someone, and signs of a relationship that settles. They answer different questions. */
const meetWeight: Partial<Record<LoveSign, number>> = {
  bond: 3,
  star: 2,
  phoenix: 2,
  starInside: 1,
  joy: 1,
  blossom: 1,
};
const settleWeight: Partial<Record<LoveSign, number>> = { join: 3, half: 2 };
export function loveSigns(chart: Chart, p: Pair) {
  const partner = chart.sex === 'male' ? 2 : 3;
  const home = chart.pillars[2]!.branch;
  const born = chart.pillars[0]!.branch;
  const phoenix = redPhoenix(born);
  const signs: LoveSign[] = [];
  if (theme(chart.me, p.stem) === partner)
    signs.push(stemCombination(p.stem, chart.me) === null ? 'star' : 'bond');
  if (theme(chart.me, hidden[p.branch]![0]!) === partner) signs.push('starInside');
  if (p.branch === phoenix) signs.push('phoenix');
  if (p.branch === mod(phoenix + 6, 12)) signs.push('joy');
  if (p.branch === blossom(born) || p.branch === blossom(home)) signs.push('blossom');
  if (branchRelations(p.branch, home).includes('combine')) signs.push('join');
  else if (isTrinePair(p.branch, home) && (middleBranch(p.branch) || middleBranch(home))) signs.push('half');
  const sum = (weights: Partial<Record<LoveSign, number>>) =>
    signs.reduce((n, s) => n + (weights[s] ?? 0), 0);
  return { signs, meet: sum(meetWeight), settle: sum(settleWeight) };
}

export type Seat = { kind: 'clash' | 'combine'; seat: number };
/** How much each theme says about work and about money. */
const relevance = { work: [1, 2, 1, 3, 2], money: [2, 2, 3, 1, 1] } as const;
export type AreaId = keyof typeof relevance;

export function judgeYear(chart: Chart, year: number) {
  const i = mod(year - 4, 60);
  const pair = { stem: i % 10, branch: i % 12 };
  const values = themeValues(chart);
  const j = judge(chart, values, pair, 0.5);
  const decade = decadeOf(chart, year);
  const starts = decadeFrom(chart, year);
  // A year is read inside its ten-year period: seven parts year, three parts period.
  const period = decade && judgeDecade(chart, decade).score;
  const inPeriod = (own: number) => (period === null ? own : own * 0.7 + period * 0.3);
  // The third branch of a three-branch group brings the element of the group, so it colours the branch.
  const others = [...chart.pillars.map((p) => p.branch), ...(decade ? [decade.branch] : [])];
  const group = trines.find(
    ({ branches: t }) => t.includes(pair.branch) && t.every((b) => b === pair.branch || others.includes(b)),
  );
  const trine = group ? mod(group.element - Math.floor(chart.me / 2), 5) : null;
  const own = trine === null ? j.score : j.score * 0.75 + values[trine]! * 0.25;
  const score = inPeriod(own);
  const tone = toneOf(score);

  const seats = chart.pillars.flatMap((p, seat): Seat[] => {
    const kinds = branchRelations(pair.branch, p.branch);
    return kinds.includes('clash')
      ? [{ kind: 'clash', seat }]
      : kinds.includes('combine')
        ? [{ kind: 'combine', seat }]
        : [];
  });
  const has = (kind: Seat['kind'], seat: number) => seats.some((s) => s.kind === kind && s.seat === seat);
  const area = (id: AreaId) => {
    const [a, b] = [relevance[id][j.stem.theme]!, relevance[id][j.branch.theme]!];
    const mean = (j.stem.value * a + j.branch.value * b) / (a + b);
    const value = inPeriod(mean);
    const sides = [
      { side: j.stem, weight: a },
      { side: j.branch, weight: b },
    ].sort((x, y) => Math.abs(y.side.value * y.weight) - Math.abs(x.side.value * x.weight));
    // The words name one god, so it must pull the way the verdict goes. When only the period does, the area is mixed.
    const lead = sides.find(({ side }) => side.value * value > 0);
    return lead
      ? { side: lead.side, value, sign: signOf(value) }
      : { side: sides[0]!.side, value, sign: 'flat' as const };
  };
  const work = { ...area('work'), moves: has('clash', 1) };
  const money = area('money');
  const love = loveSigns(chart, pair);
  const kind = has('clash', 2)
    ? ('clash' as const)
    : love.settle && love.meet >= 3
      ? ('both' as const)
      : love.settle
        ? ('settle' as const)
        : love.meet >= 3
          ? ('meet' as const)
          : love.meet
            ? ('some' as const)
            : ('quiet' as const);
  return {
    pair,
    ...j,
    score,
    tone,
    year,
    seats,
    work,
    money,
    love: { ...love, kind },
    decade,
    starts,
    trine,
    /** The year repeats the characters of a period that runs in it (岁运并临), so the same subject returns. */
    twice: [decade, starts].some((d) => d && same(d, pair)),
  };
}
export type YearLuck = ReturnType<typeof judgeYear>;

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
export const yearsOf = (chart: Chart, from: number, to: number) =>
  range(from, to).map((y) => judgeYear(chart, y));

/** Years for meeting someone and years for settling down, at most two each. A clash with the partner pillar is no recommendation. */
export function loveYears(chart: Chart, from: number, to: number) {
  const all = yearsOf(chart, from, to).filter((y) => y.love.kind !== 'clash');
  const pick = (id: 'meet' | 'settle') =>
    all
      .filter((y) => y.love.kind === id || y.love.kind === 'both')
      .sort((a, b) => b.love[id] - a.love[id] || a.year - b.year)
      .slice(0, 2)
      .map((y) => y.year)
      .sort((a, b) => a - b);
  const meet = pick('meet');
  const settle = pick('settle');
  return { meet, settle, all: [...new Set([...meet, ...settle])].sort((a, b) => a - b) };
}

/** Finished adult years worth asking about, each for one checkable reason, oldest first. */
export function pastYears(chart: Chart, now: Date, count = 3) {
  const running = solarYear(now);
  const list = yearsOf(chart, Math.max(chart.born.year + 18, running - 10), running - 1).map((y) => {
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
  const running = solarYear(now);
  return now >= new Date(running, 10, 4) ? running + 1 : running;
};
