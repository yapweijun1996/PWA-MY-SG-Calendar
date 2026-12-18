// Adapter between the UI and the Rust engine worker. Used only for solar terms and moon phases
// (requirement R07, `use-astro.ts`); lunar, Saka and Hijri in the UI still come from the TypeScript
// domain. If the worker or module cannot start, callers get `status: 'unavailable'` and must say so;
// the adapter never returns guessed dates.
import { addDays, civilInstant } from '../domain/civil-date';
import { MAX_DAYS, type AstroDay, type RawCell } from './engine';
import type { WorkerFailure, WorkerRequest, WorkerResponse } from './protocol';

export interface DayCells extends RawCell {
  date: string;
}
export interface CalendarAdapter {
  month(startDate: string, days: number): Promise<DayCells[]>;
  /** Solar term and moon phase of a civil date; `null` outside 1900-2100. Rejects if the worker fails. */
  astro(date: string): Promise<AstroDay | null>;
  /** `astro` for `days` consecutive dates from `startDate` in one worker round trip (at most MAX_DAYS). */
  astroRange(startDate: string, days: number): Promise<(AstroDay | null)[]>;
  dispose(): void;
}
export type AdapterResult =
  | { status: 'ready'; adapter: CalendarAdapter }
  | { status: 'unavailable'; reason: WorkerFailure | 'worker-failed' | 'timeout' };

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
    { resolve(response: WorkerResponse): void; reject(reason: 'worker-failed'): void }
  >();
  worker.addEventListener('message', (event) => {
    const entry = pending.get(event.data.id);
    if (entry) {
      pending.delete(event.data.id);
      entry.resolve(event.data);
    }
  });
  worker.addEventListener('error', () => {
    for (const entry of pending.values()) entry.reject('worker-failed');
    pending.clear();
  });
  const call = (build: (id: number) => WorkerRequest) =>
    new Promise<WorkerResponse>((resolve, reject) => {
      const id = nextId++;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject('timeout');
      }, timeoutMs);
      pending.set(id, {
        resolve: (response) => {
          clearTimeout(timer);
          resolve(response);
        },
        reject: (reason) => {
          clearTimeout(timer);
          reject(reason);
        },
      });
      worker.postMessage(build(id));
    });
  try {
    const init = await call((id) => ({ type: 'init', id, wasmUrl: options.wasmUrl }));
    if (init.type === 'error') {
      worker.terminate();
      return { status: 'unavailable', reason: init.reason };
    }
  } catch (reason) {
    worker.terminate();
    return { status: 'unavailable', reason: reason === 'timeout' ? 'timeout' : 'worker-failed' };
  }
  return {
    status: 'ready',
    adapter: {
      async month(startDate, days) {
        if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS)
          throw new RangeError('Invalid month request');
        const start = jdn(startDate);
        const response = await call((id) => ({ type: 'month', id, startJdn: start, days }));
        if (response.type !== 'month') throw new Error('Calendar engine request failed');
        return response.cells.map((cell, index) => ({ date: addDays(startDate, index), ...cell }));
      },
      async astro(date) {
        const response = await call((id) => ({ type: 'astro', id, jdn: jdn(date) }));
        if (response.type !== 'astro') throw new Error('Calendar engine request failed');
        return response.day;
      },
      async astroRange(startDate, days) {
        if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS)
          throw new RangeError('Invalid astronomy range');
        const start = jdn(startDate);
        const response = await call((id) => ({ type: 'astros', id, startJdn: start, days }));
        if (response.type !== 'astros') throw new Error('Calendar engine request failed');
        return response.days;
      },
      dispose() {
        worker.terminate();
      },
    },
  };
}
