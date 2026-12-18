// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { EXPECTED_ABI, EngineLoadError, loadEngine, MAX_DAYS } from './engine';

// Needs `npm run wasm:build` (Rust). Skipped, not failed, when the module is absent.
const wasmUrl = new URL('../../public/wasm/calendar_wasm.wasm', import.meta.url);
const jdn = (date: string) => Math.round(Date.parse(date + 'T00:00:00Z') / 86_400_000) + 2_440_588;

describe.skipIf(!existsSync(wasmUrl))('Rust engine through the real WASM module', () => {
  const load = () => loadEngine(readFileSync(wasmUrl));
  test('lunar new year 2027, leap flag, Saka and Hijri come through the boundary', async () => {
    const engine = await load();
    const [before, newYear] = engine.month(jdn('2027-02-05'), 2);
    expect(before?.lunar).toMatchObject({ month: 12, day: 29, leap: false });
    expect(newYear?.lunar).toMatchObject({ month: 1, day: 1, leap: false });
    expect(newYear?.saka).toEqual({ year: 1948, month: 11, day: 17 });
    expect(newYear?.hijri).toEqual({ year: 1448, month: 8, day: 28 }); // from the TypeScript-generated fixture
  });
  test('dates outside coverage are null, not invented', async () => {
    const engine = await load();
    expect(engine.month(jdn('2020-06-01'), 1)[0]?.lunar).toBeNull();
    expect(engine.month(jdn('2101-01-01'), 1)[0]).toEqual({ lunar: null, saka: null, hijri: null });
  });
  test('solar terms and moon phases come through the boundary with the uncertainty flag', async () => {
    const engine = await load();
    expect(engine.astro(jdn('2026-12-22'))).toEqual({
      solarTerm: { longitude: 270, uncertain: false },
      moonPhase: null,
    }); // winter solstice
    expect(engine.astro(jdn('2026-06-21'))?.solarTerm).toMatchObject({ longitude: 90 }); // summer solstice
    expect(engine.astro(jdn('2026-12-09'))?.moonPhase).toEqual({ phase: 'new', uncertain: false });
    expect(engine.astro(jdn('2026-12-17'))?.moonPhase?.phase).toBe('first-quarter');
    expect(engine.astro(jdn('2026-12-10'))).toEqual({ solarTerm: null, moonPhase: null });
  });
  test('astronomy is available for 1900-2100 and null outside, never invented', async () => {
    const engine = await load();
    expect(engine.astro(jdn('1900-01-05'))).not.toBeNull();
    expect(engine.astro(jdn('2100-12-31'))).not.toBeNull();
    expect(engine.astro(jdn('1899-12-31'))).toBeNull();
    expect(engine.astro(jdn('2101-01-01'))).toBeNull();
    expect(() => engine.astro(1.5)).toThrow(RangeError);
  });
  test('rejects invalid batch sizes and corrupt modules', async () => {
    const engine = await load();
    expect(() => engine.month(jdn('2027-01-01'), 0)).toThrow(RangeError);
    expect(() => engine.month(jdn('2027-01-01'), MAX_DAYS + 1)).toThrow(RangeError);
    await expect(loadEngine(new Uint8Array([0, 1, 2, 3]))).rejects.toBeInstanceOf(EngineLoadError);
    expect(EXPECTED_ABI).toBe(2);
  });
});
