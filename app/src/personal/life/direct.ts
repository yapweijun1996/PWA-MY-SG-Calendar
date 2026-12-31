// Puts the verdicts of luck.ts into sentences. The page, the cards and the agent tools share these results.
import { hidden } from '../baziStrengthRules';
import { direct as zh, type Direct } from './direct.zh';
import { ageIn, type Chart, type Decade } from './facts';
import {
  focusYear,
  judgeDecade,
  judgeYear,
  lastDirect,
  lifeRun,
  loveYears,
  mayFollow,
  old,
  pastYears,
  themeValues,
  yearsOf,
  type AreaId,
  type LoveSign,
  type Side,
  type Sign,
  type YearLuck,
} from './luck';
import { personOf } from './circle';
import { decadeAt, god, readSelf } from './reading';
import { paysNow, sayJob, sayMeet, sayMoney, sayTurn, yearRuns } from './own';
import { plainFirst, type Words } from './words.zh';

export { sayMeet, yearRuns };

/** The wording speaks of jobs, money and partners, so it is for adult years only. Every page and tool asks here. */
const adult = 18;
export const directFor = (w: Words, chart: Chart, year: number): Direct | null => {
  const age = year - chart.born.year;
  return w.lang === 'zh-Hans' && age >= adult && age < old ? zh : null;
};
/** The direct first page, for a reader who is an adult today. Years ahead may already use this wording. */
export const directPage = (w: Words, chart: Chart, now: Date): Direct | null =>
  ageIn(chart, now) >= adult ? directFor(w, chart, focusYear(now)) : null;
/**
 * One period reads the same on every page. An adult reader gets this wording for each period that touches the adult
 * years; a child gets it only for the periods that start in them.
 */
export const directDecade = (w: Words, chart: Chart, d: Decade, now: Date): Direct | null => {
  const from = d.start.getUTCFullYear() - chart.born.year;
  const grown = ageIn(chart, now) >= adult;
  // The first page also shows the next period, which can start after the last age of this wording.
  const last = directPage(w, chart, now) ? old + 10 : old;
  return w.lang === 'zh-Hans' &&
    (grown ? d.end.getUTCFullYear() - chart.born.year : from) >= adult &&
    from < last
    ? zh
    : null;
};

const elementOf = (stem: number) => Math.floor(stem / 2);
const signTone = { smooth: 'good', mixed: 'flat', heavy: 'bad' } as const;

const leading = (j: { stem: Side; branch: Side }) =>
  Math.abs(j.branch.value) > Math.abs(j.stem.value)
    ? ([j.branch, j.stem] as const)
    : ([j.stem, j.branch] as const);
/** The stronger side leads. The other follows when it adds something. */
function both(j: { stem: Side; branch: Side }, d: Direct, beside?: { stem: Side; branch: Side }) {
  const [a, b] = leading(j);
  const known = beside && leading(beside)[0];
  // Next to a period that opens with the same words, only the other half is news.
  if (known && known.god === a.god && known.sign === a.sign && b.god !== a.god && b.sign !== 'flat') {
    const [title, text] = d.gods[b.god]![b.sign];
    return { title, text };
  }
  const [title, text] = d.gods[a.god]![a.sign];
  if (a.god === b.god || b.sign === 'flat') return { title, text };
  const [also, more] = d.gods[b.god]![b.sign];
  const but = a.sign !== b.sign && a.sign !== 'flat';
  return { title: d.title(title, also, but), text: `${text}${but ? d.but : ''}${more}` };
}
/** The words of a whole year: the stem for the first half, the branch for the second. */
function byHalves(y: YearLuck, d: Direct) {
  const first = d.gods[y.stem.god]![y.stem.sign][1];
  if (y.stem.god === y.branch.god && y.stem.sign === y.branch.sign) return first;
  // The branch has its own words, so that two years with the same god do not repeat each other.
  const { god, sign } = y.branch;
  return d.halfYear(first, sign === 'flat' ? d.gods[god]!.flat[1] : d.later[god]![sign]);
}
/** Relationship words by the sign that makes the year, so that two years of one kind differ. */
function sayLoveYear(y: YearLuck, d: Direct): [string, string] {
  const { kind, signs } = y.love;
  const has = (s: LoveSign) => signs.includes(s);
  if (kind === 'settle') {
    if (has('join') && y.seats.some((s) => s.kind === 'clash')) return d.loveBy.showdown;
    return has('join') ? d.loveBy.join : has('trio') ? d.loveBy.trio : d.love.settle;
  }
  if (kind === 'some')
    for (const s of ['star', 'joy', 'blossom', 'starInside'] as const) if (has(s)) return d.loveBy[s];
  return kind === 'quiet' ? d.quietLove[y.stem.god]! : d.love[kind];
}
type Judged = { stem: Side; branch: Side; against: { stem: number; god: number } | null };
function whyChars(w: Words, d: Direct, p: { stem: number; branch: number }, j: Judged) {
  const char = (name: string, s: Side) =>
    d.why.char(name, w.elements[elementOf(s.stem)]!, w.gods[s.god]!, s.sign);
  const inner = j.branch.stem === hidden[p.branch]![0]!;
  return (
    d.why.brings(j.stem.god, j.stem.sign, j.branch.god, j.branch.sign) +
    char(w.stem(p.stem), j.stem) +
    (inner ? '' : d.why.inside(w.branch(p.branch), w.stem(j.branch.stem))) +
    char(inner ? w.branch(p.branch) : w.stem(j.branch.stem), j.branch) +
    (j.against ? d.why.against(w.branch(p.branch), w.stem(j.against.stem), w.gods[j.against.god]!) : '')
  );
}
/** `brief` leaves the plain sentence to a card that has already said it, and keeps the figures for experts. */
export function whyLevel(chart: Chart, w: Words, d: Direct, brief = false) {
  const name = (t: number) => w.elements[(elementOf(chart.me) + t) % 5]!;
  const burden = themeValues(chart).flatMap((v, t) => (v <= -0.5 ? [name(t)] : []));
  const level = d.why.level(w.levels[chart.level], chart.side, w.list(chart.help.map(name)), w.list(burden));
  if (brief) return level.slice(level.indexOf('⟦'));
  return level + (mayFollow(chart) ? d.why.follow : chart.sure ? '' : d.why.unsure);
}

function sayArea(y: YearLuck, id: AreaId, d: Direct): [string, string] {
  if (id === 'work' && y.work.moves) return d.moves[y.work.sign];
  const { side, sign } = y[id];
  if (sign === 'flat') return d.mixed[id][side.god]!;
  return d[id][side.god]![sign];
}

/** The reason for a question about the past names only the link that the question is about. */
const whyPast = (said: SaidYear, ask: ReturnType<typeof pastYears>[number]['ask']) =>
  ask === 'clash'
    ? said.whySeat('clash', 2)
    : ask === 'moved'
      ? said.whySeat('clash', 1)
      : ask === 'join'
        ? said.whySeat('combine', 2)
        : said.whyWork;

const monthName = (w: Words, date: Date) =>
  new Intl.DateTimeFormat(w.lang, { year: 'numeric', month: 'short', timeZone: 'UTC' }).format(date);
export function sayYear(chart: Chart, y: YearLuck, w: Words, d: Direct) {
  const said = both(y, d);
  const seats = y.seats.map((s) => d.seats[s.kind][s.seat]!).filter(Boolean);
  const month = y.starts ? monthName(w, y.starts.start) : '';
  const turn = !y.starts
    ? ''
    : d.turn(
        month,
        y.halves && y.halves[0] !== y.halves[1] ? [d.tones[y.halves[0]!], d.tones[y.halves[1]!]] : null,
        y.begins ? null : sayDecade(chart, y.starts, w, d).title,
      );
  // The year inside a period of the same pair would only repeat the words of the period.
  const lead = leading(y)[0];
  const again = y.twice && lead.sign !== 'flat' ? d.twice.gods[lead.god]![lead.sign] : null;
  const area = (id: 'work' | 'money' | 'love', [verdict, text]: readonly [string, string]) => ({
    id,
    name: d.areas[id],
    verdict,
    text,
  });
  const areas = [
    area('work', sayArea(y, 'work', d)),
    area('money', sayArea(y, 'money', d)),
    area('love', sayLoveYear(y, d)),
  ];
  const link = (s: YearLuck['seats'][number]) =>
    d.why[s.kind](w.branch(y.pair.branch), w.branch(chart.pillars[s.seat]!.branch), w.places[s.seat]!);
  const clashes = y.seats.filter((s) => s.kind === 'clash').map(link);
  const base = w.yearWhy(y.year, w.pair(y.pair.stem, y.pair.branch)) + whyChars(w, d, y.pair, y);
  const brings = d.why.brings(y.stem.god, y.stem.sign, y.branch.god, y.branch.sign);
  const love =
    (y.love.signs.length ? d.why.love(y.love.signs.map((s) => d.signs[s]).join('，')) : '') +
    (y.love.strained ? d.why.strained : '');
  // A hidden stem that decides work or money, but that the lines above have not named.
  const also = (['work', 'money'] as const)
    .filter(
      (id) =>
        y[id].sign !== 'flat' &&
        ![y.stem.stem, y.branch.stem].includes(y[id].side.stem) &&
        !(id === 'work' && y.work.moves),
    )
    .map((id) =>
      d.why.also(w.branch(y.pair.branch), w.stem(y[id].side.stem), w.gods[y[id].side.god]!, d.areas[id]),
    );
  const period = [
    y.before && y.starts
      ? d.why.periods(month, w.pair(y.before.stem, y.before.branch), w.pair(y.starts.stem, y.starts.branch))
      : y.decade
        ? d.why.period(w.pair(y.decade.stem, y.decade.branch))
        : '',
    y.twice ? d.twice.why : '',
    ...y.completes.map((t) => d.why.trine(w.elements[(elementOf(chart.me) + t) % 5]!, t)),
  ].join('');
  // The period has already said what the same pair brings.
  const whole = (y.twice ? base.replace(brings, '') : base) + clashes.join('') + also.join('') + period;
  return {
    id: `year-${y.year}`,
    year: y.year,
    when: w.yearName(y.year),
    tone: y.tone,
    tag: d.tones[y.tone],
    title: again ? again[0] : said.title,
    text: [
      // A change of period already splits the year at its own month.
      again ? again[1] : y.before ? said.text : byHalves(y, d),
      ...seats,
      turn,
    ].join(''),
    /** The first advice of the year, for places that show no areas. */
    tip: areas[0]!.text,
    areas,
    /** Without the signs of love, for a question about work. */
    whyWork: plainFirst(
      d.why.work(y.work.side.god, y.work.sign) +
        base.replace(brings, '') +
        clashes.join('') +
        also.join('') +
        period.replace(d.twice.why, ''),
    ),
    whySeat: (kind: 'clash' | 'combine', seat: number) =>
      plainFirst(
        base +
          y.seats
            .filter((s) => s.kind === kind && s.seat === seat)
            .map(link)
            .join('') +
          period,
      ),
    why: plainFirst(whole + love + w.liChun),
    /** For a reader under 18. */
    whyYoung: plainFirst(whole + w.liChun),
  };
}
export type SaidYear = ReturnType<typeof sayYear>;
export const yearOf = (chart: Chart, year: number, w: Words, d: Direct) =>
  sayYear(chart, judgeYear(chart, year), w, d);

export function sayDecade(
  chart: Chart,
  x: Decade,
  w: Words,
  d: Direct,
  { beside, brief }: { beside?: Decade | undefined; brief?: boolean } = {},
) {
  const j = judgeDecade(chart, x);
  return {
    id: `decade-${x.start.getUTCFullYear()}`,
    tone: j.tone,
    tag: d.tones[j.tone],
    ...both(j, d, beside && judgeDecade(chart, beside)),
    tip: d.decadeTip[j.branch.god]!,
    why: plainFirst(
      w.decadeWhy(w.pair(x.stem, x.branch)) +
        whyChars(w, d, x, j) +
        (j.trine === null ? '' : d.why.trine(w.elements[(elementOf(chart.me) + j.trine) % 5]!, j.trine)) +
        whyLevel(chart, w, d, brief),
    ),
  };
}

/** What a period brings, in one plain sentence. */
export function bringsDecade(chart: Chart, x: Decade, d: Direct) {
  const { stem, branch } = judgeDecade(chart, x);
  return d.why
    .brings(stem.god, stem.sign, branch.god, branch.sign)
    .replace('这段时间，', '')
    .replace('这段时间', '');
}

export const views = ['all', 'work', 'money', 'love'] as const;
export type View = (typeof views)[number];
/** The verdict of one year for the whole or for one part of life. */
export const viewSign = (y: YearLuck, view: View): Sign =>
  view === 'all'
    ? signTone[y.tone]
    : view === 'love'
      ? y.love.kind === 'clash'
        ? 'bad'
        : y.love.kind === 'quiet' || y.love.kind === 'some' || y.love.kind === 'strain'
          ? 'flat'
          : 'good'
      : y[view].sign;
/** Ten years for one view: a sign for each, and one sentence that names the best and the hardest. */
export function sayRun(years: YearLuck[], view: View, w: Words, d: Direct) {
  const signs = years.map((y) => ({ year: y.year, sign: viewSign(y, view) }));
  const named = (sign: Sign) => signs.filter((y) => y.sign === sign).map((y) => y.year);
  const [good, bad, none] = d.ui.run[view];
  const parts = (
    [
      [good, named('good')],
      [bad, named('bad')],
    ] as const
  ).flatMap(([lead, list]) => (list.length ? [`${lead}${yearRuns(list, w)}。`] : []));
  // Some charm is no recommendation, but a single reader still wants to know the year.
  const some = view === 'love' ? years.filter((y) => y.love.kind === 'some').map((y) => y.year) : [];
  if (some.length) parts.push(d.ui.someLove(yearRuns(some, w)));
  // Without any marked year, name the relatively best and hardest, unless they are nearly equal.
  const value = (y: YearLuck) => (view === 'work' || view === 'money' ? y[view].value : y.score);
  const order = [...years].sort((a, b) => value(b) - value(a) || a.year - b.year);
  const [high, low] = [order[0]!, order.at(-1)!];
  const slight =
    view !== 'love' && value(high) - value(low) >= 0.1
      ? d.ui.slight(w.yearName(high.year), w.yearName(low.year))
      : '';
  return {
    text: parts.join('') || none + slight,
    years: signs.map((y) => ({ ...y, tag: d.ui.tenTags[view][y.sign] })),
  };
}

/** The answer about relationship years. Meeting someone and settling down are two questions. */
export function sayLove(chart: Chart, from: number, to: number, w: Words, d: Direct) {
  const { meet, settle, all } = loveYears(chart, from, to);
  const [one, two] = [yearRuns(meet, w), yearRuns(settle, w)];
  const parts = (
    one === two ? [one && d.ask.either(one)] : [one && d.ask.single(one), two && d.ask.paired(two)]
  ).filter(Boolean);
  return {
    years: all,
    settle,
    title: parts.length ? `${parts.join('；')}。` : d.ask.loveNone,
    text:
      all.map((y) => `${w.yearName(y)}：${sayLoveYear(judgeYear(chart, y), d)[0]}。`).join('') +
        (meet.length ? d.ask.singleNote : '') +
        (settle.length ? d.ask.pairedNote : '') || d.ask.loveNoneNote,
    why: plainFirst(
      all
        .map((y) => judgeYear(chart, y))
        .map((y) => `${w.yearName(y.year)}：${y.love.signs.map((s) => d.signs[s]).join('，')}。`)
        .join('') || whyLevel(chart, w, d),
    ),
  };
}

const wealth = 2;
/** Will I get rich: the strength of the chart against the weight of wealth in it. */
function richKind(chart: Chart) {
  const { level, shares } = chart;
  const share = shares[wealth]!;
  if (level === 'even') return 'enough';
  if (level === 'strong') return share >= 15 ? 'big' : 'seek';
  return share >= 25 ? 'flow' : share >= 10 ? 'small' : 'skill';
}
export function sayLife(chart: Chart, now: Date, w: Words, d: Direct, ten: YearLuck[]) {
  const run = lifeRun(chart);
  if (!run) return null;
  const { best, hardest, shape } = run;
  const t = d.life;
  // Nobody wants to hear only about old age: name the first good year on the way there.
  const soon = ten.find((y) => y.tone === 'smooth')?.year;
  const early =
    shape === 'late' && soon && best.start.getUTCFullYear() > soon ? t.soon(w.yearName(soon)) : '';
  const at = (x: Decade) => (now >= x.end ? 'past' : now >= x.start ? 'now' : 'next');
  const when = at(hardest);
  return {
    id: 'life',
    title:
      shape === 'peak' && at(best) !== 'next'
        ? at(best) === 'now'
          ? t.peakNow
          : t.peakPast
        : t.title[shape],
    text:
      t.text[shape] +
      (shape === 'level' || shape === 'easy' || shape === 'hard'
        ? ''
        : t.best(best.age, best.age + 9, run.bestTone === 'smooth', at(best)) +
          (run.hardestTone === 'heavy'
            ? t.hardest(hardest.age, hardest.age + 9, when)
            : t.weaker(hardest.age, hardest.age + 9))) +
      early,
    why: plainFirst(
      t.why(w.pair(best.stem, best.branch), w.pair(hardest.stem, hardest.branch)) +
        whyLevel(chart, w, d, true),
    ),
  };
}

/** The first page: now, the coming year, the next turn, the questions people come with, ten years, and a check of the past. */
export function composeFront(chart: Chart, w: Words, d: Direct, now: Date, focus: number) {
  const last = lastDirect(chart, focus);
  const ten = yearsOf(chart, focus, last);
  const at = decadeAt(chart, now);
  const current = chart.decades[at];
  const next = chart.decades[at + 1];
  const year = ten[0]!;
  const said = sayYear(chart, year, w, d);
  const love = sayLove(chart, focus, last, w, d);
  // Who the reader is, where a build has the personal reading. The years stay with luck.ts.
  const own = personOf(chart, w, now);
  const say = ({ title, text }: { title: string; text: string }) => ({ title, text });
  const self = readSelf(chart);
  const style = self.workStyle;
  const rich = richKind(chart);
  const values = themeValues(chart);
  // The heaviest burden, and among equals the one that weighs most in the chart.
  const watch = [0, 1, 2, 3, 4].reduce((a, b) =>
    values[b]! < values[a]! || (values[b] === values[a] && chart.shares[b]! > chart.shares[a]!) ? b : a,
  );
  const home = chart.pillars[2]!.branch;
  const mate = hidden[home]![0]!;
  const linked =
    self.love.seat < 0 ? '其他几柱' : `你盘里的「${w.branch(chart.pillars[self.love.seat]!.branch)}」`;
  const partners = ten
    .filter((y) => y.tone !== 'heavy' && [y.stem, y.branch].some((s) => s.theme === 0 && s.sign === 'good'))
    .slice(0, 2)
    .map((y) => y.year);
  const month = chart.pillars[1]!.stem;
  const manner = god(chart.me, month);
  return {
    now: current ? { ...sayDecade(chart, current, w, d), decade: current } : null,
    year: said,
    /** The sentences that only the ready questions use. The reasons stay on the deep page. */
    own: own && { pair: say(own.pair), single: say(own.single), money: say(own.money) },
    turn: next
      ? {
          ...sayDecade(chart, next, w, d, { brief: true }),
          text: sayTurn(chart, current ?? null, next, chart.born.year + old - 1, w, d),
          decade: next,
        }
      : null,
    temper: {
      id: 'temper',
      text: own ? `${own.core.title}。${own.core.text}` : d.temper[manner]!,
      why: plainFirst(own?.core.why ?? d.temperWhy(w.stem(month), w.gods[manner]!)),
    },
    ten: views.map((view) => ({ view, ...sayRun(ten, view, w, d) })),
    life: sayLife(chart, now, w, d, ten),
    asks: [
      {
        id: 'rich',
        q: d.ask.rich,
        a: d.ask.richTitle[rich === 'seek' && current && paysNow(chart, current) ? 'seekNow' : rich],
        text: sayMoney(chart, self, rich, ten, w, d, !own),
        why:
          d.ask.richWhy(
            w.elements[(elementOf(chart.me) + wealth) % 5]!,
            chart.shares[wealth]!,
            w.levels[chart.level],
          ) +
          (rich === 'flow' ? d.ask.richFlow : '') +
          (mayFollow(chart) ? d.why.follow : ''),
      },
      { id: 'love', q: d.ask.love, a: love.title, text: love.text, why: love.why },
      own
        ? {
            id: 'mate',
            q: d.ask.match,
            a: own.match.title,
            text: own.match.text,
            why: plainFirst(own.match.why),
          }
        : {
            id: 'mate',
            q: d.ask.mate,
            a: d.ask.mates[self.inner]!,
            text: d.ask.mateHow[self.love.kind] + d.ask.mateNote,
            why: d.ask.mateWhy(
              w.branch(home),
              w.stem(mate),
              w.gods[self.inner]!,
              linked + w.linkWords[self.love.kind],
            ),
          },
      {
        id: 'job',
        q: d.ask.job(focus),
        a:
          year.work.sign === 'bad' && year.work.moves
            ? d.ask.jobMove
            : { good: d.ask.jobYes, flat: d.ask.jobMaybe, bad: d.ask.jobNo }[year.work.sign],
        text: sayJob(self, ten, w, d, !own),
        why: said.whyWork,
      },
      {
        id: 'boss',
        q: d.ask.boss,
        a: d.ask[style],
        text: d.ask.bossText[style] + (partners.length ? d.ask.partner(yearRuns(partners, w)) : ''),
        why: d.ask.bossWhy(chart.shares[3]! + chart.shares[4]!, chart.shares[1]! + chart.shares[2]!),
      },
      {
        id: 'people',
        q: d.ask.people,
        a: d.ask.peopleTitle(w.list(self.nobles.map((b) => w.animals[b]!))),
        text: d.ask.helper[chart.help[0]!]! + (values[watch]! < 0 ? d.ask.watch[watch]! : ''),
        why: d.ask.peopleWhy(
          w.stem(chart.me),
          w.list(self.nobles.map((b) => w.branch(b))),
          values[watch]! < 0 ? w.themes[watch]! : null,
        ),
      },
    ].map((a) => ({ ...a, why: plainFirst(a.why) })),
    past: pastYears(chart, now).map((y) => ({
      id: `past-${y.year}-${y.ask}`,
      year: y.year,
      when: w.yearName(y.year),
      q: d.past[y.ask],
      why: `${w.yearName(y.year)}：${whyPast(sayYear(chart, y, w, d), y.ask)}`,
    })),
  };
}

/** The answers of the first page for the built-in AI and outside agents, so that they never contradict the page. */
export function pageAnswers(chart: Chart, w: Words, now: Date) {
  const d = directPage(w, chart, now);
  if (!d) return null;
  const f = composeFront(chart, w, d, now, focusYear(now));
  const said = (when: string, p: { tag: string; title: string; text: string } | null) =>
    p && { when, verdict: `${p.tag}，${p.title}`, text: p.text };
  return {
    now: said(d.ui.now(ageIn(chart, now)), f.now),
    comingYear: {
      ...said(f.year.when, f.year),
      areas: f.year.areas.map(({ name, verdict, text }) => ({ name, verdict, text })),
    },
    nextTurn: f.turn && said(d.ui.then(monthName(w, f.turn.decade.start)), f.turn),
    questions: f.asks.map(({ q, a, text, why }) => ({ question: q, answer: a, text, why })),
    tenYears: f.ten.map(({ text }, i) => ({ about: d.ui.tenViews[i]!, text })),
    wholeLife: f.life && { verdict: f.life.title, text: f.life.text },
    temper: f.temper.text,
    ...(f.own && {
      withPartner: `${f.own.pair.title}。${f.own.pair.text}`,
      single: `${f.own.single.title}。${f.own.single.text}`,
      moneyHabits: `${f.own.money.title}。${f.own.money.text}`,
    }),
  };
}
