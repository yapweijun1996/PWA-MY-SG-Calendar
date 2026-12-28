import type { Locale } from '../data/repository';
import type { PrivateBazi } from './privateAdapter';
import { baziLabels } from './baziLabels';
import { depthLabels } from './baziDepthLabels';
import { stems, branches } from './common';
import { known } from './baziStrengthRules';
import { relationLabels } from './baziRelationsLabels';
import { branchRelations } from './baziRelationsRules';
import { pairInsight } from './pairInsight';
import { pairDayGuide } from './pairDayGuide';
import { pairLabels } from './pairLabels';
import { conversationZh, readingLabels } from './pairReadingLabels';

export type Couple = [PrivateBazi, PrivateBazi];
export const PAIR_READING_METHOD = 'PAIR-DAY-1';

export function reading(charts: Couple, locale: Locale) {
  const zh = locale === 'zh-Hans';
  const p = pairLabels(locale);
  const l = readingLabels(locale);
  const b = baziLabels(locale);
  const relations = relationLabels(locale);
  const insight = pairInsight(charts, locale);
  const list = (ids: number[]) =>
    ids.map((i) => b.elements[i]).join(zh ? '、' : ' / ') || depthLabels(locale).none;
  const portraits = charts.map((chart, i) => {
    const person = p.people[i]!;
    const day = insight.facts.sides[i]?.day;
    const missing = b.names.filter((_, j) => !known(chart.pillars[j]!));
    const visible = chart.pillars.filter(known);
    const elements = Array.from(new Set(visible.map((v) => v.element)));
    const evidence =
      visible.map((v) => stems[v.stem] + (zh ? '' : '·') + b.elements[v.element]).join(zh ? '、' : ' / ') ||
      '—';
    const base = { person, elements, evidence, missing };
    return { ...base, day: day ?? null, perspective: insight.perspectives[i]! };
  });
  const [first, second] = [portraits[0]!, portraits[1]!];
  const unresolved = portraits
    .filter((x) => x.missing.length)
    .map((x) => (zh ? x.person + '的' + x.missing.join('、') : x.person + ' · ' + x.missing.join(' / ')));
  const partial = unresolved.length
    ? zh
      ? unresolved.join('和') + '还未确定。'
      : unresolved.join(' + ') + ' · ' + l.missing
    : '';
  const shared = first.elements.filter((x) => second.elements.includes(x));
  const inventory: string[] = [];
  if (!first.elements.length || !second.elements.length)
    inventory.push(zh ? '资料不足，暂时无法比较五行。' : l.common + ' · ' + l.missing);
  else if (!zh) inventory.push(l.common + ' · ' + list(shared));
  else if (shared.length)
    inventory.push((partial ? '已知的明干里，' : '') + '两人都有' + list(shared) + '。');
  else if (partial) inventory.push('已知的明干里，暂时没看到相同的五行。');
  else
    inventory.push(
      first.person + '有' + list(first.elements) + '，' + second.person + '有' + list(second.elements) + '。',
    );

  if (!partial && (!zh || shared.length)) {
    for (const [a, c] of [
      [first, second],
      [second, first],
    ] as const) {
      const distinct = a.elements.filter((id) => !c.elements.includes(id));
      if (!zh) inventory.push([l.only, a.person, list(distinct)].join(' · '));
      else if (distinct.length) inventory.push(a.person + '另有' + list(distinct) + '。');
    }
  }

  let interaction: string | null = null;
  let interactionNote: string | null = null;
  let palace = zh ? conversationZh.noPair : p.missing;
  const prompt = insight.context;
  if (first.day && second.day) {
    // The day-stem relation and day-branch links answer separate questions.
    const kind = Math.floor(insight.facts.sides[0]!.otherGod! / 2);
    const control = kind === 2 || kind === 3;
    interactionNote = pairDayGuide(insight.facts, locale)!.meaning;
    const namedElement = (person: string, element: number) =>
      zh ? person + '日主属' + b.elements[element] : person + ' ' + b.master + ' ' + b.elements[element];
    const a = namedElement(first.person, first.day.element),
      c = namedElement(second.person, second.day.element);
    const forward = kind === 1 || kind === 2;
    const [from, to] = forward ? [a, c] : [c, a];
    const verb = control ? l.controls : l.generates;
    if (kind === 0)
      interaction = l.same + (zh ? '' : ' · ') + b.elements[first.day.element] + (zh ? '。' : '');
    else if (zh) {
      const left = b.elements[first.day.element]!,
        right = b.elements[second.day.element]!;
      interaction =
        a + '，' + c + '。五行里讲“' + (forward ? left : right) + verb + (forward ? right : left) + '”。';
    } else interaction = (locale === 'ta' ? [from, to, verb] : [from, verb, to]).join(' · ');
    const x = first.day.branch,
      y = second.day.branch;
    const links = branchRelations(x, y);
    const labels = links.map((key) =>
      key !== 'punish'
        ? relations[key]
        : x === y
          ? relations.self
          : x === 0 || y === 0
            ? relations.punish
            : relations.link,
    );
    // Two tension links can coexist without a combination (e.g. 寅 and 申).
    const topic = links.length > 1 ? (links.includes('combine') ? 'mixed' : 'friction') : links[0];
    if (zh) {
      const pair = '你们的日支（夫妻宫）是' + branches[x] + '和' + branches[y];
      palace = topic
        ? pair + '，传统上叫“' + labels.join('”和“') + '”。' + conversationZh.hints[topic]
        : pair + '，' + l.noBranch + '。';
    } else palace = [l.branchPair, branches[x], branches[y], labels.join(' / ') || l.noBranch].join(' · ');
  }
  return { l, insight, portraits, inventory, partial, interaction, interactionNote, palace, prompt };
}
