import { resolveBirth } from '../birthCalendar';
import { calculatePrivate } from '../privateAdapter';
import type { Engine } from './facts';

/** The on-device Rust engine. Nothing leaves the browser. */
export const engine: Engine = {
  async chart(data, policy, signal) {
    const result = await calculatePrivate('bazi', data, policy, signal);
    if (!('pillars' in result)) throw new Error('invalid-reply');
    return result;
  },
  async ziwei(data, signal) {
    // Policy 0 is the leap month rule of the engine, not the 23:00 rule of the pillars.
    const result = await calculatePrivate('ziwei', data, 0, signal);
    if ('pillars' in result) throw new Error('invalid-reply');
    return result;
  },
  async offset(city, data, signal) {
    return (await resolveBirth({ city, data }, 'civil', signal)).offsetSeconds;
  },
};
