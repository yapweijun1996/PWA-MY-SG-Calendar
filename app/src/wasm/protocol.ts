import {
  isCivilJdn,
  MAX_DAYS,
  type AstroDay,
  type CalendarAbi,
  type EngineErrorReason,
  type RawCell,
} from './engine';

import { validQuery, type FactQuery } from './research';

// Message shape is versioned separately from the underlying WASM ABI.
export const WORKER_PROTOCOL = 1;
export const DAY_POSITION = 'day-position-v1';
export const RESEARCH = 'research-a2-a4-v1';
export const DEITY = 'daily-deity-a5-v1';
type Capability = typeof DAY_POSITION | typeof RESEARCH | typeof DEITY;
export function capabilities(abi: CalendarAbi): Capability[] {
  return abi === 2
    ? []
    : abi === 3
      ? [DAY_POSITION]
      : abi === 4
        ? [DAY_POSITION, RESEARCH]
        : [DAY_POSITION, RESEARCH, DEITY];
}
export type WorkerRequest =
  | { type: 'init'; id: number; wasmUrl: string }
  | { type: 'month'; id: number; startJdn: number; days: number }
  | { type: 'astro'; id: number; jdn: number }
  | { type: 'astros'; id: number; startJdn: number; days: number }
  | { type: 'day-position'; id: number; jdn: number }
  | ({ type: 'research'; id: number } & FactQuery)
  | ({ type: 'deity'; id: number } & FactQuery);
export type WorkerFailure =
  EngineErrorReason | 'fetch-failed' | 'not-ready' | 'bad-request' | 'engine-failed';
export type WorkerResponse =
  | {
      type: 'ready';
      id: number;
      protocol: typeof WORKER_PROTOCOL;
      abi: CalendarAbi;
      capabilities: Capability[];
    }
  | { type: 'month'; id: number; cells: RawCell[] }
  | { type: 'astro'; id: number; day: AstroDay | null }
  | { type: 'astros'; id: number; days: (AstroDay | null)[] }
  | { type: 'day-position'; id: number; jdn: number; position: number }
  | ({ type: 'research'; id: number; fields: number[] } & FactQuery)
  | ({ type: 'deity'; id: number; fields: number[] } & FactQuery)
  | { type: 'error'; id: number; reason: WorkerFailure };

/** General calendar messages never carry profiles or other extra fields. */
export function isWorkerRequest(value: unknown): value is WorkerRequest {
  if (!value || typeof value !== 'object') return false;
  const r = value as WorkerRequest;
  if (!Number.isSafeInteger(r.id) || r.id < 1) return false;
  const size = Object.keys(r).length;
  switch (r.type) {
    case 'init':
      return size === 3 && typeof r.wasmUrl === 'string' && r.wasmUrl.length > 0;
    case 'research':
    case 'deity':
      return size === 4 && validQuery(r);
    case 'astro':
    case 'day-position':
      return size === 3 && isCivilJdn(r.jdn);
    case 'month':
    case 'astros':
      return (
        size === 4 &&
        isCivilJdn(r.startJdn) &&
        Number.isInteger(r.days) &&
        r.days >= 1 &&
        r.days <= MAX_DAYS &&
        isCivilJdn(r.startJdn + r.days - 1)
      );
    default:
      return false;
  }
}
