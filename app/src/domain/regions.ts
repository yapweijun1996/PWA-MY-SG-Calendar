// ISO 3166 subdivision codes, checked against LHDN's published state-code list.
export const regions = [
  { id: 'SG', country: 'SG', name: 'Singapore' },
  ...[
    'Johor',
    'Kedah',
    'Kelantan',
    'Melaka',
    'Negeri Sembilan',
    'Pahang',
    'Pulau Pinang',
    'Perak',
    'Perlis',
    'Selangor',
    'Terengganu',
    'Sabah',
    'Sarawak',
    'Kuala Lumpur',
    'Labuan',
    'Putrajaya',
  ].map((name, index) => ({ id: `MY-${String(index + 1).padStart(2, '0')}`, country: 'MY', name })),
] as const;
export function isRegion(value: unknown): value is string {
  return typeof value === 'string' && regions.some((region) => region.id === value);
}

// Rest days by state: Kedah, Kelantan and Terengganu rest on Friday and Saturday; the others on
// Saturday and Sunday (Johor returned to Saturday/Sunday on 2025-01-01). This is the general state
// convention, not an employment rule: the planner lets the user override it. Sources: docs/DATA-SOURCES.md.
const fridayWeekend = new Set(['MY-02', 'MY-03', 'MY-11']);
/** First day of the two-day weekend as a JS weekday: 5 = Friday, 6 = Saturday. */
export function weekendStart(region: string): 5 | 6 {
  return fridayWeekend.has(region) ? 5 : 6;
}
export function isWeekend(weekday: number, region: string): boolean {
  return (weekday - weekendStart(region) + 7) % 7 < 2;
}
