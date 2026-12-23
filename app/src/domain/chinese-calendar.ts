import { addDays, civilInstant, civilParts } from './civil-date';

export type LunarSourceKind = 'hko-csv' | 'meeus-computed';
export interface Source {
  id: string;
  year: number;
  kind?: LunarSourceKind;
  file: string;
  url: string;
  sha256: string;
  retrievedAt: string;
  terms: string;
  attribution: string;
}
export interface LunarRecord {
  date: string;
  month: number;
  day: number;
  leapMonth: boolean;
  yearCycle: string;
  zodiac: string;
  sourceId: string;
}
export type ChinesePackMethod = 'hko-table' | 'hko-table+meeus-computed';
export interface ChinesePack {
  schemaVersion: 1;
  kind: 'chinese-calendar';
  method: ChinesePackMethod;
  version: string;
  start: string;
  end: string;
  verifiedAt: string;
  sources: Source[];
  records: LunarRecord[];
}
export type CalendarResult =
  | { status: 'available'; method: ChinesePackMethod; version: string; record: LunarRecord }
  | { status: 'unavailable'; reason: 'invalid-date' | 'not-downloaded' | 'outside-range' };

// Any whole-year range inside the supported civil range is accepted, so a pack already saved on a
// device stays valid after an update and a newly published year needs no app release.
function shape(range: string | undefined) {
  const match = /^(\d{4})-(\d{4})$/.exec(range ?? '');
  const first = Number(match?.[1]),
    last = Number(match?.[2]);
  if (!match || first < 1900 || last > 2100 || first > last) return undefined;
  const start = `${first}-01-01`,
    end = `${last}-12-31`;
  return {
    start,
    end,
    years: Array.from({ length: last - first + 1 }, (_, index) => first + index),
    count: (civilInstant(end).getTime() - civilInstant(start).getTime()) / 86400000 + 1,
  };
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function validateChinesePack(value: unknown): ChinesePack {
  const match =
    object(value) && typeof value.version === 'string'
      ? /^(hko|lunar)-(\d{4}-\d{4})-[a-f0-9]{12}$/.exec(value.version)
      : null;
  const expected = match ? shape(match[2]) : undefined;
  const legacy = match?.[1] === 'hko';
  const expectedMethod: ChinesePackMethod = legacy ? 'hko-table' : 'hko-table+meeus-computed';
  if (
    !object(value) ||
    !expected ||
    value.schemaVersion !== 1 ||
    value.kind !== 'chinese-calendar' ||
    value.method !== expectedMethod ||
    value.start !== expected.start ||
    value.end !== expected.end ||
    typeof value.verifiedAt !== 'string' ||
    !civilParts(value.verifiedAt) ||
    !Array.isArray(value.sources) ||
    value.sources.length !== expected.years.length ||
    !Array.isArray(value.records) ||
    value.records.length !== expected.count
  )
    throw new Error('Invalid Chinese calendar pack');
  const sources = new Set<string>();
  const years = new Set<number>();
  const sourceByYear = new Map<number, { id: string; kind: LunarSourceKind }>();
  for (const source of value.sources) {
    if (
      !object(source) ||
      typeof source.year !== 'number' ||
      !expected.years.includes(source.year) ||
      years.has(source.year)
    )
      throw new Error('Invalid source provenance');
    const kind: LunarSourceKind | undefined =
      source.kind === undefined
        ? legacy
          ? 'hko-csv'
          : undefined
        : source.kind === 'hko-csv' || source.kind === 'meeus-computed'
          ? source.kind
          : undefined;
    if (!kind || (legacy && kind !== 'hko-csv')) throw new Error('Invalid source provenance');
    const hko = kind === 'hko-csv';
    if (
      (hko && source.id !== `hko-${source.year}`) ||
      (!hko && source.id !== `meeus-${source.year}`) ||
      (hko && source.file !== `${source.year}.csv`) ||
      (!hko && source.file !== `meeus-${source.year}.csv`) ||
      (hko
        ? source.url !==
          `https://data.weather.gov.hk/weatherAPI/hko_data/calendar/nongli_calendar_${source.year}.csv`
        : source.url !== 'https://www.hko.gov.hk/en/gts/time/conversion.htm') ||
      typeof source.sha256 !== 'string' ||
      !/^[a-f0-9]{64}$/.test(source.sha256) ||
      typeof source.retrievedAt !== 'string' ||
      !Number.isFinite(Date.parse(source.retrievedAt)) ||
      source.terms !== (hko ? 'https://data.gov.hk/en/terms-and-conditions' : 'MIT') ||
      typeof source.attribution !== 'string' ||
      source.attribution.length < 20 ||
      source.attribution.length > 500 ||
      sources.has(String(source.id))
    )
      throw new Error('Invalid source provenance');
    sources.add(String(source.id));
    years.add(source.year);
    sourceByYear.set(source.year, { id: String(source.id), kind });
  }
  for (let index = 0; index < value.records.length; index++) {
    const row: unknown = value.records[index];
    const source = object(row) ? sourceByYear.get(Number(String(row.date).slice(0, 4))) : undefined;
    if (
      !object(row) ||
      row.date !== addDays(value.start, index) ||
      !source ||
      row.sourceId !== source.id ||
      typeof row.month !== 'number' ||
      !Number.isInteger(row.month) ||
      row.month < 1 ||
      row.month > 12 ||
      typeof row.day !== 'number' ||
      !Number.isInteger(row.day) ||
      row.day < 1 ||
      row.day > 30 ||
      typeof row.leapMonth !== 'boolean' ||
      typeof row.yearCycle !== 'string' ||
      !/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]年$/.test(row.yearCycle) ||
      typeof row.zodiac !== 'string' ||
      !/^[鼠牛虎兔龍蛇馬羊猴雞狗豬]$/.test(row.zodiac)
    )
      throw new Error('Invalid lunar record or coverage');
  }
  return value as unknown as ChinesePack;
}

/** 30 (月大) or 29 (月小), read from the pack; null when the month runs past its last day. */
export function lunarMonthLength(record: LunarRecord, pack: ChinesePack | null): 29 | 30 | null {
  const last = chineseLookup(addDays(record.date, 30 - record.day), pack);
  if (last.status !== 'available') return null;
  return last.record.day === 30 ? 30 : 29;
}

export function chineseLookup(date: string, pack: ChinesePack | null): CalendarResult {
  if (!civilParts(date)) return { status: 'unavailable', reason: 'invalid-date' };
  if (!pack) return { status: 'unavailable', reason: 'not-downloaded' };
  if (date < pack.start || date > pack.end) return { status: 'unavailable', reason: 'outside-range' };
  // Validated packs hold one record per day from `start`, so the day offset is the index.
  const offset = (civilInstant(date).getTime() - civilInstant(pack.start).getTime()) / 86400000;
  const indexed = pack.records[offset];
  const record = indexed?.date === date ? indexed : pack.records.find((row) => row.date === date);
  return record
    ? { status: 'available', method: pack.method, version: pack.version, record }
    : { status: 'unavailable', reason: 'not-downloaded' };
}
