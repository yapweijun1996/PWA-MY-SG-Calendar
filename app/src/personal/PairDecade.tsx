import { useId, useMemo } from 'react';
import type { Locale } from '../data/repository';
import { annualSeatReader } from './pairDecadeReading';
import { pairDecadeLabels } from './pairDecadeLabels';
import { pairYearLabels, pairZiweiLabels } from './pairZiweiLabels';
import { annualPalaces, type Charts } from './pairZiweiRules';
import './pairDecade.css';

type Props = {
  charts: Charts;
  locale: Locale;
  start: number;
  year: number | null;
  onYear?: ((year: number) => void) | undefined;
  print?: boolean;
};

export function PairDecade({ charts, locale, start, year, onYear, print = false }: Props) {
  const title = useId();
  const l = pairDecadeLabels(locale);
  const annual = pairYearLabels(locale);
  const { people } = pairZiweiLabels(locale);
  const rows = useMemo(() => {
    if (!Number.isSafeInteger(start) || start < 1 || !Number.isSafeInteger(start + 9)) return [];
    const readers = charts.map((chart) => annualSeatReader(chart, locale));
    return Array.from({ length: 10 }, (_, i) => {
      const label = start + i;
      const sides = annualPalaces(charts, locale, label, 2).map((side, i) =>
        'primary' in side ? { ...side, reading: readers[i]!(side.primary.id) } : side,
      );
      const cycle = sides.find((s) => 'cycle' in s)?.cycle;
      return { label, sides, cycle };
    });
  }, [charts, locale, start]);
  const gaps = people.filter((_, i) =>
    rows.some(({ sides }) => {
      const side = sides[i]!;
      return 'reading' in side && side.reading?.unresolved;
    }),
  );
  return (
    <section className={print ? 'pair-decade is-print' : 'pair-decade'} lang={locale} aria-labelledby={title}>
      <h3 id={title}>
        {annual.title}
        {rows.length > 0 && (
          <>
            {' '}
            ·{' '}
            <span>
              {start}–{start + 9}
            </span>
          </>
        )}
      </h3>
      {rows.length === 0 ? (
        <p role="status">{annual.invalid}</p>
      ) : (
        <>
          <p>
            {l.note} {!print && onYear && rows.some((row) => row.cycle) && l.action}
          </p>
          {gaps.length > 0 && (
            <p className="pair-decade-unresolved">
              {gaps.join(' / ')} · {l.unresolved}
            </p>
          )}
          <div className="pair-decade-grid">
            <div className="pair-decade-head" aria-hidden="true">
              <span>{l.lunar}</span>
              <span>{people[0]}</span>
              <span>{people[1]}</span>
            </div>
            {rows.map(({ label, sides, cycle }) => {
              const active = year === label;
              const content = (
                <>
                  <span className="pair-decade-date">
                    <span className="pair-decade-who">{l.lunar}</span>
                    <b>{label}</b>
                    {cycle && <span lang="zh-Hans">{cycle}</span>}
                  </span>
                  {sides.map((side, i) => (
                    <span className="pair-decade-person" data-person={i} key={i}>
                      <span className="pair-decade-who">{people[i]}</span>
                      {!('primary' in side) ? (
                        <span className="pair-decade-gap" data-reason={side.reason}>
                          {l.gaps[side.reason] ?? side.message}
                        </span>
                      ) : (
                        <>
                          <span className="pair-decade-at">
                            <b>
                              {side.primary.name} <span lang="zh-Hans">{side.primary.pair}</span>
                            </b>{' '}
                            <span>{side.primary.stars}</span>
                          </span>
                          {side.reading?.marks && (
                            <span className="pair-decade-hua">{side.reading.marks}</span>
                          )}
                          {side.reading?.application && (
                            <span className="pair-decade-prompt">{side.reading.application}</span>
                          )}
                        </>
                      )}
                    </span>
                  ))}
                </>
              );
              return print ? (
                <div key={label} data-year={label} data-selected={active}>
                  {content}
                </div>
              ) : (
                <button
                  type="button"
                  key={label}
                  data-year={label}
                  aria-pressed={active}
                  disabled={!cycle || !onYear}
                  onClick={() => onYear?.(label)}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
