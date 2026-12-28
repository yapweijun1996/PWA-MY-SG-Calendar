import { useId, useRef, useState } from 'react';
import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { branches } from './common';
import { ziweiInsight } from './ziweiInsight';
import { pairFocus } from './pairZiweiInsight';
import { ziweiLabels } from './ziweiLabels';
import { PairRange } from './PairRange';
import type { RangeState } from './PairRange';
import { PairAnnual } from './PairAnnual';
import { pairZiweiLabels, pairYearLabels } from './pairZiweiLabels';
import { annualPalaces, compareZiwei, pairZiweiMethod, type Charts } from './pairZiweiRules';
import './pairZiwei.css';

export { pairZiweiLines } from './pairZiweiRules';

export function PairZiwei({
  charts,
  locale,
  year: external,
  onYear,
  decade,
}: {
  charts: Charts;
  locale: Locale;
  decade?: RangeState;
  year?: number | null | undefined;
  onYear?: ((year: number | null) => void) | undefined;
}) {
  const [manual, setManual] = useState<number | null>(null);
  const year = external === undefined ? manual : external;
  const setYear =
    external === undefined
      ? (value: number | null) => {
          setManual(value);
          onYear?.(value);
        }
      : onYear;
  const [choice, select] = useState<number | null>(null);
  const selected = choice ?? (year === null ? 0 : 2);
  const annualStart = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLHeadingElement>(null);
  const a = pairYearLabels(locale);
  const annual = year === null ? null : annualPalaces(charts, locale, year, 2);
  const active =
    year === null ? null : selected === 2 ? annual : annualPalaces(charts, locale, year, selected);
  const id = useId();
  const l = pairZiweiLabels(locale);
  const base = ziweiLabels(locale);
  const life = compareZiwei(charts, locale, 0);
  const spouse = compareZiwei(charts, locale, 2);
  const current = selected === 0 ? life : selected === 2 ? spouse : compareZiwei(charts, locale, selected);
  const overview = pairFocus(charts, locale, 2);
  const focus = pairFocus(charts, locale, selected);
  const resolved = current.sides.find((side) => 'rows' in side);
  return (
    <div className="pair-zw" lang={locale} data-method={pairZiweiMethod}>
      {overview && (
        <p className="pair-zw-lead">
          <b>
            {a.natal} · {l.names[2]}
          </b>{' '}
          {overview}
        </p>
      )}
      <section className="pc-panel pair-zw-focus" aria-label={l.focus}>
        {life.sides.map((side, i) => (
          <div key={i} data-person={i}>
            <h3>{l.people[i]}</h3>
            {'reason' in side ? (
              <p className="pair-zw-missing" id={id + '-gap-' + i} data-reason={side.reason}>
                {side.message}
              </p>
            ) : (
              <>
                <small>{side.bureau}</small>
                {[side, spouse.sides[i]!].map(
                  (entry) =>
                    'primary' in entry && (
                      <div className="pair-zw-key" key={entry.primary.id}>
                        <b>{entry.primary.name}</b>
                        <strong lang="zh-Hans">{entry.primary.pair}</strong>
                        {locale !== 'zh-Hans' && <small lang="zh-Latn">{entry.primary.pinyin}</small>}
                        <span>{entry.primary.stars}</span>
                      </div>
                    ),
                )}
              </>
            )}
          </div>
        ))}
      </section>
      <div ref={annualStart} className="pair-annual-start" tabIndex={-1}>
        <PairAnnual
          charts={charts}
          locale={locale}
          year={year}
          annual={annual}
          setYear={setYear}
          inspect={() => {
            select(2);
            target.current?.focus();
          }}
        />
      </div>
      {resolved && decade && (
        <PairRange
          charts={charts}
          locale={locale}
          year={year}
          range={decade}
          onInspect={(value) => {
            decade.inspect(value);
            select(2);
            requestAnimationFrame(() => {
              annualStart.current?.focus({ preventScroll: true });
              annualStart.current?.scrollIntoView?.({ block: 'start' });
            });
          }}
        />
      )}
      {resolved && (
        <>
          <h3>{l.picker}</h3>
          <div className="pc-switch pair-zw-picker" role="group" aria-label={l.picker}>
            {l.names.map((name, i) => (
              <button
                key={i}
                type="button"
                data-palace={i}
                aria-pressed={selected === i}
                aria-controls={id}
                onClick={() => select(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <section className="pair-zw-related pc-panel" id={id} aria-label={l.related}>
            <div className="pair-zw-intro" role="status" aria-atomic="true">
              <h3 ref={target} tabIndex={-1}>
                {l.names[selected]} · {l.related}
              </h3>
              {focus && (
                <p className="pair-zw-conclusion">
                  {a.natal} · {focus}
                </p>
              )}
              <p>
                {active && a.natal + ' · '}
                {current.shared === null
                  ? l.partial
                  : current.shared.length
                    ? l.shared + ' · ' + current.shared.map((i) => base.stars[i]).join(' · ')
                    : l.none}
              </p>
            </div>
            <div className="pair-zw-readings">
              {charts.map((chart, i) => {
                const reading = ziweiInsight(chart, locale, selected);
                return (
                  reading && (
                    <div key={i}>
                      <b>
                        {l.people[i]} · {a.natal}
                      </b>
                      <p>{reading.summary}</p>
                      <p>
                        <b>{resolved.rows[3]!.role}</b> · {reading.axis}
                      </p>
                    </div>
                  )
                );
              })}
            </div>
            {resolved.rows.map(({ role, offset }, index) => (
              <div className="pair-zw-row" key={index} data-offset={offset}>
                <h4>
                  {role}
                  {offset > 0 && ' +' + offset}
                </h4>
                {current.sides.map((side, i) => {
                  const row = 'rows' in side ? side.rows[index] : undefined;
                  const transit = active?.[i];
                  const projected = transit && 'rows' in transit ? transit.rows[index] : undefined;
                  return (
                    <div key={i} data-person={i}>
                      <small>{l.people[i]}</small>
                      {active && <small>{a.natal}</small>}
                      {row ? (
                        <>
                          <b>
                            {row.name} <span lang="zh-Hans">{row.pair}</span>
                          </b>
                          {locale !== 'zh-Hans' && <small lang="zh-Latn">{row.pinyin}</small>}
                          <span>{row.stars}</span>
                          {row.body && <em>{base.body}</em>}
                        </>
                      ) : (
                        <span aria-describedby={id + '-gap-' + i}>{l.unavailable}</span>
                      )}
                      {active && (
                        <div data-layer="annual">
                          {projected ? (
                            <>
                              <small>
                                {a.year} · {projected.annualName}
                              </small>
                              <b>
                                {a.at} {projected.name} <span lang="zh-Hans">{projected.pair}</span>
                              </b>
                              {locale !== 'zh-Hans' && <small lang="zh-Latn">{projected.pinyin}</small>}
                              <span>{projected.stars}</span>
                            </>
                          ) : (
                            <small>{l.unavailable}</small>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </section>
        </>
      )}
      <p>{l.scope}</p>
      <details className="pair-zw-method">
        <summary>
          {base.placement}
          <Icon name="down" />
        </summary>
        <p>{l.method}</p>
        {charts.map((chart, i) =>
          'unavailable' in chart || 'reason' in life.sides[i]! ? null : (
            <p key={i}>
              <b>{l.people[i]}</b> · {base.lunar} {chart.lunar.year} / {chart.lunar.leap ? base.leap : ''}
              {chart.lunar.month} / {chart.lunar.day} · {base.effective} {chart.effectiveMonth} · {base.hour}{' '}
              <span lang="zh-Hans">{branches[chart.hourBranch]}</span> · {base.bureau[chart.bureau - 2]}
            </p>
          ),
        )}
        <p>{base.convention}</p>
        <p>{base.rule}</p>
        <p>{base.source}</p>
      </details>
    </div>
  );
}
