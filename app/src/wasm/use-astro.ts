import { useEffect, useRef, useState } from 'react';
import { createCalendarAdapter, type CalendarAdapter } from './calendar-adapter';
import type { AstroDay } from './engine';

export type AstroState = { status: 'loading' } | { status: 'ready'; day: AstroDay | null } | { status: 'unavailable' };

/**
 * Solar term and moon phase of `date`, computed by the Rust engine in a worker. There is no
 * TypeScript fallback: when the engine cannot start, the state is `unavailable` and the UI says so.
 */
export function useAstro(date: string): AstroState {
  const [state, setState] = useState<AstroState>({ status: 'loading' });
  const adapter = useRef<Promise<CalendarAdapter | null> | null>(null);

  useEffect(() => () => { void adapter.current?.then(a => a?.dispose()); adapter.current = null; }, []);

  useEffect(() => {
    let current = true;
    adapter.current ??= createCalendarAdapter({ wasmUrl: new URL('wasm/calendar_wasm.wasm', document.baseURI).href })
      .then(result => result.status === 'ready' ? result.adapter : null);
    void adapter.current.then(async engine => {
      if (!current) return;
      if (!engine) { setState({ status: 'unavailable' }); return; }
      try {
        const day = await engine.astro(date);
        if (current) setState({ status: 'ready', day });
      } catch {
        if (current) setState({ status: 'unavailable' });
      }
    });
    return () => { current = false; };
  }, [date]);

  return state;
}
