// The three cards that a reader opens first: money, work and the next ten years. Each says one thing about
// this person, the best and the hardest year, and one thing to do, in about four short sentences. The verdicts come from luck.ts; only the wording is chosen here.
import type { Direct } from './direct.zh';
import type { Chart, Decade, Reader } from './facts';
import { judgeDecade, speakers, wayTo, yearsOf, type Side, type Sign, type YearLuck } from './luck';
import type { Self } from './reading';
import { byJob } from './situation.zh';
import { startYear } from './solarYear';
import type { Words } from './words.zh';

/** 2027 and 2028 become one name when they follow each other. */
export function yearRuns(years: number[], w: Words) {
  const runs: [number, number][] = [];
  for (const y of years) {
    const last = runs.at(-1);
    if (last && last[1] === y - 1) last[1] = y;
    else runs.push([y, y]);
  }
  return w.list(
    runs.map(([a, b]) =>
      a === b ? w.yearName(a) : b === a + 1 ? `${a}、${w.yearName(b)}` : `${a}到${w.yearName(b)}`,
    ),
  );
}

const wealth = 2;
const most = <T>(list: T[], size: (x: T) => number) =>
  list.reduce<T | null>((best, x) => (!best || size(x) > size(best) ? x : best), null);
const thing = (d: Direct, { god, sign }: Side) => d.things[god]![sign === 'bad' ? 1 : 0];

/** `habits`: also how this person handles money. A build with the personal reading says that there. */
export function sayMoney(
  chart: Chart,
  self: Self,
  rich: string,
  ten: YearLuck[],
  w: Words,
  d: Direct,
  habits: boolean,
) {
  const o = d.own;
  const share = chart.shares[wealth]!;
  // A chart said to have few ways to money is never told that it earns easily.
  const few = share < 10 || (rich === 'seek' && self.first === 0);
  const column = self.first === wealth ? (chart.level === 'weak' ? 0 : 1) : few ? 0 : share < 20 ? 1 : 2;
  const [gain, loss] = (['good', 'bad'] as const).map((sign) => ten.filter((y) => y.money.sign === sign)) as [
    YearLuck[],
    YearLuck[],
  ];
  const best = most(gain, (y) => y.money.value);
  const worst = most(loss, (y) => -y.money.value);
  // A year is called the best or the worst only when it stands out from the others.
  const clear = (list: YearLuck[], top: YearLuck) =>
    list.every((y) => y === top || Math.abs(y.money.value - top.money.value) >= 0.05);
  return [
    !habits ? '' : rich === 'big' ? o.moneyBig[self.first]! : o.money[self.first]![column]!,
    !best
      ? ''
      : // The title says that this chart has little of such money, so a year that brings it is the exception.
        ['skill', 'seek'].includes(rich) && best.money.side.theme === wealth
        ? o.gainRare(w.yearName(best.year), o.moneyFrom[best.money.side.god]!)
        : o.gain(w.yearName(best.year), clear(gain, best), o.moneyFrom[best.money.side.god]!),
    worst
      ? o.loss(
          w.yearName(worst.year),
          clear(loss, worst),
          o.moneyLeak[worst.money.side.god]!,
          o.guard[worst.money.side.god]!,
        )
      : best
        ? o.goIn(o.go[best.money.side.theme]!)
        : o.calm,
  ].join('');
}

/** The question about work, its verdict, and the next step, for the reader's situation. `habits` as in sayMoney. */
export function sayJob(self: Self, ten: YearLuck[], w: Words, d: Direct, who: Reader, habits: boolean) {
  const o = d.own;
  const year = ten[0]!;
  const { side, sign, moves } = year.work;
  const ask = byJob(d.situation.job, who);
  const steps = byJob<Record<Sign, string>[]>(d.situation.jobAct, who);
  // The first good year, because the sentence says that it takes until then.
  const next = sign === 'good' ? undefined : ten.find((y) => y !== year && y.work.sign === 'good');
  // Help that this year already brings is nothing to wait for.
  const here = [year.stem, year.branch, side].filter((s) => s.sign === 'good').map((s) => s.god);
  const better = next && {
    year: w.yearName(next.year),
    thing: here.includes(next.work.side.god) ? null : thing(d, next.work.side),
  };
  return {
    q: ask.q(year.year),
    a: sign === 'bad' && moves ? ask.moves : ask[sign],
    text: [
      habits && !who.job ? o.work[Math.floor(self.workGod / 2)]![self.workStyle] : '',
      o.jobYear(w.yearName(year.year), thing(d, { ...side, sign }), sign, better ?? null),
      steps[self.last % steps.length]![sign],
    ].join(''),
  };
}

type Judged = ReturnType<typeof judgeDecade>;
/** A mixed period is named by both of its halves. */
function subject(d: Direct, j: Judged) {
  const [one, two] = speakers(j).map((s) => thing(d, s)) as [string, string];
  return j.tone === 'mixed' && one !== two ? `${one}」和「${two}` : one;
}
/** `focus` is the first year that the page talks about: a year before it is over. */
export function sayTurn(
  chart: Chart,
  now: Decade | null,
  next: Decade,
  focus: number,
  last: number,
  w: Words,
  d: Direct,
) {
  const o = d.own;
  const to = judgeDecade(chart, next);
  const b = subject(d, to);
  const from = now && judgeDecade(chart, now);
  const a = from && subject(d, from);
  const start = startYear(next);
  const years = yearsOf(chart, Math.max(start, focus), Math.min(start + 9, last));
  const best = most(years, (y) => y.score);
  const worst = most(years, (y) => -y.score);
  return [
    !now || !from || !a || a === b
      ? o.turnSame(to.tone, b)
      : o.turn(from.tone, to.tone, a, b, wayTo(chart, now, next)),
    best && worst && best.score - worst.score >= 0.1
      ? o.within(w.yearName(best.year), best.tone, w.yearName(worst.year), worst.tone)
      : '',
  ].join('');
}

/** What a period does to this chart. `said` is what the page has said about the periods before it; `habits` as in sayMoney. */
export function sayMeet(chart: Chart, x: Decade, d: Direct, said: string[], habits: boolean) {
  const j = judgeDecade(chart, x);
  const [first, second] = speakers(j);
  const [one, two] = [first, second].map(({ theme, sign }) =>
    habits
      ? d.own.meet[theme]![chart.shares[theme]! < 15 ? 'few' : 'many'][sign]
      : d.own.meetOnly[theme]![sign],
  ) as [string, string];
  // A period that pulls two ways is told with both, or the page would call its best ten years a burden.
  const against = [first.sign, second.sign].sort().join() === 'bad,good';
  if (!habits && against && first.theme !== second.theme) return d.own.twoSides(one, two);
  if (!said.includes(one)) return one;
  return second.sign === 'flat' || against || said.includes(two) ? d.own.again[first.sign] : two;
}
/** Whether the running period brings money that helps. */
export const paysNow = (chart: Chart, x: Decade) => {
  const { stem, branch } = judgeDecade(chart, x);
  return [stem, branch].some((s) => s.theme === wealth && s.sign === 'good');
};
