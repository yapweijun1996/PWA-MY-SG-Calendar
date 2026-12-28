import { civilParts } from '../domain/civil-date';
import type { Locale } from '../data/repository';
import { cycleName } from '../domain/day-cycle';
import { baziLabels } from './baziLabels';
import { known } from './baziStrengthRules';
import type { ReviewedBirth } from './birthCalendar';
import { CYCLE_METHOD, cycleBasis, decades, type Direction } from './dayunCycles';
import { dayunLabels } from './dayunLabels';
import { pairLabels } from './pairLabels';
import { comparePillars } from './pairRules';
import { chineseDayLink, pairTimingLabels } from './pairTimingLabels';
import type { BaziResult } from './protocol';
import { timelineLabels } from './timelineLabels';
import { transitGod } from './timelineRules';

type Steps = ReturnType<typeof decades>;

// Age bounds are rounded to whole months. Even a one-month estimate cannot
// resolve a specific handover day. Treat both ends of each range as uncertain.
export function decadeAt(steps: Steps, birth: string, date: string) {
  const born = civilParts(birth);
  const at = civilParts(date);
  if (!born || !at || date < birth) return null;
  const months = (at.year - born.year) * 12 + at.month - born.month;
  for (const [index, s] of steps.entries()) {
    if (months < s.earliest) return 'outside';
    if (months <= s.latest) return 'overlap';
    if (months < s.earliest + 120) return index;
    if (months <= s.latest + 120) return 'overlap';
  }
  return 'outside';
}

export function timingCycle(
  chart: BaziResult,
  birth: ReviewedBirth,
  direction: Direction | null,
  date: string,
  locale: Locale,
) {
  const d = dayunLabels(locale);
  const l = pairTimingLabels(locale);
  const basis = cycleBasis(chart, birth.data.date, birth.data.minute, birth.offsetSeconds);
  if (typeof basis === 'string') return { disabled: true, steps: [], active: null, label: d.missing[basis] };
  if (!direction) return { disabled: false, steps: [], active: null, label: l.unset };
  const series = decades(basis, direction);
  const active = decadeAt(series, birth.data.date, date);
  const steps = series.map(({ name, earliest, latest }) => ({
    name,
    age: d.age(earliest) + (earliest === latest ? '' : ' – ' + d.age(latest)),
  }));
  const describe = (step: (typeof steps)[number]) => step.name + ' ' + step.age;
  const label =
    typeof active === 'number'
      ? describe(steps[active]!)
      : active
        ? l[active]
        : steps.map(describe).join(' / ');
  return { disabled: false, steps, active, label: d[direction] + ' · ' + label };
}

export function timingEvidence(charts: [BaziResult, BaziResult], noon: BaziResult, locale: Locale) {
  const tl = timelineLabels(locale);
  const bz = baziLabels(locale);
  const pair = pairLabels(locale);
  const godNames: string[][] = charts.map(() => []);
  const transits = tl.rows.map((name, i) => {
    const field = noon.pillars[i];
    const valid = field && known(field);
    const value = valid
      ? cycleName(field.stem, field.branch).name
      : field && 'unavailable' in field
        ? bz.gaps[field.unavailable]
        : tl.unavailable;
    const gods = charts.map((chart, index) => {
      const day = chart.pillars[2];
      const god = valid && day && known(day) ? transitGod(chart, field) : null;
      const label = god === null ? tl.unavailable : bz.gods[god]!;
      godNames[index]!.push(label);
      return pair.people[index] + ' · ' + label;
    });
    return { name, value, gods };
  });
  const selected = noon.pillars[2];
  const comparisons: string[] = [];
  const reference = selected && known(selected) ? cycleName(selected.stem, selected.branch).name : null;
  const links = charts.map((chart, index) => {
    const day = chart.pillars[2];
    const person = pair.people[index]!;
    if (!day || !known(day)) {
      if (locale === 'zh-Hans') comparisons.push(person + '的日柱还不能确定，暂时无法对照。');
      return { title: person, text: pair.missing };
    }
    const natal = cycleName(day.stem, day.branch).name;
    const title = person + ' · ' + natal;
    if (!reference || !selected) {
      if (locale === 'zh-Hans')
        comparisons.push(person + '的日柱是' + natal + '，这天的干支未定，无法对照。');
      return { title, text: tl.unavailable };
    }
    const matches = comparePillars(day, selected)!;
    if (locale === 'zh-Hans') {
      const link = matches.length
        ? matches.map((key) => chineseDayLink(natal, reference, key)).join('，')
        : '与这天对照，没查到合、冲、刑或害';
      comparisons.push(person + '的日柱是' + natal + '。' + link + '。');
    }
    return {
      title: title + ' × ' + reference,
      text: matches.length ? matches.map((k) => pair.links[k]).join(' · ') : pair.noLink,
    };
  });
  return { transits, links, reference, comparisons, godNames };
}

export function chineseTimingReport(
  date: string,
  data: ReturnType<typeof timingEvidence> | null,
  cycles: ReturnType<typeof timingCycle>[],
  directions: (Direction | null)[],
) {
  const { people } = pairLabels('zh-Hans');
  const d = dayunLabels('zh-Hans');
  const hasCycle = cycles.some((cycle) => cycle.steps.length);
  const periods = cycles.map(({ disabled, label, steps, active }, index) => {
    const who = people[index]!;
    if (disabled) return who + label;
    const direction = directions[index];
    if (!direction) return who + '还没选排运方向，暂不列大运。';
    const prefix = who + d[direction] + '，';
    if (active === 'outside') return prefix + '所选月份不在这八段大运内。';
    if (active === 'overlap') return prefix + '所选月份可能正逢大运交接，无法确定属于哪一段。';
    if (typeof active === 'number') {
      const step = steps[active]!;
      return prefix + '所选月份属于' + step.name + '运，约从' + step.age + '开始。';
    }
    return prefix + '约从' + steps[0]!.age + '起，依次是' + steps.map((s) => s.name).join('、') + '。';
  });
  const method = '大运每十年一段，起点按出生时间和节气估算到月（' + CYCLE_METHOD + '）。';
  if (!data)
    return hasCycle
      ? [method, ...periods, '顺排从出生时往后数到下一个节，逆排往前数到上一个节，每三天折算一年。']
      : [];
  const names = data.transits.map(({ name, value }) => name + value).join('、');
  const gods = data.godNames.map((list, i) => people[i] + list.join('、')).join('，');
  return [
    date +
      (data.reference ? ' 是' + data.reference + '日。' : ' 的干支未定。') +
      '日柱是八字里代表出生日的两个字。',
    ...data.comparisons,
    '这些说法不能预测婚姻，也不能替你们选日子。可以一起核对预算和家人的行程。',
    ...(hasCycle ? [method] : []),
    ...periods,
    '按新加坡正午计算，立春换年，交节换月。' + names + '。',
    '把年、月、日的第一个字分别和你们日柱的第一个字比较，得到的关系叫十神。依次是' + gods + '。',
  ];
}
