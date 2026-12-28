// Small helpers for birth details, shared by the form, the page header and the agent tools.
import { capitals } from '../../domain/capitals';
import { civilParts } from '../../domain/civil-date';
import { birthRegion } from '../privateInput';
import type { Birth } from './facts';

export const clockText = (minute: number | null) =>
  minute === null
    ? null
    : [Math.floor(minute / 60), minute % 60].map((n) => String(n).padStart(2, '0')).join(':');
export const placeName = (city: string, lang: string) => capitals[city]!.name[lang === 'zh-Hans' ? 1 : 0];
export const places = (['SG', 'MY', 'EAST'] as const).map((region) => ({
  region,
  cities: Object.keys(capitals).filter((id) => birthRegion(id) === region),
}));
/** The late-night rule matters near midnight; solar time can move a clock time by more than an hour. */
export const nearMidnight = (minute: number | null, solar: boolean) =>
  minute !== null && (minute >= 23 * 60 || (solar && minute < 90));

/** Guards a saved record, which an older version or another page may have written. */
export function isBirth(x: unknown): x is Birth {
  if (!x || typeof x !== 'object') return false;
  const b = x as Birth;
  return (
    typeof b.name === 'string' &&
    (b.sex === 'male' || b.sex === 'female') &&
    typeof b.city === 'string' &&
    Object.hasOwn(capitals, b.city) &&
    typeof b.date === 'string' &&
    !!civilParts(b.date) &&
    (b.minute === null || (Number.isInteger(b.minute) && b.minute >= 0 && b.minute < 1440)) &&
    typeof b.solar === 'boolean' &&
    [0, 1, 2].includes(b.policy)
  );
}
