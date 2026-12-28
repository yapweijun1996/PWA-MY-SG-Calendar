// Question cards. Each one is an algorithm with small inputs; the page and outside agents run the same function.
import type { Chart } from './facts';
import { cardOf, word, type Words, type YearCard } from './compose';
import { readMonths, readSelf, readYear, topicYears } from './reading';

export const topics = ['love', 'money', 'work', 'study'] as const;
export type Topic = (typeof topics)[number];
const topicTheme = { love: 'love', money: 2, work: 3, study: 4 } as const;

export type Question =
  | { tool: 'years'; years: number[] }
  | { tool: 'months'; year: number }
  | { tool: 'shares' }
  | { tool: 'topic'; topic: Topic; from: number };
export type Month = { month: number; next: boolean; name: string; kind: string; tag: string; pair: string };
export type Answer = {
  title: string;
  say: string;
  why: string;
  years?: YearCard[];
  top?: number | null;
  months?: Month[];
  shares?: { name: string; percent: number }[];
};

export function answer(q: Question, chart: Chart, w: Words): Answer {
  const t = w.tools;
  if (q.tool === 'years') {
    const facts = q.years.map((y) => readYear(chart, y));
    const best = facts.reduce((a, b) => (b.weight > a.weight ? b : a));
    const years = q.years.map((y) => cardOf(chart, y, w));
    if (years.length === 1) {
      const [only] = years;
      return {
        title: only!.title,
        say: `${only!.text}${w.lang === 'zh-Hans' ? '' : ' '}${only!.tip}`,
        why: only!.why,
        years,
        top: null,
      };
    }
    if (best.weight < 1)
      return { title: t.yearsCalm, say: t.yearsCalmSay, why: t.yearsWhy, years, top: null };
    const top = years.find((y) => y.year === best.year)!;
    return {
      title: t.yearsTitle(top.year),
      say: t.yearsSay(top.year, top.title),
      why: t.yearsWhy,
      years,
      top: top.year,
    };
  }
  if (q.tool === 'months') {
    const months = readMonths(chart, q.year).map((m) => ({
      month: m.month,
      next: m.next,
      name: w.monthName(m.month, m.next),
      kind: m.kind,
      tag: m.kind === 'clash' || m.kind === 'combine' ? w.tags[m.kind] : w.shortThemes[m.theme]!,
      pair: word(w, m),
    }));
    const clash = months.find((m) => m.kind === 'clash')!.name;
    const near = months.find((m) => m.kind === 'combine')!.name;
    return {
      title: t.monthsTitle(q.year, clash, near),
      say: t.monthsSay(q.year, clash, near),
      why: t.monthsWhy(w.branch(chart.pillars[2]!.branch), clash, near),
      months,
    };
  }
  if (q.tool === 'shares') {
    const { order, first, last } = readSelf(chart);
    return {
      title: t.sharesTitle(w.themes[first]!),
      say: t.sharesSay(w.themes[first]!, chart.shares[first]!, w.themes[last]!, chart.shares[last]!),
      why: t.sharesWhy,
      shares: order.map((i) => ({ name: w.themes[i]!, percent: chart.shares[i]! })),
    };
  }
  const years = topicYears(chart, topicTheme[q.topic], q.from, q.from + 11).map((y) =>
    cardOf(chart, y.year, w),
  );
  return {
    title: t.topicTitle(t.topics[q.topic], w.list(years.map((y) => w.yearName(y.year)))),
    say: t.topicSay[q.topic],
    why: t.topicWhy,
    years,
    top: null,
  };
}
export function ask(q: Question, w: Words) {
  if (q.tool === 'years') {
    const names = q.years.map(w.yearName);
    return names.length === 1 ? w.questions.one(names[0]!) : w.questions.compare(w.list(names));
  }
  if (q.tool === 'months') return w.questions.months(q.year);
  return q.tool === 'shares' ? w.questions.shares : w.questions[q.topic];
}
export const suggestions = (year: number, child: boolean): Question[] => [
  { tool: 'years', years: [year + 1, year + 2, year + 3] },
  { tool: 'months', year: year + 1 },
  ...topics
    .filter((t) => !child || t !== 'love')
    .map((topic): Question => ({ tool: 'topic', topic, from: year })),
  { tool: 'shares' },
];
export const sameQuestion = (a: Question, b: Question) => JSON.stringify(a) === JSON.stringify(b);
const isYear = (n: unknown): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 1900 && n <= 2200;
export function isQuestion(q: unknown): q is Question {
  if (!q || typeof q !== 'object') return false;
  const x = q as Record<string, unknown>;
  if (x.tool === 'years')
    return Array.isArray(x.years) && x.years.length > 0 && x.years.length <= 20 && x.years.every(isYear);
  if (x.tool === 'months') return isYear(x.year);
  if (x.tool === 'topic') return topics.includes(x.topic as Topic) && isYear(x.from);
  return x.tool === 'shares';
}
