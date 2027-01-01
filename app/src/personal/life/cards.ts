// Question cards. Each one is an algorithm with small inputs; the page and outside agents run the same function.
import type { Chart, Reader } from './facts';
import { aboutChild, childVoice, cardOf, isMinor, word, type Words, type YearCard } from './compose';
import { plainOnly } from './words.zh';
import {
  areaName,
  areaText,
  directFor,
  schoolThemes,
  sayLove,
  sayRun,
  viewSign,
  whyLevel,
  yearRuns,
} from './direct';
import { pupilPage } from './circle';
import { adult, readerFor } from './stage';
import { judgeYear, lastDirect, loveYears, yearsOf } from './luck';
import { readMonths, readSelf, readYear, topicYears } from './reading';

export const topics = ['love', 'money', 'work', 'study'] as const;
export type Topic = (typeof topics)[number];
const topicTheme = { money: 2, work: 3, study: 4 } as const;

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

/** A question about love is not for a reader under 18, also when a card with it was saved before. */
export const allowed = (q: Question, chart: Chart, now: Date) =>
  !(q.tool === 'topic' && q.topic === 'love' && isMinor(chart, now));
export function answer(q: Question, chart: Chart, w: Words, now: Date, who: Reader): Answer {
  if (!allowed(q, chart, now)) throw new Error('minor');
  const words = pupilPage(chart, w, now) ? { ...w, themes: schoolThemes, shortThemes: schoolThemes } : w;
  const found = find(q, chart, words, now, w.lang === 'zh-Hans' ? readerFor(chart, now, who) : who);
  const voice = aboutChild(w, chart, now) ? childVoice : (x: string) => x;
  return { ...found, title: voice(found.title), say: voice(found.say), why: voice(plainOnly(found.why)) };
}
function find(q: Question, chart: Chart, w: Words, now: Date, who: Reader): Answer {
  const t = w.tools;
  if (q.tool === 'years') {
    const facts = q.years.map((y) => readYear(chart, y));
    const best = facts.reduce((a, b) => (b.weight > a.weight ? b : a));
    const years = q.years.map((y) => cardOf(chart, y, w, now, who));
    if (years.length === 1) {
      const [only] = years;
      return {
        title: only!.title,
        say:
          (only!.brief ?? only!.text) +
          (only!.areas?.map((a) => `${a.name}：${a.verdict}。${areaText(a)}`).join('') ??
            `${w.lang === 'zh-Hans' ? '' : ' '}${only!.tip}`),
        why: only!.why,
        years,
        top: null,
      };
    }
    const d = directFor(w, chart, q.years[0]!, now);
    if (d && q.years.every((y) => directFor(w, chart, y, now))) {
      const ranked = q.years
        .map((y) => judgeYear(chart, y))
        .sort((a, b) => b.score - a.score || a.year - b.year);
      const [high, low] = [ranked[0]!, ranked.at(-1)!];
      const even = high.tone === low.tone;
      // Years with the same verdict and score share the first or last place.
      const equal = (to: typeof high) =>
        ranked
          .filter((y) => y.tone === to.tone && Math.abs(y.score - to.score) < 0.01)
          .map((y) => y.year)
          .sort((a, b) => a - b);
      const best = equal(high);
      // The same verdict can still hide a clear difference. The first page names it, so this card does too.
      const apart = high.score - low.score >= 0.1;
      return {
        title: even
          ? apart
            ? d.ui.slight(w.yearName(high.year), w.yearName(low.year))
            : d.compare.even(
                yearRuns(
                  [...q.years].sort((a, b) => a - b),
                  w,
                ),
              )
          : d.compare.title(
              yearRuns(best, w),
              yearRuns(equal(low), w),
              high.tone === 'smooth',
              low.tone === 'heavy',
            ),
        say: years.map((y) => d.compare.line(y.when, y.tag, y.title)).join(''),
        why: whyLevel(chart, w, d),
        years,
        top: (even && !apart) || best.length > 1 ? null : high.year,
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
  const d = directFor(w, chart, q.from, now);
  if (d && q.topic === 'love') {
    const last = lastDirect(q.from);
    const love = sayLove(chart, q.from, last, w, d, who);
    const run = sayRun(yearsOf(chart, q.from, last), 'love', w, d, who);
    return {
      title: love.title,
      say: love.text,
      why: love.why,
      years: run.years
        .filter(({ year }) => love.years.includes(year))
        .map(({ year, tag }) => {
          const card = cardOf(chart, year, w, now, who);
          return { ...card, tag, title: card.areas!.find((a) => a.id === 'love')!.verdict };
        }),
      top: null,
    };
  }
  if (d && (q.topic === 'work' || q.topic === 'money')) {
    // Good and hard years for this area, not every year that only touches it.
    const { topic } = q;
    const all = yearsOf(chart, q.from, lastDirect(q.from));
    return {
      title: `${areaName(topic, d, who)}：${sayRun(all, topic, w, d, who).text}`,
      say: d.topicSay[topic],
      why: whyLevel(chart, w, d),
      years: all
        .filter((y) => viewSign(y, topic, who) !== 'flat')
        .map((y) => {
          const card = cardOf(chart, y.year, w, now, who);
          return { ...card, title: card.areas!.find((a) => a.id === topic)!.verdict };
        }),
      top: null,
    };
  }
  const years = (
    q.topic === 'love'
      ? loveYears(chart, q.from, q.from + 9).all
      : topicYears(chart, topicTheme[q.topic], q.from, q.from + 9).map((y) => y.year)
  ).map((y) => cardOf(chart, y, w, now, who));
  const [topic, say] =
    chart.level === 'follow' && q.topic === 'study'
      ? t.followStudy
      : [t.topics[q.topic], t.topicSay[q.topic]];
  return {
    title: t.topicTitle(topic, w.list(years.map((y) => w.yearName(y.year)))),
    say,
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
/** `focus` is the year that the page talks about first. */
export const suggestions = (year: number, minor: boolean, focus = year): Question[] => [
  { tool: 'years', years: [year + 1, year + 2, year + 3] },
  { tool: 'months', year: year + 1 },
  ...topics
    .filter((t) => !minor || t !== 'love')
    .map((topic): Question => ({ tool: 'topic', topic, from: focus })),
  { tool: 'shares' },
];
export function readyFor(chart: Chart, w: Words, now: Date, focus: number) {
  const list = suggestions(now.getFullYear(), isMinor(chart, now), focus);
  return list.filter(
    (q) =>
      suitable(q, chart, w, now) &&
      !(pupilPage(chart, w, now) && q.tool === 'months' && q.year >= chart.born.year + adult),
  );
}
export function suitable(q: Question, chart: Chart, w: Words, now: Date) {
  if (!pupilPage(chart, w, now)) return allowed(q, chart, now);
  const grown = chart.born.year + adult;
  return (
    q.tool === 'shares' || q.tool === 'months' || (q.tool === 'years' && q.years.every((y) => y < grown))
  );
}
export function readyLabel(q: Question, chart: Chart, w: Words, now: Date) {
  if (aboutChild(w, chart, now) && q.tool === 'shares') return '孩子平常最用心的是哪一方面？';
  if (pupilPage(chart, w, now) && q.tool === 'shares') return '平常最用心的是哪一方面？';
  return q.tool === 'years' ? w.questions.next3 : ask(q, w);
}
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
