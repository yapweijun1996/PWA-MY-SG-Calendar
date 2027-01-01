// Puts the verdicts of luck.ts into sentences. The page, the cards and the agent tools share these results.
import { hidden } from '../baziStrengthRules';
import { direct as zh, outsideWork, preview, type Direct } from './direct.zh';
import { ageIn, type Chart, type Decade, type Reader } from './facts';
import {
  focusYear,
  judgeDecade,
  judgeYear,
  lastDirect,
  lifeRun,
  loveYears,
  pastYears,
  speakers,
  themeValues,
  yearsOf,
  type LoveSign,
  type Side,
  type Sign,
  type YearLuck,
} from './luck';
import {
  adult,
  adultTopics,
  firstTopics,
  previewEnd,
  isMinor,
  readerFor,
  stageOf,
  workReader,
  unpaid,
} from './stage';
import { circleFor, personOf, youngOf, type Person } from './circle';
import { decadeAt, god, readSelf } from './reading';
import { paysNow, sayJob, sayLeft, sayMeet, sayMoney, sayTurn, yearRuns } from './own';
import { byJob, forSituation, workText, workCard } from './situation.zh';
import { plainOnly, type Words } from './words.zh';
import { scenes, told } from './scenes.zh';

export { sayMeet, yearRuns };

/** The wording speaks of jobs, money and partners, so it is for adult years only. Every page and tool asks here. */
export const directFor = (w: Words, chart: Chart, year: number, now?: Date): Direct | null => {
  const age = year - chart.born.year;
  if (w.lang !== 'zh-Hans' || age < adult) return null;
  if (now && isMinor(chart, now)) return age < previewEnd ? preview : null;
  return zh;
};
/** The direct first page, for a reader who is an adult today. Years ahead may already use this wording. */
export const directPage = (w: Words, chart: Chart, now: Date): Direct | null =>
  !isMinor(chart, now) ? directFor(w, chart, focusYear(now)) : null;
/**
 * One period reads the same on every page. An adult reader gets this wording for each period that touches the adult
 * years; a child gets it only for the periods that start in them.
 */
export const directDecade = (w: Words, chart: Chart, d: Decade, now: Date): Direct | null => {
  if (isMinor(chart, now)) return directFor(w, chart, d.start.getUTCFullYear(), now);
  return directFor(w, chart, d.end.getUTCFullYear());
};

const elementOf = (stem: number) => Math.floor(stem / 2);
const signTone = { smooth: 'good', mixed: 'flat', heavy: 'bad' } as const;

export const schoolThemes = ['同伴', '表达', '分配', '规矩', '学习'];
export function schoolTime(chart: Chart, w: Words, now: Date, period: number | Decade) {
  const read = circleFor(w)?.youngTime;
  if (!read || !isMinor(chart, now)) return null;
  const annual = typeof period === 'number';
  const age = annual ? period - chart.born.year : period.age;
  if (age >= adult) return null;
  const verdict = annual ? judgeYear(chart, period) : judgeDecade(chart, period);
  const theme = speakers(verdict)[0].theme;
  const sign = signTone[verdict.tone];
  const seed = chart.pillars.reduce((n, p) => n * 31 + p.stem * 12 + p.branch, 0);
  const draw = seed + (annual ? period : chart.decades.indexOf(period));
  // Before the third birthday, this year's scene still needs the infant wording.
  const today = ageIn(chart, now);
  const result = read({
    age: period === now.getFullYear() && today < 3 ? today : age,
    teen: stageOf(chart, now) === 'teen',
    scope: annual ? 'year' : 'decade',
    theme,
    sign,
    draw,
  });
  const tag = zh.tones[verdict.tone];
  const when = annual ? w.yearName(period) : monthYear(w, period.start) + '起的十年';
  return {
    ...result,
    tag,
    why: `${when}，把这段时间跟孩子出生的年、月、日、时合起来看，重点在「${schoolThemes[theme]}」，整体是「${tag}」。`,
  };
}

type Halves = Parameters<typeof speakers>[0];
/** The side that agrees with the verdict leads. The other follows when it adds something. */
function both(
  j: Halves,
  d: Direct,
  beside?: Halves,
  scene?: (side: Side) => string,
): { title: string; text: string; pieces: Piece[] } {
  const [a, b] = speakers(j);
  const known = beside && speakers(beside)[0];
  // Next to a period that opens with the same words, only the other half is news.
  if (known && known.god === a.god && known.sign === a.sign && b.god !== a.god && b.sign !== 'flat') {
    const [title, text] = d.gods[b.god]![b.sign];
    const only = scene?.(b) ?? text;
    return { title, text: only, pieces: [{ side: b, text: only }] };
  }
  const [title, body] = d.gods[a.god]![a.sign];
  const text = scene?.(a) ?? body;
  const pieces: Piece[] = [{ side: a, text }];
  if (a.god === b.god || b.sign === 'flat') return { title, text, pieces };
  const [also, more] = d.gods[b.god]![b.sign];
  const but = a.sign !== b.sign && a.sign !== 'flat';
  const second = { side: b, text: scene?.(b) ?? more, ...(but && { but: d.but }) };
  return {
    title: d.title(title, also, but),
    text: `${text}${but ? d.but : ''}${second.text}`,
    pieces: [...pieces, second],
  };
}
const alike = (a: Side, b: Side) => a.god === b.god && a.sign === b.sign;
type Half = '上半年' | '下半年';
/** `but` joins a piece to the one before it. */
type Piece = { side: Side; text: string; half?: Half; but?: string };
/** The words of a whole year: the stem for the first half, the branch for the second. */
function byHalves({ stem, branch }: YearLuck, d: Direct, scene?: ReturnType<typeof scenes>): Piece[] {
  const first = scene?.year(stem) ?? d.gods[stem.god]![stem.sign][1];
  if (alike(stem, branch)) return [{ side: stem, text: first }];
  // The branch has its own words, so that two years with the same god do not repeat each other.
  const { god, sign } = branch;
  const second = scene?.year(branch, true) ?? (sign === 'flat' ? d.gods[god]!.flat[1] : d.later[god]![sign]);
  return [
    { side: stem, text: first, half: '上半年' },
    { side: branch, text: second, half: '下半年' },
  ];
}
/** The line about work or money that tells the same story as this part of the year, if there is one. */
function toldBy({ side }: Piece, y: YearLuck) {
  const id = told[side.god]![side.sign];
  return id && y[id].side.god === side.god && y[id].sign === side.sign && !(id === 'work' && y.work.moves)
    ? id
    : null;
}
/** Relationship words by the sign that makes the year, so that two years of one kind differ. */
function loveWords(chart: Chart, y: YearLuck, d: Direct) {
  const { kind, signs } = y.love;
  const has = (s: LoveSign) => signs.includes(s);
  if (kind === 'settle') {
    if (has('join') && y.seats.some((s) => s.kind === 'clash')) return d.loveBy.showdown;
    return has('join')
      ? d.loveBy.join
      : has('trio') && chart.level !== 'follow'
        ? d.loveBy.trio
        : d.love.settle;
  }
  if (kind === 'some')
    for (const s of ['star', 'phoenix', 'joy', 'blossom', 'starInside'] as const)
      if (has(s)) return d.loveBy[s];
  if (chart.level === 'follow' && (kind === 'quiet' || kind === 'some') && y.stem.god === 2)
    return d.followQuiet;
  return kind === 'quiet' || kind === 'some' ? d.quietLove[y.stem.god]! : d.love[kind];
}
/** What decides the verdict of a year about love. */
const whyLove = ({ love }: YearLuck, d: Direct) => {
  // One sign of the same kind is enough in a reason.
  const has = (s: LoveSign) => love.signs.includes(s);
  const signs = love.signs
    .filter((s) => s !== 'starInside' || !(has('star') || has('bond')))
    .map((s) => d.signs[s])
    .join('，')
    .replace('，是传统说的桃花年', has('phoenix') || has('joy') ? '，也是桃花年' : '$&');
  return love.kind === 'clash' ? d.why.loveClash : love.kind === 'strain' ? d.why.strained(signs) : signs;
};
/** Only the half that is for this reader; both before the reader says which. */
function sayLoveYear(chart: Chart, y: YearLuck, d: Direct, { love }: Reader): [string, string] {
  const [title, single, pair, pairTitle = title] = loveWords(chart, y, d);
  return love === null
    ? [title, `单身的，${single}有对象的，${pair}`]
    : love
      ? [pairTitle, pair]
      : [title, single];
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
/** `brief` leaves the plain sentence to a card that has already said it. */
export function whyLevel(chart: Chart, w: Words, d: Direct, brief = false) {
  const name = (t: number) => w.elements[(elementOf(chart.me) + t) % 5]!;
  const burden = themeValues(chart).flatMap((v, t) => (v <= -0.5 ? [name(t)] : []));
  const level = d.why.level(
    chart.level,
    chart.side,
    chart.firm,
    w.list(chart.help.map(name)),
    w.list(burden),
  );
  if (brief) return level.slice(level.indexOf('⟦'));
  return (
    level +
    (chart.sure || chart.level === 'follow'
      ? ''
      : !chart.hourKnown && chart.side <= 20
        ? d.why.unknownHour
        : d.why.unsure)
  );
}

function sayWork({ work: { side, sign, moves } }: YearLuck, d: Direct, who: Reader & { elder?: boolean }) {
  const s = d.situation;
  return workText(
    moves ? s.moves[sign] : sign === 'flat' ? s.mixed[side.god]! : s.work[side.god]![sign],
    workReader(who),
  );
}
const sayMoneyYear = ({ money: { side, sign } }: YearLuck, d: Direct) =>
  sign === 'flat' ? d.mixedMoney[side.god]! : d.money[side.god]![sign];
/** The line of an area after the half of the year that it speaks about. */
export const areaText = ({ half, text }: { half?: string; text: string }) => (half ? `${half}：` : '') + text;
/** What a part of life is called for this reader. */
export const areaName = (id: 'work' | 'money' | 'love', d: Direct, who: Reader) =>
  id === 'work' ? byJob(d.situation.workName, who) : d.areas[id];

/** The signs of each god that its advice was written for. */
const advised: readonly (readonly Sign[])[] = [
  ['good'],
  ['bad'],
  ['good'],
  ['good'],
  ['good', 'flat', 'bad'],
  ['good', 'flat', 'bad'],
  ['bad'],
  ['good', 'bad'],
  ['good'],
  ['good'],
];
/** Advice about something that the title names. Without one that fits there is none. */
function adviceFor(j: Halves, d: Direct, scene: ReturnType<typeof scenes> | undefined) {
  const [a, b] = speakers(j);
  const named = b.sign === 'flat' ? [a] : [a, b];
  if (scene && named.some((s) => s.god === 8 && s.sign === 'bad')) return d.unclear[scene.slot]!;
  const side = named.find((s) => advised[s.god]!.includes(s.sign));
  return side ? (scene?.tip(side.god) ?? d.decadeTip[side.god]!) : '';
}

/** The reason for a question about the past names only the link that the question is about. */
const whyPast = (said: SaidYear, ask: ReturnType<typeof pastYears>[number]['ask']) =>
  ask === 'clash'
    ? said.whySeat('clash', 2)
    : ask === 'moved'
      ? said.whySeat('clash', 1)
      : ask === 'join'
        ? said.whySeat('combine', 2)
        : said.whyTone;

const months = new Map<string, Intl.DateTimeFormat>();
export function monthYear(w: Words, date: Date) {
  let format = months.get(w.lang);
  if (!format) {
    format = new Intl.DateTimeFormat(w.lang, { year: 'numeric', month: 'short', timeZone: 'UTC' });
    months.set(w.lang, format);
  }
  return format.format(date);
}
const forReader = (d: Direct, who?: Reader) => (d === zh && who && unpaid(who) ? outsideWork : d);

export function sayYear(chart: Chart, y: YearLuck, w: Words, d: Direct, who: Reader, beside?: Decade) {
  d = forReader(d, who);
  const scene = d === preview ? undefined : scenes(chart, who);
  const said = both(y, d, undefined, scene?.year);
  const seats = y.seats.map((s) => d.seats[s.kind][s.seat]!).filter(Boolean);
  const month = y.starts ? monthYear(w, y.starts.start) : '';
  const changes: [string, string] | null =
    y.halves && y.halves[0] !== y.halves[1] ? [d.tones[y.halves[0]!], d.tones[y.halves[1]!]] : null;
  const turn = !y.starts
    ? ''
    : d.turn(month, changes, y.begins ? null : sayDecade(chart, y.starts, w, d).title);
  // Two different pillars can have the same speakers. Only a new side is news.
  const [lead, other] = speakers(y);
  const next = beside && chart.decades[chart.decades.indexOf(beside) + 1];
  // A February switch gives the new period the whole solar year, even though
  // the previous period still appears beside it on the December page.
  const periodSides =
    beside &&
    (beside === y.decade || beside === y.before || beside === y.starts || (next && y.starts === next))
      ? speakers(judgeDecade(chart, beside))
      : [];
  const known = ({ god, sign }: Side) => periodSides.some((s) => s.god === god && s.sign === sign);
  const overlap = known(lead) || known(other);
  const fresh = known(lead) ? other : lead;
  const echoesNext = next && said.title === both(judgeDecade(chart, next), d).title;
  // A new burden alone must not be the headline of a smooth year, or vice versa.
  const change =
    overlap && !known(fresh) && fresh.sign !== 'flat' && (fresh.sign === lead.sign || y.tone === 'mixed');
  const highlight = lead.sign === 'flat' ? d.peak : d.twice.gods[lead.god]![lead.sign];
  const news =
    y.twice && (d !== preview || lead.sign !== 'flat')
      ? highlight
      : change
        ? d.gods[fresh.god]![fresh.sign]
        : overlap
          ? highlight
          : null;
  // A change of period already splits the year at its own month.
  const pieces: Piece[] = news
    ? [
        {
          side: change && !y.twice ? fresh : lead,
          text: scene?.year(change && !y.twice ? fresh : lead) ?? news[1],
        },
      ]
    : y.before
      ? said.pieces
      : byHalves(y, d, scene);
  const write = (list: Piece[]) =>
    list.map(({ half, but, text }, i) => (half ? half + '：' : '') + ((i && but) || '') + text).join('');
  // Without scenes the two lines have other words, so nothing is left out.
  const owners = pieces.map((x) => (scene ? toldBy(x, y) : null));
  const area = (id: 'work' | 'money' | 'love', [verdict, text]: readonly [string, string]) => {
    const half = pieces[owners.indexOf(id as 'work')]?.half;
    return { id, name: areaName(id, d, who), ...(half && { half }), verdict, text };
  };
  const [money, moneyText] = sayMoneyYear(y, d);
  const [loveTitle, loveText] = sayLoveYear(chart, y, d, who);
  const [pairTitle] = sayLoveYear(chart, y, d, { ...who, love: 1 });
  const [workTitle, workText] = sayWork(y, d, who);
  const areas = [
    area('work', [workTitle, scene?.job(y.work) ?? workText]),
    area('money', [money, scene?.cash(y.money) ?? moneyText]),
    area('love', [
      who.love === null && pairTitle !== loveTitle ? d.bothLove(loveTitle, pairTitle) : loveTitle,
      // These words belong to the title, so a reader of either kind sees why it says so.
      who.love === null || y.love.kind === 'some' || y.love.kind === 'quiet'
        ? loveText
        : (scene?.love(y) ?? loveText),
    ]),
  ];
  const link = (s: YearLuck['seats'][number]) => {
    const place =
      d === preview
        ? w.places[s.seat]!
        : s.seat === 3
          ? '长远计划'
          : s.seat === 1 && unpaid(who)
            ? '日常安排'
            : w.places[s.seat]!;
    return d.why[s.kind](w.branch(y.pair.branch), w.branch(chart.pillars[s.seat]!.branch), place, s.seat);
  };
  const clashes = y.seats.filter((s) => s.kind === 'clash').map(link);
  const atWork = y.seats.filter((s) => s.kind === 'clash' && s.seat === 1).map(link);
  const base = w.yearWhy(y.year, w.pair(y.pair.stem, y.pair.branch)) + whyChars(w, d, y.pair, y);
  const brings = d.why.brings(y.stem.god, y.stem.sign, y.branch.god, y.branch.sign);
  // A clash with the day is told once, by the seat.
  const love = whyLove(y, d) && y.love.kind !== 'clash' ? d.why.love(whyLove(y, d)) : '';
  // A hidden stem that decides work or money, but that the lines above have not named.
  const also = (['work', 'money'] as const)
    .filter(
      (id) =>
        y[id].sign !== 'flat' &&
        ![y.stem.stem, y.branch.stem].includes(y[id].side.stem) &&
        !(id === 'work' && y.work.moves),
    )
    .map((id) =>
      d.why.also(
        w.branch(y.pair.branch),
        w.stem(y[id].side.stem),
        w.gods[y[id].side.god]!,
        areaName(id, d, who),
      ),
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
    title: news?.[0] ?? (echoesNext ? highlight[0] : said.title),
    text: [write(pieces), ...seats, turn].join(''),
    /** The same beside the areas and the card of the next period: without what those already say. Can be empty. */
    brief: [
      write(pieces.filter((_, i) => !owners[i])),
      ...seats,
      y.starts ? d.turnBrief(month, changes) : '',
    ].join(''),
    /** The headline is explained by an area, so the areas come before the rest. */
    areasFirst: owners[0] !== null,
    /** The first advice of the year, for places that show no areas. */
    tip: areas[0]!.text,
    areas,
    /** Without the signs of love, for a question about work. */
    whyWork: plainOnly(
      d.why.work(y.work.side.god, y.work.sign, areaName('work', d, who)) +
        base.replace(brings, '') +
        atWork.join('') +
        also.join('') +
        period.replace(d.twice.why, ''),
    ),
    whySeat: (kind: 'clash' | 'combine', seat: number) =>
      plainOnly(
        y.seats
          .filter((s) => s.kind === kind && s.seat === seat)
          .map(link)
          .join(''),
      ).replace('这一年', '那年'),
    whyTone:
      plainOnly(brings).replace('这段时间', '那年') +
      (d.why.asked[y.tone === 'smooth' ? 'smooth' : 'heavy'] ?? ''),
    why: plainOnly(whole + love + w.liChun).replace('这段时间', '这一年'),
    /** For a reader under 18. */
    whyYoung: plainOnly(whole + w.liChun).replace('这段时间', '这一年'),
  };
}
export type SaidYear = ReturnType<typeof sayYear>;
export const yearOf = (chart: Chart, year: number, w: Words, d: Direct, who: Reader, beside?: Decade) =>
  sayYear(chart, judgeYear(chart, year), w, d, who, beside);

export function sayDecade(
  chart: Chart,
  x: Decade,
  w: Words,
  d: Direct,
  { beside, brief, who }: { beside?: Decade | undefined; brief?: boolean; who?: Reader } = {},
) {
  d = forReader(d, who);
  const j = judgeDecade(chart, x);
  const scene = d === preview ? undefined : scenes(chart, who ?? { job: null, love: null });
  const { title, text } = both(j, d, beside && judgeDecade(chart, beside), scene?.period);
  return {
    id: `decade-${x.start.getUTCFullYear()}`,
    tone: j.tone,
    tag: d.tones[j.tone],
    title,
    text,
    tip: adviceFor(j, d, scene),
    why: plainOnly(
      whyLevel(chart, w, d, brief || chart.level === 'follow') +
        w.decadeWhy(w.pair(x.stem, x.branch)) +
        whyChars(w, d, x, j) +
        (j.trine === null ? '' : d.why.trine(w.elements[(elementOf(chart.me) + j.trine) % 5]!, j.trine)),
    ).replace('这段时间', '这十年'),
  };
}

/** What a period brings, in one plain sentence. */
export function bringsDecade(chart: Chart, x: Decade, d: Direct) {
  const { stem, branch } = judgeDecade(chart, x);
  return d.why.brings(stem.god, stem.sign, branch.god, branch.sign).replace('照八字看，这段时间', '');
}

export const views = ['all', 'work', 'money', 'love'] as const;
export type View = (typeof views)[number];
/** The verdict of one year for the whole or for one part of life. New admirers are no good news for a couple. */
export const viewSign = (y: YearLuck, view: View, who: Reader): Sign =>
  view === 'all'
    ? signTone[y.tone]
    : view === 'love'
      ? y.love.kind === 'clash'
        ? 'bad'
        : y.love.kind === 'quiet' ||
            y.love.kind === 'some' ||
            y.love.kind === 'strain' ||
            (who.love === 1 && y.love.kind === 'meet')
          ? 'flat'
          : 'good'
      : y[view].sign;
/** Years that pull a couple together and apart at once. They are neither good nor bad, but never "nothing special". */
const mixedLove = (years: YearLuck[]) => years.filter((y) => y.love.kind === 'strain').map((y) => y.year);
/** Ten years for one view: a sign for each, and one sentence that names the best and the hardest. */
export function sayRun(years: YearLuck[], view: View, w: Words, d: Direct, who: Reader) {
  const couple = view === 'love' && who.love === 1;
  const signs = years.map((y) => ({ year: y.year, sign: viewSign(y, view, who) }));
  const named = (sign: Sign) => signs.filter((y) => y.sign === sign).map((y) => y.year);
  const [good, bad, none] = couple ? d.ui.runPair : d.ui.run[view];
  const parts = (
    [
      [good, named('good')],
      [bad, named('bad')],
    ] as const
  ).flatMap(([lead, list]) => (list.length ? [`${lead}${yearRuns(list, w)}。`] : []));
  // Some charm is no recommendation, but a single reader still wants to know the year.
  const some =
    view === 'love' && !couple ? years.filter((y) => y.love.kind === 'some').map((y) => y.year) : [];
  if (some.length) parts.push(d.ui.someLove(yearRuns(some, w)));
  const mixed = view === 'love' ? mixedLove(years) : [];
  if (mixed.length) parts.push(d.ui.mixedLove(yearRuns(mixed, w), couple));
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
    years: signs.map((y) => ({
      ...y,
      tag: mixed.includes(y.year) ? d.ui.mixedTag : (couple ? d.ui.tenPair : d.ui.tenTags[view])[y.sign],
    })),
  };
}

/** The answer about relationship years. Meeting someone and settling down are two questions. */
/** `below`: the first year is told under the answer, so the answer does not advise on it as well. */
export function sayLove(
  chart: Chart,
  from: number,
  to: number,
  w: Words,
  d: Direct,
  who: Reader,
  below = false,
) {
  const { meet, settle, all } = loveYears(chart, from, to);
  const slot = scenes(chart, who).slot;
  const reasons = (years: number[]) => {
    const each = years
      .map((y) => judgeYear(chart, y))
      .map((y) => (whyLove(y, d) ? `${w.yearName(y.year)}：${whyLove(y, d)}。` : ''))
      .join('');
    return plainOnly(d.why.loveDay + (each || d.why.loveNone));
  };
  const run = yearsOf(chart, from, to);
  const hard = run
    .filter((y) => y.love.kind === 'clash')
    .map((y) => y.year)
    .slice(0, 2);
  const mixed = mixedLove(run);
  const marked = [...(who.love === 1 ? settle : all), ...hard].sort((a, b) => a - b);
  const years = [...marked, ...mixed].sort((a, b) => a - b);
  if (who.love === 1) {
    // A couple has met already: the years that bring them together, and the years that pull them apart.
    const both = [
      settle.length && d.ask.pairGood(yearRuns(settle, w)),
      hard.length && d.ask.pairHard(yearRuns(hard, w)),
      mixed.length && d.ask.pairMixed(yearRuns(mixed, w)),
    ].filter(Boolean);
    return {
      q: d.ask.lovePair,
      years,
      settle,
      title: both.length ? `${both.join('；')}。` : d.ask.pairNone,
      text:
        (settle.length && !(below && settle.includes(from)) ? d.ask.pairNote[slot]! : '') +
          (hard.length && !(below && hard.includes(from)) ? d.ask.hardNote[slot]! : '') +
          (mixed.length && !(below && mixed.includes(from)) ? d.ask.strainAdvice[slot]! : '') ||
        (both.length ? '' : d.ask.pairNoneNote),
      why: reasons(years),
    };
  }
  // A year can feature in both lists. Give it one verdict, respecting the age cut-off.
  const parts = all.map((year) => {
    const y = run[year - from]!;
    const verdict =
      y.love.kind !== 'both' || (meet.includes(year) && settle.includes(year))
        ? sayLoveYear(chart, y, d, who)[0]
        : meet.includes(year)
          ? d.love.meet[0]
          : d.love.settle[0];
    return w.yearName(year) + '：' + verdict;
  });
  // Advice follows the relevant year: meeting, committing and waiting need different steps.
  const advice = (years: number[], lines: string[]) =>
    years.length
      ? lines[(slot + chart.pillars[2]!.branch + run[years[0]! - from]!.stem.god) % lines.length]!
      : '';
  if (hard.length) parts.push(d.ask.singleHard(yearRuns(hard, w)) + '，' + advice(hard, d.ask.singleWait));
  if (mixed.length) parts.push(d.ask.singleMixed(yearRuns(mixed, w)));
  return {
    q: d.ask.love,
    years,
    settle,
    title: (all.length ? '' : d.ask.loveNone) + (parts.length ? `${parts.join('。')}。` : ''),
    text:
      (!all.length
        ? d.ask.loveNoneNote + (chart.level === 'follow' ? d.ask.followNone : d.ask.loveIntroductions)
        : '') +
      (below && all.includes(from)
        ? ''
        : advice(meet, chart.level === 'follow' ? d.ask.followMeet : byJob(d.ask.singleNote, who)) +
          advice(settle, meet.some((year) => settle.includes(year)) ? d.ask.bothNote : d.ask.settleNote)) +
      (below && mixed.includes(from) ? '' : advice(mixed, d.ask.singleMixedNote)),
    why: reasons(years),
  };
}

const wealth = 2;
/** Will I get rich: the strength of the chart against the weight of wealth in it. */
function richKind(chart: Chart) {
  const { level, shares } = chart;
  const share = shares[wealth]!;
  if (level === 'follow') return 'follow';
  if (level === 'even') return 'enough';
  if (level === 'strong') return share >= 15 ? 'big' : 'seek';
  return share >= 25 ? 'flow' : share >= 10 ? 'small' : 'skill';
}
export function sayLife(chart: Chart, now: Date, w: Words, d: Direct, ten: YearLuck[]) {
  const run = lifeRun(chart);
  if (!run) return null;
  const { best, hardest, shape } = run;
  const t = d.life;
  const young = shape === 'early' && stageOf(chart, now) === 'young';
  // Nobody wants to hear only about old age: name the first good year on the way there.
  const soon = ten.find((y) => y.tone === 'smooth')?.year;
  const early =
    shape === 'late' && soon && best.start.getUTCFullYear() > soon ? t.soon(w.yearName(soon)) : '';
  const at = (x: Decade) => (now >= x.end ? 'past' : now >= x.start ? 'now' : 'next');
  const when = at(hardest);
  // The cards use UTC calendar months. At the end boundary the reader is ten years older.
  const span = (period: Decade) =>
    `${monthYear(w, period.start)}（${period.age}岁）到${monthYear(w, period.end)}（${period.age + 10}岁）`;
  // The best period runs, but none of its years that are left is a good one.
  const over =
    at(best) === 'now' && !ten.some((y) => y.tone === 'smooth' && y.year < best.end.getUTCFullYear());
  return {
    id: 'life',
    title: young
      ? t.youngTitle
      : shape === 'peak' && at(best) !== 'next'
        ? at(best) === 'now'
          ? t.peakNow
          : t.peakPast
        : t.title[shape],
    text:
      (young ? t.youngText : shape === 'peak' && at(best) === 'past' ? t.peakPastText : t.text[shape]) +
      (shape === 'level' || shape === 'easy' || shape === 'hard'
        ? ''
        : t.best(
            span(best),
            run.bestTone === 'smooth',
            young && at(best) === 'past' ? 'neutral' : over ? 'fading' : at(best),
          ) + (run.hardestTone === 'heavy' ? t.hardest(span(hardest), when) : t.weaker(span(hardest)))) +
      early,
    why: plainOnly(
      t.why(
        w.pair(best.stem, best.branch),
        w.pair(hardest.stem, hardest.branch),
        run.hardestTone === 'heavy',
        shape === 'level' || shape === 'easy' || shape === 'hard' ? null : best.age,
      ) + whyLevel(chart, w, d, true),
    ),
  };
}

export type Question = { id: string; q: string; a: string; text: string; why: string; target?: string };
export function youngQuestions(chart: Chart, w: Words, now: Date): Question[] | undefined {
  const labels = zh.ask.young;
  return youngOf(chart, w, now)?.map(({ key, title, text, why }) => ({
    id: key,
    q: key === 'raise' && stageOf(chart, now) === 'teen' ? zh.ask.friends : labels[key],
    a: title,
    text,
    why: plainOnly(why),
    target: 'me-' + key,
  }));
}

/** Keep the full verdict for ready cards. Only the first part leads the page and its tools. */
function loveAnswer({ q, title, text, why }: ReturnType<typeof sayLove>): Question {
  const cut = title.search(/[。；]/);
  const a = cut < 0 ? title : title.slice(0, cut);
  return { id: 'love', q, a, text: (cut < 0 ? '' : title.slice(cut + 1)) + text, why };
}

export function topicView(id: string) {
  if (id === 'job' || id === 'study') return 'work';
  if (id === 'rich') return 'money';
  if (id === 'love') return 'love';
  return null;
}

export function composeFront(chart: Chart, w: Words, d: Direct, now: Date, focus: number, picked: Reader) {
  const topics = adultTopics(stageOf(chart, now), picked.job);
  const who = readerFor(chart, now, picked);
  d = forReader(d, who);
  const last = lastDirect(focus);
  const ten = yearsOf(chart, focus, last);
  const at = decadeAt(chart, now);
  const current = chart.decades[at];
  const next = at < 0 ? undefined : chart.decades[at + 1];
  const year = ten[0]!;
  const said = sayYear(chart, year, w, d, who, current);
  const love = sayLove(chart, focus, last, w, d, who, true);
  // Who the reader is, where a build has the personal reading. The years stay with luck.ts.
  const own = forSituation(personOf(chart, w, now, who), who);
  const say = ({ title, text }: Person['core']) => ({ title, text });
  const self = readSelf(chart);
  const job = sayJob(self, ten, w, d, workReader(who), !own && !who.elder, scenes(chart, who).slot);
  const trade = workCard(chart, self, w, who, true, !!own);
  const boss = byJob(d.situation.boss, who);
  const [bossTitle, bossText] = boss[self.workStyle];
  const rich = richKind(chart);
  const money = sayMoney(chart, self, rich, ten, w, d, !own && !unpaid(who) && !who.elder, who);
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
  const questions: Question[] = [
    {
      id: 'trade',
      q: d.ask.trade,
      a: trade.jobs.slice(0, 2).join('、'),
      text: [...trade.text, trade.jobs.join('、') + '。', trade.fields + '。'].join(''),
      why: trade.why,
      target: 'me-work',
    },

    {
      id: 'rich',
      q: `往后十年（${d.ui.range(focus, last)}），${d.ask.rich}`,
      a: money.title,
      text: money.capacity
        ? d.ask.richTitle[rich === 'seek' && current && paysNow(chart, current) ? 'seekNow' : rich] +
          '。' +
          money.text
        : money.text,
      why:
        d.ask.richWhy(w.elements[(elementOf(chart.me) + wealth) % 5]!, chart.shares[wealth]!, chart.level) +
        (rich === 'flow' ? d.ask.richFlow : '') +
        money.why,
    },
    loveAnswer(love),
    own
      ? {
          id: 'mate',
          q: d.ask.match,
          a: d.ask.matchShort(own.match.title),
          text: own.match.text,
          why: own.match.why,
          target: 'me-match',
        }
      : {
          id: 'mate',
          q: who.love === 1 ? d.ask.mate : d.ask.match,
          a: d.ask.mates[self.inner]!,
          text:
            who.love === 0
              ? d.ask.mateNote
              : (who.love === null ? '有伴时，' : '') + d.ask.mateHow[self.love.kind],
          why: d.ask.mateWhy(
            w.branch(home),
            w.stem(mate),
            w.gods[self.inner]!,
            linked + w.linkWords[self.love.kind],
          ),
        },
    {
      id: topics.includes('study') ? 'study' : 'job',
      ...job,
      why: said.whyWork,
    },
    {
      id: 'boss',
      q: boss.q,
      a: bossTitle,
      // Going into business together is no question for a parent at home, a student or a retired reader.
      text: bossText + (partners.length && !unpaid(who) ? d.ask.partner(yearRuns(partners, w)) : ''),
      why: d.ask.bossWhy(
        self.workStyle,
        chart.shares[3]! + chart.shares[4]!,
        chart.shares[1]! + chart.shares[2]!,
      ),
    },
    {
      id: 'people',
      q: values[watch]! < 0 ? d.ask.people : d.ask.helperOnly,
      a: d.ask.peopleTitle(w.list(self.nobles.map((b) => w.animals[b]!))),
      text: d.ask.helper[chart.help[0]!]! + (values[watch]! < 0 ? d.ask.watch[watch]! : ''),
      why: d.ask.peopleWhy(
        w.stem(chart.me),
        w.list(self.nobles.map((b) => w.branch(b))),
        values[watch]! < 0 ? d.ask.burden[watch]! : null,
      ),
    },
  ].map((a) => ({ ...a, why: plainOnly(a.why) }));
  const first = firstTopics(ageIn(chart, now), picked, topics);
  const order = [...first, ...topics.filter((id) => !first.includes(id))];
  const running = current && sayDecade(chart, current, w, d, { who });
  return {
    now: running
      ? { ...running, text: running.text + sayLeft(chart, current, ten, d, running.text), decade: current }
      : null,
    year: said,
    /** The sentences that only the ready questions use. The reasons stay on the deep page. */
    own: own && { pair: say(own.pair), single: say(own.single), money: say(own.money) },
    turn: next
      ? {
          ...sayDecade(chart, next, w, d, { brief: true, who }),
          text: sayTurn(chart, current ?? null, next, focus, w, d),
          decade: next,
        }
      : null,
    temper: {
      id: 'temper',
      text: own ? `${own.core.title}。${own.core.text}` : d.temper[manner]!,
      why: plainOnly(own?.core.why ?? d.temperWhy(w.stem(month), w.gods[manner]!)),
    },
    ten: views.map((view) => {
      const run = sayRun(ten, view, w, d, who);
      // A hard year can be a good one for love, and the other way round.
      const apart = ten.some(
        (y) => [viewSign(y, 'love', who), viewSign(y, 'all', who)].sort().join() === 'bad,good',
      );
      return { view, ...run, text: run.text + (view === 'all' && apart ? d.ui.loveApart : '') };
    }),
    life: sayLife(chart, now, w, d, ten),
    asks: order.map((id) => questions.find((a) => a.id === id)!),
    past: pastYears(chart, now)
      .filter((y) => y.ask !== 'moved' || (!who.elder && !unpaid(who)))
      .map((y) => ({
        // Another question needs another id: an answer is kept under it.
        id: `past-${y.year}-${y.ask === 'join' && who.love === 1 ? 'joinPair' : y.ask}`,
        year: y.year,
        when: w.yearName(y.year),
        q: y.ask === 'join' && who.love === 1 ? d.past.joinPair : d.past[y.ask],
        why: `${w.yearName(y.year)}：${whyPast(sayYear(chart, y, w, d, who), y.ask)}`,
      })),
  };
}

/** The answers of the first page for the built-in AI and outside agents, so that they never contradict the page. */
export function pageAnswers(chart: Chart, w: Words, now: Date, who: Reader) {
  const d = directPage(w, chart, now);
  const answers = (asks: Question[]) =>
    asks.map(({ q, a, text, why }) => ({ question: q, answer: a, text, why }));
  if (!d) {
    const young = youngQuestions(chart, w, now);
    return young ? { questions: answers(young), now: null, nextTurn: null } : null;
  }
  const f = composeFront(chart, w, d, now, focusYear(now), who);
  const said = (when: string, p: { tag: string; title: string; text: string } | null) =>
    p && { when, verdict: `${p.tag}，${p.title}`, text: p.text };
  return {
    now: said(d.ui.now(ageIn(chart, now)), f.now),
    comingYear: {
      ...said(f.year.when, { ...f.year, text: f.year.brief }),
      areas: f.year.areas.map((a) => ({ name: a.name, verdict: a.verdict, text: areaText(a) })),
    },
    nextTurn:
      f.turn && said(d.ui.then(monthYear(w, f.turn.decade.start), monthYear(w, f.turn.decade.end)), f.turn),
    questions: answers(f.asks),
    tenYears: f.ten.map(({ text }, i) => ({ about: d.ui.tenViews[i] || f.year.areas[0]!.name, text })),
    wholeLife: f.life && { verdict: f.life.title, text: f.life.text },
    temper: f.temper.text,
    ...(f.own && {
      ...(who.love !== 0 && { withPartner: `${f.own.pair.title}。${f.own.pair.text}` }),
      ...(who.love !== 1 && { single: `${f.own.single.title}。${f.own.single.text}` }),
      moneyHabits: `${f.own.money.title}。${f.own.money.text}`,
    }),
  };
}
