import { regionalToday } from '../../domain/civil-date';
import { ageIn, type Chart, type Decade, type Reader } from './facts';
import { judgeDecade, speakers, yearsOf } from './luck';
import { link, readSelf } from './reading';
import { adult } from './stage';

export const TELL_VERSION = '2';
const jobs = ['staff', 'boss', null, null, 'study', 'retired'] as const;
const loves = ['single', 'partner'] as const;

function tie({ pillars }: Chart) {
  const day = pillars[2]!.branch;
  for (const kind of ['clash', 'combine'] as const) {
    for (const at of [0, 1, 3] as const) {
      if (link(day, pillars[at]!.branch) === kind)
        return { kind: kind === 'clash' ? 'clash' : 'bond', at } as const;
    }
  }
  return null;
}

const sides = (judgment: Parameters<typeof speakers>[0]) =>
  speakers(judgment).flatMap(({ theme, sign }) => (sign === 'flat' ? [] : [[theme, sign] as const]));

const inRange = ({ age }: Decade) => age >= 1 && age <= 80;

export function canTell(chart: Chart, now: Date) {
  const age = ageIn(chart, now);
  return (
    age >= adult && age <= 110 && chart.hourKnown && chart.pillars.length >= 4 && chart.decades.some(inRange)
  );
}

/** Only the fields accepted by /tell. Never spread a chart, judgment or saved record here. */
export function tellFacts(chart: Chart, saved: Reader, now: Date) {
  const job = saved.job === null ? null : jobs[saved.job];
  const love = saved.love === null ? null : loves[saved.love];
  if (!job || !love || !canTell(chart, now)) return null;

  const { first, inner } = readSelf(chart);
  const year = Number(regionalToday(() => now, 'SG').slice(0, 4));
  return {
    sex: chart.sex,
    age: ageIn(chart, now),
    job,
    love,
    level: chart.level,
    first,
    inner,
    shares: chart.shares,
    tie: tie(chart),
    decades: chart.decades.filter(inRange).map((d) => {
      const j = judgeDecade(chart, d);
      return {
        age: d.age,
        from: d.start.getUTCFullYear(),
        to: d.end.getUTCFullYear(),
        tone: j.tone,
        sides: sides(j),
      };
    }),
    years: yearsOf(chart, year, year + 4).map((y) => ({
      year: y.year,
      tone: y.tone,
      score: y.score,
      sides: sides(y),
    })),
  };
}

export type Facts = NonNullable<ReturnType<typeof tellFacts>>;
export const tellKey = (facts: Facts) => JSON.stringify([TELL_VERSION, facts]);
