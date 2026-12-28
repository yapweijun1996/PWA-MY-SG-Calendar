import type { Locale } from '../data/repository';
import type { ZiweiResult } from './protocol';
import { natalFocus, pairFocus } from './pairZiweiInsight';
import { ziweiFacts } from './ziweiInsight';
import { cycleName } from '../domain/day-cycle';
import { depthLabels } from './ziweiDepth';
import { ziweiLabels } from './ziweiLabels';
import { annualLayer, yearCount } from './ziweiLayers';
import { pairZiweiLabels, pairYearLabels, pairZiweiChineseReport } from './pairZiweiLabels';

export const pairZiweiMethod = 'pair-ziwei/v2';
export type Charts = [ZiweiResult, ZiweiResult];

function palace(chart: ZiweiResult, locale: Locale, selected: number) {
  const l = pairZiweiLabels(locale);
  const missing = (reason: keyof typeof l.missing) => ({ reason, message: l.missing[reason] });
  if ('unavailable' in chart) return missing(chart.unavailable);
  const facts = ziweiFacts(chart, selected);
  if (!facts) return missing('context');
  const base = ziweiLabels(locale);
  const roles = depthLabels(locale);
  // Positions come from each person's own chart. Never align the two by branch.
  const rows = [facts.selected, ...facts.trines, facts.opposite].map(
    ({ id, branch, stem, stars: ids }, i) => {
      const role = i === 0 ? roles.source : i === 3 ? roles.opposite : roles.trine;
      const cycle = cycleName(stem, branch);
      const stars = ids.map((i) => base.stars[i]).join(' · ') || base.empty;
      return {
        id,
        role,
        branch,
        offset: (branch - chart.palaces[selected]!.branch + 12) % 12,
        name: l.names[id]!,
        pair: cycle.name,
        pinyin: cycle.pinyin,
        stars,
        ids,
        body: chart.body === branch,
      };
    },
  );
  return { rows, primary: rows[0]!, bureau: base.bureau[chart.bureau - 2]! } as const;
}

export function compareZiwei(charts: Charts, locale: Locale, selected: number) {
  const left = palace(charts[0], locale, selected);
  const right = palace(charts[1], locale, selected);
  const shared =
    'rows' in left && 'rows' in right ? left.primary.ids.filter((i) => right.primary.ids.includes(i)) : null;
  return { sides: [left, right] as const, shared };
}

export function pairYearRanges(charts: Charts) {
  const ranges = charts.map((chart) => {
    if ('unavailable' in chart) return null;
    const start = chart.lunar.year;
    return { start, end: start + yearCount(chart) - 1 };
  });
  // Preserve non-overlapping coverage. A year can be usable for just one person.
  const choices = [
    ...new Set(
      ranges.flatMap((range) =>
        range ? Array.from({ length: range.end - range.start + 1 }, (_, i) => range.start + i) : [],
      ),
    ),
  ].sort((a, b) => a - b);
  return { ranges, choices };
}

export function annualPalaces(charts: Charts, locale: Locale, year: number, role: number) {
  const l = pairYearLabels(locale);
  const base = pairZiweiLabels(locale);
  return charts.map((chart) => {
    if ('unavailable' in chart)
      return { reason: chart.unavailable, message: base.missing[chart.unavailable] };
    if (!Number.isInteger(year)) return { reason: 'invalid', message: l.invalid };
    const layer = annualLayer(chart, year);
    if (!layer)
      return year < chart.lunar.year
        ? { reason: 'before', message: l.before }
        : { reason: 'outside', message: l.outside };
    // Find which natal branch carries the requested annual role. Its local
    // trines and opposite inherit the original chart's star placements.
    const placement = palace(chart, locale, layer.roles.indexOf(role));
    if ('reason' in placement) return placement;
    return {
      ...placement,
      age: layer.age,
      life: layer.branch,
      cycle: cycleName(layer.stem, layer.branch).name,
      rows: placement.rows.map((row) => ({ ...row, annualName: base.names[layer.roles[row.id]!]! })),
    };
  });
}
export type AnnualPalaces = ReturnType<typeof annualPalaces>;

function chineseReport(charts: Charts, year: number | null) {
  const zh = pairZiweiChineseReport;
  const { people } = pairZiweiLabels('zh-Hans');
  const lines: string[] = [];
  for (const id of [0, 2]) {
    lines.push((id === 0 ? zh.life : zh.spouse) + (pairFocus(charts, 'zh-Hans', id) ?? ''));
    compareZiwei(charts, 'zh-Hans', id).sides.forEach((side, i) => {
      if ('reason' in side) {
        if (id === 0) lines.push(people[i] + zh.missing[side.reason]);
        return;
      }
      const p = side.primary;
      const stars = p.ids.length ? '主星是' + p.stars.replaceAll(' · ', '、') : p.stars;
      const others = side.rows
        .slice(1)
        .map((row) => row.name + ' ' + row.pair)
        .join('、');
      lines.push(`${people[i]}的${p.name}在${p.pair}，${stars}。一起看${others}。`);
    });
  }
  lines.push(zh.related, zh.scope);
  if (year !== null) {
    lines.push(Number.isInteger(year) ? zh.annual(year) : pairYearLabels('zh-Hans').invalid);
    const gaps: Record<string, string> = zh.annualMissing;
    annualPalaces(charts, 'zh-Hans', year, 2).forEach((side, i) => {
      if (!('primary' in side)) {
        lines.push(people[i] + ' · ' + (gaps[side.reason] ?? side.message));
        return;
      }
      const p = side.primary;
      const text = natalFocus(charts[i]!, 'zh-Hans', p.id) ?? '';
      lines.push(`${people[i]} · ${p.name}（${p.pair}，${p.stars.replaceAll(' · ', '、')}）。${text}`);
    });
  }
  return lines;
}

// The print excerpt is stable, independent of the interactive palace selection.
export function pairZiweiLines(charts: Charts, locale: Locale, year: number | null = null): string[] {
  if (locale === 'zh-Hans') return chineseReport(charts, year);
  const l = pairZiweiLabels(locale);
  const lines: string[] = [];
  for (const id of [0, 2]) {
    const { sides } = compareZiwei(charts, locale, id);
    const relations: string[] = [];
    sides.forEach((side, i) => {
      const prefix = [l.people[i], l.names[id]];
      if ('reason' in side) lines.push([...prefix, side.message].join(' · '));
      else {
        lines.push([...prefix, side.primary.pair, side.primary.stars].join(' · '));
        relations.push(
          l.people[i] +
            ' ' +
            side.rows
              .slice(1)
              .map((row) => row.name + ' ' + row.pair)
              .join(' / '),
        );
      }
    });
    if (relations.length)
      lines.push(
        [l.names[id], pairFocus(charts, locale, id), l.related, ...relations].filter(Boolean).join(' · '),
      );
  }
  lines.push(l.method, l.scope);
  if (year !== null) {
    const a = pairYearLabels(locale);
    lines.push(a.title + ' · ' + (Number.isInteger(year) ? year : a.invalid));
    annualPalaces(charts, locale, year, 2).forEach((side, i) => {
      const text =
        'reason' in side
          ? side.message
          : [
              a.at + ' ' + side.primary.name,
              side.primary.pair,
              side.primary.stars,
              natalFocus(charts[i]!, locale, side.primary.id),
            ]
              .filter(Boolean)
              .join(' · ');
      lines.push(l.people[i] + ' · ' + text);
    });
  }
  return lines;
}
