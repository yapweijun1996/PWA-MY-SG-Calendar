// Judges ten-year periods and years for one chart: smooth, mixed or heavy, why, and for which part of life. No wording here.
import { branchRelations, stemCombination, trines } from '../baziRelationsRules';
import { hidden } from '../baziStrengthRules';
import { mod, theme, type Chart, type Decade, type Pair } from './facts';
import { god } from './reading';
import { solarYear, startShare, startYear } from './solarYear';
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

/**
 * A day master without a root and almost without help may be read as following the strongest force (从格), where help
 * and burden change places. Schools disagree on when, so such a chart is judged with half a vote and says so.
 */
export const mayFollow = ({ level, roots, side }: Chart) => level === 'weak' && !roots.length && side <= 10;
const supports = (t: number) => t === 0 || t === 4;
/**
 * What each theme does for this chart, from -1 to 1. Two traditional rules are averaged:
 * - support or restrain (扶抑): a weak chart wants resources and peers, a strong one wants the other three;
 * - illness and remedy (病药): what is too heavy, and what feeds it, burdens; what drains or controls it helps.
 * The second rule stays out when the heaviest theme is the very help that the chart needs.
 */
export function themeValues(chart: Chart): number[] {
  const { level, sure, shares, help } = chart;
  const trust = sure && !mayFollow(chart) ? 1 : 0.5;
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
  // An element that the reading names as helpful is at worst neutral, and in an even chart it still helps a little.
  const least = level === 'even' ? 0.5 : 0;
  return values.map((v, t) => (help.includes(t) ? Math.max(least, v) : v) / 2);
}

/** One character of a pair: the stem that speaks for it, and what it does for this chart. */
export type Side = { stem: number; god: number; theme: number; value: number; sign: Sign };
const sideOf = (chart: Chart, stem: number, value: number): Side => ({
  stem,
  god: god(chart.me, stem),
  theme: theme(chart.me, stem),
  value,
  sign: signOf(value),
});
/** Every stem in a pair with its share of the pair: the top stem, then the hidden stems of the branch. */
const partsOf = (chart: Chart, values: number[], p: Pair, branchWeight: number) => {
  const inside = hidden[p.branch]!;
  const split = splits[inside.length]!;
  const part = (stem: number, share: number) => ({
    ...sideOf(chart, stem, values[theme(chart.me, stem)]!),
    share,
  });
  return [part(p.stem, 1 - branchWeight), ...inside.map((s, i) => part(s, (branchWeight * split[i]!) / 10))];
};
const strongest = <T>(list: T[], size: (x: T) => number) =>
  list.reduce<T | null>((best, x) => (!best || size(x) > size(best) + near ? x : best), null);
function judge(chart: Chart, values: number[], p: Pair, branchWeight: number) {
  const [top, ...inside] = partsOf(chart, values, p, branchWeight);
  const net = inside.reduce((sum, x) => sum + x.value * x.share, 0) / branchWeight;
  const sign = signOf(net);
  const main = inside[0]!;
  // The main hidden stem speaks for the branch, as in common practice. Another one speaks only when the whole branch
  // clearly pulls the other way because of it.
  const speaker =
    sign === 'flat' || main.sign === sign
      ? main
      : strongest(
          inside.filter((x) => x.value * net > 0),
          (x) => Math.abs(x.value * x.share),
        )!;
  // A flat branch whose main stem is not flat: name the stem that takes its effect away.
  const against =
    sign === 'flat' && main.sign !== 'flat'
      ? strongest(
          inside.filter((x) => x.value * main.value < 0),
          (x) => Math.abs(x.value * x.share),
        )
      : null;
  return {
    stem: sideOf(chart, p.stem, top!.value),
    branch: sideOf(chart, speaker.stem, net),
    against,
    score: top!.value * (1 - branchWeight) + net * branchWeight,
  };
}

/** The element (as a theme) of a three-branch group that `branch` completes. A group that is already whole gains nothing. */
function completed(chart: Chart, branch: number, present: number[]) {
  if (present.includes(branch)) return null;
  const group = trines.find(
    ({ branches: t }) => t.includes(branch) && t.every((b) => b === branch || present.includes(b)),
  );
  return group ? mod(group.element - Math.floor(chart.me / 2), 5) : null;
}
/** The group colours the pair: its element counts for a quarter. */
const coloured = (score: number, values: number[], trine: number | null) =>
  trine === null ? score : score * 0.75 + values[trine]! * 0.25;

/** The branch of a ten-year period outweighs its stem, and the stem shows first. Both are common conventions. */
export function judgeDecade(chart: Chart, d: Pair) {
  const values = themeValues(chart);
  const j = judge(chart, values, d, 0.6);
  const trine = completed(
    chart,
    d.branch,
    chart.pillars.map((p) => p.branch),
  );
  const score = coloured(j.score, values, trine);
  return { ...j, score, trine, tone: toneOf(score) };
}

/** The half that pulls the way the verdict goes speaks first, so that a title never leads with the other one. */
export function speakers({
  stem,
  branch,
  tone,
  score,
}: {
  stem: Side;
  branch: Side;
  tone: Tone;
  score: number;
}) {
  const want = tone === 'smooth' || (tone === 'mixed' && score > 0) ? 'good' : 'bad';
  const rank = (s: Side) => (s.sign === want ? 2 : 0) + Math.abs(s.value);
  return [stem, branch].sort((a, b) => rank(b) - rank(a)) as [Side, Side];
}

/** The best and the hardest period that lies mostly between the ages 16 and 75, or null when no periods are known. */
export function lifeRun(chart: Chart) {
  const list = chart.decades
    .filter((d) => d.age >= 11 && d.age <= 70)
    .map((decade) => ({ decade, score: judgeDecade(chart, decade).score }));
  const best = strongest(list, (x) => x.score);
  const hardest = strongest(list, (x) => -x.score);
  if (!best || !hardest) return null;
  const shape =
    toneOf(best.score) === 'heavy'
      ? ('hard' as const)
      : toneOf(hardest.score) === 'smooth'
        ? ('easy' as const)
        : best.score - hardest.score < 0.15
          ? ('level' as const)
          : best.decade.age < 34
            ? ('early' as const)
            : best.decade.age < 50
              ? ('middle' as const)
              : hardest.decade.age > best.decade.age
                ? ('peak' as const)
                : ('late' as const);
  return {
    best: best.decade,
    hardest: hardest.decade,
    shape,
    bestTone: toneOf(best.score),
    hardestTone: toneOf(hardest.score),
  };
}

export type Way = 'up' | 'same' | 'down';
/** How the next period compares with the running one. It never disagrees with the best and the hardest of the life. */
export function wayTo(chart: Chart, from: Decade, to: Decade): Way {
  const run = lifeRun(chart);
  const change = judgeDecade(chart, to).score - judgeDecade(chart, from).score;
  // A heavier childhood is left out of the comparison of the whole life.
  if (to === run?.hardest && change > 0) return 'same';
  if (to === run?.best || from === run?.hardest || change >= 0.1) return change > near ? 'up' : 'same';
  if (to === run?.hardest || from === run?.best || change <= -0.1) return change < -near ? 'down' : 'same';
  return 'same';
}

/** The period that starts inside a solar year. Months are the finest step that the periods have. */
export const decadeFrom = (chart: Chart, year: number) =>
  chart.decades.find((d) => startYear(d) === year) ?? null;
/** The periods that run in a solar year, each with its part of the year. Null stands for a time without a period. */
function runsIn(chart: Chart, year: number): { decade: Decade | null; share: number }[] {
  const starts = chart.decades.findIndex((d) => startYear(d) === year);
  const last = chart.decades.at(-1);
  // The last known period ends inside this year. After it there is no period to count.
  if (starts < 0 && last && startYear({ start: last.end }) === year) {
    const share = startShare({ start: last.end });
    return [
      { decade: last, share },
      { decade: null, share: 1 - share },
    ].filter((x) => x.share > 0);
  }
  if (starts < 0)
    return [
      {
        decade: chart.decades.find((d) => startYear(d) < year && year < startYear(d) + 10) ?? null,
        share: 1,
      },
    ];
  const after = chart.decades[starts]!;
  const share = startShare(after);
  return [
    { decade: chart.decades[starts - 1] ?? null, share },
    { decade: after, share: 1 - share },
  ].filter((x) => x.share > 0);
}
const same = (a: Pair, b: Pair) => a.stem === b.stem && a.branch === b.branch;

const isTrinePair = (a: number, b: number) =>
  a !== b && trines.some(({ branches: t }) => t.includes(a) && t.includes(b));
const middleBranch = (n: number) => n % 3 === 0;
/** Peach blossom of a branch: the first branch after the start of its three-branch group. */
const blossom = (b: number) => [9, 6, 3, 0][b % 4]!;
export const redPhoenix = (yearBranch: number) => mod(3 - yearBranch, 12);

export type LoveSign =
  'bond' | 'star' | 'starInside' | 'phoenix' | 'joy' | 'blossom' | 'join' | 'trio' | 'half';
/** Signs of meeting someone, and signs of a relationship that settles. They answer different questions. */
const meetWeight: Partial<Record<LoveSign, number>> = {
  bond: 3,
  star: 2,
  phoenix: 2,
  starInside: 1,
  joy: 1,
  blossom: 1,
};
const settleWeight: Partial<Record<LoveSign, number>> = { join: 3, trio: 3, half: 2 };
export function loveSigns(chart: Chart, p: Pair) {
  const partner = chart.sex === 'male' ? 2 : 3;
  const home = chart.pillars[2]!.branch;
  const born = chart.pillars[0]!.branch;
  const phoenix = redPhoenix(born);
  // The whole three-branch group with the partner branch, once another pillar brings the third branch.
  const natal = chart.pillars.map((x) => x.branch);
  const group = natal.includes(p.branch)
    ? undefined
    : trines.find(
        ({ branches: t }) =>
          t.includes(p.branch) && t.includes(home) && t.every((b) => b === p.branch || natal.includes(b)),
      )?.branches;
  const signs: LoveSign[] = [];
  if (theme(chart.me, p.stem) === partner)
    signs.push(stemCombination(p.stem, chart.me) === null ? 'star' : 'bond');
  if (theme(chart.me, hidden[p.branch]![0]!) === partner) signs.push('starInside');
  if (p.branch === phoenix) signs.push('phoenix');
  if (p.branch === mod(phoenix + 6, 12)) signs.push('joy');
  if (p.branch === blossom(born) || p.branch === blossom(home)) signs.push('blossom');
  if (branchRelations(p.branch, home).includes('combine')) signs.push('join');
  else if (group?.includes(home)) signs.push('trio');
  else if (isTrinePair(p.branch, home) && (middleBranch(p.branch) || middleBranch(home))) signs.push('half');
  const sum = (weights: Partial<Record<LoveSign, number>>) =>
    signs.reduce((n, s) => n + (weights[s] ?? 0), 0);
  return { signs, meet: sum(meetWeight), settle: sum(settleWeight) };
}

export type Seat = { kind: 'clash' | 'combine'; seat: number };
/** How much each theme says about work and about money. */
const relevance = { work: [1, 2, 1, 3, 2], money: [2, 2, 3, 1, 1] } as const;
/** The theme that names each area. */
const subject = { work: 3, money: 2 } as const;
export type AreaId = keyof typeof relevance;

export function judgeYear(chart: Chart, year: number) {
  const i = mod(year - 4, 60);
  const pair = { stem: i % 10, branch: i % 12 };
  const values = themeValues(chart);
  const j = judge(chart, values, pair, 0.5);
  const runs = runsIn(chart, year);
  const starts = decadeFrom(chart, year);
  const decade = strongest(runs, (x) => x.share)!.decade;
  const natal = chart.pillars.map((p) => p.branch);
  // A year is read inside its ten-year period: seven parts year, three parts period. A year with two periods is
  // judged in both, by the months that each one has.
  const parts = runs.map(({ decade: d, share }) => {
    const trine = completed(chart, pair.branch, d ? [...natal, d.branch] : natal);
    const period = d && judgeDecade(chart, d).score;
    const within = (own: number) => (period === null ? own : own * 0.7 + period * 0.3);
    return { decade: d, share, trine, within, score: within(coloured(j.score, values, trine)) };
  });
  const total = (pick: (x: (typeof parts)[number]) => number) =>
    parts.reduce((sum, x) => sum + pick(x) * x.share, 0);
  const inPeriod = (own: number) => total((x) => x.within(own));
  const completes = [...new Set(parts.flatMap((x) => (x.trine === null ? [] : [x.trine])))];
  const score = total((x) => x.score);
  const tone = toneOf(score);
  const halves = parts.length === 2 ? parts.map((x) => toneOf(x.score)) : null;

  const seats = chart.pillars.flatMap((p, seat): Seat[] => {
    const kinds = branchRelations(pair.branch, p.branch);
    return kinds.includes('clash')
      ? [{ kind: 'clash', seat }]
      : kinds.includes('combine')
        ? [{ kind: 'combine', seat }]
        : [];
  });
  const has = (kind: Seat['kind'], seat: number) => seats.some((s) => s.kind === kind && s.seat === seat);
  const stems = partsOf(chart, values, pair, 0.5);
  const area = (id: AreaId) => {
    const weigh = (x: (typeof stems)[number]) => x.share * relevance[id][x.theme]!;
    const sum = (pick: (x: (typeof stems)[number]) => number) => stems.reduce((n, x) => n + pick(x), 0);
    const value = inPeriod(sum((x) => x.value * weigh(x)) / sum(weigh));
    const size = (x: (typeof stems)[number]) => Math.abs(x.value * weigh(x));
    // The words name one god, so it must pull the way the verdict goes. When only the period does, the area is mixed.
    const lead = strongest(
      stems.filter((x) => x.value * value > 0),
      size,
    );
    const sign = signOf(value);
    // The year card names the same subject, for example a promotion. The area may soften that, never deny it.
    const denied = [j.stem, j.branch].some(
      (x) => x.theme === subject[id] && x.sign !== 'flat' && sign !== 'flat' && x.sign !== sign,
    );
    if (lead && !denied && sign !== 'flat') return { side: lead, value, sign };
    // A year whose own words name this subject, for example leaking money, belongs in the list of such years.
    const named = [j.stem, j.branch].filter((x) => x.theme === subject[id] && x.sign !== 'flat');
    if (named.length && named.every((x) => x.sign === named[0]!.sign))
      return { side: named[0]!, value, sign: named[0]!.sign };
    return { side: (!denied && lead) || strongest(stems, size)!, value, sign: 'flat' as const };
  };
  const work = { ...area('work'), moves: has('clash', 1) };
  const money = area('money');
  const love = loveSigns(chart, pair);
  // A running period that clashes with the partner pillar spoils the years for settling down.
  const strained = runs.some(
    (x) => x.decade && branchRelations(x.decade.branch, chart.pillars[2]!.branch).includes('clash'),
  );
  const kind = has('clash', 2)
    ? ('clash' as const)
    : love.settle && !strained && love.meet >= 3
      ? ('both' as const)
      : love.meet >= 3
        ? ('meet' as const)
        : love.settle
          ? strained
            ? ('strain' as const)
            : ('settle' as const)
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
    love: { ...love, kind, strained },
    decade,
    /** The period before the one that starts in this year. */
    before: starts && parts.length === 2 ? parts[0]!.decade : null,
    starts,
    /** The verdict before and after a change of period inside the year. */
    halves,
    /** The themes of the three-branch groups that the year completes, with either period. */
    completes,
    /** The year has the pair of the running period (岁运并临) for half the year or more, so the subject returns. */
    twice: runs.some((x) => x.decade && x.decade !== starts && x.share >= 0.5 && same(x.decade, pair)),
    /** The period that starts in the year has the pair of the year. */
    begins: !!starts && same(starts, pair),
  };
}
export type YearLuck = ReturnType<typeof judgeYear>;

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
export const yearsOf = (chart: Chart, from: number, to: number) =>
  range(from, to).map((y) => judgeYear(chart, y));

/** From this age the direct wording stops: it speaks about work, money and meeting people. */
export const old = 65;
/** The last year of the ten from `from` that the direct wording may speak about. */
export const lastDirect = (chart: Chart, from: number) => Math.min(from + 9, chart.born.year + old - 1);

/** Years for meeting someone and years for settling down, at most two each. A clash with the partner pillar is no recommendation. */
export function loveYears(chart: Chart, from: number, to: number) {
  const all = yearsOf(chart, from, to).filter((y) => y.love.kind !== 'clash');
  // Nobody is told to settle down before 20, on any page.
  const pick = (id: 'meet' | 'settle') =>
    all
      .filter((y) => id === 'meet' || y.year - chart.born.year >= 20)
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
