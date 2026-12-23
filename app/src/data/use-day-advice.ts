import { useEffect, useState } from 'react';
import type { AdvicePack } from '../domain/day-advice';

// Release gate: no independent reviewer has checked this table, so it stays in local development.
// The branch is removed at build time, and scripts/check-built-packs.mjs checks that it is.
const load = import.meta.env.DEV ? () => import('./day-advice.json') : null;

export function useDayAdvice(shown: boolean): AdvicePack | null {
  const [pack, setPack] = useState<AdvicePack | null>(null);
  useEffect(() => {
    if (!shown) return;
    let current = true;
    load?.()
      .then((module) => current && setPack(module.default as unknown as AdvicePack))
      .catch((error: unknown) => console.error('Day advice not loaded', error));
    return () => {
      current = false;
    };
  }, [shown]);
  return pack;
}
