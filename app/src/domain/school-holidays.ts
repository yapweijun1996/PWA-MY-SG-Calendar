import { civilParts } from './civil-date';
import { isRegion } from './regions';

// School holidays are not public holidays: they have their own pack and never enter leave plans.
// Contract: docs/DATA-CONTRACT.md#school-holidays
export const schoolLevels = ['kindergarten', 'primary', 'secondary', 'jc1'] as const;
export type SchoolLevel = (typeof schoolLevels)[number];
export interface SchoolSource {
  id: string;
  country: 'MY' | 'SG';
  publisher: string;
  title: string;
  url: string;
  verifiedAt: string;
  sha256?: string;
}
export interface SchoolHoliday {
  id: string;
  /** A break between terms, or a single extra day (or run of days) without lessons. */
  kind: 'break' | 'day-off';
  nameKey: string;
  /** Both dates are included. */
  startDate: string;
  endDate: string;
  country: 'MY' | 'SG';
  subdivisionIds: string[];
  /** Absent means that the notice names no level. */
  levels?: SchoolLevel[];
  sourceRefs: string[];
}
export interface SchoolPack {
  schemaVersion: 1;
  kind: 'school-holidays';
  years: number[];
  verifiedAt: string;
  sources: SchoolSource[];
  records: SchoolHoliday[];
}

const object = (v: unknown): v is Record<string, unknown> =>
  Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 1000;
const date = (v: unknown): v is string => typeof v === 'string' && Boolean(civilParts(v));
const list = (v: unknown): v is string[] => Array.isArray(v) && v.every(text) && new Set(v).size === v.length;

export function validateSchoolPack(value: unknown): SchoolPack {
  if (
    !object(value) ||
    value.schemaVersion !== 1 ||
    value.kind !== 'school-holidays' ||
    !Array.isArray(value.years) ||
    !value.years.length ||
    !value.years.every(Number.isInteger) ||
    !date(value.verifiedAt) ||
    !Array.isArray(value.sources) ||
    !Array.isArray(value.records)
  )
    throw new Error('Invalid school pack');
  const sources = new Map<string, unknown>();
  for (const s of value.sources) {
    if (
      !object(s) ||
      !text(s.id) ||
      sources.has(s.id) ||
      (s.country !== 'MY' && s.country !== 'SG') ||
      !text(s.publisher) ||
      !text(s.title) ||
      !text(s.url) ||
      !/^https:\/\/[^/]+\//.test(s.url) ||
      !date(s.verifiedAt) ||
      (s.sha256 !== undefined && !/^[a-f0-9]{64}$/.test(String(s.sha256)))
    )
      throw new Error('Invalid school source');
    sources.set(s.id, s.country);
  }
  const ids = new Set<string>();
  for (const r of value.records) {
    if (
      !object(r) ||
      !text(r.id) ||
      ids.has(r.id) ||
      (r.kind !== 'break' && r.kind !== 'day-off') ||
      !text(r.nameKey) ||
      !date(r.startDate) ||
      !date(r.endDate) ||
      r.endDate < r.startDate ||
      !value.years.some((y) => String(r.startDate) <= `${y}-12-31` && String(r.endDate) >= `${y}-01-01`) ||
      (r.country !== 'MY' && r.country !== 'SG') ||
      !list(r.subdivisionIds) ||
      // A Malaysian notice always names its states; an empty list would silently mean everywhere.
      (r.country === 'MY') !== r.subdivisionIds.length > 0 ||
      !r.subdivisionIds.every((id) => isRegion(id) && id.startsWith('MY-')) ||
      (r.levels !== undefined &&
        (!list(r.levels) ||
          !r.levels.length ||
          !r.levels.every((l) => schoolLevels.includes(l as SchoolLevel)))) ||
      !list(r.sourceRefs) ||
      !r.sourceRefs.length ||
      !r.sourceRefs.every((id) => sources.get(id) === r.country)
    )
      throw new Error('Invalid school record');
    ids.add(r.id);
  }
  return value as unknown as SchoolPack;
}

/** Records for one region, by start date. */
export function schoolSchedule(pack: SchoolPack | null, region: string): SchoolHoliday[] {
  if (!pack || !isRegion(region)) return [];
  return pack.records
    .filter((r) => (region === 'SG' ? r.country === 'SG' : r.subdivisionIds.includes(region)))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}
export const schoolOn = (pack: SchoolPack | null, region: string, on: string) =>
  schoolSchedule(pack, region).filter((r) => r.startDate <= on && r.endDate >= on);
