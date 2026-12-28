import { cyclePosition, stems, branches } from '../domain/day-cycle';
import type { BaziResult, Pillar } from './protocol';
import { transitGod } from './timelineRules';

export const STRENGTH_VERSION = 'BZ-QI-1';
// Zi through Hai. Only the first member has special meaning (principal qi).
export const hidden = [
  '癸',
  '己癸辛',
  '甲丙戊',
  '乙',
  '戊乙癸',
  '丙戊庚',
  '丁己',
  '己丁乙',
  '庚壬戊',
  '辛',
  '戊辛丁',
  '壬甲',
].map((group) => Array.from(group, (s) => stems.indexOf(s)));

type Known = Exclude<Pillar, { unavailable: string }>;
export function known(p: Pillar): p is Known {
  return (
    !!p &&
    'stem' in p &&
    Number.isInteger(p.stem) &&
    !!stems[p.stem] &&
    Number.isInteger(p.branch) &&
    !!hidden[p.branch] &&
    p.element === Math.floor(p.stem / 2) &&
    cyclePosition(p.stem, p.branch) !== null
  );
}

// Ordered by the generating cycle from the principal month element.
// The names describe relations to the month, never a strength score.
export function seasonalState(command: number, element: number) {
  return (['wang', 'xiang', 'si', 'qiu', 'xiu'] as const)[(element + 5 - command) % 5]!;
}

// One BZ-MONTH-1 decision for the chart, report and all eight comparisons.
export function natalEvidence(result: BaziResult) {
  const pillars = Array.from(result.pillars);
  if (pillars.length !== 4 || !pillars.every(known)) return null;
  const [year, month, day, hour] = pillars as [Known, Known, Known, Known];
  const visible = [year, month, hour];
  if (day.tenGod !== null || visible.some((p) => p.tenGod !== transitGod(result, p))) return null;
  const monthStems = hidden[month.branch]!;
  const main = monthStems[0]!;
  const command = Math.floor(main / 2);
  const master = day.element;
  const resource = (master + 4) % 5;
  const supported = command === master || command === resource;
  const support = visible.filter((p) => p.element === master || p.element === resource);
  const rows = Array.from({ length: 5 }, (_, element) => ({
    element,
    state: seasonalState(command, element),
    exposed: pillars.filter((p) => p.element === element).map((p) => p.stem),
    roots: pillars.flatMap((p, i) =>
      hidden[p.branch]!.some((s) => Math.floor(s / 2) === element) ? [i] : [],
    ),
  }));
  const roots = rows[master]!.roots;
  const stronger = supported && roots.length > 0 && support.length > 0 && support.length < visible.length;
  const weaker = !supported && roots.length === 0 && support.length === 1;
  const target = stronger ? (master + 1) % 5 : resource;
  const companion = stronger ? (master + 2) % 5 : master;
  const external = (id: number) => visible.some((p) => p.element === id);
  const use = (stronger || weaker) && external(target) ? target : null;
  const favour =
    use !== null && (external(companion) || rows[companion]!.roots.length > 0) ? companion : null;
  return {
    result,
    pillars,
    day,
    month,
    visible,
    monthStems,
    main,
    command,
    master,
    rows,
    roots,
    supported,
    support,
    stronger,
    weaker,
    use,
    favour,
  };
}
export type Natal = NonNullable<ReturnType<typeof natalEvidence>>;

// Each decade is compared directly with the same natal chart. A preceding
// decade never becomes an extra pillar in the next one.
export function decadeEvidence(chart: Natal, step: { stem: number; branch: number }) {
  function describe(stem: number) {
    const element = Math.floor(stem / 2);
    return {
      stem,
      element,
      god: transitGod(chart.result, { stem, branch: step.branch })!,
      match: element === chart.use ? 'use' : element === chart.favour ? 'favour' : null,
    } as const;
  }
  return {
    stem: describe(step.stem),
    branch: branches[step.branch]!,
    principal: describe(hidden[step.branch]![0]!),
  };
}

export function compareDecades(
  chart: Natal,
  selected: { stem: number; branch: number },
  other: { stem: number; branch: number },
) {
  const a = decadeEvidence(chart, selected);
  const b = decadeEvidence(chart, other);
  const elements = (d: typeof a) => new Set([d.stem.element, d.principal.element]);
  const left = elements(a);
  const right = elements(b);
  return {
    selected: a,
    other: b,
    additions: [...left].filter((id) => !right.has(id)),
    removals: [...right].filter((id) => !left.has(id)),
    shared: [...left].filter((id) => right.has(id)),
  };
}
