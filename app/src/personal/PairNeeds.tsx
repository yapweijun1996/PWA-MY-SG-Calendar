import type { Locale } from '../data/repository';
import { pairLabels } from './pairLabels';
import { needOptions, needsLabels } from './pairNeedsLabels';
import { needsPlan, type Needs } from './pairNeedsPlans';
import './pairNeeds.css';

export type { Needs } from './pairNeedsPlans';

type Props = {
  locale: Locale;
  needs: Needs;
  onChange?: (next: Needs) => void;
};

export function PairNeeds({ locale, needs, onChange }: Props) {
  const l = needsLabels(locale);
  const people = pairLabels(locale).people;
  const answered = needs.filter(Boolean).length;
  return (
    <section className={'pair-needs ' + (onChange ? 'pc-panel' : 'is-print')} lang={locale}>
      <h3>{l.title}</h3>
      <p className="pn-question">{l.question}</p>
      <p className="pn-note">{onChange ? l.note : l.source}</p>
      <div className="pn-people">
        {needs.map((need, i) => (
          <div key={i} className="pn-person">
            {onChange ? (
              <label className="pc-rule">
                {people[i]}
                <select
                  className="pn-choice"
                  data-side={i}
                  value={need ?? ''}
                  autoComplete="off"
                  onChange={(event) => {
                    const updated: Needs = [...needs];
                    updated[i] = needOptions.find((id) => id === event.target.value) ?? null;
                    onChange(updated);
                  }}
                >
                  <option value="">{l.blank}</option>
                  {needOptions.map((id) => (
                    <option key={id} value={id}>
                      {l.names[id]}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <strong>
                {people[i]} · {need ? l.names[need] : l.absent}
              </strong>
            )}
            {need && <p className="pn-request">“{l.voices[need]}”</p>}
          </div>
        ))}
      </div>
      {onChange && (
        <button
          type="button"
          className="pc-text pn-clear"
          disabled={!answered}
          onClick={() => onChange([null, null])}
        >
          {l.clear}
        </button>
      )}
      <div
        className="pn-plan"
        role={onChange ? 'status' : undefined}
        aria-atomic={onChange ? true : undefined}
      >
        <h4>{answered === 2 ? l.plan : answered === 1 ? l.one : l.invite}</h4>
        <p>{needsPlan(locale, needs)}</p>
      </div>
      <div className="pn-check">
        <h4>{l.later}</h4>
        <p>{l.check}</p>
      </div>
    </section>
  );
}
