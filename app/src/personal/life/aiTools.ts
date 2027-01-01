// The tools the built-in AI may use. They run here, beside the chart, so birth details and names never leave the page.
import definitions from './ai-tools.json';
import { answer, sameQuestion, topics, type Question } from './cards';
import { askNow, type Moment, type Matter } from './ask';
import { circleFor } from './circle';
import { comparePair } from './comparePair';
import {
  adviceNow,
  cardOf,
  composeSelf,
  isChild,
  isMinor,
  selfFor,
  yearForAgent,
  type Words,
} from './compose';
import { answerDays, type DayAsk } from './days';
import { pageAnswers } from './direct';
import { forOwner, ruleKind } from './relations';
import type { Chart } from './facts';
import { focusYear } from './luck';
import type { Partner, Saved } from './store';
import { askTopic, choice, dayAsk, describeChart, loves, refuse, situations, ToolError, year } from './tools';

export type AiPage = {
  w: Words;
  chart: Chart;
  now: Date;
  saved: Saved;
  /** Saves a card on the page. */
  keep: (q: Question) => void;
  /** This answer already has its card. A second one would push the answer off the screen. */
  full?: boolean;
  chartOf: (partner: Partner) => Promise<Chart>;
  /** This moment where the reader is. */
  moment: () => Promise<Moment>;
};
/** What a tool changed or read, so the page can point at it. */
export type Shown = { card?: Question; part?: string; days?: DayAsk & { people: string[] }; topic?: Matter };
type Args = Record<string, unknown>;

const cardKinds = ['compare_years', 'months', 'find_years', 'energy'] as const;

function questionOf(args: Args, { chart, now }: AiPage): Question {
  const card = choice(args, 'card', cardKinds);
  if (card === 'energy') return { tool: 'shares' };
  if (card === 'months') return { tool: 'months', year: year(args.year, 'year') };
  if (card === 'find_years') {
    const topic = choice(args, 'topic', topics);
    if (topic === 'love' && isMinor(chart, now)) refuse('This reader is under 18. Do not discuss love.');
    return {
      tool: 'topic',
      topic,
      from: args.from === undefined ? focusYear(now) : year(args.from, 'from'),
    };
  }
  if (!Array.isArray(args.years) || !args.years.length || args.years.length > 12)
    return refuse('years must list 1 to 12 years');
  return {
    tool: 'years',
    years: [...new Set(args.years.map((y) => year(y, 'years')))].sort((a, b) => a - b),
  };
}

/** The reader said the name; the page finds the person. No answer and no error repeats a saved name. */
function named(people: Partner[], said: string) {
  const plain = (s: string) => s.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  const name = plain(said);
  const same = people.filter((p) => plain(p.birth.name) === name);
  const found = same.length
    ? same
    : people.filter(
        (p) => name && (plain(p.birth.name).includes(name) || name.includes(plain(p.birth.name))),
      );
  if (found.length === 1) return found[0]!;
  return refuse(
    found.length
      ? 'Several saved people fit that name. Ask the reader for the full name.'
      : 'Nobody with that name is saved for this reading. Do not guess: ask the reader to add the person on the 合盘 (Two people) page, or to switch to their own reading.',
  );
}

async function perform(name: string, args: Args, page: AiPage): Promise<{ result: unknown; shown?: Shown }> {
  const { w, chart, now, saved } = page;
  if (name === 'read_chart') {
    // The clock holds the birth date and time, so it stays here.
    const facts: Partial<ReturnType<typeof describeChart>> = describeChart(
      saved.person,
      chart,
      selfFor(w, chart, now),
    );
    delete facts.clock;
    return { result: { ...facts, readerIsChild: isChild(chart, now), readerIsUnder18: isMinor(chart, now) } };
  }
  if (name === 'read_person') {
    const parts = composeSelf(chart, w, now, saved).all;
    if (args.part === undefined) return { result: { parts } };
    const id = `me-${String(args.part)}`;
    const part = parts.find((p) => p.id === id);
    return part
      ? { result: part, shown: { part: id } }
      : refuse('This chart has no such part, because of age, language or an unknown birth time.');
  }
  if (name === 'read_answers')
    return {
      result:
        pageAnswers(chart, w, now, saved) ??
        refuse(
          'This reader has no such answers, because of age or language. Use read_person and read_years.',
        ),
    };
  if (name === 'advice_now') {
    if (isChild(chart, now))
      refuse('This chart belongs to a child. Speak to the parent about habits instead.');
    const job =
      args.situation === undefined ? saved.job : situations.indexOf(choice(args, 'situation', situations));
    if (args.relationship !== undefined && isMinor(chart, now))
      refuse('This reader is under 18. Do not discuss love.');
    const love =
      args.relationship === undefined ? saved.love : loves.indexOf(choice(args, 'relationship', loves));
    return { result: adviceNow(chart, w, now, job, love), shown: { part: 'me-now' } };
  }
  if (name === 'read_years') {
    const from = year(args.from, 'from'),
      to = year(args.to, 'to');
    if (to < from || to - from > 11) refuse('to must be 0 to 11 years after from');
    return {
      result: Array.from({ length: to - from + 1 }, (_, i) =>
        yearForAgent(cardOf(chart, from + i, w, now, saved)),
      ),
    };
  }
  if (name === 'make_card') {
    const card = questionOf(args, page);
    const result = answer(card, chart, w, now, saved);
    if (page.full)
      return { result: { saved: false, note: 'This answer already has its one card.', ...result } };
    page.keep(card);
    return { result: { saved: true, ...result }, shown: { card } };
  }
  if (name === 'read_pair') {
    const people = saved.partners;
    if (args.name === undefined && args.number === undefined)
      return {
        result: people.map((p, i) => ({
          number: i + 1,
          relation: w.pairKinds[forOwner(p.kind, isMinor(chart, now))],
        })),
      };
    const partner =
      args.name === undefined
        ? (people[Number(args.number) - 1] ?? refuse(`number must be 1 to ${people.length}`))
        : named(people, String(args.name));
    return {
      result: comparePair(
        chart,
        await page.chartOf(partner),
        partner.kind,
        w,
        now,
        saved.love === 1 || saved.partners.some((p) => p.kind === 0),
      ),
    };
  }
  if (name === 'pick_days') {
    const circle = circleFor(w) ?? refuse('This page chooses days in Chinese only, for now.');
    const { people: said, ...rest } = args;
    const ask = dayAsk(rest, now);
    const usual = ({ marry: [0], move: [0, 1] } as Record<string, number[]>)[ask.event] ?? [];
    const relation = (p: Partner) => forOwner(p.kind, isMinor(chart, now));
    const chosen =
      said === undefined
        ? saved.partners.filter((p) => usual.includes(relation(p)))
        : Array.isArray(said) && said.length < 6
          ? [...new Set(said.map((x) => named(saved.partners, String(x))))]
          : refuse('people must list at most 5 names');
    let others = await Promise.all(chosen.map(async (p) => ({ p, chart: await page.chartOf(p) })));
    // Without names: as many of the usual people as fit, and nobody under age at a wedding. Like the page.
    if (said === undefined)
      others = others
        .filter((x) => ask.event !== 'marry' || !isMinor(x.chart, now))
        .slice(0, circle.days.max(ask.event) - 1);
    const list = others.map(({ p, chart }, i) => {
      // What they are to the reader, counted when there are several.
      const same = others.filter((x) => relation(x.p) === relation(p));
      const count = same.length > 1 ? same.indexOf(others[i]!) + 1 : '';
      return { chart, kin: ruleKind(relation(p)), name: `${w.pairKinds[relation(p)]!}${count}` };
    });
    const taken = saved.partners.some((p) => relation(p) === 0);
    return {
      result: await answerDays(
        circle,
        ask,
        { chart, taken },
        list,
        selfFor(w, chart, now).ui.you,
        now,
        refuse,
      ),
      // The page opens with the same people, so that it shows what the AI says.
      shown: { days: { ...ask, people: ['', ...others.map((x) => x.p.id)] } },
    };
  }
  if (name === 'ask_now') {
    const circle = circleFor(w) ?? refuse('This page answers such a question in Chinese only, for now.');
    const topic = askTopic(circle, args, chart, now);
    const { plate, ...result } = askNow(circle, topic, await page.moment(), isChild(chart, now));
    void plate;
    return { result, shown: { topic } };
  }
  return refuse(`Unknown tool. Use: ${definitions.map((d) => d.name).join(', ')}`);
}

/** Never throws: the model gets a reason that it can act on. */
export async function runAiTool(name: string, json: string, page: AiPage) {
  try {
    const args: unknown = JSON.parse(json || '{}');
    if (!args || typeof args !== 'object' || Array.isArray(args))
      return refuse('Arguments must be an object');
    const { result, shown } = await perform(name, args as Args, page);
    return { output: JSON.stringify(result), shown };
  } catch (e) {
    const known = e instanceof ToolError || e instanceof SyntaxError;
    return { output: JSON.stringify({ error: known ? e.message : 'The calculation did not finish.' }) };
  }
}
export const addCard = (cards: Question[], q: Question) =>
  cards.some((c) => sameQuestion(c, q)) ? cards : [q, ...cards].slice(0, 30);
