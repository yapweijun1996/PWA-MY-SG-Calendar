// The owner and everybody saved, as the pages of several people read them.
import { displayName } from './compose';
import { isMinor } from './stage';
import { forOwner, ruleKind } from './relations';
import type { Life } from './bits';
import { memberOf, type Member } from './circle';
import type { Birth, Chart } from './facts';

export type ChartOf = (birth: Birth) => Chart | 'failed' | undefined;
export function peopleOf({ chart, now, saved, w }: Life, chartOf: ChartOf) {
  const minor = isMinor(chart, now);
  const found = saved.partners.map((p) => ({ p, chart: chartOf(p.birth) }));
  const taken = !minor && (saved.love === 1 || saved.partners.some((p) => p.kind === 0));
  const charts = new Map<string, Chart>([['', chart]]);
  const people: Member[] = [
    memberOf(chart, now, { id: '', name: displayName(saved.person.name, chart, w, now), kin: null, taken }),
  ];
  for (const { p, chart: c } of found) {
    if (!c || c === 'failed') continue;
    charts.set(p.id, c);
    const kin = ruleKind(forOwner(p.kind, minor));
    people.push(memberOf(c, now, { id: p.id, name: p.birth.name, kin, taken: kin === 0 }));
  }
  return {
    people,
    charts,
    waiting: found.some((x) => !x.chart),
    failed: found.filter((x) => x.chart === 'failed').map((x) => x.p.birth.name),
  };
}
