import { civilParts } from '../domain/civil-date';
import { requestPrivate, calculatePrivate } from './privateAdapter';
import {
  isPrivateBirth,
  firstBirthYear,
  lastBirthYear,
  type PrivateBirth,
  type RecordInput,
} from './privateInput';
import type { BaziResult } from './protocol';

export type LunarDate = { year: number; month: number; day: number; leap: boolean };
export type ReviewedBirth = RecordInput & { offsetSeconds: number; lunar: LunarDate | null };
export type CalendarKind = 'civil' | 'lunar' | 'leap';

function lunarLabel(raw: unknown): LunarDate | null {
  if (typeof raw !== 'number' || !Number.isInteger(raw)) return null;
  const leap = raw >= 100000000;
  const n = raw - (leap ? 100000000 : 0);
  const year = Math.floor(n / 10000),
    month = Math.floor(n / 100) % 100,
    day = n % 100;
  if (year < firstBirthYear - 1 || year > lastBirthYear || month < 1 || month > 12 || day < 1 || day > 30)
    return null;
  return { year, month, day, leap };
}

export function validLunarDraft(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !!lunarLabel(Number(date.replaceAll('-', '')));
}

function civilLabel(raw: number) {
  const value = String(raw);
  const date = value.slice(0, 4) + '-' + value.slice(4, 6) + '-' + value.slice(6);
  if (!civilParts(date)) throw new Error('invalid-reply');
  return date;
}

export async function resolveBirth(
  record: RecordInput,
  kind: CalendarKind,
  signal: AbortSignal,
): Promise<ReviewedBirth> {
  const reply = await requestPrivate({ action: 'review', input: record.data, kind }, signal);
  if (!Array.isArray(reply) || reply.length !== 3) throw new Error('invalid-reply');
  const [civil, lunar, offsetSeconds] = reply;
  const data: PrivateBirth = { ...record.data, date: civilLabel(civil) };
  if (
    !isPrivateBirth(data) ||
    !Number.isInteger(offsetSeconds) ||
    offsetSeconds < 21600 ||
    offsetSeconds > 32400
  )
    throw new Error('invalid-reply');
  const expected = Number(record.data.date.replaceAll('-', ''));
  const parsed = lunarLabel(lunar);
  if (
    kind === 'civil' ? civil !== expected : !parsed || lunar !== expected + (kind === 'leap' ? 100000000 : 0)
  )
    throw new Error('invalid-reply');
  if (!parsed && lunar !== -2) throw new Error('invalid-reply');
  return { city: record.city, data, offsetSeconds, lunar: parsed };
}

export async function getLunar(date: string, signal: AbortSignal): Promise<LunarDate> {
  const reply = await requestPrivate({ action: 'lunar', date }, signal);
  const lunar = lunarLabel(reply);
  if (!lunar) throw new Error('lunar-uncertain');
  return lunar;
}

export async function noonPillars(date: string, signal: AbortSignal): Promise<BaziResult> {
  const chart = await calculatePrivate(
    'bazi',
    { date, minute: 720, region: 'SG', longitude: null },
    0,
    signal,
  );
  if (!('pillars' in chart)) throw new Error('invalid-reply');
  return chart;
}

export function offsetLabel(seconds: number) {
  const two = (n: number) => String(n).padStart(2, '0');
  return (
    'UTC+' +
    two(Math.floor(seconds / 3600)) +
    ':' +
    two(Math.floor(seconds / 60) % 60) +
    (seconds % 60 ? ':' + two(seconds % 60) : '')
  );
}
