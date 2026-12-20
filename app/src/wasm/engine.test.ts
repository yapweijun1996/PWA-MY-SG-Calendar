// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, test, vi } from 'vitest';
import { dayCycle } from '../domain/day-cycle';
import { decodeDeity, decodeFacts, type FactQuery } from './research';
import { bindEngine, EXPECTED_ABI, EngineLoadError, loadEngine, MAX_DAYS } from './engine';

// Needs `npm run wasm:build` (Rust). Skipped, not failed, when the module is absent.
const wasmUrl = new URL('../../public/wasm/calendar_wasm.wasm', import.meta.url);
const jdn = (date: string) => Math.round(Date.parse(date + 'T00:00:00Z') / 86_400_000) + 2_440_588;

const years = { first: 2026, last: 2029 };
const moduleExports = (abi: number, withDeity = true) => ({
  memory: new WebAssembly.Memory({ initial: 1 }),
  abi_version: () => abi,
  lunar_build: vi.fn(() => 1446),
  buffer_alloc: vi.fn(() => 4),
  month_batch: vi.fn(),
  astro_day: () => 0,
  ...(abi >= 4 ? { ts_facts: vi.fn(() => 26), ts_fact: vi.fn(() => 0) } : {}),
  ...(abi >= 5 && withDeity ? { ts_deity_facts: vi.fn(() => 15), ts_deity_fact: vi.fn(() => 0) } : {}),
});

test('v2 retains eager initialization; unknown or incomplete ABIs fail closed', () => {
  const v2 = moduleExports(2);
  const engine = bindEngine(v2, years);
  expect(v2.lunar_build).toHaveBeenCalledOnce();
  expect(engine.astro(2461089)).toEqual({ solarTerm: null, moonPhase: null });
  expect(() => engine.dayPosition(2461089)).toThrow('unsupported-capability');
  expect(() => engine.factFields({ method: 'jie-date-v1', value: 2461076 })).toThrow(
    'unsupported-capability',
  );
  expect(() => engine.deityFields({ method: 'jie-date-v1', value: 2461076 })).toThrow(
    'unsupported-capability',
  );
  expect(() => bindEngine(moduleExports(6), years)).toThrow('abi-mismatch');
  expect(() => bindEngine({ ...moduleExports(5, false), ts_day_position: () => 1 }, years)).toThrow(
    'invalid-module',
  );
  expect(() => bindEngine(moduleExports(3), years)).toThrow('invalid-module');
});

test('v4 retains A2–A4 research and rejects A5 queries', () => {
  const facts = vi.fn(() => -1);
  const engine = bindEngine({ ...moduleExports(4), ts_day_position: () => 1, ts_facts: facts }, years);
  expect(() => engine.factFields({ method: 'jie-date-v1', value: 2461076 })).toThrow('outside-range');
  expect(facts).toHaveBeenCalledOnce();
  expect(() => engine.deityFields({ method: 'jie-date-v1', value: 2461076 })).toThrow(
    'unsupported-capability',
  );
});

test('v5 preserves ABI 4 facts and exposes the A5 record', () => {
  const facts = vi.fn(() => -1);
  const deity = vi.fn(() => -1);
  const engine = bindEngine(
    {
      ...moduleExports(5),
      ts_day_position: () => 1,
      ts_facts: facts,
      ts_deity_facts: deity,
    },
    years,
  );
  expect(() => engine.factFields({ method: 'jie-date-v1', value: 2461076 })).toThrow('outside-range');
  expect(facts).toHaveBeenCalledOnce();
  expect(() => engine.deityFields({ method: 'jie-date-v1', value: 2461076 })).toThrow('outside-range');
  expect(deity).toHaveBeenCalledOnce();
});

test('failed lazy month initialization is cached and isolated from v3 daily lookups', () => {
  const v3 = { ...moduleExports(3), ts_day_position: () => 59 };
  v3.lunar_build.mockReturnValue(-1);
  const engine = bindEngine(v3, years);
  expect(engine.dayPosition(2461089)).toBe(59);
  expect(v3.lunar_build).not.toHaveBeenCalled();
  for (let i = 0; i < 2; i++) expect(() => engine.month(2461089, 1)).toThrow('build-failed');
  expect(v3.lunar_build).toHaveBeenCalledOnce();
  expect(v3.buffer_alloc).not.toHaveBeenCalled();
  expect(engine.dayPosition(2461089)).toBe(59);
  expect(engine.astro(2461089)).not.toBeNull();
});

test('v3 rejects malformed positions and wraps no JS numbers to i32', () => {
  const ts_day_position = vi.fn(() => 0);
  const engine = bindEngine({ ...moduleExports(3), ts_day_position }, years);
  expect(() => engine.dayPosition(2461089 + 2 ** 32)).toThrow(RangeError);
  expect(ts_day_position).not.toHaveBeenCalled();
  for (const invalid of [0, -2, 61, 1.5, NaN]) {
    ts_day_position.mockReturnValue(invalid);
    expect(() => engine.dayPosition(2461089)).toThrow('invalid-reply');
  }
});

describe.skipIf(!existsSync(wasmUrl))('Rust engine through the real WASM module', () => {
  const load = () => loadEngine(readFileSync(wasmUrl));
  test('ABI 5 preserves ABI 4 26-field facts, boundaries and independent availability', async () => {
    const engine = await load();
    expect(engine.abi).toBe(5);
    const facts = (q: FactQuery) => decodeFacts(q, engine.factFields(q));
    const daily = (value: number) => facts({ method: 'jie-date-v1', value });
    const instant = (value: number) => facts({ method: 'jie-instant-v1', value });
    expect(daily(2461076)).toMatchObject({
      year: { value: { stem: 2, branch: 6 } },
      month: { value: { stem: 6, branch: 2 } },
      officer: { value: 'wei' },
      opposition: { branch: 3, animal: 'rabbit' },
      sha: 'east',
    });
    expect(instant(2461075.25)).toMatchObject({
      month: { value: { branch: 1 } },
      officer: { value: 'cheng' },
    });
    const gap = { status: 'unavailable', reason: 'uncertain-boundary' };
    expect(instant(2461075.334815)).toMatchObject({ year: gap, month: gap, officer: gap, sha: 'east' });
    expect(instant(2461105.082629)).toMatchObject({
      year: { status: 'available' },
      month: gap,
      officer: gap,
    });
    expect(engine.factFields({ method: 'jie-date-v1', value: 2461076 })).toHaveLength(26);
    for (const outside of [2461041, 2462138]) expect(() => daily(outside)).toThrow('outside-range');
    for (let n = 2461042; n <= 2462137; n++) {
      const f = daily(n);
      if (
        !f ||
        f.month.status !== 'available' ||
        f.year.status !== 'available' ||
        f.officer.status !== 'available' ||
        f.day.position !== engine.dayPosition(n)
      )
        throw new Error(`Incomplete facts: ${n}`);
      if (f.month.value.start.earliest === n - 5 / 6) {
        const crossing = f.month.value.start.utJd;
        expect(instant(crossing)?.officer).toEqual(gap);
        expect(instant(crossing + 1 / 24)?.month).toMatchObject({ value: { branch: f.month.value.branch } });
      }
    }
  });
  test('ABI 5 daily deity matches worked dates, uncertain boundaries and range', async () => {
    const engine = await load();
    const facts = (q: FactQuery) => decodeDeity(q, engine.deityFields(q));
    const daily = (value: number) => facts({ method: 'jie-date-v1', value });
    const instant = (value: number) => facts({ method: 'jie-instant-v1', value });
    expect(daily(2461076)).toMatchObject({
      day: { position: 46, stem: 5, branch: 9 },
      month: { value: { stem: 6, branch: 2 } },
      deity: { value: { anchorBranch: 0, deity: 'xuan-wu', path: 'black' } },
    });
    expect(daily(2461075)).toMatchObject({
      day: { branch: 8 },
      deity: { value: { anchorBranch: 10, deity: 'si-ming', path: 'yellow' } },
    });
    expect(instant(2461075.25)).toMatchObject({
      month: { value: { branch: 1 } },
      deity: { value: { anchorBranch: 10, deity: 'gou-chen', path: 'black' } },
    });
    const gap = { status: 'unavailable', reason: 'uncertain-boundary' };
    expect(instant(2461075.334815)).toMatchObject({
      day: { position: 46 },
      month: gap,
      deity: gap,
    });
    for (const outside of [2461041, 2462138]) expect(() => daily(outside)).toThrow('outside-range');
    for (let n = 2461042; n <= 2462137; n++) {
      const f = daily(n);
      if (!f || f.month.status !== 'available' || f.deity.status !== 'available')
        throw new Error(`Incomplete deity facts: ${n}`);
    }
  });
  test('research decoder rejects corrupt identities, status, windows and stale dates', async () => {
    const engine = await load();
    const query = { method: 'jie-date-v1', value: 2461076 } as const;
    const row = engine.factFields(query);
    for (const [slot, value] of [
      [0, 2461077],
      [1, 0],
      [2, 7],
      [3, 12],
      [4, 4],
      [5, -3],
      [6, -4],
      [7, 12],
      [8, 0],
      [9, NaN],
      [10, 1],
      [16, 10],
      [19, Infinity],
    ] as const) {
      const corrupt = row.slice();
      corrupt[slot] = value;
      expect(decodeFacts(query, corrupt)).toBeNull();
    }
    expect(() => engine.factFields({ ...query, value: 2461076.25 })).toThrow(RangeError);
    expect(() => engine.factFields({ ...query, value: 2461076 + 2 ** 32 })).toThrow(RangeError);
    expect(() => engine.factFields({ method: 'jie-instant-v1', value: NaN })).toThrow(RangeError);
    const deity = engine.deityFields(query);
    for (const [slot, value] of [
      [0, 2461077],
      [1, 0],
      [2, -3],
      [3, 12],
      [12, 1],
      [13, 8],
      [14, 0],
    ] as const) {
      const corrupt = deity.slice();
      corrupt[slot] = value;
      expect(decodeDeity(query, corrupt)).toBeNull();
    }
    expect(decodeDeity(query, [...deity, 0])).toBeNull();
    expect(() => engine.deityFields({ ...query, value: 2461076.25 })).toThrow(RangeError);
    expect(() => engine.deityFields({ method: 'jie-instant-v1', value: NaN })).toThrow(RangeError);
  });
  test('ABI 5 matches TypeScript D60 on every supported day without a lunar table', async () => {
    const engine = await load();
    expect(engine.abi).toBe(5);
    const first = jdn('1900-01-01');
    const last = jdn('2100-12-31');
    expect(last - first + 1).toBe(73414);
    for (let day = first; day <= last; day++) {
      const date = new Date((day - 2440588) * 86400000).toISOString().slice(0, 10);
      if (engine.dayPosition(day) !== dayCycle(date)?.position) throw new Error(`D60 mismatch: ${date}`);
    }
    for (const day of [first - 1, last + 1]) expect(() => engine.dayPosition(day)).toThrow('outside-range');
  });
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
    expect(EXPECTED_ABI).toBe(5);
  });
});
