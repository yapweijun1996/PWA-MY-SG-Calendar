// The owner and everybody saved, as the pages of several people read them.
import type { Life } from './bits';
import { memberOf, type Member } from './circle';
import type { Birth, Chart } from './facts';

export type ChartOf = (birth: Birth) => Chart | 'failed' | undefined;
export function peopleOf({ chart, now, saved }: Life, chartOf: ChartOf) {
  const found = saved.partners.map((p) => ({ p, chart: chartOf(p.birth) }));
  const taken = saved.partners.some((p) => p.kind === 0);
  const charts = new Map<string, Chart>([['', chart]]);
  const people: Member[] = [memberOf(chart, now, { id: '', name: saved.person.name, kin: null, taken })];
  for (const { p, chart: c } of found) {
    if (!c || c === 'failed') continue;
    charts.set(p.id, c);
    people.push(memberOf(c, now, { id: p.id, name: p.birth.name, kin: p.kind, taken: p.kind === 0 }));
  }
  return {
    people,
    charts,
    waiting: found.some((x) => !x.chart),
    failed: found.filter((x) => x.chart === 'failed').map((x) => x.p.birth.name),
  };
}
