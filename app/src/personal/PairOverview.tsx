import { readingLabels } from './readingLabels';
import { PairHighlights } from './PairHighlights';
import { compareCharts } from './pairRules';
import { overview, type OverviewInput } from './pairOverviewRules';
import './pairOverview.css';

export function PairOverview({ print = false, ...input }: OverviewInput & { print?: boolean }) {
  const { l, key, sides, lead, evidence, dayPrompt, week, intro, guide } = overview(input);
  const rl = readingLabels(input.locale);
  return (
    <section className={'pair-overview-note ' + (print ? 'is-print' : 'pc-panel')} lang={input.locale}>
      <h3>{l.title}</h3>
      <p className="po-plan" data-summary={key}>
        {lead}
      </p>
      <div className="po-day">
        {intro && <p>{intro.question}</p>}
        <h4>
          {rl.evidence} · {l.day}
        </h4>
        {guide && <p>{guide.labels}</p>}
        <p>{evidence}</p>
        {guide && <p>{guide.calculation}</p>}
        {guide && (
          <>
            <h4>{rl.meaning}</h4>
            <p>
              {guide.meaning} {guide.method}
            </p>
          </>
        )}
        {dayPrompt && <p>{dayPrompt}</p>}
        {intro && (
          <>
            <h4>{rl.example}</h4>
            <p>{intro.example}</p>
          </>
        )}
        <small>{l.limit}</small>
      </div>
      <div className="po-people">
        {sides.map((side, i) => (
          <div className="po-side" data-side={i} key={i}>
            <h4>{side.person}</h4>
            <p className="po-response" data-source={side.source}>
              {l.rain}
              {side.action && (
                <>
                  {' '}
                  · <strong>{side.action}</strong>
                </>
              )}{' '}
              <small>({side.origin})</small>
            </p>
            <p className="po-need">
              {l.ask} · <strong>{side.support}</strong>
            </p>
            {side.invitation && (
              <p className="po-quote">
                <small>{l.example}</small> {side.invitation.start} “{side.invitation.question}”
              </p>
            )}
          </div>
        ))}
      </div>
      <PairHighlights
        charts={input.charts}
        locale={input.locale}
        grid={compareCharts(...input.charts).grid}
      />
      {week && (
        <div className="po-week">
          <h4>{l.week}</h4>
          <p>{week}</p>
          <p>{l.later}</p>
        </div>
      )}
    </section>
  );
}
