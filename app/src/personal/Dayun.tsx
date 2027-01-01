import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { stems } from './common';
import {
  CYCLE_METHOD,
  READING_METHOD,
  cycleBasis,
  decades,
  visibleRelations,
  type Direction,
} from './dayunCycles';
import { dayunLabels } from './dayunLabels';
import type { BaziResult } from './protocol';
import './dayun.css';
import { BaziStrengthTrack } from './BaziStrength';

type Props = {
  showVerdict?: boolean;
  offsetSeconds?: number;
  locale: Locale;
  result: BaziResult;
  date: string;
  minute: number | null;
};

export function Dayun({ locale, result, date, minute, offsetSeconds, showVerdict = true }: Props) {
  const [options, setOptions] = useState<{ source: BaziResult; direction?: Direction; reading: boolean }>({
    source: result,
    reading: false,
  });
  const title = useId();
  const readingId = useId();
  // A new calculation requires a fresh choice, even when the parent reuses this view.
  if (options.source !== result) {
    setOptions({ source: result, reading: false });
    return null;
  }
  const { direction, reading } = options;
  const l = dayunLabels(locale);
  const bz = baziLabels(locale);
  const basis = cycleBasis(result, date, minute, offsetSeconds);
  const facts = visibleRelations(result);
  const steps = typeof basis !== 'string' && direction ? decades(basis, direction) : null;
  return (
    <section className="dy-layer pc-panel" lang={locale} aria-labelledby={title}>
      <div className="dy-controls">
        <h3 id={title}>{l.title}</h3>
        {typeof basis !== 'string' && (
          <div role="group" aria-label={l.direction} className="dy-directions">
            {(['forward', 'reverse'] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={direction === d}
                onClick={() => setOptions({ ...options, direction: d })}
              >
                <span aria-hidden="true">{d === direction ? '✓' : d === 'forward' ? '→' : '←'}</span>
                {l[d]}
              </button>
            ))}
          </div>
        )}
      </div>
      {typeof basis === 'string' ? (
        <p>{l.missing[basis]}</p>
      ) : (
        <>
          <p>{l.hint}</p>
          {steps && direction && (
            <>
              <p className="dy-start" role="status">
                {l[direction]} · {l.ages}
              </p>
              <BaziStrengthTrack
                showVerdict={showVerdict}
                key={direction}
                result={result}
                steps={steps}
                locale={locale}
              />
            </>
          )}
          <details>
            <summary>
              {l.method} · {CYCLE_METHOD}
            </summary>
            <p>{l.timing}</p>
            <p>{l.sequence}</p>
          </details>
        </>
      )}
      <div className="dy-culture">
        {facts ? (
          <>
            <button
              type="button"
              className="dy-reading-toggle"
              aria-expanded={reading}
              aria-controls={readingId}
              onClick={() => setOptions({ ...options, reading: !reading })}
            >
              <span aria-hidden="true">{reading ? '−' : '＋'}</span>
              {reading ? l.hide : l.show}
            </button>
            <p>{l.limit}</p>
            <div id={readingId} hidden={!reading}>
              {reading && (
                <div className="dy-reading">
                  <h4>
                    {bz.master} · <span lang="zh-Hans">{stems[facts.day.stem]}</span> ·{' '}
                    {bz.elements[facts.day.element]}
                  </h4>
                  <dl>
                    {facts.rows.map(({ index, stem, element, god }) => (
                      <div key={index}>
                        <dt>
                          {bz.names[index]} · <span lang="zh-Hans">{stems[stem]}</span> ·{' '}
                          {bz.elements[element]}
                        </dt>
                        <dd>
                          <strong>{bz.gods[god]}</strong> · {l.polarity[god % 2]}
                        </dd>
                        <dd>{l.meanings[Math.floor(god / 2)]}</dd>
                      </div>
                    ))}
                  </dl>
                  <small>{READING_METHOD}</small>
                </div>
              )}
            </div>
          </>
        ) : (
          <p>
            {bz.relation} · {l.noReading}
          </p>
        )}
      </div>
    </section>
  );
}
