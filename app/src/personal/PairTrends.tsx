import { useId, useMemo, useState } from 'react';
import type { Locale } from '../data/repository';
import { pairDecadeLabels } from './pairDecadeLabels';
import { pairYearLabels, pairZiweiLabels } from './pairZiweiLabels';
import type { Charts } from './pairZiweiRules';
import { trendLabels } from './pairTrendsLabels';
import { pairTrends, trendRoles, type TrendRole } from './pairTrendsRules';
import { PairTrendsChart } from './PairTrendsChart';
import { PairTrendsTimeline } from './PairTrendsTimeline';
import './pairTrends.css';

type Props = { charts: Charts; locale: Locale; start: number; print?: boolean };
type Side = ReturnType<typeof pairTrends>[number]['sides'][number];

function TrendSide({
  locale,
  side,
  year,
  print,
  topic,
}: {
  locale: Locale;
  side: Side;
  year: number;
  print: boolean;
  topic: TrendRole;
}) {
  const l = trendLabels(locale);
  if (side.kind === 'gap')
    return (
      <p className="ptr-gap" data-reason={side.reason}>
        {side.message}
      </p>
    );
  const reading = side.readings[topic];
  return (
    <>
      {!print &&
        (side.previous ? (
          <p className="ptr-period">
            {year - 1} → {year}
          </p>
        ) : (
          <p>{l.missing}</p>
        ))}
      {trendRoles.map((role) => {
        const now = side[role],
          before = side.previous?.[role];
        return (
          <div key={role} data-role={role} data-active={!print && topic === role}>
            {!print && <b>{l[role]}</b>}
            <div className="ptr-transition">
              {!print && before && (
                <span className="ptr-before">
                  {before.name} <span lang="zh-Hans">{before.pair}</span> · {before.stars} →{' '}
                </span>
              )}
              <span className="ptr-now">
                {now.name} <span lang="zh-Hans">{now.pair}</span> · {now.stars}
              </span>
            </div>
          </div>
        );
      })}
      {reading?.application && (
        <p className="ptr-prompt">
          {!print && <b>{l.focus} · </b>}
          {reading.application}
        </p>
      )}
      {!print && reading?.marks && <p className="ptr-hua">{reading.marks}</p>}
      {!print && reading?.unresolved && <p>{pairDecadeLabels(locale).unresolved}</p>}
    </>
  );
}

export function PairTrends({ charts, locale, start, print = false }: Props) {
  const id = useId();
  const [selected, setSelected] = useState(start);
  const [topic, setTopic] = useState<TrendRole>('spouse');
  const rows = useMemo(() => pairTrends(charts, locale, start), [charts, locale, start]);
  const focus = rows.find((row) => row.year === selected) ?? rows[0];
  const l = trendLabels(locale);
  const { lunar } = pairDecadeLabels(locale);
  const { people } = pairZiweiLabels(locale);
  if (!focus) return <p role="status">{pairYearLabels(locale).invalid}</p>;
  const marks = people
    .map((person, i) => ({
      person,
      events: rows.flatMap(({ sides, year }) => {
        const side = sides[i]!;
        return side.kind === 'positions' && side.alignment ? [{ year, alignment: side.alignment }] : [];
      }),
    }))
    .filter((m) => m.events.length);
  return (
    <section className={print ? 'pair-trends is-print' : 'pair-trends'} lang={locale} aria-labelledby={id}>
      <h3 id={id}>
        {l.title} ·{' '}
        <span>
          {start}–{start + 9}
        </span>
      </h3>
      <p>{l.note}</p>
      {marks.length > 0 && (
        <div className="ptr-marks">
          {marks.map(({ person, events }) => (
            <div key={person}>
              <b>{person}</b>
              {events.map(({ year, alignment }) => (
                <span key={year} data-mark={alignment}>
                  {year} · {l[alignment]}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
      {print ? (
        <div className="ptr-summary">
          <p>{l.order}</p>
          <div className="ptr-head">
            <b>{lunar}</b>
            {people.map((name) => (
              <b key={name}>{name}</b>
            ))}
          </div>
          {rows.map(({ year, sides }) => (
            <div key={year} className="ptr-row" data-year={year}>
              <strong>{year}</strong>
              {sides.map((side, i) => (
                <div key={i} data-person={i}>
                  <b className="ptr-person">{people[i]}</b>
                  <TrendSide side={side} year={year} locale={locale} topic="career" print />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <>
          <h4>{l.compare}</h4>
          <div className="ptr-years pc-switch" role="group" aria-label={lunar}>
            {rows.map(({ year }) => (
              <button
                key={year}
                type="button"
                data-year={year}
                aria-pressed={focus.year === year}
                aria-controls={id + '-focus'}
                onClick={() => setSelected(year)}
              >
                {year}
              </button>
            ))}
          </div>
          <PairTrendsChart
            locale={locale}
            rows={rows}
            topic={topic}
            setTopic={setTopic}
            year={focus.year}
            select={setSelected}
            target={id + '-focus'}
          />
          <div className="ptr-focus" id={id + '-focus'} data-year={focus.year} aria-live="polite">
            {focus.sides.map((side, i) => (
              <div className="pc-panel" key={i} data-person={i}>
                <h4>
                  {people[i]} · {lunar} {focus.year}
                </h4>
                <TrendSide side={side} year={focus.year} locale={locale} topic={topic} print={false} />
              </div>
            ))}
          </div>
          {topic === 'spouse' && (
            <PairTrendsTimeline locale={locale} rows={rows} focus={focus} select={setSelected} />
          )}
        </>
      )}
    </section>
  );
}
