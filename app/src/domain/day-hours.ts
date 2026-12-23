import { dayCycle } from './day-cycle';

// Unreviewed traditional rules. Sources and variants: docs/TONG-SHENG-RULE-FIELDS.md, section 6
// (hours) and docs/TONG-SHENG-TABLE-FIELDS.md (fortune direction).
// The civil day changes at midnight, so 23:00-24:00 stays with the same day's 子 hour.
export type HourMark =
  | 'day-hour'
  | 'day-break'
  | 'harmony'
  | 'harm'
  | 'punishment'
  | 'horse'
  | 'salary'
  | 'noble'
  | 'office'
  | 'star'
  | 'joy'
  | 'mismatch'
  | 'road-empty'
  | 'void';
export interface DayHour {
  /** 0 = 子, 23:00-01:00. */
  branch: number;
  stem: number;
  /** Index in 青龙, 明堂, 天刑, 朱雀, 金匮, 天德, 白虎, 玉堂, 天牢, 玄武, 司命, 勾陈. */
  deity: number;
  yellow: boolean;
  marks: HourMark[];
}

const yellow = [0, 1, 4, 5, 7, 10];
// Indexed by day branch.
const punishment = [3, 10, 5, 0, 4, 8, 6, 1, 2, 9, 7, 11];
const horse = [2, 11, 8, 5];
// Indexed by day stem.
const salary = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
const noble = [
  [1, 7],
  [0, 8],
  [11, 9],
  [11, 9],
  [1, 7],
  [0, 8],
  [1, 7],
  [2, 6],
  [5, 3],
  [5, 3],
];
const office = [[9], [8], [0], [11], [3], [2], [6], [5], [1, 7], [4, 10]];
const star = [[2], [1, 11], [0, 10], [9], [8], [7], [6], [5], [4], [3]];
const joy = [2, 10, 8, 6, 4];

export function dayHours(date: string): DayHour[] | null {
  const cycle = dayCycle(date);
  if (!cycle) return null;
  const s = (cycle.position - 1) % 10,
    b = (cycle.position - 1) % 12;
  return Array.from({ length: 12 }, (_, h) => {
    const stem = (2 * (s % 5) + h) % 10;
    const deity = (h - 2 * b - 8 + 36) % 12;
    const tests: Record<HourMark, boolean | undefined> = {
      'day-hour': h === b,
      'day-break': h === (b + 6) % 12,
      harmony: (h + b) % 12 === 1,
      harm: (h + b) % 12 === 7,
      punishment: h === punishment[b],
      horse: h === horse[b % 4],
      salary: h === salary[s],
      noble: noble[s]?.includes(h),
      office: office[s]?.includes(h),
      star: star[s]?.includes(h),
      joy: h === joy[s % 5],
      mismatch: stem === (s + 6) % 10,
      'road-empty': stem >= 8,
      void: h === (b - s + 22) % 12 || h === (b - s + 23) % 12,
    };
    const marks = (Object.keys(tests) as HourMark[]).filter((mark) => tests[mark]);
    return { branch: h, stem, deity, yellow: yellow.includes(deity), marks };
  });
}

const clock = (hour: number) => String(hour).padStart(2, '0');
/** Clock time of one two-hour period within the civil day; 子 is split at midnight. */
export const hourTime = (branch: number) =>
  branch === 0 ? '00–01, 23–24' : `${clock(branch * 2 - 1)}–${clock(branch * 2 + 1)}`;
/** Clock times of several periods, with neighbours joined. */
export function hourTimes(branches: number[]) {
  const spans = branches.flatMap((h): [number, number][] =>
    h === 0
      ? [
          [0, 1],
          [23, 24],
        ]
      : [[h * 2 - 1, h * 2 + 1]],
  );
  spans.sort((a, b) => a[0] - b[0]);
  const joined: [number, number][] = [];
  for (const [from, to] of spans) {
    const last = joined.at(-1);
    if (last?.[1] === from) last[1] = to;
    else joined.push([from, to]);
  }
  return joined.map(([from, to]) => `${clock(from)}–${clock(to)}`).join(', ');
}

export type Direction =
  'north' | 'northeast' | 'east' | 'southeast' | 'south' | 'southwest' | 'west' | 'northwest';
// Owner decision 2026-12-23: the scheme common in modern calendar software. No classical source was
// found, and 玉匣记 differs for nine of the ten stems.
const fortune: Direction[] = ['north', 'southwest', 'northwest', 'southeast', 'northeast'];
export function fortuneDirection(date: string): Direction | null {
  const cycle = dayCycle(date);
  return cycle ? (fortune[(cycle.position - 1) % 5] ?? null) : null;
}
