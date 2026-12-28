import { civilParts } from '../domain/civil-date';

export const firstBirthYear = 1900;
export const lastBirthYear = 2100;

export type PrivateBirth = {
  date: string;
  minute: number | null;
  region: 'SG' | 'MY' | 'EAST';
  longitude: number | null;
};

export type RecordInput = { city: string; data: PrivateBirth };

export function isPrivateBirth(input: unknown): input is PrivateBirth {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false;
  const keys = Object.keys(input);
  if (keys.length !== 4 || !['date', 'minute', 'region', 'longitude'].every((k) => keys.includes(k)))
    return false;
  const { date, minute, region, longitude } = input as Partial<PrivateBirth>;
  const parts = typeof date === 'string' ? civilParts(date) : null;
  if (!parts || parts.year < firstBirthYear || parts.year > lastBirthYear) return false;
  if (region !== 'SG' && region !== 'MY' && region !== 'EAST') return false;
  if (
    minute !== null &&
    !(typeof minute === 'number' && Number.isInteger(minute) && minute >= 0 && minute < 1440)
  )
    return false;
  return (
    longitude === null ||
    (minute !== null && typeof longitude === 'number' && longitude >= 99 && longitude <= 120)
  );
}

export function birthRegion(city: string): PrivateBirth['region'] {
  return city === 'SG' ? 'SG' : ['MY-12', 'MY-13', 'MY-15'].includes(city) ? 'EAST' : 'MY';
}

export function sameRecord(a: RecordInput, b: RecordInput) {
  return (
    a.city === b.city &&
    a.data.date === b.data.date &&
    a.data.minute === b.data.minute &&
    a.data.region === b.data.region &&
    a.data.longitude === b.data.longitude
  );
}
