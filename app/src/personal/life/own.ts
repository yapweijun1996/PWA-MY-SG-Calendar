// The three cards that a reader opens first: money, work and the next ten years. Each says a verdict, two facts of this
// chart that explain it, and one thing to do. The verdicts come from luck.ts; only the wording is chosen here.
import type { Direct } from './direct.zh';
import type { Chart, Decade } from './facts';
import { judgeDecade, yearsOf, type Side, type Tone, type YearLuck } from './luck';
import type { Self } from './reading';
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

const othersOf = (list: YearLuck[], top: YearLuck, w: Words) => {
  const rest = list.filter((y) => y !== top).map((y) => y.year);
  return rest.length ? yearRuns(rest, w) : null;
};

export function sayMoney(chart: Chart, self: Self, rich: string, ten: YearLuck[], w: Words, d: Direct) {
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
    rich === 'big' ? o.moneyBig[self.first]! : o.money[self.first]![column]!,
    best
      ? o.gain(
          w.yearName(best.year),
          clear(gain, best),
          o.moneyFrom[best.money.side.god]!,
          othersOf(gain, best, w),
        )
      : '',
    worst
      ? o.loss(
          w.yearName(worst.year),
          clear(loss, worst),
          o.moneyLeak[worst.money.side.god]!,
          othersOf(loss, worst, w),
        )
      : '',
    worst
      ? o.before(loss[0] === ten[0] ? null : w.yearName(loss[0]!.year), o.guard[worst.money.side.god]!)
      : best
        ? o.goIn(w.yearName(best.year), o.go[best.money.side.theme]!)
        : o.calm,
  ].join('');
}

export function sayJob(self: Self, ten: YearLuck[], w: Words, d: Direct) {
  const o = d.own;
  const year = ten[0]!;
  const { side, sign } = year.work;
  const good = ten.filter((y) => y !== year && y.work.sign === 'good').slice(0, 3);
  const best = most(good, (y) => y.work.value);
  return [
    o.work[Math.floor(self.workGod / 2)]![self.workStyle],
    o.jobYear(w.yearName(year.year), thing(d, { ...side, sign }), sign),
    sign !== 'good' && best
      ? o.jobBetter(w.yearName(best.year), thing(d, best.work.side), othersOf(good, best, w))
      : '',
    o.jobAct[self.last]![sign],
  ].join('');
}

/** The half of a period that pulls the way its verdict goes, else the stronger one. */
type Judged = { stem: Side; branch: Side; tone: Tone };
function speakers(j: Judged) {
  const want = { smooth: 'good', heavy: 'bad', mixed: null }[j.tone];
  const rank = (s: Side) => (s.sign === want ? 2 : 0) + Math.abs(s.value);
  return [j.stem, j.branch].sort((a, b) => rank(b) - rank(a)) as [Side, Side];
}
/** A mixed period is named by both of its halves. */
function subject(d: Direct, j: Judged) {
  const [one, two] = speakers(j).map((s) => thing(d, s)) as [string, string];
  return j.tone === 'mixed' && one !== two ? `${one}」和「${two}` : one;
}
export function sayTurn(chart: Chart, now: Decade | null, next: Decade, last: number, w: Words, d: Direct) {
  const o = d.own;
  const to = judgeDecade(chart, next);
  const b = subject(d, to);
  const from = now && judgeDecade(chart, now);
  const a = from && subject(d, from);
  const start = startYear(next);
  const years = yearsOf(chart, start, Math.min(start + 9, last));
  const best = most(years, (y) => y.score);
  const worst = most(years, (y) => -y.score);
  return [
    !from || !a || a === b ? o.turnSame(to.tone, b) : o.turn(from.tone, to.tone, a, b),
    best && worst && best.score - worst.score >= 0.1
      ? o.within(
          w.yearName(best.year),
          best.tone === 'smooth',
          w.yearName(worst.year),
          worst.tone === 'heavy',
        )
      : '',
  ].join('');
}

/** What a period does to this chart. `said` is what the page has said about the periods before it. */
export function sayMeet(chart: Chart, x: Decade, d: Direct, said: string[]) {
  const [first, second] = speakers(judgeDecade(chart, x));
  const [one, two] = [first, second].map(
    ({ theme, sign }) => d.own.meet[theme]![chart.shares[theme]! < 15 ? 'few' : 'many'][sign],
  ) as [string, string];
  if (!said.includes(one)) return one;
  return second.sign === 'flat' || said.includes(two) ? d.own.again[first.sign] : two;
}
/** Whether the running period brings money that helps. */
export const paysNow = (chart: Chart, x: Decade) => {
  const { stem, branch } = judgeDecade(chart, x);
  return [stem, branch].some((s) => s.theme === wealth && s.sign === 'good');
};
