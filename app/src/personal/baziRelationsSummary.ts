import type { Locale } from '../data/repository';
import { stems, branches } from '../domain/day-cycle';
import { baziLabels } from './baziLabels';
import { known } from './baziStrengthRules';
import { relationLabels } from './baziRelationsLabels';
import { branchRelations, stemCombination, punishmentGroups, trines } from './baziRelationsRules';
import type { BaziResult } from './protocol';

// Compare different pillar slots once. Duplicated characters stay traceable to
// their slots, but they never stand in for a missing member of a triple.
export function relationSummary(result: BaziResult, locale: Locale) {
  const l = relationLabels(locale);
  const bz = baziLabels(locale);
  const omitted: string[] = [];
  const positions = bz.names.flatMap((name, index) => {
    const p = result.pillars[index];
    if (p && known(p)) return [{ index, name, stem: p.stem, branch: p.branch }];
    omitted.push(name + ' · ' + (p && 'unavailable' in p ? bz.reason(p, index) : bz.gaps.context));
    return [];
  });
  const stemPairs: string[] = [];
  const branchPairs: string[] = [];
  const groups: string[] = [];
  const monthLinks = new Set<string>();
  let monthTrine = false;
  for (const [i, a] of positions.entries()) {
    for (const b of positions.slice(i + 1)) {
      const element = stemCombination(a.stem, b.stem);
      const source = a.name + ' / ' + b.name;
      if (element !== null)
        stemPairs.push([stems[a.stem]! + stems[b.stem]!, bz.elements[element], source].join(' · '));
      const labels = branchRelations(a.branch, b.branch).map((kind) => {
        if (kind !== 'punish') return l[kind];
        if (a.branch === b.branch) return l.self;
        return a.branch === 0 || b.branch === 0 ? l.punish : l.link;
      });
      if (labels.length) {
        branchPairs.push([branches[a.branch]! + branches[b.branch]!, ...labels, source].join(' · '));
        if (a.index === 1 || b.index === 1) for (const label of labels) monthLinks.add(label);
      }
    }
  }

  function group(ids: readonly number[], element: number | null) {
    const members = positions.filter((p) => ids.includes(p.branch));
    const missing = ids.filter((id) => !members.some((p) => p.branch === id));
    if (missing.length > 1 || (missing.length && element === null)) return;
    const fullName = ids.map((id) => branches[id]).join('');
    const evidence = members.map((p) => p.name + ' ' + branches[p.branch]).join(' / ');
    if (missing.length) {
      groups.push(
        [
          omitted.length ? l.uncertainTrine : l.partialTrine,
          evidence,
          l.missing + ' ' + branches[missing[0]!],
        ].join(' · '),
      );
      return;
    }
    const label = element === null ? l.triple : l.trine + ' · ' + bz.elements[element];
    groups.push([fullName, label, evidence].join(' · '));
    if (members.some((p) => p.index === 1)) {
      monthLinks.add(label);
      if (element !== null) monthTrine = true;
    }
  }
  for (const item of trines) group(item.branches, item.element);
  for (const ids of punishmentGroups) group(ids, null);
  const sections =
    positions.length < 2
      ? []
      : [
          { title: l.stems, lines: stemPairs },
          { title: l.branches, lines: branchPairs },
          { title: l.groups, lines: groups },
        ].map(({ title, lines }) => ({ title, lines: lines.length ? lines : [l.none] }));
  return {
    title: l.title,
    missing: omitted.length ? [...omitted, positions.length < 2 ? l.insufficient : l.incomplete] : [],
    sections,
    note: l.note,
    monthLinks: Array.from(monthLinks),
    monthTrine,
  };
}
