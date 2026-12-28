import type { OverviewInput } from './pairOverviewRules';
import { adviceBasis } from './pairAdviceRules';
import { relationshipLabels } from './pairRelationshipLabels';
import { pairLabels } from './pairLabels';
import { needsLabels } from './pairNeedsLabels';
import { dynamicsLabels } from './pairDynamicsLabels';
import { baziLabels } from './baziLabels';
import { known } from './baziStrengthRules';
import { stems } from './common';

export const scenes = ['care', 'change', 'repair'] as const;
export type Scene = (typeof scenes)[number];

export function relationship({ charts, locale, responses, needs }: OverviewInput) {
  const l = relationshipLabels(locale);
  const b = baziLabels(locale);
  const p = pairLabels(locale);
  const n = needsLabels(locale);
  const d = dynamicsLabels(locale);
  const basis = adviceBasis(charts);
  const people = ([0, 1] as const).map((i) => {
    const day = charts[i].pillars[2];
    const master = day && known(day) ? day : null;
    const response = responses[i];
    const action = response;
    const need = needs[i];
    const source = response ? 'chosen' : 'missing';
    return {
      person: p.people[i]!,
      day: master
        ? [b.master, stems[master.stem], b.elements[master.element]].join(locale === 'zh-Hans' ? '' : ' ')
        : l.noDay,
      origin: response ? l.chosen : n.absent,
      source,
      actionId: action,
      gesture: action ? l.gestures[action] : null,
      action: action ? d.names[action] : null,
      pattern: action ? l.habits[action] : l.blank,
      // A reaction and a request for support are independent answers.
      want: need ? n.names[need] : n.absent,
      care: l.care[need ?? 'unknown'],
      routine: l.routines[action ?? 'unknown'],
    };
  });
  const labels = basis?.links.map((k) => p.links[k]).join(locale === 'zh-Hans' ? '、' : ' / ');
  return {
    l,
    people,
    evidence: basis ? [l.prompt, basis.days.join(' × '), labels || p.neutral].join(' · ') : null,
    repair: l.repair[basis?.kind ?? 'missing'],
  };
}
