import { useEffect, useRef, useState } from 'react';
import { createCalendarAdapter, type CalendarAdapter } from './calendar-adapter';
import type { AstroDay } from './engine';
import { monthDays } from '../domain/civil-date';

export type Sky = { status: 'loading' | 'ready' | 'unavailable'; days: Map<string, AstroDay | null> };
const loading: Sky = { status: 'loading', days: new Map() };
const RETRY_DELAY_MS = 500;
const INIT_RETRIES = 1;
const transient: Record<string, true> = { 'fetch-failed': true, 'worker-failed': true, timeout: true };

async function connect(): Promise<CalendarAdapter | null> {
  const wasmUrl = new URL('wasm/calendar_wasm.wasm', document.baseURI).href;
  for (let attempt = 0; ; attempt++) {
    const result = await createCalendarAdapter({ wasmUrl });
    if (result.status === 'ready') return result.adapter;
    if (attempt >= INIT_RETRIES || !transient[result.reason]) return null;
    const { promise, resolve } = Promise.withResolvers<void>();
    setTimeout(resolve, RETRY_DELAY_MS);
    await promise;
  }
}

export type Engine = { current: Promise<CalendarAdapter | null> | null };
/** One worker for the grid, almanac and selected day, owned by the component that calls this. */
export function useEngine(): Engine {
  const engine = useRef<Promise<CalendarAdapter | null> | null>(null);
  useEffect(
    () => () => {
      void engine.current?.then((a) => a?.dispose());
      engine.current = null;
    },
    [],
  );
  return engine;
}
/** Run one request on the shared worker; drop a failed connection so the next request starts a new one. */
export async function request<T>(engine: Engine, run: (adapter: CalendarAdapter) => Promise<T>): Promise<T> {
  const connection = (engine.current ??= connect());
  try {
    const adapter = await connection;
    if (!adapter) throw new Error('Unavailable');
    return await run(adapter);
  } catch (error) {
    if (engine.current === connection) engine.current = null;
    throw error;
  }
}

// Never display a previous month's result.
export function useAstro(engine: Engine, month: string, weekStart: 0 | 1, selected: string): Sky {
  const [result, setResult] = useState<{ key: string; sky: Sky }>();
  const extra = selected.startsWith(month) ? '' : selected;
  const key = `${month}:${weekStart}:${extra}`;
  useEffect(() => {
    let current = true;
    request(engine, async (adapter) => {
      if (!current) return;
      // The grid is 42 consecutive dates: one worker request instead of one per day. Dates outside
      // the engine's 1900-2100 range stay absent, as before.
      const inRange = (date: string) => date >= '1900-01-01' && date <= '2100-12-31';
      const grid = monthDays(month + '-01', weekStart);
      const answers = await adapter.astroRange(grid[0]!, grid.length);
      const days = new Map(
        grid.flatMap((date, index) => (inRange(date) ? [[date, answers[index] ?? null] as const] : [])),
      );
      if (extra && inRange(extra)) days.set(extra, await adapter.astro(extra));
      if (current) setResult({ key, sky: { status: 'ready', days } });
    }).catch(() => {
      if (current) setResult({ key, sky: { status: 'unavailable', days: new Map() } });
    });
    return () => {
      current = false;
    };
  }, [engine, month, weekStart, extra, key]);
  return result?.key === key ? result.sky : loading;
}
