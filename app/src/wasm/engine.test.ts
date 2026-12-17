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
  test('rejects invalid batch sizes and corrupt modules', async () => {
    const engine = await load();
    expect(() => engine.month(jdn('2027-01-01'), 0)).toThrow(RangeError);
    expect(() => engine.month(jdn('2027-01-01'), MAX_DAYS + 1)).toThrow(RangeError);
    await expect(loadEngine(new Uint8Array([0, 1, 2, 3]))).rejects.toBeInstanceOf(EngineLoadError);
    expect(EXPECTED_ABI).toBe(1);
  });
});
