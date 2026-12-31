import { ageIn, type Chart, type Reader } from './facts';

const youth = ['core', 'study', 'talent', 'home', 'raise', 'trade'] as const;
const stages = {
  child: { from: 0, topics: youth },
  teen: { from: 13, topics: youth },
  young: { from: 18, topics: ['trade', 'study', 'love', 'rich', 'job', 'boss', 'mate', 'people'] },
  middle: { from: 30, topics: ['job', 'rich', 'love', 'boss', 'mate', 'people'] },
  later: { from: 50, topics: ['rich', 'love', 'job', 'boss', 'mate', 'people'] },
  elder: { from: 65, topics: ['rich', 'love', 'job', 'boss', 'people', 'mate'] },
} as const;
type Stage = keyof typeof stages;
export const adult = stages.young.from;
export const later = stages.later.from;
// Only the general page for minors retains its original range for adult previews.
export const previewEnd = stages.elder.from;
const oldestFirst = (Object.keys(stages) as Stage[]).reverse();
export const stageOf = (chart: Pick<Chart, 'born'>, now: Date): Stage => {
  const age = ageIn(chart, now);
  return oldestFirst.find((s) => age >= stages[s].from) ?? 'child';
};
export const isChild = (chart: Pick<Chart, 'born'>, now: Date) => stageOf(chart, now) === 'child';
export const isMinor = (chart: Chart, now: Date) => ageIn(chart, now) < adult;
export const youthTopics = (stage: 'child' | 'teen') => stages[stage].topics;
export const showTrade = (stage: Stage, job: Reader['job']) =>
  job !== 5 && (stage !== 'elder' || job === 0 || job === 1);
export function adultTopics(stage: Stage, job: Reader['job']) {
  if (stage === 'child' || stage === 'teen') return [];
  return stages[stage].topics.filter((id) => {
    if (id === 'trade') return showTrade(stage, job);
    if (stage === 'elder' && (id === 'job' || id === 'boss')) return job === 0 || job === 1;
    // The study question is the student's version of the job question.
    if (id === 'study') return job === 4;
    return !(stage === 'young' && id === 'job' && job === 4);
  });
}

/** Defaults are wording choices only. Never write them to the saved record. */
export function readerFor(chart: Chart, now: Date, who: Reader) {
  const stage = stageOf(chart, now);
  const elder = stage === 'elder';
  const job = who.job ?? (elder ? 5 : stage === 'young' && ageIn(chart, now) <= 22 ? 4 : null);
  return { job, love: who.love, elder, stage };
}
// The general work advice fits an older employee without assuming a career move.
export const workReader = (who: Reader & { elder?: boolean }): Reader =>
  who.elder && who.job === 0 ? { ...who, job: null } : who;
export const unpaid = ({ job }: Reader) => job === 2 || job === 4 || job === 5;
