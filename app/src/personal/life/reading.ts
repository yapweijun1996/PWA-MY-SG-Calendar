// Reads one chart, one year or two charts into language-free facts. Wording lives in words.*.ts.
import { branchRelations } from '../baziRelationsRules';
import { hidden } from '../baziStrengthRules';
import { stemRelation } from '../protocol';
import { mod, theme, type Chart, type Decade, type Pair } from './facts';
import { startYear } from './solarYear';

export const READING_VERSION = 'BZ-LIFE-3';
export type Link = 'clash' | 'combine' | 'harm' | 'none';
const mainOf = (p: Pair) => hidden[p.branch]![0]!;
/** Index 0 to 9: peer, rob wealth, eating god, hurting officer, indirect and direct wealth, killings, officer, resources. */
export const god = (me: number, stem: number) => stemRelation(me, stem);

export function link(a: number, b: number): Link {
  const kinds = branchRelations(a, b);
  return kinds.includes('clash')
    ? 'clash'
    : kinds.includes('combine')
      ? 'combine'
      : kinds.includes('harm')
        ? 'harm'
        : 'none';
}
// Heavenly noble (天乙贵人) branches per day stem, common 甲戊庚牛羊 verse.
const nobles = [
  [1, 7],
  [0, 8],
  [11, 9],
  [11, 9],
  [1, 7],
  [0, 8],
  [1, 7],
  [6, 2],
  [3, 5],
  [3, 5],
] as const;

// The month where each day stem is at 临官 (禄) and at 帝旺. Only a yang stem has a blade (刃) there.
const salary = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0] as const;
const peak = [3, 2, 6, 5, 6, 5, 9, 8, 0, 11] as const;
export type PeerType = 'salary' | 'blade' | 'peer';

export function readSelf(chart: Chart) {
  const { pillars, me, shares, roots } = chart;
  const [year, month, day, hour] = pillars as [Pair, Pair, Pair, Pair?];
  const order = [0, 1, 2, 3, 4].sort((a, b) => shares[b]! - shares[a]! || a - b);
  const seats = (t: number) =>
    pillars.flatMap((p, i) => (hidden[p.branch]!.some((s) => theme(me, s) === t) ? [i] : []));
  const shown = (t: number) => pillars.findIndex((p, i) => i !== 2 && theme(me, p.stem) === t);
  const links = pillars.flatMap((p, i) => {
    const kind = i === 2 ? 'none' : link(p.branch, day.branch);
    return kind === 'none' ? [] : [{ kind, seat: i }];
  });
  // Chart type: a hidden stem of the birth month that also shows on top, else the main one.
  const monthStems = hidden[month.branch]!;
  const tops = pillars.filter((_, i) => i !== 2).map((p) => p.stem);
  const command = theme(me, monthStems[0]!);
  // A peer makes a type only by the month itself: 建禄 and 月刃 are names of months, not of a stem that shows.
  const seat =
    salary[me] === month.branch
      ? ('salary' as const)
      : me % 2 === 0 && peak[me] === month.branch
        ? ('blade' as const)
        : null;
  const visible = monthStems.find((s) => tops.includes(s) && (seat !== null || theme(me, s) !== 0));
  // The four earth months hold several stems, so there an earth stem still looks for another one.
  const typeStem = command === 0 && Math.floor(me / 2) !== 2 ? monthStems[0]! : (visible ?? monthStems[0]!);
  const peerType: PeerType | null = theme(me, typeStem) === 0 ? (seat ?? 'peer') : null;
  const steady = shares[3]! + shares[4]!,
    free = shares[1]! + shares[2]!;
  const element = Math.floor(me / 2);
  const wealthTop = shown(2),
    wealthIn = seats(2);
  return {
    order,
    first: order[0]!,
    second: order[1]!,
    last: order[4]!,
    command,
    ownSeason: command === 0 || command === 4,
    rooted: roots.length >= 2,
    outer: god(me, month.stem),
    inner: god(me, mainOf(day)),
    type: { god: god(me, typeStem), stem: typeStem, shown: tops.includes(typeStem), peer: peerType },
    workGod: god(me, mainOf(month)),
    workStyle:
      steady - free > 8 ? ('steady' as const) : free - steady > 8 ? ('free' as const) : ('both' as const),
    money: wealthTop >= 0 ? ('open' as const) : wealthIn.length ? ('inside' as const) : ('none' as const),
    moneySeats: wealthTop >= 0 ? [wealthTop] : wealthIn,
    keep:
      // For a weak chart the peers are the help, so they are not named as the leak.
      chart.level === 'follow' || (shares[0]! >= 25 && chart.level !== 'weak')
        ? ('friends' as const)
        : chart.level === 'weak' && shares[2]! >= 25
          ? ('chase' as const)
          : ('steady' as const),
    love: links.find((l) => l.kind === 'clash') ?? links[0] ?? { kind: 'none' as Link, seat: -1 },
    homeGod: god(me, mainOf(year)),
    parents: link(year.branch, month.branch),
    childGod: hour ? god(me, mainOf(hour)) : null,
    nobles: nobles[me]!,
    // Health and home advice speak in elements, not themes.
    heavyElement: (element + order[0]!) % 5,
    lightElement: (element + order[4]!) % 5,
    vigour:
      chart.level === 'follow'
        ? ('follow' as const)
        : roots.length >= 2 && chart.level !== 'weak'
          ? ('deep' as const)
          : roots.length === 0 && chart.level === 'weak'
            ? ('light' as const)
            : ('even' as const),
    helpElements: chart.help.map((t) => (element + t) % 5),
  };
}
export type Self = ReturnType<typeof readSelf>;
export type WorkStyle = Self['workStyle'];

export type YearLink = { kind: 'clash' | 'combine'; seat: number } | { kind: 'decade'; decade: Decade };
export type YearFacts = Pair & { year: number; theme: number; lead: YearLink | null; weight: number };
const clashWeight = [1, 3, 4, 1],
  combineWeight = [0.5, 1.5, 2.5, 0.5];

/** One solar year against the birth chart. The strongest link leads; a year begins at Li Chun, about 4 February. */
export function readYear(chart: Chart, year: number): YearFacts {
  const i = mod(year - 4, 60);
  const branch = i % 12;
  const links: { link: YearLink; weight: number }[] = chart.pillars.flatMap((p, seat) => {
    const kind = link(branch, p.branch);
    if (kind !== 'clash' && kind !== 'combine') return [];
    return [{ link: { kind, seat }, weight: (kind === 'clash' ? clashWeight : combineWeight)[seat]! }];
  });
  const decade = chart.decades.find((d) => startYear(d) === year);
  if (decade) links.push({ link: { kind: 'decade', decade }, weight: 5 });
  links.sort((a, b) => b.weight - a.weight);
  return {
    year,
    stem: i % 10,
    branch,
    theme: theme(chart.me, i % 10),
    lead: links[0]?.link ?? null,
    weight: links[0]?.weight ?? 0,
  };
}
export const isKey = (y: YearFacts) => y.weight >= 2.5;

// A day-branch clash guarantees a dot within one twelve-year cycle.
export function upcomingKeys(chart: Chart, present: number, until = present + 12) {
  const years: YearFacts[] = [];
  for (let y = present + 1; y <= Math.min(until, present + 12); y++) {
    const facts = readYear(chart, y);
    if (isKey(facts)) years.push(facts);
  }
  return years;
}

export function keyYears(chart: Chart, from: number, to: number, count: number) {
  const all: YearFacts[] = [];
  for (let y = Math.max(from, chart.born.year + 1); y <= to; y++) all.push(readYear(chart, y));
  return all
    .filter((y) => y.weight >= 1)
    .sort((a, b) => b.weight - a.weight || a.year - b.year)
    .slice(0, count)
    .sort((a, b) => a.year - b.year);
}
/** Years whose stem brings one theme. */
export function topicYears(chart: Chart, topic: number, from: number, to: number) {
  const all = Array.from({ length: to - from + 1 }, (_, i) => readYear(chart, from + i));
  return all.filter((y) => y.theme === topic);
}

/** Twelve solar months from February (about the 5th) to the next January. */
export function readMonths(chart: Chart, year: number) {
  const first = mod((mod(year - 4, 10) % 5) * 2 + 2, 10);
  const day = chart.pillars[2]!.branch;
  return Array.from({ length: 12 }, (_, i) => {
    const pair = { stem: mod(first + i, 10), branch: mod(i + 2, 12) };
    return {
      ...pair,
      month: ((i + 1) % 12) + 1,
      next: i === 11,
      kind: link(pair.branch, day),
      theme: theme(chart.me, pair.stem),
    };
  });
}
export const decadeAt = (chart: Chart, now: Date) =>
  chart.decades.findIndex((d) => now >= d.start && now < d.end);

export type PairTone = 'easy' | 'work' | 'plain';
/** How two charts meet. `a` is the reader. */
export function readPair(a: Chart, b: Chart, from: number) {
  const dayA = a.pillars[2]!,
    dayB = b.pillars[2]!;
  const element = (c: Chart, e: number) => c.shares[mod(e - Math.floor(c.me / 2), 5)]!;
  // How much of the element one person needs the other person carries.
  const gives = (giver: Chart, taker: Chart) =>
    taker.help.reduce((sum, t) => sum + element(giver, mod(Math.floor(taker.me / 2) + t, 5)), 0) /
    taker.help.length;
  const day = dayA.branch === dayB.branch ? ('same' as const) : link(dayA.branch, dayB.branch);
  const year = link(a.pillars[0]!.branch, b.pillars[0]!.branch);
  const lean = (t: number) => {
    const d = a.shares[t]! - b.shares[t]!;
    return d >= 12 ? ('a' as const) : d <= -12 ? ('b' as const) : ('same' as const);
  };
  const fromA = gives(a, b),
    fromB = gives(b, a);
  const parts = {
    stem: Math.abs(a.me - b.me) === 5,
    toA: theme(a.me, b.me),
    toB: theme(b.me, a.me),
    day,
    year,
    fromA: fromA >= 22,
    fromB: fromB >= 22,
    talk: lean(1),
    money: lean(2),
    duty: lean(3),
  };
  const near = (kind: Link | 'same'): PairTone =>
    kind === 'combine' ? 'easy' : kind === 'clash' || kind === 'harm' ? 'work' : 'plain';
  const alike = (l: 'same' | 'a' | 'b'): PairTone => (l === 'same' ? 'easy' : 'work');
  const tones = {
    core: (parts.stem || parts.toA === 1 || parts.toA === 4 ? 'easy' : 'work') as PairTone,
    day: near(day),
    zodiac: near(year),
    give: (parts.fromA && parts.fromB ? 'easy' : parts.fromA || parts.fromB ? 'plain' : 'work') as PairTone,
    talk: alike(parts.talk),
    money: alike(parts.money),
    duty: alike(parts.duty),
  };
  const years = Array.from({ length: 10 }, (_, i) => {
    const y = [readYear(a, from + i), readYear(b, from + i)] as const;
    const busy = y.map((x) => isKey(x) && x.lead?.kind !== 'combine');
    const state =
      busy[0] && busy[1]
        ? 'both'
        : busy[0]
          ? 'a'
          : busy[1]
            ? 'b'
            : y.some((x) => x.lead?.kind === 'combine' && x.lead.seat === 2)
              ? 'near'
              : 'calm';
    return { year: from + i, state: state as 'both' | 'a' | 'b' | 'near' | 'calm' };
  });
  return {
    ...parts,
    tones,
    years,
  };
}
export type PairFacts = ReturnType<typeof readPair>;
