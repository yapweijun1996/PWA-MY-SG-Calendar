import { useEffect, useState } from 'react';
import { civilParts, regionalToday } from '../domain/civil-date';
import { getLunar } from './birthCalendar';
import { timelineBounds } from './timelineRules';

type Conversion = { date: string; year: number | null };

// A manual annual layer never moves the civil date or changes the noon pillars.
export function usePairYear(laterBirth: string, hasStars = false) {
  const [date, select] = useState('');
  const [conversion, save] = useState<Conversion>();
  const [attempt, refresh] = useState(0);
  const [manual, override] = useState<number | null>();
  const [anchor, setAnchor] = useState<number | null>(null);
  const bounds = timelineBounds(laterBirth, true);
  const valid = !!bounds && !!civilParts(date) && date >= bounds.start && date <= bounds.end;
  // A default decade may start this lunar year. It must never select a wedding
  // date, activate the annual layer or replace a failed date conversion.
  const lookup = valid ? date : hasStars && !date && manual == null ? regionalToday() : '';
  useEffect(() => {
    if (!lookup) return;
    const controller = new AbortController();
    const { signal } = controller;
    void getLunar(lookup, signal).then(
      ({ year }) => {
        if (!signal.aborted) save({ date: lookup, year });
      },
      () => {
        if (!signal.aborted) save({ date: lookup, year: null });
      },
    );
    return () => controller.abort();
  }, [lookup, attempt]);

  const resolved = lookup && conversion?.date === lookup ? conversion.year : undefined;
  const lunar = valid ? resolved : undefined;
  const year = manual === undefined ? (lunar ?? null) : manual;
  const start = hasStars ? (anchor ?? year ?? resolved ?? null) : null;
  function setManual(value: number | null | undefined) {
    setAnchor(null);
    override(value);
  }
  function pick(value: string) {
    if (value === date) return;
    setManual(undefined);
    if (value !== lookup) save(undefined);
    select(value);
  }
  function retry() {
    save(undefined);
    refresh((n) => n + 1);
  }
  function inspect(value: number) {
    // Drilling into a row must not slide the other nine years out of view.
    setAnchor(start);
    override(value);
  }
  return {
    date,
    valid,
    pick,
    lunar,
    manual,
    setManual,
    year,
    retry,
    start,
    setAnchor,
    inspect,
    pinned: anchor !== null,
    failed: resolved === null,
    pending: !!lookup && resolved === undefined,
  };
}
