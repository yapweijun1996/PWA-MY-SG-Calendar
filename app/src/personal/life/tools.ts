// The tools an outside agent can call. They take birth details in the call and never read what the page saved.
import { circleFor, type Circle } from './circle';
import { comparePair } from './comparePair';
import { askNow, matters, momentAt, type Matter } from './ask';
import { answerDays, events, firstDay, lastDay, spans, type DayAsk } from './days';
import { pageAnswers } from './direct';
import { focusYear } from './luck';
import { addDays, civilParts } from '../../domain/civil-date';
import { capitals } from '../../domain/capitals';
import { clockText } from './birth';
import { answer, topics, type Question, type Topic } from './cards';
import {
  adviceNow,
  cardOf,
  yearForAgent,
  isChild,
  selfFor,
  isMinor,
  composeSelf,
  decadeCard,
  word,
  wordsFor,
  type Words,
} from './compose';
import { engine } from './engine';
import { birthData, buildChart, type Birth, type Chart, type Engine, type Reader } from './facts';
import { READING_VERSION } from './reading';
import { isPrivateBirth } from '../privateInput';

type Json = Record<string, unknown>;
type Tool = {
  name: string;
  description: string;
  inputSchema: Json;
  run: (args: Json, use: Use) => Promise<Json>;
};
type Use = { engine: Engine; now: Date; signal: AbortSignal };

export const situations = [
  'employed',
  'business',
  'parenting',
  'job-hunting',
  'studying',
  'retired',
] as const;
export const loves = ['single', 'partnered'] as const;
const kinds = ['partner', 'child', 'parent', 'friend', 'colleague', 'relative'] as const;
const languages = ['zh-Hans', 'en', 'ms'] as const;

export class ToolError extends Error {}
export const refuse = (message: string): never => {
  throw new ToolError(message);
};
export function choice<T extends string>(args: Json, key: string, list: readonly T[], fallback?: T): T {
  const value = args[key] ?? fallback;
  return list.includes(value as T) ? (value as T) : refuse(`${key} must be one of: ${list.join(', ')}`);
}
export function year(value: unknown, key: string): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1900 && value <= 2200
    ? value
    : refuse(`${key} must be a whole year from 1900 to 2200`);
}
/** A year of the person's own life. A forecast for a year before the birth would be nonsense. */
const lived = (value: unknown, key: string, chart: Chart) => {
  const y = year(value, key);
  return y >= chart.born.year ? y : refuse(`${key} must not be before the year of birth`);
};
/** A question about days, from an agent or from the built-in AI. */
export function dayAsk(args: Json, now: Date): DayAsk {
  const event = choice(args, 'event', events);
  const span =
    spans.find((n) => n === (args.within_days ?? 90)) ??
    refuse(`within_days must be one of: ${spans.join(', ')}`);
  const { weekend = false, date = '' } = args;
  if (typeof weekend !== 'boolean') return refuse('weekend must be true or false');
  const [from, to] = [firstDay(now), lastDay(now)];
  if (typeof date !== 'string' || (date && !(civilParts(date) && date >= from && date <= to)))
    return refuse(`date must be YYYY-MM-DD from ${from} to ${to}`);
  return { event, span, weekend, date };
}
export function askTopic(circle: Circle, args: Json, chart: Chart, now: Date): Matter {
  const topic = choice(args, 'topic', matters);
  const open = circle.ask.topics(isMinor(chart, now)).some((t) => t.id === topic);
  return open ? topic : refuse('topic: not for a person under 18. Use exam, trip or lost');
}
/** Checks an agent's birth object strictly, so a wrong field never turns into a silent wrong chart. */
export function readBirth(value: unknown, key: string, now: Date): Birth {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return refuse(`${key} must be an object`);
  const b = value as Json;
  const allowed = ['date', 'time', 'sex', 'place', 'solarTime', 'lateNightRule'];
  const extra = Object.keys(b).find((k) => !allowed.includes(k));
  if (extra) refuse(`${key}.${extra} is not a known field. Use: ${allowed.join(', ')}`);
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');
  if (typeof b.date !== 'string' || !civilParts(b.date) || b.date < '1900-01-01' || b.date > today)
    refuse(`${key}.date must be a Gregorian date YYYY-MM-DD from 1900 to today`);
  const time = b.time ?? null;
  if (time !== null && !(typeof time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(time)))
    refuse(`${key}.time must be HH:MM (24 hours), or left out when unknown`);
  if (b.solarTime !== undefined && typeof b.solarTime !== 'boolean')
    refuse(`${key}.solarTime must be true or false`);
  const birth: Birth = {
    name: '',
    sex: choice(b, 'sex', ['male', 'female']),
    city: choice(b, 'place', Object.keys(capitals)),
    date: b.date as string,
    minute:
      time === null ? null : Number((time as string).slice(0, 2)) * 60 + Number((time as string).slice(3)),
    solar: b.solarTime !== false,
    policy: ['same-day', 'hour-next-day', 'next-day'].indexOf(
      choice(b, 'lateNightRule', ['same-day', 'hour-next-day', 'next-day'], 'hour-next-day'),
    ),
  };
  return isPrivateBirth(birthData(birth)) ? birth : refuse(`${key} is outside the supported range`);
}
async function chartOf(value: unknown, key: string, use: Use) {
  const birth = readBirth(value, key, use.now);
  try {
    return { birth, chart: await buildChart(birth, use.engine, use.signal) };
  } catch (e) {
    const code = e instanceof Error ? e.message : '';
    if (code === 'boundary')
      return refuse(
        `${key} is too close to a change of solar month to name the pillars. Check the birth time.`,
      );
    if (code.startsWith('clock-'))
      return refuse(`${key}: clocks changed there on that day. Give the exact time (${code}).`);
    throw e;
  }
}

/** The chart itself in words and numbers. */
export function describeChart(birth: Birth, chart: Chart, w: Words) {
  const day = (d: Date) => d.toISOString().slice(0, 7);
  const circle = circleFor(w);
  return {
    pillars: chart.pillars.map((p, i) => ({ pillar: w.seats[i]!, value: word(w, p) })),
    dayMaster: `${w.stem(chart.me)} (${w.elements[Math.floor(chart.me / 2)]!})`,
    hourKnown: chart.hourKnown,
    strength: {
      level: w.levels[chart.level],
      supportPercent: chart.side,
      reason: w.levelWhy(chart.side, w.levels[chart.level], chart.firm),
      monthRuleAgrees: chart.firm,
    },
    helpfulElements: chart.help.map((t) => w.elements[(Math.floor(chart.me / 2) + t) % 5]!),
    shares: w.themes.map((name, t) => ({ name, percent: chart.shares[t]! })),
    ...(chart.signs && circle && { westernSigns: circle.sky.say(chart.signs) }),
    clock:
      chart.solar === null
        ? { used: 'civil', time: clockText(birth.minute) }
        : {
            used: 'apparent-solar',
            civilTime: clockText(birth.minute),
            solarDate: addDays(birth.date, chart.solar.shift),
            solarTime: clockText(chart.solar.minute),
            correctionMinutes: Math.round(chart.solar.correction * 10) / 10,
          },
    decades: chart.decades.map((d) => ({
      from: day(d.start),
      to: day(d.end),
      age: d.age,
      pillar: word(w, d),
    })),
    notes: chartNotes(chart, w),
  };
}
export function chartNotes(chart: Chart, w: Words) {
  return [
    chart.solarEdge && w.ui.solarEdge,
    chart.decades.length === 0 && w.ui.noDecades,
    chart.noon.decades && chart.decades.length > 0 && (chart.noon.month ? w.ui.noonTurn : w.ui.noonDecades),
    chart.noon.month && w.ui.noonMonth,
  ].filter((x) => x !== false);
}

const text = (description: string, extra: Json = {}) => ({ type: 'string', description, ...extra });
const birthSchema = (who: string) => ({
  type: 'object',
  description: `Birth details of ${who}`,
  required: ['date', 'sex', 'place'],
  additionalProperties: false,
  properties: {
    date: text('Gregorian birth date, YYYY-MM-DD, from 1900'),
    time: text('Local clock time of birth, HH:MM, 24 hours. Leave out when unknown'),
    sex: text('Sets the direction of the ten-year periods', { enum: ['male', 'female'] }),
    place: text(
      `Birth place code: ${Object.entries(capitals)
        .map(([id, c]) => `${id} ${c.name[0]}`)
        .join('; ')}`,
      { enum: Object.keys(capitals) },
    ),
    solarTime: {
      type: 'boolean',
      description: 'Use true (apparent) solar time for the day and hour. Default true',
    },
    lateNightRule: text(
      'How 23:00 to 23:59 is counted. Default hour-next-day: same day pillar, hour stem of the next day',
      {
        enum: ['same-day', 'hour-next-day', 'next-day'],
      },
    ),
  },
});
const lang = text('Language of the answer. Default en', { enum: languages });
const years = { type: 'integer', minimum: 1900, maximum: 2200 };
const schema = (properties: Json, required: string[]) => ({
  type: 'object',
  additionalProperties: false,
  required,
  properties: { ...properties, lang },
});
const one = { birth: birthSchema('the person') };
const wordsOf = (args: Json) => wordsFor(choice(args, 'lang', languages, 'en'));

/** A tool that needs one chart. */
const single = (
  name: string,
  description: string,
  properties: Json,
  required: string[],
  run: (x: { birth: Birth; chart: Chart; w: Words; args: Json; now: Date }) => Json,
): Tool => ({
  name,
  description,
  inputSchema: schema({ ...one, ...properties }, ['birth', ...required]),
  run: async (args, use) => {
    const w = wordsOf(args);
    return run({ ...(await chartOf(args.birth, 'birth', use)), w, args, now: use.now });
  },
});
const present = {
  situation: text('Present situation', { enum: situations }),
  relationship: text('Relationship status', { enum: loves }),
};
/** For the tools that do not ask about the present. */
const unsaid: Reader = { job: null, love: null };
function presentOf(args: Json, chart: Chart, now: Date): Reader {
  if (args.relationship !== undefined && isMinor(chart, now))
    refuse('relationship: for people aged 18 and over');
  return {
    job: args.situation === undefined ? null : situations.indexOf(choice(args, 'situation', situations)),
    love: args.relationship === undefined ? null : loves.indexOf(choice(args, 'relationship', loves)),
  };
}
const question = (q: Question, chart: Chart, w: Words, now: Date) => ({
  ...answer(q, chart, w, now, unsaid),
});

export const tools: Tool[] = [
  single(
    'bazi_chart',
    'Calculate a BaZi (Four Pillars) chart: pillars, day master, strength, helpful elements, true solar time and ten-year periods. In Chinese also the Western Sun, Moon and rising sign.',
    {},
    [],
    ({ birth, chart, w, now }) => describeChart(birth, chart, selfFor(w, chart, now)),
  ),
  single(
    'bazi_reading',
    'The full personal reading: character, Western star signs (Chinese only), chart type, helpful elements, career, money, love, parents, children, helpful people, health and lucky habits, each with its reason. Chinese readings include the first page’s questions and answers in the order shown for this age and situation, when available.',
    present,
    [],
    ({ chart, w, args, now }) => {
      const who = presentOf(args, chart, now);
      return { answers: pageAnswers(chart, w, now, who), parts: composeSelf(chart, w, now, who).all };
    },
  ),
  single(
    'bazi_advice_now',
    'Advice for the present, by situation and relationship status.',
    present,
    [],
    ({ chart, w, args, now }) => {
      if (isChild(chart, now)) refuse('birth: situations are for people aged 13 and over');
      const { job, love } = presentOf(args, chart, now);
      return { ...adviceNow(chart, w, now, job, love) };
    },
  ),
  single(
    'bazi_timeline',
    'Every ten-year period and each single year between two years (at most 30).',
    { from: years, to: years },
    ['from', 'to'],
    ({ chart, w, args, now }) => {
      const from = lived(args.from, 'from', chart),
        to = year(args.to, 'to');
      if (to < from || to - from > 29) refuse('to must be 0 to 29 years after from');
      return {
        decades: chart.decades.map((d) => decadeCard(chart, d, w, now)),
        years: Array.from({ length: to - from + 1 }, (_, i) =>
          yearForAgent(cardOf(chart, from + i, w, now, unsaid)),
        ),
      };
    },
  ),
  single(
    'bazi_compare_years',
    'Compare 1 to 20 years and name the one that deserves the most attention.',
    { years: { type: 'array', items: years, minItems: 1, maxItems: 20 } },
    ['years'],
    ({ chart, w, args, now }) => {
      const list = args.years;
      if (!Array.isArray(list) || !list.length || list.length > 20)
        return refuse('years must list 1 to 20 years');
      return question({ tool: 'years', years: list.map((y) => lived(y, 'years', chart)) }, chart, w, now);
    },
  ),
  single(
    'bazi_months',
    'Look at the twelve solar months of one year.',
    { year: years },
    ['year'],
    ({ chart, w, args, now }) =>
      question({ tool: 'months', year: lived(args.year, 'year', chart) }, chart, w, now),
  ),
  single(
    'bazi_find_years',
    'Find the years about love, money, work or study within ten years.',
    {
      topic: text('What to look for', { enum: topics }),
      from: { ...years, description: 'First year. Default the year that the page starts with' },
    },
    ['topic'],
    ({ chart, w, args, now }) => {
      const topic = choice<Topic>(args, 'topic', topics);
      if (topic === 'love' && isMinor(chart, now)) refuse('topic: love is for people aged 18 and over');
      return question(
        {
          tool: 'topic',
          topic,
          from: args.from === undefined ? focusYear(now) : lived(args.from, 'from', chart),
        },
        chart,
        w,
        now,
      );
    },
  ),
  {
    name: 'bazi_pair',
    description:
      'Compare two people: bond, daily rhythm, zodiac animals, mutual help, talking, money, duties and the next ten years.',
    inputSchema: schema(
      {
        ...one,
        other: birthSchema('the other person'),
        relation: text('What the other person is to the first one', { enum: kinds }),
      },
      ['birth', 'other', 'relation'],
    ),
    run: async (args, use) => {
      const w = wordsOf(args);
      const kind = kinds.indexOf(choice(args, 'relation', kinds));
      const a = await chartOf(args.birth, 'birth', use);
      const b = await chartOf(args.other, 'other', use);
      return comparePair(a.chart, b.chart, kind, w, use.now);
    },
  },
  {
    name: 'bazi_pick_days',
    description:
      'Choose a day (择日) for a wedding, a move, opening a business, signing or a long trip: the best three days, the worst day, and whether one given day is good. From the almanac and the charts of the people. Only with lang zh-Hans.',
    inputSchema: schema(
      {
        ...one,
        event: text('What the day is for', { enum: events }),
        within_days: { type: 'integer', enum: spans, description: 'How far to look. Default 90' },
        weekend: { type: 'boolean', description: 'Only Saturdays and Sundays. Default false' },
        date: text('One day to judge, YYYY-MM-DD, from today to two years ahead'),
        others: {
          type: 'array',
          maxItems: 5,
          description: 'Other people who take part. A wedding takes one adult who is not a relative',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['birth', 'relation'],
            properties: {
              birth: birthSchema('another person'),
              relation: text('What they are to the first person', { enum: kinds }),
            },
          },
        },
      },
      ['birth', 'event'],
    ),
    run: async (args, use) => {
      const w = wordsOf(args);
      const circle = circleFor(w) ?? refuse('lang: days are chosen in zh-Hans only, for now');
      const { others = [] } = args;
      if (!Array.isArray(others) || others.length > 5) return refuse('others must list at most 5 people');
      const ask = dayAsk(args, use.now);
      const { chart } = await chartOf(args.birth, 'birth', use);
      const list = [];
      for (const [i, x] of (others as unknown[]).entries()) {
        const other = x && typeof x === 'object' ? (x as Json) : refuse(`others[${i}] must be an object`);
        const kin = kinds.indexOf(choice(other, 'relation', kinds));
        const found = await chartOf(other.birth, `others[${i}].birth`, use);
        list.push({ chart: found.chart, kin, name: `${w.pairKinds[kin]!}${others.length > 1 ? i + 1 : ''}` });
      }
      const taken = list.some((p) => p.kin === 0);
      return {
        ...(await answerDays(
          circle,
          ask,
          { chart, taken },
          list,
          selfFor(w, chart, use.now).ui.you,
          use.now,
          refuse,
        )),
      };
    },
  },
  {
    name: 'bazi_ask_now',
    description:
      'Read a Qi Men board (奇门遁甲) of this moment for one matter: whether it works, who helps, which way to go, and better hours in the next two days. The birth details give the age and, without a place, the city. Only with lang zh-Hans.',
    inputSchema: schema(
      {
        ...one,
        topic: text('The matter', { enum: matters }),
        place: text('Where the person is now', { enum: Object.keys(capitals) }),
      },
      ['birth', 'topic'],
    ),
    run: async (args, use) => {
      const w = wordsOf(args);
      const circle = circleFor(w) ?? refuse('lang: such a question is answered in zh-Hans only, for now');
      const { birth, chart } = await chartOf(args.birth, 'birth', use);
      const topic = askTopic(circle, args, chart, use.now);
      const place = choice(args, 'place', Object.keys(capitals), birth.city);
      const moment = await momentAt(place, use.now, use.engine, use.signal);
      return {
        ...askNow(circle, topic, moment, isChild(chart, use.now)),
        civilTime: moment.civil,
        solarTime: moment.solar,
      };
    },
  },
];

export async function callTool(name: string, args: unknown, use?: Partial<Use>): Promise<Json> {
  const tool =
    tools.find((t) => t.name === name) ?? refuse(`Unknown tool. Use: ${tools.map((t) => t.name).join(', ')}`);
  if (!args || typeof args !== 'object' || Array.isArray(args)) refuse('Arguments must be an object');
  const known = Object.keys(tool.inputSchema.properties as Json);
  const extra = Object.keys(args as Json).find((k) => !known.includes(k));
  if (extra) refuse(`${extra} is not a known argument. Use: ${known.join(', ')}`);
  const result = await tool.run(args as Json, {
    engine,
    now: new Date(),
    signal: new AbortController().signal,
    ...use,
  });
  return {
    ...result,
    version: READING_VERSION,
    notice: wordsOf(args as Json).ui.foot,
  };
}
