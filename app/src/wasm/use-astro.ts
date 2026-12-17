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
        const dates = new Set(monthDays(month + '-01', weekStart));
        if (extra) dates.add(extra);
        const rows = await Promise.all(
          [...dates]
            .filter((d) => d >= '1900-01-01' && d <= '2100-12-31')
            .map(async (date) => [date, await engine.astro(date)] as const),
        );
        if (current) setResult({ key, sky: { status: 'ready', days: new Map(rows) } });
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
