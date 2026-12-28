import type { Locale } from '../data/repository';
import { adviceBasis } from './pairAdviceRules';
import { financeLabels } from './pairFinanceLabels';
import { pairLabels } from './pairLabels';
import type { Couple } from './pairReadingRules';
import { comparePillars } from './pairRules';
import { topicModel } from './pairTopicsRules';

export const financeScenes = ['daily', 'goal', 'family'] as const;
export type FinanceScene = (typeof financeScenes)[number];

export function financeDiscussion(charts: Couple, locale: Locale) {
  const l = financeLabels(locale);
  const pair = pairLabels(locale);
  const {
    items: { money, family },
    labels,
  } = topicModel(charts, locale);
  const day = adviceBasis(charts);
  const [a, b] = [charts[0].pillars[1], charts[1].pillars[1]];
  const monthLinks = a && b ? comparePillars(a, b) : null;
  // Chart observations vary only the conversation starter. Each pair sees both options.
  const dayLinks = day?.links.map((link) => pair.links[link]).join(locale === 'zh-Hans' ? '、' : ' / ');
  const goalQuestion = !day
    ? l.goal.partial
    : day.kind === 'union'
      ? l.goal.common
      : day.kind === 'neutral'
        ? l.goal.open
        : l.goal.trade;
  return {
    l,
    daily: { evidence: money.basis, question: money.partial ? l.daily.partial : l.daily.ask },
    goal: {
      evidence: day ? [day.days.join(' × '), dayLinks || labels.noMatch].join(' · ') : pair.missing,
      question: goalQuestion,
    },
    family: {
      evidence: family.basis,
      question: !monthLinks ? l.family.partial : monthLinks.length ? l.family.check : l.family.ask,
    },
  };
}
