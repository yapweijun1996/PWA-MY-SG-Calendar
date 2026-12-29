import { useCallback, useEffect, useRef, useState } from 'react';
import { engine } from './engine';
import { buildChart, type Birth, type Chart } from './facts';

const keyOf = ({ sex, city, date, minute, solar, policy }: Birth) =>
  JSON.stringify([sex, city, date, minute, solar, policy]);

/** The charts of everybody on the page. A chart follows its birth details, so an edit can never show an old one. */
export function useCharts(births: Birth[]) {
  const [charts, set] = useState<Record<string, Chart | 'failed'>>({});
  const latest = useRef(births);
  const known = useRef(charts);
  useEffect(() => {
    latest.current = births;
    known.current = charts;
  });
  const keys = births.map(keyOf).join();
  useEffect(() => {
    const abort = new AbortController();
    void (async () => {
      for (const birth of latest.current) {
        const key = keyOf(birth);
        if (known.current[key]) continue;
        const chart = await buildChart(birth, engine, abort.signal).catch(() => 'failed' as const);
        if (abort.signal.aborted) return;
        set((all) => ({ ...all, [key]: chart }));
      }
    })();
    return () => abort.abort();
  }, [keys]);
  const put = useCallback(
    (birth: Birth, chart: Chart) => set((all) => ({ ...all, [keyOf(birth)]: chart })),
    [],
  );
  return { chartOf: (birth: Birth) => charts[keyOf(birth)], put };
}
