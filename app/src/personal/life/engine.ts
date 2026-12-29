import { resolveBirth } from '../birthCalendar';
import { capitals } from '../../domain/capitals';
import { calculatePrivate, requestPrivate } from '../privateAdapter';
import type { Engine } from './facts';
import { decodeSigns } from './signs';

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
  async signs(city, data, signal) {
    const { latitude, longitude } = capitals[city]!;
    const request = { action: 'signs', input: data, place: [latitude, longitude] };
    return decodeSigns(await requestPrivate(request, signal), data.minute !== null);
  },
  async offset(city, data, signal) {
    return (await resolveBirth({ city, data }, 'civil', signal)).offsetSeconds;
  },
};
