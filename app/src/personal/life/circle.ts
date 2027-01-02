// How several people get along. The rules and the wording are not part of this repository: a build that has them
// names the file in CALENDAR_CIRCLE. Without it, and in other languages, the page of two people stays.
import { unpaid, readerFor, isMinor, stageOf, youthTopics } from './stage';
import { circle as given } from './circle.none';
import { ageIn, type Chart, type Pair, type Sex } from './facts';
import type { Answer, Hour, Matter } from './ask';
import type { DayAsk, DayFacts, DayPlan, Event, LoveYear, Meets } from './days';
import { readPair, readSelf, type Link, type PairFacts } from './reading';
import type { Part, Words } from './compose';
import type { Signs } from './signs';
import { landing, seat, type Seat, type Stars } from './stars';

export type Kind = 'family' | 'couple' | 'friend' | 'work';
export type Level = 'good' | 'plain' | 'bad';
export type Member = {
  id: string;
  name: string;
  /** Index in w.pairKinds; null for the owner of the record. */
  kin: number | null;
  age: number;
  hour: boolean;
  me: number;
  level: Chart['level'];
  first: number;
  keep: string;
  /** Better employed, better on their own, or both, as the page of one person says it. */
  style: string;
  shares: number[];
  /** Zi Wei palaces of one person; null when they cannot be named. */
  stars: Record<'life' | 'wealth' | 'career', Seat> | null;
  /** Sun, Moon and rising sign; null when they cannot be named. */
  signs: Signs | null;
  /** Has a partner on this page. */
  taken: boolean;
};
/** `fly`: the palaces of `b` that receive the Lu and Ji of `a`; null when either has no Zi Wei chart. */
type Facts = (a: Member, b: Member) => PairFacts & { fly: ReturnType<typeof landing> | null };
type Note = { q: string; text: string };
export type PairAnswer = {
  kind: Kind;
  level: Level;
  verdict: string;
  /** Could these friends become a couple? */
  turn: (Note & { title: string }) | null;
  sees: { who: string; text: string }[];
  good: Note | null;
  trouble: { q: string; lines: string[] } | null;
  todo: Note | null;
  note: string;
};
export type GroupAnswer = {
  title: string[];
  facts: {
    go: { person: string } | { pair: string[]; kind: Kind };
    q: string;
    title: string;
    text: string;
  }[];
  note: string;
  pairs: { a: string; b: string; level: Level; word: string }[];
};
/** `scene`: the text is an example. `work`: it happens at a workplace. */
type Said = { title: string; text: string; why: string; scene?: boolean; work?: boolean; tip?: string };
/** The personal reading: who somebody is. `title` is the verdict, `ids` name the chosen paragraphs. */
export type Person = Record<'core' | 'pair' | 'single' | 'money' | 'match', Said> & {
  /** How the day branch meets the others, as this reading counts it. */
  link: Link;
  /** The pillar of the strongest link: year, month or hour. */
  at: 0 | 1 | 3 | null;
  ids: Record<'core' | 'pair' | 'single' | 'money' | 'match', string>;
};
export type Young = Record<ReturnType<typeof youthTopics>[number], Pick<Said, 'title' | 'text' | 'why'>>;
export type Circle = {
  kinds: { id: Kind; name: string; max: number }[];
  pool: (kind: Kind, people: Member[]) => Member[];
  start: (kind: Kind, people: Member[]) => Member[];
  natural: (a: Member, b: Member) => Kind;
  views: (a: Member, b: Member) => Kind[];
  pair: (kind: Kind, a: Member, b: Member, f: Facts) => PairAnswer;
  /** At least three people. */
  group: (kind: Kind, people: Member[], f: Facts) => GroupAnswer;
  sky: {
    /** The names of the signs. */
    say: (signs: Signs) => Record<'sun' | 'moon' | 'rising', string>;
    /**
     * `above`: what the page already says of an adult, so that the signs neither deny nor repeat it. `cards` holds the
     * strength (`level-weak`), the theme of the family card and how parents get along with the reader, the month god
     * of the work card, and the Zi Wei groups.
     */
    person: (
      signs: Signs,
      age: number,
      above?: { ids: Person['ids']; cards: string[] } | null,
    ) => Part & { rows: { name: string; habits: string[] }[] };
  };
  /** Null for a reader that it has no words for. */
  person: (row: {
    sex: Sex;
    age: number;
    work: boolean;
    single: boolean;
    /** The chart type lives by money, so the card about money must not say that the reader does not care to earn. */
    earns: boolean;
    level: Chart['level'];
    pillars: Pair[];
    shares: number[];
  }) => Person | null;
  /** Which sides of the home suit one adult, clockwise from north. */
  house?: (row: { sex: Sex; age: number; sides: number[] }) => {
    area: string;
    title: string;
    text: string;
    centre: string;
    why: string;
    sides: {
      name: string;
      good: boolean;
      mark: string;
      lines: { place: string; good: boolean; text: string }[];
    }[];
  } | null;
  /** Zi Wei for one adult with a known birth hour. Null when there is nothing to say. */
  ziwei?: (row: {
    sex: Sex;
    age: number;
    stars: Stars;
    ids: Person['ids'];
    /** The theme that the card about the family speaks of; null when that card speaks of something else. */
    family: number | null;
  }) => {
    head: string;
    note: string;
    cards: {
      topic: 'self' | 'home' | 'travel' | 'friends';
      /** Names the claim that was told. */
      group: string;
      area: string;
      title: string;
      text: string;
      why: string;
    }[];
  } | null;
  youngTime?: (row: {
    age: number;
    teen: boolean;
    scope: 'decade' | 'year';
    theme: number;
    sign: import('./luck').Sign;
    draw: number;
  }) => { title: string; text: string; tip: string };
  young?: (
    row: Pick<Chart, 'sex' | 'level' | 'pillars' | 'shares' | 'help'> & { age: number },
  ) => Young | null;
  /** One question about now, read from a Qi Men board. */
  ask: {
    topics: (minor: boolean) => { id: Matter; name: string }[];
    answer: (topic: Matter, now: Hour, later: Hour[], today: string) => Answer;
    words: {
      tab: string;
      what: string;
      where: string;
      none: string;
      failed: string;
      clock: (civil: string, until: string) => string;
    };
  };
  /** Choosing a day. `people[0]` in `events` is the owner. */
  days: {
    events: (people: Member[]) => { id: Event; name: string }[];
    pool: (event: Event, people: Member[]) => Member[];
    start: (event: Event, people: Member[]) => Member[];
    max: (event: Event) => number;
    plan: (ask: DayAsk, days: DayFacts[], people: Member[], meets: Meets, loveYear: LoveYear) => DayPlan;
    words: {
      tab: string;
      what: string;
      who: string;
      span: string;
      spans: Record<DayAsk['span'], string>;
      weekend: string;
      check: string;
      best: string;
      worst: string;
      more: string;
      failed: string;
    };
  };
  words: {
    what: string;
    pick: (max: number) => string;
    /** A full group needs a free place first. */
    full: (max: number, name: string) => string;
    /** Chosen or just added, but without a place. */
    left: (max: number, names: string) => string;
    as: (name: string) => string;
    whole: string;
    only: (name: string) => string;
    map: string;
    levels: Record<Level, string>;
    every: string;
    few: Record<Kind, string>;
    failed: (names: string) => string;
    more: string;
    back: string;
  };
};

export const circleFor = (w: Words): Circle | null => (w.lang === 'zh-Hans' ? given : null);

export const pupilPage = (chart: Chart, w: Words, now: Date) =>
  isMinor(chart, now) && !!circleFor(w)?.youngTime;

export function youngOf(chart: Chart, w: Words, now: Date) {
  const stage = stageOf(chart, now);
  if (stage !== 'child' && stage !== 'teen') return null;
  const { sex, level, pillars, shares, help } = chart;
  const result = circleFor(w)?.young?.({ sex, age: ageIn(chart, now), level, pillars, shares, help });
  return result ? youthTopics(stage).map((key) => ({ key, ...result[key] })) : null;
}

const read = new WeakMap<Chart, { age: number; work: boolean; single: boolean; person: Person | null }>();
/** The personal reading of one chart, where a build has it. It replaces every other sentence about what somebody is like. */
export function personOf(
  chart: Chart,
  w: Words,
  now: Date,
  who: import('./facts').Reader = { job: null, love: null },
): Person | null {
  const circle = circleFor(w);
  if (!circle) return null;
  const age = ageIn(chart, now);
  const work = !unpaid(readerFor(chart, now, who));
  const single = who.love === 0;
  let known = read.get(chart);
  if (known?.age !== age || known.work !== work || known.single !== single) {
    const { sex, level, pillars, shares } = chart;
    const earns = Math.floor(readSelf(chart).type.god / 2) === 2;
    known = {
      age,
      work,
      single,
      person: circle.person({ sex, age, work, single, earns, level, pillars, shares }),
    };
    read.set(chart, known);
  }
  return known.person;
}

export function memberOf(
  chart: Chart,
  now: Date,
  who: { id: string; name: string; kin: number | null; taken: boolean },
): Member {
  const { first, keep, workStyle: style } = readSelf(chart);
  const { me, level, shares, hourKnown, signs } = chart;
  const stars = chart.stars && {
    life: seat(chart.stars, 0),
    wealth: seat(chart.stars, 4),
    career: seat(chart.stars, 8),
  };
  return {
    ...who,
    age: ageIn(chart, now),
    hour: hourKnown,
    me,
    level,
    first,
    keep,
    style,
    shares,
    stars,
    signs,
  };
}
/** Pair facts by member, each calculated once. */
export function factsOf(charts: Map<string, Chart>, now: Date): Facts {
  const known = new Map<string, ReturnType<Facts>>();
  return (a, b) => {
    const key = `${a.id} ${b.id}`;
    let found = known.get(key);
    if (!found) {
      const [one, two] = [charts.get(a.id)!, charts.get(b.id)!];
      const fly = one.stars && two.stars ? landing(one.stars, two.stars) : null;
      found = { ...readPair(one, two, now.getFullYear()), fly };
      known.set(key, found);
    }
    return found;
  };
}
/** For the tools: the same answer as the page, without anybody's name. */
export function answerPair(
  a: Chart,
  b: Chart,
  kin: number,
  w: Words,
  now: Date,
  taken = false,
): PairAnswer | null {
  const circle = circleFor(w);
  if (!circle) return null;
  const one = memberOf(a, now, { id: 'a', name: w.ui.you, kin: null, taken: taken || kin === 0 });
  const two = memberOf(b, now, { id: 'b', name: w.ui.other, kin, taken: kin === 0 });
  const charts = new Map([
    ['a', a],
    ['b', b],
  ]);
  return circle.pair(circle.natural(one, two), one, two, factsOf(charts, now));
}
