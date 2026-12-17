// EXPERIMENTAL: loads the Rust calendar-wasm module (see docs/ARCHITECTURE.md, "Proposed:
// Rust calendar engine"). Not used by the app yet; the TypeScript domain stays the reference.

/** Must equal `abi_version()` exported by crates/calendar-wasm. */
export const EXPECTED_ABI = 1;
export const MAX_DAYS = 62;

export interface LunarCell { month: number; day: number; leap: boolean; uncertain: boolean }
export interface YmdCell { year: number; month: number; day: number }
/** `null` means unavailable or outside the covered range, never an invented value. */
export interface RawCell { lunar: LunarCell | null; saka: YmdCell | null; hijri: YmdCell | null }
export interface Engine { month(startJdn: number, days: number): RawCell[] }
export type EngineErrorReason = 'invalid-module' | 'abi-mismatch' | 'build-failed';

export class EngineLoadError extends Error {
  readonly reason: EngineErrorReason;
  constructor(reason: EngineErrorReason) { super(reason); this.reason = reason; }
}

interface Exports {
  memory: WebAssembly.Memory;
  abi_version(): number;
  lunar_build(firstYear: number, lastYear: number): number;
  buffer_alloc(count: number): number;
  month_batch(startJdn: number, days: number, out: number): void;
}

function isExports(value: WebAssembly.Exports): value is WebAssembly.Exports & Exports {
  return value['memory'] instanceof WebAssembly.Memory
    && ['abi_version', 'lunar_build', 'buffer_alloc', 'month_batch'].every(name => typeof value[name] === 'function');
}

const ymd = (packed: number): YmdCell | null => packed < 0 ? null
  : { year: Math.floor(packed / 10000), month: Math.floor(packed / 100) % 100, day: packed % 100 };
const lunar = (packed: number): LunarCell | null => packed < 0 ? null
  : { month: packed & 255, day: (packed >> 8) & 255, leap: ((packed >> 16) & 1) === 1, uncertain: ((packed >> 17) & 1) === 1 };

export async function loadEngine(bytes: BufferSource, years: { first: number; last: number } = { first: 2026, last: 2029 }): Promise<Engine> {
  let exports: WebAssembly.Exports;
  try {
    exports = (await WebAssembly.instantiate(bytes, {})).instance.exports;
  } catch {
    throw new EngineLoadError('invalid-module');
  }
  if (!isExports(exports)) throw new EngineLoadError('invalid-module');
  if (exports.abi_version() !== EXPECTED_ABI) throw new EngineLoadError('abi-mismatch');
  if (exports.lunar_build(years.first, years.last) < 0) throw new EngineLoadError('build-failed');
  const pointer = exports.buffer_alloc(MAX_DAYS * 3);
  return {
    month(startJdn, days) {
      if (!Number.isInteger(startJdn) || !Number.isInteger(days) || days < 1 || days > MAX_DAYS) throw new RangeError('Invalid month request');
      exports.month_batch(startJdn, days, pointer);
      // Memory may have grown since the last call, so build the view on every call.
      const view = new Int32Array(exports.memory.buffer, pointer, days * 3);
      return Array.from({ length: days }, (_, index) => ({
        lunar: lunar(view[index * 3] ?? -1), saka: ymd(view[index * 3 + 1] ?? -1), hijri: ymd(view[index * 3 + 2] ?? -1),
      }));
    },
  };
}
