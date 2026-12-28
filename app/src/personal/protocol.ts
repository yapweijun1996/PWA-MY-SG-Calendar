import { cyclePosition } from '../domain/day-cycle';
import { hourStem } from '../domain/day-hours';

export function stemRelation(master: number, stem: number) {
  const direction = (Math.floor(stem / 2) + 5 - Math.floor(master / 2)) % 5;
  return direction * 2 + ((master ^ stem) & 1);
}

export type Method = 'bazi' | 'ziwei';
export type Pillar =
  | {
      stem: number;
      branch: number;
      element: number;
      tenGod: number | null;
      period: [number, number] | null;
    }
  | { unavailable: 'time' | 'boundary' | 'context' };
export type BaziResult = {
  pillars: Pillar[];
  hourBasis: number | null;
};
export type ZiweiResult =
  | {
      lunar: { year: number; month: number; day: number; leap: boolean };
      effectiveMonth: number;
      hourBranch: number;
      body: number;
      bureau: number;
      palaces: { stem: number; branch: number }[];
      stars: number[];
    }
  | { unavailable: 'time' | 'lunar' | 'rollover' | 'context' };

type Selection = { method: Method; example: number; policy: number };

function integer(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

export function isSelection(value: unknown): value is Selection {
  if (typeof value !== 'object' || !value || Object.keys(value).length !== 3) return false;
  const { method, example, policy } = value as Partial<Selection>;
  return (method === 'bazi' || method === 'ziwei') && integer(example, 0, 5) && integer(policy, 0, 2);
}

function check(valid: boolean): asserts valid {
  if (!valid) throw new Error('invalid-reply');
}

function field(value: unknown, min: number, max: number) {
  check(integer(value, min, max));
  return value;
}

const stem = (n: unknown) => field(n, 0, 9);
const branch = (n: unknown) => field(n, 0, 11);

// ABI 1 uses seven fields per pillar. Missing numbers are encoded as -1.
function bazi(row: number[]): BaziResult {
  check(row.length === 29);
  const pillars = Array.from({ length: 4 }, (_, i): Pillar => {
    const p = 7 * i;
    const status = field(row[p], 0, 3);
    if (status !== 0) {
      check(row.slice(p + 1, p + 7).every((n) => n === -1));
      return { unavailable: (['time', 'boundary', 'context'] as const)[status - 1]! };
    }
    const start = row[p + 5]!,
      end = row[p + 6]!;
    if (i < 2) check(start > 2400000 && start < end && end < 2500000);
    else check(start === -1 && end === -1);
    return {
      stem: stem(row[p + 1]),
      branch: branch(row[p + 2]),
      element: field(row[p + 3], 0, 4),
      tenGod: row[p + 4] === -1 ? null : field(row[p + 4], 0, 9),
      period: i < 2 ? [start, end] : null,
    };
  });
  const hourBasis = row[28] === -1 ? null : stem(row[28]);
  check('unavailable' in pillars[3]! === (hourBasis === null));
  // Reject contradictory numeric fields before any individual or couple reading.
  const day = pillars[2]!,
    hour = pillars[3]!;
  for (const [index, pillar] of pillars.entries()) {
    if ('unavailable' in pillar) continue;
    check(cyclePosition(pillar.stem, pillar.branch) !== null);
    check(pillar.element === Math.floor(pillar.stem / 2));
    const expected = index === 2 || 'unavailable' in day ? null : stemRelation(day.stem, pillar.stem);
    check(pillar.tenGod === expected);
  }
  if ('stem' in hour) check(hourBasis !== null && hour.stem === hourStem(hourBasis, hour.branch));
  return { pillars, hourBasis };
}

function ziwei(row: number[]): ZiweiResult {
  if (row.length === 1) {
    const reasons = ['time', 'lunar', 'rollover', 'context'] as const;
    return { unavailable: reasons[field(row[0], 1, 4) - 1]! };
  }
  check(row.length === 46);
  const palaces = Array.from({ length: 12 }, (_, i) => ({
    stem: stem(row[8 + 2 * i]),
    branch: branch(row[9 + 2 * i]),
  }));
  check(new Set(palaces.map((p) => p.branch)).size === 12);
  return {
    lunar: {
      year: field(row[0], 1899, 2100),
      month: field(row[1], 1, 12),
      day: field(row[2], 1, 30),
      leap: field(row[3], 0, 1) === 1,
    },
    effectiveMonth: field(row[4], 1, 12),
    hourBranch: branch(row[5]),
    body: branch(row[6]),
    bureau: field(row[7], 2, 6),
    palaces,
    stars: row.slice(32).map(branch),
  };
}

export function decode(method: Method, data: unknown): BaziResult | ZiweiResult {
  check(Array.isArray(data) && data.length <= 46);
  for (const n of data) check(Number.isFinite(n));
  return method === 'bazi' ? bazi(data) : ziwei(data);
}
