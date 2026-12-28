import { useId, useRef } from 'react';
import type { Locale } from '../data/repository';
import { branches } from './common';
import { layerLabels } from './ziweiLayerLabels';
import { pairZiweiLabels, pairYearLabels } from './pairZiweiLabels';
import { pairYearRanges, type AnnualPalaces, type Charts } from './pairZiweiRules';

type Props = {
  charts: Charts;
  locale: Locale;
  year: number | null;
  annual: AnnualPalaces | null;
  setYear: ((value: number | null) => void) | undefined;
  inspect: () => void;
};

export function PairAnnual({ charts, locale, year, annual, setYear, inspect }: Props) {
  const id = useId();
  const selector = useRef<HTMLSelectElement>(null);
  const a = pairYearLabels(locale);
  const l = pairZiweiLabels(locale);
  const { ranges, choices } = pairYearRanges(charts);
  if (!choices.length && year === null) return null;
  const extra = year !== null && !choices.includes(year);
  const confirmed = annual?.find((r) => 'cycle' in r);
  return (
    <section className="pair-zw-year pc-panel" aria-label={a.title}>
      <div className="pair-zw-select">
        <label className="pc-rule">
          {a.select}
          <select
            ref={selector}
            aria-describedby={id}
            disabled={!setYear || !choices.length}
            value={year === null ? '' : String(year)}
            onChange={(e) => setYear?.(e.target.value === '' ? null : Number(e.target.value))}
          >
            <option value="">{a.off}</option>
            {extra && (
              <option value={String(year)} disabled>
                {Number.isInteger(year) ? year : a.invalid}
              </option>
            )}
            {choices.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        {setYear && year !== null && (
          <button
            type="button"
            className="pc-text pair-zw-year-clear"
            onClick={() => {
              setYear(null);
              selector.current?.focus();
            }}
          >
            {a.clear}
          </button>
        )}
      </div>
      <p id={id}>
        {a.range} ·{' '}
        {ranges
          .map((range, i) => l.people[i] + ' ' + (range ? range.start + '–' + range.end : l.unavailable))
          .join(' / ')}
      </p>
      {annual && year !== null && (
        <div className="pair-zw-annual" data-year={Number.isInteger(year) ? year : 'invalid'}>
          <h3 aria-live="polite" aria-atomic="true">
            {a.title} · {Number.isInteger(year) ? year : a.invalid}
            {confirmed && (
              <>
                {' '}
                <span lang="zh-Hans">{confirmed.cycle}</span> · {a.life}{' '}
                <span lang="zh-Hans">{branches[confirmed.life]}</span>
              </>
            )}
          </h3>
          <div className="pair-zw-annual-grid">
            {annual.map((side, i) => (
              <div key={i} data-person={i}>
                <b>{l.people[i]}</b>
                {'reason' in side ? (
                  <p className="pair-zw-annual-gap" data-reason={side.reason}>
                    {side.message}
                  </p>
                ) : (
                  <>
                    <small>
                      {layerLabels(locale).sui} {side.age}
                    </small>
                    <strong lang="zh-Hans">{side.primary.pair}</strong>
                    {locale !== 'zh-Hans' && <small lang="zh-Latn">{side.primary.pinyin}</small>}
                    <span>{side.primary.stars}</span>
                    <small>{side.primary.id === 2 ? a.same : a.at + ' ' + side.primary.name}</small>
                  </>
                )}
              </div>
            ))}
          </div>
          {confirmed && (
            <button type="button" className="pc-text pair-zw-spouse" onClick={inspect}>
              {a.inspect}
            </button>
          )}
          <p>{a.rule}</p>
        </div>
      )}
    </section>
  );
}
