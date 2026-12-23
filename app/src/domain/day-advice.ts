import { addDays } from './civil-date';
import { solarTermOn } from './sky-times';

// The monthly table of 欽定協紀辨方書 (1741). Unreviewed: docs/TONG-SHENG-RULE-FIELDS.md, section 7.
export type Named = [zh: string, en: string, ms: string, ta: string];
export interface AdvicePack {
  schemaVersion: 1;
  id: 'xieji-month-table';
  activities: Named[];
  good: [zh: string, pinyin: string][];
  bad: [zh: string, pinyin: string][];
  /** 12 solar months from 寅, 60 days each: indices of suitable, avoid, good and bad. */
  rows: [number[], number[], number[], number[]][];
}
export interface DayAdvice {
  suitable: Named[];
  avoid: Named[];
  good: [string, string][];
  bad: [string, string][];
}
/** `branch`: solar month branch, 0 = 子. `position`: day pillar, 1 to 60. */
export function dayAdvice(pack: AdvicePack, branch: number, position: number): DayAdvice | null {
  const row = pack.rows[((branch + 10) % 12) * 60 + position - 1];
  if (!row || position < 1 || position > 60) return null;
  const pick = <T>(names: T[], ids: number[]) => ids.map((id) => names[id]!);
  return {
    suitable: pick(pack.activities, row[0]),
    avoid: pick(pack.activities, row[1]),
    good: pick(pack.good, row[2]),
    bad: pick(pack.bad, row[3]),
  };
}

// Our own choice of everyday matters, not the book's: a phone shows these before the whole list.
const everyday = new Set(['嫁娶', '出行', '移徙', '开市', '求医疗病', '剃头', '修造动土', '立券', '安床']);
/** The names to show first, in the book's order: the everyday ones, filled up to six. Null: no need to fold. */
export function firstNames(names: Named[]): Set<Named> | null {
  if (names.length <= 12) return null;
  const common = names.filter(([zh]) => everyday.has(zh));
  const others = names.filter(([zh]) => !everyday.has(zh));
  return new Set([...common, ...others.slice(0, Math.max(0, 6 - common.length))]);
}

/** Days for which the same book, volumes 9 and 10, limits every monthly row to rites and cleaning. */
export type SpecialDay = 'four-partings' | 'four-severings' | 'shang-shuo' | 'month-end';
export function specialDays(
  date: string,
  { yearStem, position, lastLunarDay }: { yearStem: number | null; position: number; lastLunarDay: boolean },
): SpecialDay[] {
  const tomorrow = solarTermOn(addDays(date, 1));
  const tests: Record<SpecialDay, boolean> = {
    // The day before an equinox or solstice, and before the first day of a season.
    'four-partings': tomorrow !== null && tomorrow % 90 === 0,
    'four-severings': tomorrow !== null && tomorrow % 90 === 45,
    // 甲 year 癸亥, 乙 year 己巳, then every sixth pillar.
    'shang-shuo': yearStem !== null && position === (yearStem === 0 ? 60 : yearStem * 6),
    'month-end': lastLunarDay,
  };
  return (Object.keys(tests) as SpecialDay[]).filter((id) => tests[id]);
}
