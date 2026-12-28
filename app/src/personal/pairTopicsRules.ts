import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { known } from './baziStrengthRules';
import { stems, branches } from './common';
import { pairLabels } from './pairLabels';
import { reading, type Couple } from './pairReadingRules';
import { comparePillars } from './pairRules';
import { topicLabels } from './pairTopicsLabels';
import { transitGod } from './timelineRules';

export const topicIds = ['love', 'money', 'family', 'communication'] as const;
export type TopicId = (typeof topicIds)[number];

export function topicModel(charts: Couple, locale: Locale) {
  const labels = topicLabels(locale);
  const b = baziLabels(locale);
  const pair = pairLabels(locale);
  const model = reading(charts, locale);
  function compare(index: 1 | 2) {
    const a = charts[0].pillars[index],
      c = charts[1].pillars[index];
    const all = a && c ? comparePillars(a, c) : null;
    // Only the two day branches are used for the partner palace.
    const links = index === 1 ? all : (all?.filter((key) => key !== 'stem') ?? null);
    const values = charts.map((chart, side) => {
      const p = chart.pillars[index];
      const name = index === 1 ? b.names[1] : labels.dayBranch;
      const value =
        !p || !known(p)
          ? labels.unknown
          : index === 1
            ? stems[p.stem]! + branches[p.branch]
            : branches[p.branch];
      return [pair.people[side], name, value].join(' ');
    });
    if (links) values.push(links.length ? links.map((key) => pair.links[key]).join(' / ') : labels.noMatch);
    return {
      basis: values.join(' · '),
      partial: !links,
      tension: links?.some((key) => key !== 'combine' && key !== 'stem'),
    };
  }

  const love = compare(2),
    family = compare(1);
  const money = charts.map((chart, side) => {
    const person = pair.people[side]!;
    const day = chart.pillars[2];
    if (!day || !known(day)) return { basis: person + ' · ' + b.noMaster, partial: true, hasLabel: false };
    const matches: string[] = [],
      missing: string[] = [];
    for (const index of [0, 1, 3]) {
      const p = chart.pillars[index];
      if (!p || !known(p)) {
        missing.push(b.names[index]!);
        continue;
      }
      const god = transitGod(chart, p);
      if (god === 4 || god === 5) matches.push([b.names[index], stems[p.stem], b.gods[god]].join(' '));
    }
    const result = matches.length
      ? matches.join(' / ')
      : missing.length === 3
        ? labels.noneChecked
        : labels.noWealth;
    const unavailable = missing.length ? missing.join('/') + ' ' + labels.unknown : '';
    return {
      basis: [person, result, unavailable].filter(Boolean).join(' · '),
      partial: missing.length > 0,
      hasLabel: matches.length > 0,
    };
  });

  const [left, right] = [model.portraits[0]!, model.portraits[1]!];
  const same = left.day && right.day && left.day.element === right.day.element;
  const masters =
    model.interaction ??
    model.portraits
      .map((x) => x.person + ' · ' + (x.day ? b.master + ' ' + stems[x.day.stem] : b.noMaster))
      .join(' / ');

  // Choosing a scene is editorial. No link implies a real-world event.
  return {
    labels,
    items: {
      love: {
        basis: love.basis,
        partial: love.partial,
        dialog: love.tension ? labels.love.change : labels.love.celebrate,
      },
      money: {
        basis: money.map((x) => x.basis).join('　'),
        partial: money.some((x) => x.partial),
        dialog: money.some((x) => x.hasLabel) ? labels.money.joint : labels.money.gift,
      },
      family: {
        basis: family.basis,
        partial: family.partial,
        dialog: family.tension ? labels.family.visits : labels.family.host,
      },
      communication: {
        basis: masters,
        partial: model.interaction === null,
        dialog: model.interaction && !same ? labels.communication.pause : labels.communication.listen,
      },
    },
  };
}
