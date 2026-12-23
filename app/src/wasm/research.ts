// ABI 4: internal A2–A4 research; ABI 5 adds daily deity. No activity, personal or display decisions.
export const FACT_WIDTH = 26;
export const DEITY_WIDTH = 15;
export type FactMethod = 'jie-date-v1' | 'jie-instant-v1';
export interface FactQuery {
  method: FactMethod;
  value: number; // civil JDN or UT Julian day, respectively
}
const shift = 0.5 + 8 / 24;
const animals = [
  'rat',
  'ox',
  'tiger',
  'rabbit',
  'dragon',
  'snake',
  'horse',
  'goat',
  'monkey',
  'rooster',
  'dog',
  'pig',
] as const;
const directions = ['north', 'east', 'south', 'west'] as const;
const officers = [
  'jian',
  'chu',
  'man',
  'ping',
  'ding',
  'zhi',
  'po',
  'wei',
  'cheng',
  'shou',
  'kai',
  'bi',
] as const;
export const deities = [
  ['qing-long', 'yellow'],
  ['ming-tang', 'yellow'],
  ['tian-xing', 'black'],
  ['zhu-que', 'black'],
  ['jin-kui', 'yellow'],
  ['tian-de', 'yellow'],
  ['bai-hu', 'black'],
  ['yu-tang', 'yellow'],
  ['tian-lao', 'black'],
  ['xuan-wu', 'black'],
  ['si-ming', 'yellow'],
  ['gou-chen', 'black'],
] as const;
const paths = ['yellow', 'black'] as const;
export const researchMethods = {
  day: 'chinese-day-name/d60-v1',
  officer: 'XJ04-OFFICER/v1',
  opposition: 'day-branch/opposite-six-v1',
  animal: 'branch-animal/zi-rat-v1',
  sha: 'day-sha/opposite-trine-v1',
} as const;
export const deityMethods = {
  day: researchMethods.day,
  deity: 'XJ07-DAY-DEITY/v1',
} as const;
export interface TermWindow {
  longitude: number;
  utJd: number;
  earliest: number;
  latest: number;
}
export interface SolarPillar {
  stem: number;
  branch: number;
  start: TermWindow;
  end: TermWindow;
}
type Field<T> =
  | { status: 'available'; value: T }
  | { status: 'unavailable'; reason: 'uncertain-boundary' | 'missing-context' };
export interface ResearchFacts extends FactQuery {
  jdn: number;
  methods: typeof researchMethods;
  day: { position: number; stem: number; branch: number };
  year: Field<SolarPillar>;
  month: Field<SolarPillar>;
  officer: Field<(typeof officers)[number]>;
  opposition: { branch: number; animal: (typeof animals)[number] };
  sha: (typeof directions)[number];
}
export type DeityName = (typeof deities)[number][0];
export type DeityPath = (typeof deities)[number][1];
export interface DeityFacts extends FactQuery {
  jdn: number;
  methods: typeof deityMethods;
  day: { position: number; stem: number; branch: number };
  month: Field<SolarPillar>;
  deity: Field<{ anchorBranch: number; deity: DeityName; path: DeityPath }>;
}
export function validQuery(q: FactQuery): boolean {
  return q.method === 'jie-date-v1'
    ? Number.isInteger(q.value) && q.value >= 1721426 && q.value <= 5373484
    : q.method === 'jie-instant-v1' &&
        Number.isFinite(q.value) &&
        q.value >= 1721426 - shift &&
        q.value < 5373485 - shift;
}

const isIndex = (n: number, size: number) => Number.isInteger(n) && n >= 0 && n < size;

function decodeWindow(at: (i: number) => number, i: number, civil: boolean, ut: number): TermWindow | null {
  const longitude = at(i),
    utJd = at(i + 1),
    earliest = at(i + 2),
    latest = at(i + 3);
  if (!isIndex(longitude, 360) || longitude % 30 !== 15 || Math.abs(utJd - ut) > 370 || earliest > latest)
    return null;
  const project = (t: number) => (civil ? Math.floor(t + shift) - shift : t);
  if (earliest !== project(utJd - 20 / 1440) || latest !== project(utJd + 20 / 1440)) return null;
  return { longitude, utJd, earliest, latest };
}

function decodePillar(
  row: number[],
  at: (i: number) => number,
  i: number,
  civil: boolean,
  ut: number,
  annual: boolean,
): Field<SolarPillar> | null {
  const stem = at(i),
    branch = at(i + 1);
  if (stem === -3 || stem === -4) {
    if (!row.slice(i + 1, i + 10).every((n) => n === 0)) return null;
    return { status: 'unavailable', reason: stem === -3 ? 'uncertain-boundary' : 'missing-context' };
  }
  const start = decodeWindow(at, i + 2, civil, ut),
    end = decodeWindow(at, i + 6, civil, ut);
  if (
    !isIndex(stem, 10) ||
    !isIndex(branch, 12) ||
    stem % 2 !== branch % 2 ||
    !start ||
    !end ||
    start.latest > ut ||
    ut >= end.earliest
  )
    return null;
  if (
    annual ? start.longitude !== 315 || end.longitude !== 315 : end.longitude !== (start.longitude + 30) % 360
  )
    return null;
  return { status: 'available', value: { stem, branch, start, end } };
}

// Validate both numeric boundaries (WASM and structured clone) with the same decoder.
export function decodeFacts(q: FactQuery, raw: unknown): ResearchFacts | null {
  if (!validQuery(q) || !Array.isArray(raw) || raw.length !== FACT_WIDTH) return null;
  const row: number[] = Array.from(raw);
  if (!row.every(Number.isFinite)) return null;
  const at = (i: number) => row[i] ?? NaN;
  const civil = q.method === 'jie-date-v1';
  const jdn = civil ? q.value : Math.floor(q.value + shift);
  const ut = civil ? jdn - shift : q.value;
  const position = at(1);
  const animal = animals[at(3)];
  const sha = directions[at(4)];
  if (
    jdn < 2461042 ||
    jdn > 2462137 ||
    at(0) !== jdn ||
    !isIndex(position - 1, 60) ||
    !isIndex(at(2), 12) ||
    at(2) !== at(3) ||
    !animal ||
    !sha
  )
    return null;
  const year = decodePillar(row, at, 6, civil, ut, true),
    month = decodePillar(row, at, 16, civil, ut, false);
  if (!year || !month || (year.status === 'unavailable' && at(16) !== at(6))) return null;
  let officer: ResearchFacts['officer'];
  if (month.status === 'unavailable') {
    if (at(5) !== at(16)) return null;
    officer = month;
  } else {
    const name = officers[at(5)];
    if (!name) return null;
    officer = { status: 'available', value: name };
  }
  return {
    method: q.method,
    value: q.value,
    methods: researchMethods,
    jdn,
    day: { position, stem: (position - 1) % 10, branch: (position - 1) % 12 },
    year,
    month,
    officer,
    opposition: { branch: at(2), animal },
    sha,
  };
}

// ABI 5 daily deity record. The A1 day remains independent when the month is unavailable.
export function decodeDeity(q: FactQuery, raw: unknown): DeityFacts | null {
  if (!validQuery(q) || !Array.isArray(raw) || raw.length !== DEITY_WIDTH) return null;
  const row: number[] = Array.from(raw);
  if (!row.every(Number.isFinite)) return null;
  const at = (i: number) => row[i] ?? NaN;
  const civil = q.method === 'jie-date-v1';
  const jdn = civil ? q.value : Math.floor(q.value + shift);
  const ut = civil ? jdn - shift : q.value;
  const position = at(1);
  if (jdn < 2461042 || jdn > 2462137 || at(0) !== jdn || !isIndex(position - 1, 60)) return null;
  const month = decodePillar(row, at, 2, civil, ut, false);
  if (!month) return null;
  const day = { position, stem: (position - 1) % 10, branch: (position - 1) % 12 };
  let deity: DeityFacts['deity'];
  if (month.status === 'unavailable') {
    if (at(12) !== at(2) || at(13) !== at(2) || at(14) !== at(2)) return null;
    deity = month;
  } else {
    const anchor = at(12);
    const expectedAnchor = (2 * month.value.branch + 8) % 12;
    const identity = deities[at(13)];
    const path = paths[at(14)];
    if (
      !isIndex(anchor, 12) ||
      anchor !== expectedAnchor ||
      !identity ||
      !path ||
      path !== identity[1] ||
      at(13) !== (day.branch + 12 - anchor) % 12
    )
      return null;
    deity = { status: 'available', value: { anchorBranch: anchor, deity: identity[0], path } };
  }
  return {
    method: q.method,
    value: q.value,
    methods: deityMethods,
    jdn,
    day,
    month,
    deity,
  };
}
