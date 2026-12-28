import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import { pairFocus } from './pairZiweiInsight';
import { spouseEvidence } from './pairSpouseRules';
import { spouseLabels } from './pairSpouseLabels';
import { pairYearLabels, pairZiweiLabels } from './pairZiweiLabels';
import { pairDecadeLabels } from './pairDecadeLabels';
import { ziweiLabels } from './ziweiLabels';
import type { Charts } from './pairZiweiRules';
import './pairSpouse.css';

type Props = { charts: Charts; locale: Locale; year: number | null; print?: boolean };

export function PairSpouse({ charts, locale, year, print = false }: Props) {
  const id = useId();
  const [focus, change] = useState(6);
  const l = spouseLabels(locale);
  const { people, shared, focus: conclusion } = spouseEvidence(charts, locale, year);
  const pair = pairZiweiLabels(locale);
  const base = ziweiLabels(locale);
  const a = pairYearLabels(locale);
  const { lunar, gaps } = pairDecadeLabels(locale);
  const sample = people.find((side) => 'rows' in side);
  const active = sample?.rows.find((row) => row.offset === focus);
  const comparison = active && pairFocus(charts, locale, active.id);
  return (
    <section lang={locale} className={print ? 'pair-spouse is-print' : 'pair-spouse'} aria-labelledby={id}>
      <h3 id={id}>{l.title}</h3>
      {conclusion && <p className="ps-point">{conclusion}</p>}
      {shared && (
        <p className="ps-shared">{shared.length ? l.shared + ' · ' + shared.join(' · ') : l.different}</p>
      )}
      {!print && sample && <p className="ps-hint">{l.select}</p>}
      <div className="ps-columns">
        {people.map((side, i) => {
          if (!('primary' in side))
            return (
              <article key={i} data-person={i} className="pc-panel">
                <h4>{pair.people[i]}</h4>
                <p className="ps-gap" data-reason={side.reason}>
                  {side.message}
                </p>
              </article>
            );
          const { primary, rows, traces, projection, reading } = side;
          const linked = focus === 6 ? reading?.axis : reading?.trines[focus === 4 ? 0 : 1];
          // A star traced from the other chart lands on this person's natal chart.
          const other = people[1 - i]!;
          const incoming = 'traces' in other ? other.traces : null;
          return (
            <article key={i} data-person={i} className="pc-panel">
              <h4>
                {pair.people[i]} · {a.natal} {primary.name} <span lang="zh-Hans">{primary.pair}</span>
                {locale !== 'zh-Hans' && <small lang="zh-Latn"> {primary.pinyin}</small>}
                {primary.body && ' · ' + base.body}
              </h4>
              <div className="ps-natal">
                <strong>{primary.stars}</strong>
              </div>
              {reading && <p className="ps-reading">{reading.summary}</p>}
              {primary.ids.length === 0 ? (
                !reading && <p className="ps-empty">{l.empty}</p>
              ) : !traces ? (
                <p>{l.partial}</p>
              ) : (
                <>
                  <h5>{l.trace}</h5>
                  {traces.map((trace, index) => (
                    <div className="ps-trace" key={trace.star} data-star={trace.star} data-target={trace.id}>
                      <b>{trace.name}</b> → {pair.people[1 - i]} · {trace.palace}{' '}
                      <span lang="zh-Hans">{trace.pair}</span>
                      {trace.meaning && trace.id !== traces[index + 1]?.id && <p>{trace.meaning}</p>}
                    </div>
                  ))}
                </>
              )}
              <div className="ps-related">
                <h5>
                  {pair.people[i]} · {pair.related}
                </h5>
                {rows.slice(1).map((row) => {
                  const values = (
                    <>
                      <span>
                        {row.role} · {row.name} <span lang="zh-Hans">{row.pair}</span>
                        {row.body && ' · ' + base.body}
                      </span>
                      <b>{row.stars}</b>
                    </>
                  );
                  return print ? (
                    <div key={row.offset} data-offset={row.offset}>
                      {values}
                    </div>
                  ) : (
                    <button
                      type="button"
                      key={row.offset}
                      aria-label={[
                        pair.people[i],
                        row.role,
                        row.name,
                        row.pair,
                        row.stars,
                        row.body ? base.body : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                      aria-pressed={focus === row.offset}
                      aria-controls={linked ? id + '-detail-' + i : undefined}
                      data-offset={row.offset}
                      onClick={() => change(row.offset)}
                    >
                      {values}
                    </button>
                  );
                })}
              </div>
              {linked && (
                <p className="ps-linked" id={id + '-detail-' + i} aria-live={print ? undefined : 'polite'}>
                  {linked}
                </p>
              )}
              {projection && year !== null && (
                <div className="ps-annual" data-year={Number.isInteger(year) ? year : 'invalid'}>
                  <h5>
                    {a.title} · {lunar} {Number.isInteger(year) ? year : ''}
                  </h5>
                  {'primary' in projection ? (
                    <>
                      <b>
                        {a.at} {projection.primary.name} <span lang="zh-Hans">{projection.primary.pair}</span>{' '}
                        · {projection.primary.stars}
                      </b>
                      <p data-relation={projection.match?.offset ?? 'outside'}>
                        {projection.match
                          ? projection.match.offset === 0
                            ? l.same
                            : projection.match.offset === 6
                              ? l.opposite
                              : l.trine
                          : l.elsewhere}
                      </p>
                      {projection.meaning &&
                        !incoming?.some((trace) => trace.id === projection.primary.id) && (
                          <p>{projection.meaning}</p>
                        )}
                    </>
                  ) : (
                    <p className="ps-gap" data-reason={projection.reason}>
                      {gaps[projection.reason] ?? projection.message}
                    </p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
      {active && comparison && (
        <div
          className="ps-discuss"
          id={id + '-talk'}
          aria-live={print ? undefined : 'polite'}
          aria-atomic="true"
        >
          <b>
            {l.discuss} · {active.name}
          </b>{' '}
          {comparison}
        </div>
      )}
      <p className="ps-scope">{l.limits}</p>
    </section>
  );
}
