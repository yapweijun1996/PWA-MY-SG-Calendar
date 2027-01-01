import type { Locale } from '../data/repository';
import { stems, branches } from '../domain/day-cycle';
import { baziLabels } from './baziLabels';
import { depthLabels } from './baziDepthLabels';
import { relationSummary } from './baziRelationsSummary';
import { relationLabels } from './baziRelationsLabels';
import { RELATION_VERSION } from './baziRelationsRules';
import { seasonSummary } from './baziStrengthLabels';
import type { BaziResult } from './protocol';
import { hidden, known, natalEvidence } from './baziStrengthRules';

export const DEPTH_VERSION = 'BZ-MONTH-1';
export function depthSections(
  result: BaziResult,
  locale: Locale,
  relations = relationSummary(result, locale),
  showVerdict = true,
) {
  const l = depthLabels(locale);
  const bz = baziLabels(locale);
  const pillars = result.pillars;
  const rows = bz.names.map((name, i) => {
    const p = pillars[i];
    if (!p || !known(p)) return { name, value: l.unavailable };
    const value = hidden[p.branch]!.map((s) => stems[s] + '·' + bz.elements[Math.floor(s / 2)]).join(' / ');
    return { name: name + ' · ' + branches[p.branch], value };
  });
  const sections = [{ title: l.hidden, lines: rows.map((r) => r.name + '　' + r.value), note: l.principal }];
  const chart = natalEvidence(result);
  if (!chart) {
    return [...sections, { title: l.partialTitle, lines: [l.partial], note: '' }];
  }
  const {
    month,
    day,
    monthStems,
    main,
    command: monthElement,
    master,
    supported,
    roots,
    support,
    stronger,
    weaker,
    use,
    favour,
  } = chart;
  // Repeated exposure supplies several witnesses to one stem, not rival patterns.
  const exposed = monthStems.flatMap((stem) => {
    const positions = chart.pillars.flatMap((p, i) => (i !== 2 && p.stem === stem ? [i] : []));
    if (!positions.length) return [];
    const god = chart.pillars[positions[0]!]!.tenGod!;
    return [{ stem, positions, god }];
  });
  const principal = exposed.find((p) => p.stem === main);
  const name = (id: number) => bz.elements[id]!;
  const heading = [l.command, branches[month.branch], stems[main], name(monthElement)].join(' · ');
  let pattern: string;
  if (monthElement === master) pattern = l.peer;
  else if (!principal) pattern = l.notExposed;
  else if (exposed.length !== 1) pattern = l.mixed;
  else pattern = l.candidate(bz.gods[principal.god]!);
  const evidence = exposed.map(({ stem, positions, god }) =>
    [l.exposed, stems[stem], positions.map((i) => bz.names[i]).join(' / '), bz.gods[god]].join(' · '),
  );
  const rel = relationLabels(locale);
  sections.push({
    title: l.structure,
    lines: [
      heading,
      ...(evidence.length ? evidence : [l.exposed + ' · ' + l.none]),
      ...(relations.monthLinks.length ? [rel.monthLinks + ' · ' + relations.monthLinks.join(' / ')] : []),
      pattern,
    ],
    note: relations.monthTrine ? l.structureNote + ' ' + rel.review : l.structureNote,
  });

  const orientation = stronger ? l.strong : weaker ? l.weak : l.undecided;
  sections.push({
    title: l.strength,
    lines: [
      [bz.master, stems[day.stem], name(master)].join(' · '),
      supported ? l.inSeason : l.outSeason,
      l.root + ' · ' + (roots.map((i) => bz.names[i]).join(' / ') || l.none),
      l.support + ' · ' + (support.map((p) => stems[p.stem]).join(' / ') || l.none),
      ...(showVerdict ? [orientation] : []),
    ],
    note: l.strengthNote,
  });

  if (!showVerdict) return sections;
  const lines: string[] = [];
  if (use !== null) {
    lines.push(l.use + ' · ' + name(use), stronger ? l.drain : l.nourish);
    lines.push(favour !== null ? l.favour + ' · ' + name(favour) : l.noFavour);
  } else lines.push(l.inconclusive);
  sections.push({ title: l.balance, lines, note: l.balanceNote });
  return sections;
}

export function baziDepthReport(result: BaziResult, locale: Locale): string[] {
  const l = depthLabels(locale);
  const season = seasonSummary(result, locale);
  const relations = relationSummary(result, locale);
  return [
    l.title + ' · ' + DEPTH_VERSION,
    l.limit,
    ...depthSections(result, locale, relations).flatMap((s) => [s.title, ...s.lines, s.note].filter(Boolean)),
    relations.title,
    ...relations.missing,
    ...relations.sections.flatMap((s) => [s.title, ...s.lines]),
    relations.note,
    RELATION_VERSION,
    ...(season
      ? [
          season.title,
          ...season.rows.map((row) =>
            [row.name, row.state, row.exposed, row.roots, row.role].filter(Boolean).join(' '),
          ),
          season.note,
          season.version,
        ]
      : []),
  ];
}
