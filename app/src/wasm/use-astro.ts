import { useEffect, useRef, useState } from 'react';
import { createCalendarAdapter, type CalendarAdapter } from './calendar-adapter';
import type { AstroDay } from './engine';
import { monthDays } from '../domain/civil-date';

export type Sky = { status: 'loading' | 'ready' | 'unavailable'; days: Map<string, AstroDay | null> };
const loading: Sky = { status: 'loading', days: new Map() };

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
    adapter.current ??= createCalendarAdapter({
      wasmUrl: new URL('wasm/calendar_wasm.wasm', document.baseURI).href,
    }).then((result) => (result.status === 'ready' ? result.adapter : null));
    void adapter.current
      .then(async (engine) => {
        if (!current) return;
        if (!engine) throw new Error('Unavailable');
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
        if (current) setResult({ key, sky: { status: 'unavailable', days: new Map() } });
      });
    return () => {
      current = false;
    };
  }, [month, weekStart, extra, key]);
  return result?.key === key ? result.sky : loading;
}
