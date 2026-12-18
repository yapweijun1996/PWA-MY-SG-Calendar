import type { AstroDay, EngineErrorReason, RawCell } from './engine';

export type WorkerRequest =
  | { type: 'init'; id: number; wasmUrl: string }
  | { type: 'month'; id: number; startJdn: number; days: number }
  | { type: 'astro'; id: number; jdn: number }
  | { type: 'astros'; id: number; startJdn: number; days: number };
export type WorkerFailure = EngineErrorReason | 'fetch-failed' | 'not-ready' | 'bad-request';
export type WorkerResponse =
  | { type: 'ready'; id: number }
  | { type: 'month'; id: number; cells: RawCell[] }
  | { type: 'astro'; id: number; day: AstroDay | null }
  | { type: 'astros'; id: number; days: (AstroDay | null)[] }
  | { type: 'error'; id: number; reason: WorkerFailure };
