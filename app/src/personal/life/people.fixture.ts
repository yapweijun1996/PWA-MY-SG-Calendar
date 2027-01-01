// Many invented people for the checks that compare the pages with each other.
import { wordsFor } from './compose';
import { directPage } from './direct';
import { buildChart, type Birth, type Chart, type Reader } from './facts';
import { nodeEngine } from './nodeEngine.fixture';

export const now = new Date(2026, 11, 31);
export const focus = 2027;
export const w = wordsFor('zh-Hans');
export const nobody: Reader = { job: null, love: null };
export const readers: Reader[] = [
  nobody,
  ...w.situations.flatMap((_, job) => w.loves.map((_, love): Reader => ({ job, love }))),
];

/** Words that only somebody who studied this knows. No page for everybody may use them, not even in a reason. */
export const jargon =
  /[⟦⟧]|看这里|[正偏]财格?|[正偏]印|七杀|正官|伤官|食神|劫财|比肩|日主|[年月日时][干支]|天干|地支|大运|月令|五行|用神|喜神|通根|从格|命格|格局|四柱|偏[弱强]|身[弱强]|红鸾|天喜|化[禄忌]|[相犯]害|相刑|刑冲|印星|财星|官杀|食伤|比劫|(代表|帮你|力气|分类|属于)[^，。「」]{0,6}的字|字[^，。]{0,4}(天生一对|合得来|相[冲合])/;

export async function people(count: number) {
  const engine = await nodeEngine();
  let n = 20270101;
  const roll = (k: number) => (n = (n * 48271) % 2147483647) % k;
  const two = (x: number) => String(x).padStart(2, '0');
  const charts: Chart[] = [];
  while (charts.length < count) {
    const birth: Birth = {
      name: '',
      sex: roll(2) ? 'male' : 'female',
      city: roll(2) ? 'SG' : 'MY-14',
      date: `${1963 + roll(46)}-${two(1 + roll(12))}-${two(1 + roll(28))}`,
      minute: roll(6) ? roll(1440) : null,
      solar: true,
      policy: 1,
    };
    // A birth beside a solar term has no chart.
    const c = await buildChart(birth, engine, new AbortController().signal).catch(() => null);
    if (c && directPage(w, c, now)) charts.push(c);
  }
  return charts;
}
