import { firstBirthYear, lastBirthYear } from './privateInput';
import { civilInstant, civilParts } from '../domain/civil-date';
import { cycleName, cyclePosition } from '../domain/day-cycle';
import type { BaziResult, Pillar } from './protocol';

export type Direction = 'forward' | 'reverse';
export const CYCLE_METHOD = 'DY-JIE-1';
export const READING_METHOD = 'TG-VISIBLE-1';
type Known = Exclude<Pillar, { unavailable: string }>;
type Period = Known & { period: [number, number] };

const DAY = 1440;
// Match the Rust solar screen plus one second for UTC versus UT1.
const MARGIN = 20 + 1 / 60;
const MINUTES_PER_MONTH = (3 * DAY) / 12;

function hasPeriod(p: Pillar | undefined): p is Period {
  return (
    !!p &&
    'stem' in p &&
    !!p.period &&
    p.period.every(Number.isFinite) &&
    cyclePosition(p.stem, p.branch) !== null
  );
}

export type Basis = {
  month: Period;
  birth: number;
};
export type Missing = 'time' | 'boundary' | 'context';

export function cycleBasis(
  result: BaziResult,
  date: string,
  minute: number | null,
  offsetSeconds = 28800,
): Basis | Missing {
  if (minute === null) return 'time';
  const parts = civilParts(date);
  if (
    !parts ||
    parts.year < firstBirthYear ||
    parts.year > lastBirthYear ||
    !Number.isInteger(minute) ||
    minute < 0 ||
    minute >= DAY
  )
    return 'context';
  const [year, month] = result.pillars;
  if (!hasPeriod(year) || !hasPeriod(month)) {
    return [year, month].some((p) => p && 'unavailable' in p && p.unavailable === 'boundary')
      ? 'boundary'
      : 'context';
  }
  // Historical offsets can include seconds. Solar corrections never change elapsed time to a jie.
  const birth = civilInstant(date).getTime() / 86400000 + 2440587.5 + (minute - offsetSeconds / 60) / DAY;
  for (const {
    period: [previous, next],
  } of [year, month]) {
    if (birth < previous || birth >= next) return 'context';
    if ((birth - previous) * DAY <= MARGIN || (next - birth) * DAY <= MARGIN + 1) return 'boundary';
  }
  if (month.period[0] < year.period[0] || month.period[1] > year.period[1]) return 'context';
  return { month, birth };
}

export function decades({ month, birth }: Basis, direction: Direction, count = 8) {
  const forward = direction === 'forward';
  const step = forward ? 1 : -1;
  const term = month.period[forward ? 1 : 0];
  const minutes = (term - birth) * step * DAY;
  // Birth denotes [minute, minute+1). Moving later shortens a forward gap
  // and lengthens a reverse gap. Round only after widening both endpoints.
  const lower = Math.round((minutes - MARGIN - (forward ? 1 : 0)) / MINUTES_PER_MONTH);
  const upper = Math.round((minutes + MARGIN + (forward ? 0 : 1)) / MINUTES_PER_MONTH);
  const base = cyclePosition(month.stem, month.branch)! - 1;
  return Array.from({ length: count }, (_, i) => {
    const index = (base + step * (i + 1) + 60) % 60;
    return {
      stem: index % 10,
      branch: index % 12,
      ...cycleName(index % 10, index % 12),
      earliest: lower + i * 120,
      latest: upper + i * 120,
    };
  });
}

// Only explain named relationships supplied by the core for this chart.
export function visibleRelations({ pillars }: BaziResult) {
  const day = pillars[2];
  if (!day || 'unavailable' in day) return null;
  const rows = pillars.flatMap((p, index) =>
    index === 2 || 'unavailable' in p || p.tenGod === null
      ? []
      : [{ index, stem: p.stem, element: p.element, god: p.tenGod }],
  );
  return rows.length ? { day, rows } : null;
}
