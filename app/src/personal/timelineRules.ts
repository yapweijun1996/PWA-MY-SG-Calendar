import { addDays, addMonths, civilInstant, civilParts } from '../domain/civil-date';
import { chineseLookup, type ChinesePack } from '../domain/chinese-calendar';
import { cycleName } from '../domain/day-cycle';
import type { ResearchFacts } from '../wasm/research';
import { annualLayer, type Chart } from './ziweiLayers';
import { stemRelation, type BaziResult, type Pillar } from './protocol';

export const timelineMethod = 'chart-timeline/v1';
export type Lunar = Chart['lunar'];
export type Lookup<T> = (date: string, signal: AbortSignal) => Promise<T>;
export type Transit = { stem: number; branch: number } | Extract<Pillar, { unavailable: string }>;

export function timelineBounds(birth: string, extended: boolean) {
  const first = extended ? '1900-01-01' : '2026-01-01';
  const end = extended ? '2100-12-31' : '2028-12-31';
  const start = birth > first ? birth : first;
  return civilParts(birth) && start <= end ? { start, end } : null;
}

export function timelineStep(date: string, unit: number, offset: number) {
  return unit === 2 ? addDays(date, offset) : addMonths(date, unit === 1 ? offset : 12 * offset);
}

// Public examples use the existing +08:00 pilot, never the private chart worker.
export function pilotNoon(date: string) {
  return civilInstant(date).getTime() / 86400000 + 2440587.5 + (12 - 8) / 24;
}

export function pilotPillars(facts: ResearchFacts): Transit[] {
  return [
    ...[facts.year, facts.month].map((field): Transit =>
      field.status === 'available'
        ? field.value
        : { unavailable: field.reason === 'uncertain-boundary' ? 'boundary' : 'context' },
    ),
    facts.day,
  ];
}

export function pilotLunar(date: string, pack: ChinesePack | null): Lunar | null {
  const entry = chineseLookup(date, pack);
  if (entry.status !== 'available' || date < '2026-01-01' || date > '2028-12-31') return null;
  const { yearCycle, month, day, leapMonth, sourceId } = entry.record;
  const y = Number(date.slice(0, 4));
  if (sourceId !== 'hko-' + y) return null;
  const year = [y, y - 1].find((v) => cycleName((v - 1984) % 10, (v - 1984) % 12).name + '年' === yearCycle);
  return year === undefined ? null : { year, month, day, leap: leapMonth };
}

// Match the core's ten_god ordering. The target chart's own day master is irrelevant.
export function transitGod(natal: BaziResult, transit: Transit) {
  const master = natal.pillars[2];
  if (!master || 'unavailable' in master || 'unavailable' in transit) return null;
  return stemRelation(master.stem, transit.stem);
}

export function timelinePalaces(chart: Chart, lunar: Lunar) {
  const annual = annualLayer(chart, lunar.year);
  if (
    !annual ||
    !Number.isInteger(lunar.month) ||
    lunar.month < 1 ||
    lunar.month > 12 ||
    !Number.isInteger(lunar.day) ||
    lunar.day < 1 ||
    lunar.day > 30
  )
    return null;
  // Month one starts at Dou Jun, day one starts at the month palace.
  const douJun = (annual.branch + 12 - (chart.lunar.month - 1) + chart.hourBranch) % 12;
  const month = (douJun + lunar.month - 1) % 12;
  const day = (month + lunar.day - 1) % 12;
  const leap = chart.lunar.leap || lunar.leap;
  const ids = [annual.branch, month, day].map((branch, i) => {
    if (i > 0 && leap) return null;
    const id = chart.palaces.findIndex((p) => p.branch === branch);
    return id < 0 ? null : id;
  });
  return { age: annual.age, ids, leap, cycle: cycleName(annual.stem, annual.branch).name };
}
