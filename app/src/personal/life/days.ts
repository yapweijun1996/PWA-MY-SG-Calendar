// Which day to choose: what the almanac table says about each civil day, and how the day meets each person.
// The order of the days and every word about them come from circle.ts, like the relationship rules.
import { addDays, regionalToday, weekday } from '../../domain/civil-date';
import { dayAdvice, specialDays, type AdvicePack, type SpecialDay } from '../../domain/day-advice';
import { dayCycle } from '../../domain/day-cycle';
import { dayHours } from '../../domain/day-hours';
import { newMoonOn, solarTermOn } from '../../domain/sky-times';
import { mod, theme, type Chart } from './facts';
import { trines } from '../baziRelationsRules';
import { memberOf, type Circle, type Member } from './circle';
import { adult, later } from './stage';
import { judgeYear } from './luck';
import { link, type Link } from './reading';

export const events = ['marry', 'move', 'open', 'sign', 'travel'] as const;
export type Event = (typeof events)[number];
export const defaultEvent = (age: number, love: number | null, picked: Event | null = null): Event =>
  picked ??
  ((love === 0 && age >= adult && age < later) || (love === null && age >= 24 && age < 40)
    ? 'marry'
    : 'move');
/** The names in the table of 1741 (day-advice.json). */
const listed: Record<Event, string> = {
  marry: '嫁娶',
  move: '移徙',
  open: '开市',
  sign: '立券',
  travel: '出行',
};
export const spans = [30, 90, 180, 365] as const;
export type DayAsk = {
  event: Event;
  span: (typeof spans)[number];
  weekend: boolean;
  /** One day to judge by itself, or ''. */
  date: string;
};
export type DayFacts = {
  date: string;
  /** 0 is Sunday. */
  weekday: number;
  stem: number;
  branch: number;
  month: number;
  says: Record<Event, 'good' | 'avoid' | null>;
  special: SpecialDay[];
  /** 1 or 2 on the first two days of the Chinese year, when nobody works; otherwise 0. */
  newYear: 0 | 1 | 2;
  good: string[];
  bad: string[];
  /** Yellow-path hours, 0 = 子, without the hour that breaks the day. */
  hours: number[];
};
export type Meet = { year: Link | 'trine'; day: Link | 'trine'; helps: boolean };
export type Meets = (person: Member, day: DayFacts) => Meet;
/** The year a day belongs to, and whether love goes badly for this person in it, as the timeline says. */
export type LoveYear = (person: Member, day: DayFacts) => { year: number; kind: 'clash' | 'strain' | null };
export type DayCard = {
  date: string;
  when: string;
  tag: string;
  level: 'top' | 'good' | 'fair' | 'plain' | 'bad';
  title: string;
  lines: string[];
  why: string;
};
export type DayPlan = {
  title: string;
  lead: string;
  /** The answer about `ask.date`. */
  asked: DayCard | null;
  best: DayCard[];
  worst: DayCard | null;
  more: { date: string; name: string }[];
  todo: string;
  note: string;
};

/** The solar month and the year stem on one day. Both change on the civil date of the term, as in the engine. */
function monthOn(date: string) {
  for (let back = 0; back < 35; back++) {
    const term = solarTermOn(addDays(date, -back));
    if (term === null || term % 30 !== 15) continue;
    const month = (2 + mod(term - 315, 360) / 30) % 12;
    // 子 and 丑 months that fall in January and February still belong to the year before.
    const year = Number(date.slice(0, 4)) - (month < 2 && date.slice(5, 7) < '03' ? 1 : 0);
    return { month, yearStem: mod(year - 4, 10) };
  }
  throw new Error('outside-range');
}
/** The Chinese year starts on the new Moon between 21 January and 20 February. */
const newYearDay = (date: string) => date.slice(5) >= '01-21' && date.slice(5) <= '02-20' && newMoonOn(date);
export function dayFacts(pack: AdvicePack, date: string): DayFacts {
  const cycle = dayCycle(date),
    hours = dayHours(date);
  if (!cycle || !hours) throw new Error('outside-range');
  const { position } = cycle,
    { month, yearStem } = monthOn(date);
  const row = dayAdvice(pack, month, position)!;
  const has = (names: { 0: string }[], name: string) => names.some((n) => n[0] === name);
  const says = Object.fromEntries(
    events.map((e) => [
      e,
      // Some rows avoid everything in one word.
      has(row.avoid, listed[e]) || has(row.avoid, '诸事不宜')
        ? 'avoid'
        : has(row.suitable, listed[e])
          ? 'good'
          : null,
    ]),
  ) as DayFacts['says'];
  return {
    date,
    weekday: weekday(date),
    stem: (position - 1) % 10,
    branch: (position - 1) % 12,
    month,
    says,
    special: specialDays(date, { yearStem, position, lastLunarDay: newMoonOn(addDays(date, 1)) }),
    newYear: newYearDay(date) ? 1 : newYearDay(addDays(date, -1)) ? 2 : 0,
    good: row.good.map(([zh]) => zh),
    bad: row.bad.map(([zh]) => zh),
    hours: hours.filter((h) => h.yellow && !h.marks.includes('day-break')).map((h) => h.branch),
  };
}

const meet = (a: number, b: number): Meet['year'] => {
  const kind = link(a, b);
  return kind === 'none' && a !== b && trines.some((t) => t.branches.includes(a) && t.branches.includes(b))
    ? 'trine'
    : kind;
};
export const meetsOf =
  (charts: Map<string, Chart>): Meets =>
  ({ id }, { stem, branch }) => {
    const { pillars, me, help } = charts.get(id)!;
    return {
      year: meet(pillars[0]!.branch, branch),
      day: meet(pillars[2]!.branch, branch),
      helps: help.includes(theme(me, stem)),
    };
  };

export const loveYearOf =
  (charts: Map<string, Chart>): LoveYear =>
  ({ id }, { date, month }) => {
    const [y, m] = date.split('-').map(Number) as [number, number];
    // The year of the pillars starts in February: the months 子 and 丑 before it belong to the year before.
    const year = m <= 2 && month < 2 ? y - 1 : y;
    const { kind } = judgeYear(charts.get(id)!, year).love;
    return { year, kind: kind === 'clash' || kind === 'strain' ? kind : null };
  };

export const firstDay = (now: Date) => regionalToday(() => now);
export const lastDay = (now: Date) => addDays(firstDay(now), 730);
/** The days asked about: from tomorrow, and the single day at the end when it lies outside. */
export function planDays(
  circle: Circle,
  pack: AdvicePack,
  ask: DayAsk,
  people: Member[],
  charts: Map<string, Chart>,
  now: Date,
): DayPlan {
  const dates = Array.from({ length: ask.span }, (_, i) => addDays(firstDay(now), i + 1));
  const facts = [...new Set(ask.date ? [...dates, ask.date] : dates)].map((date) => known(pack, date));
  return circle.days.plan(ask, facts, people, meetsOf(charts), loveYearOf(charts));
}
// A year of days takes a moment, and every tap asks again.
const cache = new Map<string, DayFacts>();
function known(pack: AdvicePack, date: string) {
  const found = cache.get(date) ?? dayFacts(pack, date);
  cache.set(date, found);
  return found;
}
/** Loaded with the first question. The service worker caches it. */
export const loadPack = async () =>
  (await import('../../data/day-advice.json')).default as unknown as AdvicePack;

/** For the tools: nobody's name, only what each person is to the reader. */
export async function answerDays(
  circle: Circle,
  ask: DayAsk,
  owner: { chart: Chart; taken: boolean },
  others: { chart: Chart; kin: number; name: string }[],
  own: string,
  now: Date,
  refuse: (message: string) => never,
): Promise<DayPlan> {
  const charts = new Map([['', owner.chart]]);
  const people = [memberOf(owner.chart, now, { id: '', name: own, kin: null, taken: owner.taken })];
  others.forEach(({ chart, kin, name }, i) => {
    charts.set(String(i), chart);
    people.push(memberOf(chart, now, { id: String(i), name, kin, taken: kin === 0 }));
  });
  const { days } = circle;
  if (!days.events(people).some((e) => e.id === ask.event)) refuse('event: not for a person of this age');
  const pool = days.pool(ask.event, people);
  if (pool.length < people.length)
    refuse('people: marry is for the reader and one other adult who is not a relative');
  if (people.length > days.max(ask.event)) refuse(`people: at most ${days.max(ask.event)} for this event`);
  return planDays(circle, await loadPack(), ask, people, charts, now);
}
