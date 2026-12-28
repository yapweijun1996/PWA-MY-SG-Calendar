// Puts the verdicts of luck.ts into sentences. The page, the cards and the agent tools share these results.
import type { Chart, Decade } from './facts';
import { direct as zh, type Direct } from './direct.zh';
import {
  areaSign,
  judgeDecade,
  judgeYear,
  loveYears,
  pastYears,
  themeValues,
  yearsOf,
  signOf,
  type Side,
  type YearLuck,
} from './luck';
import { hidden } from '../baziStrengthRules';
import { decadeAt, readSelf } from './reading';
import type { Words } from './words.zh';

/** Only for working ages, because the wording speaks of jobs and partners. Other ages keep the general text. */
export const directFor = (w: Words, chart: Chart, year: number): Direct | null => {
  const age = year - chart.born.year;
  return w.lang === 'zh-Hans' && age >= 18 && age < 65 ? zh : null;
};
const elementOf = (stem: number) => Math.floor(stem / 2);
const lead = (j: { stem: Side; branch: Side }) =>
  (Math.abs(j.branch.value) > Math.abs(j.stem.value) ? [j.branch, j.stem] : [j.stem, j.branch]) as [
    Side,
    Side,
  ];

function whyChars(
  w: Words,
  d: Direct,
  p: { stem: number; branch: number; stemSide: Side; branchSide: Side },
) {
  const main = hidden[p.branch]![0]!;
  return (
    d.why.char(w.stem(p.stem), w.elements[elementOf(p.stem)]!, w.themes[p.stemSide.theme]!, p.stemSide.sign) +
    d.why.char(
      w.branch(p.branch),
      w.elements[elementOf(main)]!,
      w.themes[p.branchSide.theme]!,
      p.branchSide.sign,
    )
  );
}
export function whyLevel(chart: Chart, w: Words, d: Direct) {
  const name = (t: number) => w.elements[(elementOf(chart.me) + t) % 5]!;
  const pick = (sign: 'good' | 'bad') =>
    themeValues(chart).flatMap((v, t) => (Math.abs(v) >= 0.5 && signOf(v) === sign ? [name(t)] : []));
  return (
    d.why.level(w.levels[chart.level], w.list(chart.help.map(name)), w.list(pick('bad'))) +
    (chart.sure ? '' : d.why.unsure)
  );
}

export function sayYear(chart: Chart, y: YearLuck, w: Words, d: Direct) {
  const [a, b] = lead(y);
  const words = d.year[a.theme]![a.sign];
  const seats = y.seats.map((s) => d.seats[s.kind][s.seat]!).filter(Boolean);
  const turn =
    y.decade && d.turn(`${y.decade.start.getUTCMonth() + 1}月`, sayDecade(chart, y.decade, w, d).title);
  const love = d.love[y.love.kind];
  const busy = y.tone === 'heavy' && (y.love.kind === 'strong' || y.love.kind === 'near');
  const area = (id: 'work' | 'money' | 'love', [verdict, text]: readonly [string, string], more = '') => ({
    id,
    name: d.areas[id],
    verdict,
    text: text + more,
  });
  const clashes = y.seats
    .filter((s) => s.kind === 'clash')
    .map((s) =>
      d.why.clash(w.branch(y.pair.branch), w.branch(chart.pillars[s.seat]!.branch), w.places[s.seat]!),
    );
  return {
    id: `year-${y.year}`,
    year: y.year,
    when: w.yearName(y.year),
    tone: y.tone,
    tag: d.tones[y.tone],
    title: d.yearTitle(a, words.title, b, d.year[b.theme]![b.sign].short),
    text: [d.yearText(a, words.text, b, d.year[b.theme]![b.sign].short), ...seats, turn ?? ''].join(''),
    tip: words.tip,
    areas: [
      area('work', d.work[y.work]),
      area('money', d.money[y.money]),
      area('love', love, busy ? d.loveBusy : ''),
    ],
    why: [
      w.yearWhy(y.year, w.pair(y.pair.stem, y.pair.branch)),
      whyChars(w, d, {
        stem: y.pair.stem,
        branch: y.pair.branch,
        stemSide: y.stem,
        branchSide: y.branch,
      }),
      ...clashes,
      y.love.signs.length ? `${d.why.love}${y.love.signs.map((s) => d.signs[s]).join('，')}。` : '',
      whyLevel(chart, w, d),
      w.liChun,
    ].join(''),
  };
}
export type SaidYear = ReturnType<typeof sayYear>;

export function sayDecade(chart: Chart, x: Decade, w: Words, d: Direct) {
  const j = judgeDecade(chart, x);
  const { stem, branch, tone } = j;
  const [a, at] = d.decade[stem.theme]![stem.sign];
  const [b, bt] = d.decade[branch.theme]![branch.sign];
  const same = stem.theme === branch.theme && stem.sign === branch.sign;
  const turns = stem.sign !== branch.sign && stem.sign !== 'flat' && branch.sign !== 'flat';
  return {
    id: `decade-${x.start.getUTCFullYear()}`,
    tone,
    tag: d.tones[tone],
    title: j.backed && stem.sign === 'bad' ? d.backed : same ? a : d.decadeBoth(a, b, turns),
    text: d.decadeText(at, bt, same ? 'same' : turns ? 'turn' : 'more'),
    tip: d.decadeTip[tone],
    why:
      w.decadeWhy(w.pair(x.stem, x.branch)) +
      whyChars(w, d, { ...x, stemSide: stem, branchSide: branch }) +
      whyLevel(chart, w, d),
  };
}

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

/** The first page: now, the coming year, the next turn, ten years at a glance, common questions and a check of the past. */
export function composeFront(chart: Chart, w: Words, d: Direct, now: Date, focus: number) {
  const ten = yearsOf(chart, focus, focus + 9);
  const at = decadeAt(chart, now);
  const current = chart.decades[at];
  const next = chart.decades[at + 1];
  const best = [...ten].sort((a, b) => b.score - a.score || a.year - b.year);
  const named = (tone: YearLuck['tone']) => ten.filter((y) => y.tone === tone).map((y) => y.year);
  const smooth = named('smooth');
  const heavy = named('heavy');
  const year = ten[0]!;
  const [jobVerdict, jobText] = d.work[year.work];
  const good = ten
    .filter((y) => y.year > focus && areaSign(y, 'work') === 'good')
    .slice(0, 3)
    .map((y) => y.year);
  const love = loveYears(chart, focus, focus + 9, 3);
  const top = love.filter((y) => y.love.score === love[0]!.love.score).map((y) => y.year);
  const rest = love.filter((y) => !top.includes(y.year)).map((y) => y.year);
  const style = readSelf(chart).workStyle;
  const start = best
    .filter((y) => y.tone === 'smooth')
    .slice(0, 2)
    .map((y) => y.year)
    .sort((a, b) => a - b);
  return {
    now: current ? { ...sayDecade(chart, current, w, d), decade: current } : null,
    year: sayYear(chart, year, w, d),
    turn: next ? { ...sayDecade(chart, next, w, d), decade: next } : null,
    ten: ten.map((y) => ({ year: y.year, tone: y.tone, tag: d.tones[y.tone] })),
    run: d.ui.run(yearRuns(smooth, w), yearRuns(heavy, w)),
    asks: [
      {
        id: 'job',
        q: d.ask.job(focus),
        a: jobVerdict,
        text:
          jobText +
          (areaSign(year, 'work') === 'good' || !good.length ? '' : d.ask.better(yearRuns(good, w))),
        why: sayYear(chart, year, w, d).why,
      },
      {
        id: 'love',
        q: d.ask.love,
        a: love.length
          ? d.ask.loveBest(
              yearRuns(top, w),
              rest.length
                ? yearRuns(
                    [...rest].sort((a, b) => a - b),
                    w,
                  )
                : '',
            )
          : d.ask.loveNone,
        text: d.ask.loveNote,
        why:
          love
            .map((y) => `${w.yearName(y.year)}：${y.love.signs.map((s) => d.signs[s]).join('，')}。`)
            .join('') || whyLevel(chart, w, d),
      },
      {
        id: 'boss',
        q: d.ask.boss,
        a: style === 'steady' ? d.ask.employed : style === 'free' ? d.ask.own : d.ask.both,
        text:
          w.workStyle[style] +
          (start.length ? d.ask.start(yearRuns(start, w)) : d.ask.startNone) +
          (heavy.length ? d.ask.calm(yearRuns(heavy.slice(0, 3), w)) : ''),
        why: whyLevel(chart, w, d),
      },
    ],
    past: pastYears(chart, now.getFullYear()).map((y) => ({
      id: `past-${y.year}-${y.ask}`,
      year: y.year,
      when: w.yearName(y.year),
      q: d.past[y.ask],
      why: sayYear(chart, y, w, d).why,
    })),
  };
}
export const yearOf = (chart: Chart, year: number, w: Words, d: Direct) =>
  sayYear(chart, judgeYear(chart, year), w, d);
