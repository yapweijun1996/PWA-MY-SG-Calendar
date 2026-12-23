import { useEffect, useState } from 'react';
import type { DeityFacts, ResearchFacts } from './research';
import { request, type Engine } from './use-astro';

export type Almanac =
  | { status: 'unreviewed' | 'loading' | 'unavailable' }
  | { status: 'ready'; facts: ResearchFacts; deity: DeityFacts };

// Release gate: these rules have no independent review yet, so a published build must not show them.
// Local development shows them, labelled as unreviewed.
export const almanacPreview = import.meta.env.DEV;
// Range of the engine's pilot rules (A2-A5).
const covered = (date: string) => date >= '2026-01-01' && date <= '2028-12-31';

export function useAlmanac(engine: Engine, date: string, shown: boolean): Almanac {
  const [result, setResult] = useState<{ date: string; almanac: Almanac }>();
  const active = almanacPreview && shown && covered(date);
  useEffect(() => {
    if (!active) return;
    let current = true;
    const save = (almanac: Almanac) => current && setResult({ date, almanac });
    request(engine, async (adapter) => {
      const [facts, deity] = await Promise.all([adapter.researchOnDate(date), adapter.deityOnDate(date)]);
      save({ status: 'ready', facts, deity });
    }).catch(() => save({ status: 'unavailable' }));
    return () => {
      current = false;
    };
  }, [engine, date, active]);
  if (!almanacPreview) return { status: 'unreviewed' };
  if (!covered(date)) return { status: 'unavailable' };
  // Never show another day's result.
  return result?.date === date ? result.almanac : { status: 'loading' };
}
