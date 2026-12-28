import { isPrivateBirth, type PrivateBirth } from './privateInput';
import { decode, type Method, type ZiweiResult } from './protocol';
import type { PrivateBazi } from './privateAdapter';

type PrivateRequest = { method: Method; input: PrivateBirth; policy: number };

export function isLoopback({ protocol, hostname }: Pick<Location, 'protocol' | 'hostname'>) {
  return (
    (protocol === 'http:' || protocol === 'https:') && ['127.0.0.1', 'localhost', '[::1]'].includes(hostname)
  );
}

export function allowsChartOrigin(site: Pick<Location, 'protocol' | 'hostname' | 'origin'>) {
  if (import.meta.env.MODE === 'mobile-charts')
    return site.protocol === 'https:' && site.origin === import.meta.env.VITE_CHART_ORIGIN;
  // The opt-in BaZi build also calculates on the one origin it was released for.
  if (__BAZI__ && site.protocol === 'https:' && site.origin === import.meta.env.VITE_BAZI_ORIGIN) return true;
  return isLoopback(site);
}

export function isPrivateRequest(value: unknown): value is PrivateRequest {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  if (keys.length !== 3 || !['method', 'input', 'policy'].every((k) => keys.includes(k))) return false;
  const { method, input, policy } = value as Partial<PrivateRequest>;
  return (
    isPrivateBirth(input) &&
    (method === 'bazi' || (method === 'ziwei' && input.longitude === null)) &&
    (policy === 0 || policy === 1 || policy === 2)
  );
}

export function decodePrivate({ method, input }: PrivateRequest, data: unknown): PrivateBazi | ZiweiResult {
  if (method === 'ziwei') {
    const result = decode(method, data);
    if ('pillars' in result) throw new Error('invalid-reply');
    return result;
  }
  if (!Array.isArray(data) || data.length !== 32) throw new Error('invalid-reply');
  const chart = decode(method, data.slice(0, 29));
  if (!('pillars' in chart)) throw new Error('invalid-reply');
  const [solarMinute, solarDayShift, correction] = data.slice(29);
  if (input.longitude === null) {
    if (solarMinute !== -1 || solarDayShift !== 0 || correction !== 0) throw new Error('invalid-reply');
    return { ...chart, solarMinute: null, solarDayShift: 0, correction: null };
  }
  if (
    input.minute === null ||
    !Number.isFinite(correction) ||
    correction < -165 ||
    correction > 110 ||
    !Number.isInteger(solarMinute) ||
    solarMinute < 0 ||
    solarMinute >= 1440 ||
    ![-1, 0, 1].includes(solarDayShift) ||
    Math.floor(input.minute + correction) !== solarMinute + 1440 * solarDayShift
  )
    throw new Error('invalid-reply');
  return { ...chart, solarMinute, solarDayShift, correction };
}
