// The three cards that a reader opens first: money, work and the next ten years. Each says one thing about
// this person, the best and the hardest year, and one thing to do, in about four short sentences. The verdicts come from luck.ts; only the wording is chosen here.
import { signWord } from './own.zh';
import type { Direct } from './direct.zh';
import type { Chart, Decade, Reader } from './facts';
import {
  judgeDecade,
  lastDirect,
  speakers,
  wayTo,
  yearsOf,
  type Side,
  type Sign,
  type Tone,
  type YearLuck,
} from './luck';
import type { Self } from './reading';
import { byJob } from './situation.zh';
import { unpaid } from './stage';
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

/** `habits`: also how this person handles money. A build with the personal reading says that there. */
export function sayMoney(
  chart: Chart,
  self: Self,
  rich: string,
  ten: YearLuck[],
  w: Words,
  d: Direct,
  habits: boolean,
  who: Reader,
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
  // A refund or a saving is helpful but is not an increase in earnings.
  const earnings = gain.filter(({ money: { side } }) => (unpaid(who) ? side.god === 4 : side.god !== 9));
  const best = most(earnings.length ? earnings : gain, (y) => y.money.value);
  // Every good square counts, even when the benefit is money kept rather than earned.
  const title = !gain.length
    ? loss.length
      ? '这十年没看出哪年能明显多赚，先守住手里的钱'
      : '这十年收支平稳，没看出哪年能明显多赚'
    : earnings.length === gain.length
      ? `这十年有${gain.length}年能多赚一笔`
      : `十年里${gain.length}年钱顺，` +
        (earnings.length ? `其中${earnings.length}年能多赚一笔` : '顺在能把钱留下来');
  const worst = most(loss, (y) => -y.money.value);
  // A year is called the best or the worst only when it stands out from the others.
  const clear = (list: YearLuck[], top: YearLuck) =>
    list.every((y) => y === top || Math.abs(y.money.value - top.money.value) >= 0.05);
  const reason = (y: YearLuck) => {
    const { side, sign } = y.money;
    const stem = w.stem(side.stem);
    const where =
      side.stem === y.pair.stem ? `年干「${stem}」` : `年支「${w.branch(y.pair.branch)}」里藏的「${stem}」`;
    return `${w.yearName(y.year)}，最影响钱的是「${signWord(side.god, sign)}」，${sign === 'good' ? '有助于把钱留下' : '不利于留钱'}。⟦${w.yearName(y.year)}的${where}对你是${w.gods[side.god]}。⟧`;
  };
  const why =
    (best || worst ? '把这十年逐年比较，看每年的字怎样影响钱，再算上当时走的十年运。' : '') +
    [best, worst].flatMap((y) => (y ? [reason(y)] : [])).join('');
  const refund = best && unpaid(who) && best.money.side.god === 7;
  const text = [
    !habits ? '' : rich === 'big' ? o.moneyBig[self.first]! : o.money[self.first]![column]!,
    !best
      ? ''
      : refund
        ? w.yearName(best.year) + '能收回垫款，补回支出，没多赚一笔。'
        : best.money.side.god === 4
          ? (['skill', 'seek'].includes(rich) ? '平时少有额外进账，' : '') +
            w.yearName(best.year) +
            '有机会多赚一笔。'
          : // The title says that this chart has little of such money, so a year that brings it is the exception.
            ['skill', 'seek'].includes(rich) && best.money.side.theme === wealth
            ? o.gainRare(w.yearName(best.year), o.moneyFrom[best.money.side.god]!)
            : o.gain(
                w.yearName(best.year),
                clear(gain, best) && !gain.some((y) => y.money.value > best.money.value),
                o.moneyFrom[best.money.side.god]!,
              ),
    worst
      ? worst.money.side.god === 1
        ? o.loss(w.yearName(worst.year), clear(loss, worst))
        : o.loss(
            w.yearName(worst.year),
            clear(loss, worst),
            o.moneyLeak[worst.money.side.god]!,
            // The first year is told under the answer, with its own advice.
            worst === ten[0] ? '' : o.guard[worst.money.side.god]!,
          )
      : best
        ? refund
          ? '留好转账记录，方便对账。'
          : o.goIn(o.go[best.money.side.theme]!)
        : o.calm,
  ].join('');
  return { title, text, why, capacity: !(rich === 'flow' && gain.length && !earnings.length) };
}

/** The question about work, its verdict, and the next step, for the reader's situation. `habits` as in sayMoney. */
export function sayJob(
  self: Self,
  ten: YearLuck[],
  w: Words,
  d: Direct,
  who: Reader,
  habits: boolean,
  scene: number,
) {
  const o = d.own;
  const year = ten[0]!;
  const { side, sign, moves } = year.work;
  const ask = byJob(d.situation.job, who);
  const steps = byJob<Record<Sign, string>[]>(d.situation.jobAct, who);
  // The first good year, because the sentence says that it takes until then.
  const next = sign === 'good' ? undefined : ten.find((y) => y !== year && y.work.sign === 'good');
  const better = next ? w.yearName(next.year) : null;
  const negotiation = who.job === 0 && sign === 'good' && (side.god === 5 || side.god === 7);
  return {
    q: ask.q(year.year),
    a: sign === 'bad' && moves ? ask.moves : ask[sign],
    text: [
      habits && !who.job ? o.work[Math.floor(self.workGod / 2)]![self.workStyle] : '',
      who.job === 4
        ? better && o.studyYear(better)
        : negotiation
          ? w.yearName(year.year) +
            (side.god === 5
              ? '收入有保障，谈薪就有余地。先比较底薪和津贴，别急着答应第一份邀约。'
              : '有机会带队做主。面谈时问清能调配多少人，哪些决定还得请示。')
          : who.job === 1 && sign === 'flat' && side.god === 2
            ? '先接一笔小单，能按期交货再增加接单量。' + (better ? better + '再考虑扩张。' : '')
            : o.jobYear(w.yearName(year.year), signWord(side.god, sign), sign, better),
      negotiation ? '' : steps[(self.last + scene) % steps.length]![sign],
    ].join(''),
  };
}

type Judged = ReturnType<typeof judgeDecade>;
/** A half that neither helps nor burdens has a name of its own: "helpful peers" would promise too much. */
const name = (s: Side): string => signWord(s.god, s.sign);
function subject(j: Judged) {
  const [a, b] = speakers(j);
  const one = name(a);
  return j.tone === 'mixed' && a.god !== b.god && b.sign !== 'flat' ? [one, name(b)] : [one];
}
/** Several years against the verdict of their period would look like a mistake in the list of years, so the card admits
 * them. `last` is the end of that list, for the next period: the card names the years itself when one of them comes later. */
function sayAgainst(years: YearLuck[], tone: Tone | null, d: Direct, last?: number) {
  const list = years.filter((y) => y.tone === tone).map((y) => y.year);
  if (!tone || list.length < 2) return '';
  return list.every((y) => y <= (last ?? y))
    ? d.own.listed(tone, last !== undefined)
    : d.own.against(list.join('、') + '年', tone);
}
/** The same for the years that are left of the period that runs now, after its own text. */
export function sayLeft(chart: Chart, now: Decade, ten: YearLuck[], d: Direct, after = '') {
  const { tone } = judgeDecade(chart, now);
  const left = ten.filter((y) => y.decade === now);
  const said = sayAgainst(left, tone === 'smooth' ? 'heavy' : tone === 'heavy' ? 'smooth' : null, d);
  return after.includes(d.but) ? said.replace(/^不过/, '') : said;
}
/** `focus` is the first year that the page talks about: a year before it is over. */
export function sayTurn(chart: Chart, now: Decade | null, next: Decade, focus: number, w: Words, d: Direct) {
  const o = d.own;
  const to = judgeDecade(chart, next);
  const from = now && judgeDecade(chart, now);
  const [had, has] = [from ? subject(from) : [], subject(to)];
  // What stays is no change, so only the rest is told as one.
  // The quieter half of the next period stands in its title, so it cannot be called gone either.
  const quiet = speakers(to).filter((s) => had.includes(name(s)) && !has.includes(name(s)));
  const kept = quiet.map(name);
  const gone = had.filter((x) => !has.includes(x) && !kept.includes(x));
  const come = has.filter((x) => !had.includes(x));
  const opposed = quiet.some((s) => s.sign === (to.tone === 'smooth' ? 'bad' : 'good'));
  const say = (list: string[]) => list.join('」和「');
  // Only good subjects and "harder than now", or only burdens and "easier", would contradict each other in one sentence.
  const signs = [to.stem.sign, to.branch.sign];
  const moved = now ? wayTo(chart, now, next) : 'same';
  const odd =
    to.tone === 'mixed' &&
    ((moved === 'down' && !signs.includes('bad')) || (moved === 'up' && !signs.includes('good')));
  const way = odd ? 'same' : moved;
  // A year with a change of period belongs to the one that has most of it.
  const years = yearsOf(
    chart,
    Math.max(next.start.getUTCFullYear() - 1, focus),
    next.end.getUTCFullYear(),
  ).filter((y) => y.decade === next);
  const best = most(years, (y) => y.score);
  const worst = most(years, (y) => -y.score);
  // Several years against the direction of the change would look like a mistake in the list of years.
  const other =
    to.tone === 'smooth' || (to.tone === 'mixed' && way === 'up')
      ? 'heavy'
      : to.tone === 'heavy' || way === 'down'
        ? 'smooth'
        : null;
  const against = sayAgainst(years, other, d, lastDirect(focus));
  return [
    !from || (!gone.length && !come.length)
      ? o.turnSame(to.tone, say(has))
      : !come.length
        ? o.turnLess(say(has), to.tone, way)
        : !gone.length
          ? to.tone !== 'mixed' && opposed
            ? o.turnKeep(say(kept), say(come), to.tone)
            : o.turnMore(say(had), say(come), way)
          : o.turn(from.tone, to.tone, say(gone), say(come), way),
    against ||
      (best && worst && best.score - worst.score >= 0.1
        ? o.within(w.yearName(best.year), best.tone, w.yearName(worst.year), worst.tone)
        : ''),
  ].join('');
}

/** What a period does to this chart, for a build without the personal reading. `said`: about the periods before it. */
export function sayMeet(chart: Chart, x: Decade, d: Direct, said: string[]) {
  const [first, second] = speakers(judgeDecade(chart, x));
  const [one, two] = [first, second].map(
    ({ theme, sign }) => d.own.meet[theme]![chart.shares[theme]! < 15 ? 'few' : 'many'][sign],
  ) as [string, string];
  if (!said.includes(one)) return one;
  const more =
    second.sign === 'flat' || [first.sign, second.sign].sort().join() === 'bad,good' || said.includes(two)
      ? d.own.again[first.sign]
      : two;
  return said.includes(more) ? null : more;
}
/** Whether the running period brings money that helps. */
export const paysNow = (chart: Chart, x: Decade) => {
  const { stem, branch } = judgeDecade(chart, x);
  return [stem, branch].some((s) => s.theme === wealth && s.sign === 'good');
};
