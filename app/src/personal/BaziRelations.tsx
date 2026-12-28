import { useId } from 'react';
import type { relationSummary } from './baziRelationsSummary';
import { RELATION_VERSION } from './baziRelationsRules';
import './baziRelations.css';

export function BaziRelations({ summary }: { summary: ReturnType<typeof relationSummary> }) {
  const heading = useId();
  return (
    <section className="br-layer" aria-labelledby={heading}>
      <h4 id={heading}>{summary.title}</h4>
      {summary.missing.length > 0 && (
        <div className="br-partial">
          {summary.missing.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}
      {summary.sections.length > 0 && (
        <div className="br-groups">
          {summary.sections.map((section) => (
            <section key={section.title}>
              <h5>{section.title}</h5>
              <ul role="list">
                {section.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      <p>{summary.note}</p>
      <small>{RELATION_VERSION}</small>
    </section>
  );
}
