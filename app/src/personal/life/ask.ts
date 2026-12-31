// One question about this moment: the board of the double hour now, and the boards of the hours after it.
// What the boards mean, and every word, comes from circle.ts.
import { childVoice } from './compose';
import { capitals } from '../../domain/capitals';
import { addDays, regionalToday } from '../../domain/civil-date';
import { boardOf, type Board } from './board';
import type { Circle } from './circle';
import { birthData, mod, type Engine } from './facts';

export const matters = ['money', 'job', 'love', 'exam', 'trip', 'lost', 'fight'] as const;
export type Matter = (typeof matters)[number];
/** A double hour: civil date and minutes when it starts and ends. `end` may pass midnight. */
export type Hour = { date: string; start: number; end: number; board: Board };
export type Answer = {
  title: string;
  tag: string;
  level: 'good' | 'fair' | 'bad';
  /** Sky, ground, people, spirits: whether each one helps. */
  signs: { name: string; ok: boolean }[];
  lines: string[];
  todo: string;
  /** Later hours that are good for the same question. */
  better: string[];
  why: string;
  /** The nine palaces as shown, south at the top. */
  plate: { name: string; text: string[]; mark: boolean }[];
};
export type Moment = { place: string; today: string; civil: string; solar: string; now: Hour; later: Hour[] };

const clock = (minute: number) =>
  `${String(Math.floor(mod(minute, 1440) / 60)).padStart(2, '0')}:${String(mod(minute, 60)).padStart(2, '0')}`;
export const clockOf = clock;

/** `now` in the solar time of a place. The engine gives the correction; it changes under a minute in a day. */
export async function momentAt(
  place: string,
  now: Date,
  engine: Engine,
  signal: AbortSignal,
): Promise<Moment> {
  if (!capitals[place]) throw new Error('place');
  const date = regionalToday(() => now);
  const minute = mod(Math.floor(now.getTime() / 60_000) + 480, 1440);
  const data = birthData({ name: '', sex: 'male', city: place, date, minute, solar: true, policy: 2 });
  const { solarMinute, solarDayShift } = await engine.chart(data, 2, signal);
  if (solarMinute === null) throw new Error('unavailable');
  // Minutes of solar time since civil midnight of `date`.
  const solar = solarMinute + 1440 * solarDayShift;
  const shift = Math.floor(solar) - minute;
  const first = Math.floor((Math.floor(solar) + 60) / 120);
  const hours = Array.from({ length: 25 }, (_, i): Hour => {
    const n = first + i;
    // 子 starts at 23:00 and belongs to the next day.
    const start = n * 120 - 60 - shift,
      day = Math.floor(start / 1440);
    return {
      date: addDays(date, day),
      start: mod(start, 1440),
      end: mod(start, 1440) + 120,
      board: boardOf(addDays(date, Math.floor(n / 12)), mod(n, 12)),
    };
  });
  return {
    place,
    today: date,
    civil: clock(minute),
    solar: clock(Math.floor(solar)),
    now: hours[0]!,
    later: hours.slice(1),
  };
}
export const askNow = (
  circle: Circle,
  topic: Matter,
  { now, later, today }: Moment,
  child: boolean,
): Answer => {
  const result = circle.ask.answer(topic, now, later, today);
  if (!child) return result;
  return {
    ...result,
    title: childVoice(result.title),
    lines: result.lines.map(childVoice),
    todo: childVoice(result.todo),
    why: childVoice(result.why),
  };
};
