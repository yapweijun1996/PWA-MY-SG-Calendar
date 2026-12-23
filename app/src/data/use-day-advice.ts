import { useEffect, useState } from 'react';
import type { AdvicePack } from '../domain/day-advice';

/** The monthly table, about 100 kB: loaded when the block first shows. The service worker caches it. */
export function useDayAdvice(): AdvicePack | null {
  const [pack, setPack] = useState<AdvicePack | null>(null);
  useEffect(() => {
    let current = true;
    import('./day-advice.json')
      .then((module) => current && setPack(module.default as unknown as AdvicePack))
      .catch((error: unknown) => console.error('Day advice not loaded', error));
    return () => {
      current = false;
    };
  }, []);
  return pack;
}
