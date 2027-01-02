/// <reference lib="webworker" />
import { chartAsset } from './chartAsset';
import { allowsChartOrigin, isPrivateRequest } from './privateProtocol';
import { isPrivateBirth, type PrivateBirth } from './privateInput';
import type { CalendarKind } from './birthCalendar';

type Lookup =
  | { action: 'review'; input: PrivateBirth; kind: CalendarKind }
  | { action: 'lunar'; date: string }
  | { action: 'signs'; input: PrivateBirth; place: [latitude: number, longitude: number] };
function lookup(value: unknown): value is Lookup {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const req = value as Partial<Lookup>;
  if (req.action === 'lunar')
    return (
      Object.keys(value).length === 2 &&
      isPrivateBirth({ date: req.date, region: 'SG', minute: null, longitude: null })
    );
  if (req.action === 'signs')
    return (
      Object.keys(value).length === 3 &&
      isPrivateBirth(req.input) &&
      Array.isArray(req.place) &&
      req.place.length === 2 &&
      req.place.every((n) => Number.isFinite(n))
    );
  if (req.action !== 'review' || Object.keys(value).length !== 3 || !req.input) return false;
  if (req.kind === 'civil') return isPrivateBirth(req.input);
  if (req.kind !== 'lunar' && req.kind !== 'leap') return false;
  return (
    typeof req.input.date === 'string' &&
    /^\d{4}-(0[1-9]|1[012])-(0[1-9]|[12]\d|30)$/.test(req.input.date) &&
    isPrivateBirth({ ...req.input, date: '2000-01-01' })
  );
}
function calendarError(code: number) {
  return (
    [
      'engine-failed',
      'invalid-birth',
      'lunar-uncertain',
      'outside-range',
      'clock-gap',
      'clock-fold',
      'clock-change',
    ][-code] ?? 'engine-failed'
  );
}
declare const self: DedicatedWorkerGlobalScope;

async function run(data: unknown) {
  if (!allowsChartOrigin(self.location) || (!isPrivateRequest(data) && !lookup(data))) return 'bad-request';
  const url = new URL('../wasm/private.wasm', self.location.href);
  const response = await chartAsset(url);
  if (!response.ok) return 'fetch-failed';
  const bytes = await response.arrayBuffer();
  try {
    const { instance } = await WebAssembly.instantiate(bytes);
    const {
      private_abi,
      private_calculate,
      private_field,
      private_offset_seconds,
      private_lunar,
      private_gregorian,
      private_signs,
    } = instance.exports;
    if (
      typeof private_abi !== 'function' ||
      private_abi() !== 2 ||
      typeof private_lunar !== 'function' ||
      typeof private_gregorian !== 'function' ||
      typeof private_offset_seconds !== 'function' ||
      typeof private_calculate !== 'function' ||
      typeof private_field !== 'function'
    )
      return 'abi-mismatch';
    if ('action' in data) {
      if (data.action === 'lunar') {
        const lunar = private_lunar(Number(data.date.replaceAll('-', '')));
        return lunar > 0 ? lunar : calendarError(lunar);
      }
      if (data.action === 'signs') {
        // Added without a new ABI: a page kept from an earlier release must still accept the new engine.
        if (typeof private_signs !== 'function') return 'abi-mismatch';
        const { date, minute, region } = data.input;
        const count = private_signs(
          Number(date.replaceAll('-', '')),
          minute ?? -1,
          { SG: 0, MY: 1, EAST: 2 }[region],
          ...data.place,
        );
        // Venus and Mars follow the six counted fields.
        return count === 6 ? Array.from({ length: 10 }, (_, i) => private_field(i)) : 'bad-request';
      }
      const { kind, input } = data;
      const raw = Number(input.date.replaceAll('-', ''));
      const civil = kind === 'civil' ? raw : private_gregorian(raw, Number(kind === 'leap'));
      if (civil <= 0) return calendarError(civil);
      const offset = private_offset_seconds(
        civil,
        input.minute ?? -1,
        { SG: 0, MY: 1, EAST: 2 }[input.region],
      );
      if (offset <= 0) return calendarError(offset);
      const lunar = private_lunar(civil);
      if (lunar < 0 && (kind !== 'civil' || lunar !== -2)) return calendarError(lunar);
      return [civil, lunar, offset];
    }
    const { method, input, policy } = data;
    const count = private_calculate(
      method === 'bazi' ? 0 : 1,
      Number(input.date.replaceAll('-', '')),
      input.minute ?? -1,
      { SG: 0, MY: 1, EAST: 2 }[input.region],
      policy,
      input.longitude ?? 0,
    );
    if (count === 0) return 'bad-request';
    if (method === 'bazi' ? count !== 32 : count !== 1 && count !== 46) return 'engine-failed';
    return Array.from({ length: count }, (_, i) => private_field(i));
  } catch {
    return 'engine-failed';
  }
}

self.addEventListener(
  'message',
  (event: MessageEvent<unknown>) => {
    void run(event.data).then(
      (result) => self.postMessage(result),
      () => self.postMessage('fetch-failed'),
    );
  },
  { once: true },
);
