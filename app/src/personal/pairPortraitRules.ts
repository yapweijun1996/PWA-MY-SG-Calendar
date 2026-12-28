import { portraitFacts } from './pairPortraitFacts';
import { dynamicsLabels } from './pairDynamicsLabels';
import { pairLabels } from './pairLabels';
import { needsLabels } from './pairNeedsLabels';
import type { OverviewInput } from './pairOverviewRules';
import { portraitLabels } from './pairPortraitLabels';

export function portrait({ locale, charts, needs, responses }: OverviewInput) {
  const l = portraitLabels(locale);
  const pair = pairLabels(locale);
  const rain = dynamicsLabels(locale);
  const support = needsLabels(locale);
  const facts = portraitFacts({ charts, locale });
  const evidence = facts.days.join(' × ') + ' · ' + facts.links;
  const question = facts.kind === 'missing' ? null : l.readings[facts.kind];
  const [a, b] = needs,
    [x, y] = responses;
  const love = !a || !b ? 'open' : a === b ? 'same' : needs.includes('space') ? 'space' : 'different';
  const home = !x || !y ? 'open' : x === y ? 'same' : 'different';
  const repair =
    love === 'open' || home === 'open'
      ? 'open'
      : love === 'same'
        ? home === 'same'
          ? 'both'
          : 'needs'
        : home === 'same'
          ? 'reaction'
          : 'different';
  // Both chapters distinguish explicit choices from chart observations.
  const topics = [
    {
      key: 'love',
      title: l.love,
      plan: l.affection[love],
      lines: needs.map((choice, i) => ({
        person: pair.people[i],
        source: choice ? 'picked' : 'open',
        answer: choice ? support.names[choice] : support.absent,
        example: choice ? l.requests[choice] : null,
      })),
    },
    {
      key: 'home',
      title: l.home,
      plan: l.routine[home],
      lines: responses.map((choice, i) => ({
        person: pair.people[i],
        source: choice ? 'picked' : 'open',
        answer: choice ? rain.names[choice] : support.absent,
        example: choice ? l.tasks[choice] : null,
      })),
    },
  ] as const;
  return { ...facts, people: pair.people, l, topics, repair: l.fix[repair], evidence, question };
}
