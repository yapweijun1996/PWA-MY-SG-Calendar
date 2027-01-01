import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import type { BaziResult } from './protocol';
import { DEPTH_VERSION, depthSections } from './baziDepthRules';
import { depthLabels } from './baziDepthLabels';
import { BaziStrength } from './BaziStrength';
import { BaziRelations } from './BaziRelations';
import { relationSummary } from './baziRelationsSummary';
import { strengthLabels } from './baziStrengthLabels';
import './baziDepth.css';

export function BaziDepth({
  result,
  locale,
  showVerdict = true,
}: {
  showVerdict?: boolean;
  result: BaziResult;
  locale: Locale;
}) {
  const [consent, setConsent] = useState<BaziResult | null>(null);
  const id = useId();
  const l = depthLabels(locale);
  const open = consent === result;
  if (consent && !open) setConsent(null);
  const relations = open ? relationSummary(result, locale) : null;
  return (
    <section className="pc-panel bd-layer" lang={locale} aria-label={l.title}>
      <div className="bd-top">
        <h3>{l.title}</h3>
        <button
          type="button"
          className="pc-text bd-toggle"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setConsent(open ? null : result)}
        >
          <span aria-hidden="true">{open ? '−' : '＋'}</span>
          {open ? l.close : l.open + ' · ' + strengthLabels(locale).title}
        </button>
      </div>
      <p>{l.limit}</p>
      <div id={id} hidden={!open}>
        {relations && (
          <>
            <div className="bd-result">
              {depthSections(result, locale, relations, showVerdict).map(({ title, lines, note }) => (
                <section key={title}>
                  <h4>{title}</h4>
                  <ul>
                    {lines.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                  {note && <p>{note}</p>}
                </section>
              ))}
            </div>
            <small>{DEPTH_VERSION}</small>
            <BaziRelations summary={relations} />
            <BaziStrength showVerdict={showVerdict} result={result} locale={locale} />
          </>
        )}
      </div>
    </section>
  );
}
