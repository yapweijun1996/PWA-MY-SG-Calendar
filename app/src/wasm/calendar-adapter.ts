// Adapter between the UI and the Rust engine worker. Used only for solar terms and moon phases
// (requirement R07, `use-astro.ts`); lunar, Saka and Hijri in the UI still come from the TypeScript
// domain. If the worker or module cannot start, callers get `status: 'unavailable'` and must say so;
// the adapter never returns guessed dates.
import { addDays, civilInstant } from '../domain/civil-date';
import { EXPECTED_ABI, isDayPosition, MAX_DAYS, type AstroDay, type RawCell } from './engine';
import {
  decodeDeity,
  decodeFacts,
  validQuery,
  type DeityFacts,
  type FactQuery,
  type ResearchFacts,
} from './research';
import {
  capabilities,
  WORKER_PROTOCOL,
  type WorkerFailure,
  type WorkerRequest,
  type WorkerResponse,
} from './protocol';

export interface DayCells extends RawCell {
  date: string;
}
export interface CalendarAdapter {
  /** Internal D60 parity path. Rejects unsupported modules rather than guessing a value. */
  dayPosition(date: string): Promise<number>;
  /** Internal pilot. No personal data or user-facing decisions. */
  researchOnDate(date: string): Promise<ResearchFacts>;
  researchAtUt(utJd: number): Promise<ResearchFacts>;
  /** Internal A5 pilot. No hourly, advice or user-facing decisions. */
  deityOnDate(date: string): Promise<DeityFacts>;
  deityAtUt(utJd: number): Promise<DeityFacts>;
  month(startDate: string, days: number): Promise<DayCells[]>;
  /** Solar term and moon phase of a civil date; `null` outside 1900-2100. Rejects if the worker fails. */
  astro(date: string): Promise<AstroDay | null>;
  /** `astro` for `days` consecutive dates from `startDate` in one worker round trip (at most MAX_DAYS). */
  astroRange(startDate: string, days: number): Promise<(AstroDay | null)[]>;
  dispose(): void;
}
type Failure = WorkerFailure | 'worker-failed' | 'timeout' | 'disposed';
export class CalendarRequestError extends Error {
  constructor(readonly reason: Failure) {
    super(reason);
  }
}
export type AdapterResult =
  { status: 'ready'; adapter: CalendarAdapter } | { status: 'unavailable'; reason: Failure };

export interface WorkerLike {
  postMessage(message: WorkerRequest): void;
  terminate(): void;
  addEventListener(type: 'message', listener: (event: MessageEvent<WorkerResponse>) => void): void;
  addEventListener(type: 'error', listener: () => void): void;
}
export interface AdapterOptions {
  wasmUrl: string;
  workerFactory?: () => WorkerLike;
  timeoutMs?: number;
}

const jdn = (date: string) => Math.round(civilInstant(date).getTime() / 86_400_000) + 2_440_588;
const defaultFactory = (): WorkerLike =>
  new Worker(new URL('../workers/calendar.worker.ts', import.meta.url), { type: 'module' });

export async function createCalendarAdapter(options: AdapterOptions): Promise<AdapterResult> {
  const timeoutMs = options.timeoutMs ?? 5000;
  let worker: WorkerLike;
  try {
    worker = (options.workerFactory ?? defaultFactory)();
  } catch {
    return { status: 'unavailable', reason: 'worker-failed' };
  }
  let nextId = 1;
  const pending = new Map<
    number,
    { resolve(response: WorkerResponse): void; reject(reason: Failure): void }
  >();
  let stopped: Failure | undefined;
  const stop = (reason: Failure) => {
    if (stopped) return;
    stopped = reason;
    for (const entry of pending.values()) entry.reject(reason);
    pending.clear();
    worker.terminate();
  };
  worker.addEventListener('message', ({ data }) => {
    const entry = pending.get(data?.id);
    if (!entry) return; // Ignore duplicates and late replies.
    pending.delete(data.id);
    if (data.type === 'error') entry.reject(data.reason);
    else entry.resolve(data);
  });
  worker.addEventListener('error', () => stop('worker-failed'));
  const call = (build: (id: number) => WorkerRequest) =>
    new Promise<WorkerResponse>((resolve, reject) => {
      if (stopped) return reject(new CalendarRequestError(stopped));
      const id = nextId++;
      const timer = setTimeout(() => stop('timeout'), timeoutMs);
      pending.set(id, {
        resolve: (response) => {
          clearTimeout(timer);
          resolve(response);
        },
        reject: (reason) => {
          clearTimeout(timer);
          reject(new CalendarRequestError(reason));
        },
      });
      try {
        worker.postMessage(build(id));
      } catch {
        stop('worker-failed');
      }
    });
  let supportsPosition: boolean;
  let supportsResearch: boolean;
  let supportsDeity: boolean;
  try {
    const init = await call((id) => ({ type: 'init', id, wasmUrl: options.wasmUrl }));
    if (init.type !== 'ready' || init.protocol !== WORKER_PROTOCOL || !Array.isArray(init.capabilities))
      throw new CalendarRequestError('invalid-reply');
    if (init.abi !== 2 && init.abi !== 3 && init.abi !== 4 && init.abi !== EXPECTED_ABI)
      throw new CalendarRequestError('abi-mismatch');
    supportsPosition = init.abi !== 2;
    supportsResearch = init.abi >= 4;
    supportsDeity = init.abi === EXPECTED_ABI;
    const required = capabilities(init.abi);
    if (init.capabilities.length !== required.length || !required.every((c) => init.capabilities.includes(c)))
      throw new CalendarRequestError('invalid-reply');
  } catch (error) {
    const reason = error instanceof CalendarRequestError ? error.reason : 'worker-failed';
    stop(reason);
    return { status: 'unavailable', reason };
  }
  const research = async (query: FactQuery) => {
    if (!supportsResearch) throw new CalendarRequestError('unsupported-capability');
    if (!validQuery(query)) throw new CalendarRequestError('bad-request');
    const response = await call((id) => ({ type: 'research', id, ...query }));
    if (response.type !== 'research' || response.method !== query.method || response.value !== query.value)
      throw new CalendarRequestError('invalid-reply');
    const facts = decodeFacts(query, response.fields);
    if (!facts) throw new CalendarRequestError('invalid-reply');
    return facts;
  };
  const deity = async (query: FactQuery) => {
    if (!supportsDeity) throw new CalendarRequestError('unsupported-capability');
    if (!validQuery(query)) throw new CalendarRequestError('bad-request');
    const response = await call((id) => ({ type: 'deity', id, ...query }));
    if (response.type !== 'deity' || response.method !== query.method || response.value !== query.value)
      throw new CalendarRequestError('invalid-reply');
    const facts = decodeDeity(query, response.fields);
    if (!facts) throw new CalendarRequestError('invalid-reply');
    return facts;
  };
  return {
    status: 'ready',
    adapter: {
      async researchOnDate(date) {
        return research({ method: 'jie-date-v1', value: jdn(date) });
      },
      researchAtUt(value) {
        return research({ method: 'jie-instant-v1', value });
      },
      async deityOnDate(date) {
        return deity({ method: 'jie-date-v1', value: jdn(date) });
      },
      deityAtUt(value) {
        return deity({ method: 'jie-instant-v1', value });
      },
      async dayPosition(date) {
        if (!supportsPosition) throw new CalendarRequestError('unsupported-capability');
        const day = jdn(date);
        const response = await call((id) => ({ type: 'day-position', id, jdn: day }));
        if (response.type !== 'day-position' || response.jdn !== day || !isDayPosition(response.position))
          throw new CalendarRequestError('invalid-reply');
        return response.position;
      },
      async month(startDate, days) {
        if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS)
          throw new RangeError('Invalid month request');
        const start = jdn(startDate);
        const response = await call((id) => ({ type: 'month', id, startJdn: start, days }));
        if (response.type !== 'month' || response.cells.length !== days)
          throw new CalendarRequestError('invalid-reply');
        return response.cells.map((cell, index) => ({ date: addDays(startDate, index), ...cell }));
      },
      async astro(date) {
        const response = await call((id) => ({ type: 'astro', id, jdn: jdn(date) }));
        if (response.type !== 'astro') throw new CalendarRequestError('invalid-reply');
        return response.day;
      },
      async astroRange(startDate, days) {
        if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS)
          throw new RangeError('Invalid astronomy range');
        const start = jdn(startDate);
        const response = await call((id) => ({ type: 'astros', id, startJdn: start, days }));
        if (response.type !== 'astros' || response.days.length !== days)
          throw new CalendarRequestError('invalid-reply');
        return response.days;
      },
      dispose() {
        stop('disposed');
      },
    },
  };
}
