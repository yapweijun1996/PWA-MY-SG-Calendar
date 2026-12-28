import { useState } from 'react';
import type { Locale } from '../data/repository';
import { labels } from './labels';
import { pairPanelLabels } from './pairPanelLabels';
import { PairTrends } from './PairTrends';
import { trendLabels } from './pairTrendsLabels';
import { PairDecade } from './PairDecade';
import { pairYearRanges, type Charts } from './pairZiweiRules';
import type { usePairYear } from './usePairYear';

export type RangeState = Pick<
  ReturnType<typeof usePairYear>,
  'start' | 'pinned' | 'setAnchor' | 'failed' | 'pending' | 'inspect' | 'retry' | 'date'
>;

type Props = {
  charts: Charts;
  locale: Locale;
  year: number | null;
  range: RangeState;
  onInspect: (year: number) => void;
};

export function PairRange({ charts, locale, year, range, onInspect }: Props) {
  const [open, setOpen] = useState(false);
  const l = pairPanelLabels(locale);
  const base = labels(locale);
  const { choices } = pairYearRanges(charts);
  const { start, pinned, setAnchor, failed, pending, retry, date } = range;
  return (
    <details className="pair-range" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        {trendLabels(locale).title} · {l.decade}{' '}
        {start !== null && (
          <span>
            {start}–{start + 9}
          </span>
        )}
      </summary>
      {open && (
        <>
          <div className="pair-range-tools">
            <label className="pc-rule">
              {l.from}
              <select
                className="pair-range-start"
                value={start ?? ''}
                onChange={(e) => setAnchor(Number(e.target.value))}
              >
                {start === null && (
                  <option value="" disabled>
                    {pending ? base.busy : l.unknown}
                  </option>
                )}
                {start !== null && !choices.includes(start) && <option disabled>{start}</option>}
                {choices.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            {pinned && (
              <button type="button" className="pc-text pair-range-reset" onClick={() => setAnchor(null)}>
                {l.follow}
              </button>
            )}
            {failed && !date && (
              <button type="button" className="pc-text" onClick={retry}>
                {base.retry}
              </button>
            )}
          </div>
          {!date && year === null && !pinned && <p>{l.current}</p>}
          {start !== null && (
            <>
              <PairTrends key={start} charts={charts} locale={locale} start={start} />
              <PairDecade charts={charts} locale={locale} start={start} year={year} onYear={onInspect} />
            </>
          )}
        </>
      )}
    </details>
  );
}
