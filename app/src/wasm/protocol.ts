import type { EngineErrorReason, RawCell } from './engine';

export type WorkerRequest =
  | { type: 'init'; id: number; wasmUrl: string }
  | { type: 'month'; id: number; startJdn: number; days: number };
export type WorkerFailure = EngineErrorReason | 'fetch-failed' | 'not-ready' | 'bad-request';
export type WorkerResponse =
  | { type: 'ready'; id: number }
  | { type: 'month'; id: number; cells: RawCell[] }
  | { type: 'error'; id: number; reason: WorkerFailure };
