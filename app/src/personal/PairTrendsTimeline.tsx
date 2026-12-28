import { useEffect, useId, useRef } from 'react';
import type { Locale } from '../data/repository';
import { ziweiLabels } from './ziweiLabels';
import { pairZiweiLabels } from './pairZiweiLabels';
import { trendLabels } from './pairTrendsLabels';
import { timelineLabels } from './pairTrendsTimelineLabels';
import type { pairTrends } from './pairTrendsRules';
import './pairTrendsTimeline.css';

type Rows = ReturnType<typeof pairTrends>;

export function PairTrendsTimeline({
  locale,
  rows,
  focus,
  select,
}: {
  locale: Locale;
  rows: Rows;
  focus: Rows[number];
  select: (year: number) => void;
}) {
  const id = useId();
  const strip = useRef<HTMLDivElement>(null);
  const { people } = pairZiweiLabels(locale);
  const l = timelineLabels(locale);
  const { missing } = trendLabels(locale);
  const { year, sides } = focus;
  const [a, b] = sides;
  const { stars } = ziweiLabels(locale);
  const shared =
    a?.kind === 'positions' && b?.kind === 'positions'
      ? a.spouse.ids.filter((i) => b.spouse.ids.includes(i)).map((i) => stars[i])
      : [];
  // Follow the chart selector without scrolling the page past the control in use.
  useEffect(() => {
    const rail = strip.current;
    const active = rail?.querySelector<HTMLElement>('[aria-current=true]');
    if (rail && active) rail.scrollLeft = active.offsetLeft - (rail.clientWidth - active.offsetWidth) / 2;
  }, [year, locale]);

  return (
    <section className="ptr-timeline" aria-labelledby={id}>
      <h4 id={id}>{l.title}</h4>
      <p>{l.guide}</p>
      <div className="ptr-steps">
        <button
          type="button"
          data-step="-1"
          disabled={year === rows[0]?.year}
          onClick={() => select(year - 1)}
          aria-controls={id + '-talk'}
        >
          ‹ {l.prev}
        </button>
        <b>{year}</b>
        <button
          type="button"
          data-step="1"
          disabled={year === rows.at(-1)?.year}
          onClick={() => select(year + 1)}
          aria-controls={id + '-talk'}
        >
          {l.next} ›
        </button>
      </div>
      <div className="ptr-rail" ref={strip}>
        {rows.map((row) => (
          <button
            type="button"
            key={row.year}
            data-year={row.year}
            aria-current={row.year === year ? 'true' : undefined}
            aria-controls={id + '-talk'}
            onClick={() => select(row.year)}
          >
            <strong>{row.year}</strong>
            {row.sides.map((side, i) => (
              <span key={i} data-slot={i}>
                <b>{people[i]}</b>{' '}
                {side.kind === 'gap' ? (
                  <span data-reason={side.reason}>{side.message}</span>
                ) : (
                  <>
                    {side.previous && <span className="ptr-was">{side.previous.spouse.name} → </span>}
                    {side.spouse.name}
                  </>
                )}
              </span>
            ))}
          </button>
        ))}
      </div>
      <div className="ptr-talk" id={id + '-talk'} data-year={year} aria-live="polite" aria-atomic="true">
        {sides.map((side, i) => (
          <div key={i} data-slot={i}>
            <b>
              {people[i]} · {year}
              {side.kind === 'positions' && ' · ' + side.spouse.stars}
            </b>
            {side.kind === 'gap' ? (
              <p data-reason={side.reason}>{side.message}</p>
            ) : (
              <>
                <p>
                  {side.previous ? (
                    <>
                      {year - 1} {side.previous.spouse.name} →{' '}
                    </>
                  ) : (
                    missing + ' '
                  )}
                  {year} {side.spouse.name}
                </p>
                {side.previous && (
                  <p className="ptr-was">
                    {year - 1} ·{' '}
                    {side.previous.readings.spouse?.meaning ??
                      side.previous.readings.spouse?.application ??
                      side.previous.spouse.stars}{' '}
                    {side.previous.readings.spouse?.marks}
                  </p>
                )}
                <p className="ptr-action">
                  {year} ·{' '}
                  {side.readings.spouse?.meaning ?? side.readings.spouse?.application ?? side.spouse.stars}{' '}
                  {side.readings.spouse?.marks}
                </p>
              </>
            )}
          </div>
        ))}
        {a?.kind === 'positions' && b?.kind === 'positions' && (
          <p className="ptr-joint" data-match={a.spouse.id === b.spouse.id}>
            {a.spouse.id === b.spouse.id
              ? l.together + ' · ' + a.spouse.name
              : l.different + ' · ' + a.spouse.name + ' / ' + b.spouse.name}
            {' · '}
            {shared.length
              ? l.shared + ' · ' + shared.join(' / ')
              : !a.spouse.ids.length || !b.spouse.ids.length
                ? l.empty
                : l.separate}
          </p>
        )}
      </div>
    </section>
  );
}
