import type { Locale } from '../data/repository';
import type { Responses } from './PairDynamics';
import type { Needs } from './PairNeeds';
import { known } from './baziStrengthRules';
import { adviceBasis } from './pairAdviceRules';
import { pairFirstLook } from './pairFirstLook';
import { pairDayGuide } from './pairDayGuide';
import { pairInsight } from './pairInsight';
import { dynamicsLabels } from './pairDynamicsLabels';
import { rainPlans } from './pairDynamicsScenes';
import { pairLabels } from './pairLabels';
import { needsPlan } from './pairNeedsPlans';
import { needsLabels } from './pairNeedsLabels';
import { overviewLabels } from './pairOverviewLabels';
import type { Couple } from './pairReadingRules';

export type OverviewInput = { charts: Couple; locale: Locale; responses: Responses; needs: Needs };

function leadKey([a, b]: Responses, [first, second]: Needs) {
  if (a && b && first && second) {
    if (a === b) return first === second ? 'both' : 'sameAction';
    return first === second ? 'sameNeed' : 'different';
  }
  if (first && second) return 'needs';
  if (a && b) return 'rain';
  return a || b || first || second ? 'partial' : 'empty';
}

export function overview({ charts, locale, responses, needs }: OverviewInput) {
  const l = overviewLabels(locale);
  const rain = dynamicsLabels(locale);
  const support = needsLabels(locale);
  const pair = pairLabels(locale);
  const basis = adviceBasis(charts);
  const key = leadKey(responses, needs);
  const sides = ([0, 1] as const).map((i) => {
    const day = charts[i].pillars[2];
    const picked = responses[i];
    const resolved = day && known(day) ? day : null;
    const need = needs[i];
    const other = needs[i === 0 ? 1 : 0];
    // Only an actual response can set the speaker's approach. The listener's
    // own request determines the example, even if their day pillar is missing.
    const invitation =
      picked || other
        ? {
            start: picked ? l.before[picked] : l.sampleLine,
            question: other ? l.reply[other] : l.open,
          }
        : null;
    return {
      person: pair.people[i],
      dayKnown: !!resolved,
      source: picked ? 'picked' : 'unknown',
      origin: picked ? rain.picked : support.absent,
      action: picked ? rain.names[picked] : null,
      support: need ? support.names[need] : support.absent,
      invitation,
    };
  });
  const [a, b] = responses;
  const scene = a && b ? rainPlans[[a, b].sort().join('-')]?.[locale] : null;
  const week = needs.some(Boolean)
    ? needsPlan(locale, needs)
    : scene
      ? l.practise + ' “' + scene[2] + '”'
      : null;
  const insight = pairInsight(charts, locale);
  const intro = pairFirstLook(insight.facts, locale);
  const dayPrompt = basis ? insight.opening : null;
  const unresolved = sides.filter((side) => !side.dayKnown);
  const links = basis?.links.map((id) => pair.links[id]).join(locale === 'zh-Hans' ? '、' : ' / ');
  return {
    l,
    key,
    sides,
    week,
    lead: key === 'empty' ? (intro?.title ?? insight.title) : l.lead[key],
    intro,
    guide: pairDayGuide(insight.facts, locale),
    evidence: basis
      ? basis.days.join(' × ') + ' · ' + (links || pair.neutral)
      : unresolved.map((side) => side.person).join(' / ') + ' · ' + pair.missing,
    dayPrompt,
  };
}
