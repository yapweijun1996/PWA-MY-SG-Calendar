import { addDays, civilInstant, weekday } from './civil-date';
import { holidayQuery, type CalendarEvent, type HolidayPack } from './holidays';

export function distance(from: string, to: string) {
  return (civilInstant(to).getTime() - civilInstant(from).getTime()) / 86400000;
}

// Keep applicability, de-duplication and dispute handling in the authoritative query.
const schedules = new WeakMap<HolidayPack, Map<string, ReturnType<typeof holidayQuery>['records']>>();
export function schedule(pack: HolidayPack | null, region: string) {
  if (!pack) return [];
  let byRegion = schedules.get(pack);
  if (!byRegion) schedules.set(pack, (byRegion = new Map()));
  let rows = byRegion.get(region);
  if (!rows) {
    const dates = new Set(pack.records.map((r) => r.date));
    rows = [...dates].sort().flatMap((date) => holidayQuery(date, region, pack).records);
    byRegion.set(region, rows);
  }
  return rows;
}

/** Days a leave plan may rely on: confirmed, and not left to the employer or sector. */
export const dependable = (event: CalendarEvent) => event.status === 'verified' && !event.entitlement;

export function breaks(holidays: Set<string>, weekendStart: number, today: string) {
  const weekend = (d: string) => (weekday(d) - weekendStart + 7) % 7 < 2;
  const off = (d: string) => weekend(d) || holidays.has(d);
  const results = new Map<string, { start: string; end: string; leave: string | null; length: number }>();
  // Grow each holiday block naturally, then bridge one workday to another block.
  for (const date of holidays) {
    if (date < today || weekend(date)) continue;
    let start = date,
      end = date;
    while (start > today && off(addDays(start, -1))) start = addDays(start, -1);
    while (off(addDays(end, 1))) end = addDays(end, 1);
    function save(first: string, last: string, leave: string | null) {
      const length = distance(first, last) + 1;
      if (length >= 3) results.set(first + last, { start: first, end: last, leave, length });
    }
    save(start, end, null);
    for (const direction of [-1, 1]) {
      const leave = addDays(direction < 0 ? start : end, direction);
      let edge = addDays(leave, direction);
      if (edge < today || !off(edge)) continue;
      while (addDays(edge, direction) >= today && off(addDays(edge, direction)))
        edge = addDays(edge, direction);
      save(direction < 0 ? edge : start, direction > 0 ? edge : end, leave);
    }
  }
  return [...results.values()].sort((a, b) => a.start.localeCompare(b.start) || b.length - a.length);
}
