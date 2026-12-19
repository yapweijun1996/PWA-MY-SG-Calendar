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

// One worker for the grid, almanac and selected day. Never display a previous month's result.
export function useAstro(month: string, weekStart: 0 | 1, selected: string): Sky {
  const [result, setResult] = useState<{ key: string; sky: Sky }>();
  const adapter = useRef<Promise<CalendarAdapter | null> | null>(null);
  const extra = selected.startsWith(month) ? '' : selected;
  const key = `${month}:${weekStart}:${extra}`;
  useEffect(
    () => () => {
      void adapter.current?.then((a) => a?.dispose());
      adapter.current = null;
    },
    [],
  );
  useEffect(() => {
    let current = true;
    const connection = (adapter.current ??= connect());
    void connection
      .then(async (engine) => {
        if (!engine) {
          if (adapter.current === connection) adapter.current = null;
          throw new Error('Unavailable');
        }
        if (!current) return;
        // The grid is 42 consecutive dates: one worker request instead of one per day. Dates outside
        // the engine's 1900-2100 range stay absent, as before.
        const inRange = (date: string) => date >= '1900-01-01' && date <= '2100-12-31';
        const grid = monthDays(month + '-01', weekStart);
        const answers = await engine.astroRange(grid[0]!, grid.length);
        const days = new Map(
          grid.flatMap((date, index) => (inRange(date) ? [[date, answers[index] ?? null] as const] : [])),
        );
        if (extra && inRange(extra)) days.set(extra, await engine.astro(extra));
        if (current) setResult({ key, sky: { status: 'ready', days } });
      })
      .catch(() => {
        if (adapter.current === connection) adapter.current = null;
        if (current) setResult({ key, sky: { status: 'unavailable', days: new Map() } });
      });
    return () => {
      current = false;
    };
  }, [month, weekStart, extra, key]);
  return result?.key === key ? result.sky : loading;
}
