// Loads the Rust calendar-wasm module (see docs/ARCHITECTURE.md). The app uses `astro()` for solar
// terms and moon phases; `month()` (lunar, Saka, Hijri) is experimental and unused by the UI, where
// the TypeScript domain stays the reference.

import { decodeDeity, decodeFacts, DEITY_WIDTH, FACT_WIDTH, validQuery, type FactQuery } from './research';

/** v2: astronomy/month; v3: D60; v4: A2–A4 research; v5: A5 daily deity. */
export const EXPECTED_ABI = 5;
export type CalendarAbi = 2 | 3 | 4 | typeof EXPECTED_ABI;

// Gregorian 0001-01-01..9999-12-31. Reject JS numbers that could wrap at the i32 boundary.
export const isCivilJdn = (value: number) => Number.isInteger(value) && value >= 1721426 && value <= 5373484;
export const isDayPosition = (value: number) => Number.isInteger(value) && value >= 1 && value <= 60;
export const MAX_DAYS = 62;

export interface LunarCell {
  month: number;
  day: number;
  leap: boolean;
  uncertain: boolean;
}
export interface YmdCell {
  year: number;
  month: number;
  day: number;
}
/** `null` means unavailable or outside the covered range, never an invented value. */
export interface RawCell {
  lunar: LunarCell | null;
  saka: YmdCell | null;
  hijri: YmdCell | null;
}
export type MoonPhaseId = 'new' | 'first-quarter' | 'full' | 'last-quarter';
/** `longitude` is the sun's ecliptic longitude in degrees (multiple of 15): 0 spring equinox, 270 winter solstice. */
export interface AstroDay {
  solarTerm: { longitude: number; uncertain: boolean } | null;
  moonPhase: { phase: MoonPhaseId; uncertain: boolean } | null;
}
export interface Engine {
  readonly abi: CalendarAbi;
  /** One-based D60 position. No fallback when the module lacks the capability. */
  dayPosition(jdn: number): number;
  /** Validated ABI 4 record copied before the next evaluation; never a WASM memory view. */
  factFields(query: FactQuery): number[];
  /** Validated ABI 5 daily deity record; never a WASM memory view. */
  deityFields(query: FactQuery): number[];
  month(startJdn: number, days: number): RawCell[];
  /** `null` outside the supported years 1900-2100; never a guessed value. */
  astro(jdn: number): AstroDay | null;
}
export type EngineErrorReason =
  | 'invalid-module'
  | 'abi-mismatch'
  | 'build-failed'
  | 'unsupported-capability'
  | 'outside-range'
  | 'invalid-reply';

export class EngineLoadError extends Error {
  readonly reason: EngineErrorReason;
  constructor(reason: EngineErrorReason) {
    super(reason);
    this.reason = reason;
  }
}

interface Exports {
  memory: WebAssembly.Memory;
  abi_version(): number;
  lunar_build(firstYear: number, lastYear: number): number;
  buffer_alloc(count: number): number;
  month_batch(startJdn: number, days: number, out: number): void;
  astro_day(jdn: number): number;
}

function isExports(value: WebAssembly.Exports): value is WebAssembly.Exports & Exports {
  return (
    value['memory'] instanceof WebAssembly.Memory &&
    ['abi_version', 'lunar_build', 'buffer_alloc', 'month_batch', 'astro_day'].every(
      (name) => typeof value[name] === 'function',
    )
  );
}

const ymd = (packed: number): YmdCell | null =>
  packed < 0
    ? null
    : { year: Math.floor(packed / 10000), month: Math.floor(packed / 100) % 100, day: packed % 100 };
const lunar = (packed: number): LunarCell | null =>
  packed < 0
    ? null
    : {
        month: packed & 255,
        day: (packed >> 8) & 255,
        leap: ((packed >> 16) & 1) === 1,
        uncertain: ((packed >> 17) & 1) === 1,
      };

const PHASES: Record<number, MoonPhaseId> = { 1: 'new', 2: 'first-quarter', 3: 'full', 4: 'last-quarter' };
function astroDay(packed: number): AstroDay | null {
  if (packed < 0) return null;
  const term = packed & 31;
  const phase = PHASES[(packed >> 6) & 7];
  return {
    solarTerm:
      term >= 1 && term <= 24 ? { longitude: (term - 1) * 15, uncertain: ((packed >> 5) & 1) === 1 } : null,
    moonPhase: phase ? { phase, uncertain: ((packed >> 9) & 1) === 1 } : null,
  };
}

export async function loadEngine(
  bytes: BufferSource,
  years: { first: number; last: number } = { first: 2026, last: 2029 },
): Promise<Engine> {
  let exports: WebAssembly.Exports;
  try {
    exports = (await WebAssembly.instantiate(bytes, {})).instance.exports;
  } catch {
    throw new EngineLoadError('invalid-module');
  }
  return bindEngine(exports, years);
}

/** Validate an instantiated module before exposing any operation to the worker. */
export function bindEngine(exports: WebAssembly.Exports, years: { first: number; last: number }): Engine {
  if (!isExports(exports)) throw new EngineLoadError('invalid-module');
  const abi = exports.abi_version();
  if (abi !== 2 && abi !== 3 && abi !== 4 && abi !== EXPECTED_ABI) throw new EngineLoadError('abi-mismatch');
  const position = exports['ts_day_position'];
  const evaluate = exports['ts_facts'];
  const field = exports['ts_fact'];
  const evaluateDeity = exports['ts_deity_facts'];
  const fieldDeity = exports['ts_deity_fact'];
  if (abi !== 2 && typeof position !== 'function') throw new EngineLoadError('invalid-module');
  if (abi >= 4 && (typeof evaluate !== 'function' || typeof field !== 'function'))
    throw new EngineLoadError('invalid-module');
  if (abi === EXPECTED_ABI && (typeof evaluateDeity !== 'function' || typeof fieldDeity !== 'function'))
    throw new EngineLoadError('invalid-module');

  // Only the experimental month path needs the table. Remember failure too: Rust builds once.
  let pointer: number | null | undefined;
  const monthBuffer = (): number => {
    if (pointer === undefined) {
      pointer = null;
      if (exports.lunar_build(years.first, years.last) >= 0) pointer = exports.buffer_alloc(MAX_DAYS * 3);
    }
    if (pointer === null) throw new EngineLoadError('build-failed');
    return pointer;
  };
  if (abi === 2) monthBuffer(); // Preserve v2 initialization and its failure contract.
  return {
    abi,
    dayPosition(jdn) {
      if (abi === 2 || typeof position !== 'function') throw new EngineLoadError('unsupported-capability');
      if (!isCivilJdn(jdn)) throw new RangeError('Invalid civil day');
      const value = position(jdn);
      if (value === -1) throw new EngineLoadError('outside-range');
      if (!isDayPosition(value)) throw new EngineLoadError('invalid-reply');
      return value;
    },
    factFields(query) {
      if (abi < 4 || typeof evaluate !== 'function' || typeof field !== 'function')
        throw new EngineLoadError('unsupported-capability');
      if (!validQuery(query)) throw new RangeError('Invalid facts query');
      const count = evaluate(query.method === 'jie-date-v1' ? 0 : 1, query.value);
      if (count === -1) throw new EngineLoadError('outside-range');
      if (count !== FACT_WIDTH) throw new EngineLoadError('invalid-reply');
      const row = Array.from({ length: count }, (_, i): number => field(i));
      if (!decodeFacts(query, row)) throw new EngineLoadError('invalid-reply');
      return row;
    },
    deityFields(query) {
      if (abi !== EXPECTED_ABI || typeof evaluateDeity !== 'function' || typeof fieldDeity !== 'function')
        throw new EngineLoadError('unsupported-capability');
      if (!validQuery(query)) throw new RangeError('Invalid deity query');
      const count = evaluateDeity(query.method === 'jie-date-v1' ? 0 : 1, query.value);
      if (count === -1) throw new EngineLoadError('outside-range');
      if (count !== DEITY_WIDTH) throw new EngineLoadError('invalid-reply');
      const row = Array.from({ length: count }, (_, i): number => fieldDeity(i));
      if (!decodeDeity(query, row)) throw new EngineLoadError('invalid-reply');
      return row;
    },
    month(startJdn, days) {
      if (
        !isCivilJdn(startJdn) ||
        !Number.isInteger(days) ||
        days < 1 ||
        days > MAX_DAYS ||
        !isCivilJdn(startJdn + days - 1)
      )
        throw new RangeError('Invalid month request');
      const out = monthBuffer();
      exports.month_batch(startJdn, days, out);
      // Memory may have grown since the last call, so build the view on every call.
      const view = new Int32Array(exports.memory.buffer, out, days * 3);
      return Array.from({ length: days }, (_, index) => ({
        lunar: lunar(view[index * 3] ?? -1),
        saka: ymd(view[index * 3 + 1] ?? -1),
        hijri: ymd(view[index * 3 + 2] ?? -1),
      }));
    },
    astro(jdn) {
      if (!isCivilJdn(jdn)) throw new RangeError('Invalid astronomy request');
      return astroDay(exports.astro_day(jdn));
    },
  };
}
