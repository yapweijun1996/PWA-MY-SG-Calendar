import type { Locale } from '../data/repository';
import { pairLabels } from './pairLabels';
import type { Couple } from './pairReadingRules';
import { dynamicsLabels } from './pairDynamicsLabels';
import { rainPlans } from './pairDynamicsScenes';
import './pairDynamics.css';

// These choices are intentionally independent of the natal chart.
export const examples = ['ideas', 'express', 'care', 'time', 'listen'] as const;
type Choice = (typeof examples)[number] | null;
export type Responses = [Choice, Choice];

type Props = {
  charts: Couple;
  locale: Locale;
  responses: Responses;
  onChange?: (choices: Responses) => void;
};

export function PairDynamics({ locale, responses, onChange }: Props) {
  const l = dynamicsLabels(locale);
  const people = pairLabels(locale).people;
  const sides = responses.map((choice) => ({ choice, source: choice ? l.picked : l.absent }));
  const [a, c] = responses;
  const scene = a && c ? rainPlans[[a, c].sort().join('-')]?.[locale] : null;
  return (
    <section lang={locale} className={'pair-dynamics ' + (onChange ? 'pc-panel' : 'is-print')}>
      <h3>{l.title}</h3>
      <p className="pd-scene">{l.scene}</p>
      <p className="pd-note">{l.note}</p>
      <div className="pd-people">
        {sides.map(({ choice, source }, i) => (
          <div className="pd-person" key={i}>
            {onChange ? (
              <label className="pc-rule">
                {people[i]}
                <select
                  value={responses[i] ?? ''}
                  onChange={(e) => {
                    const next: Responses = [...responses];
                    next[i] = examples.find((k) => k === e.target.value) ?? null;
                    onChange(next);
                  }}
                >
                  <option value="">{l.choose}</option>
                  {examples.map((k) => (
                    <option value={k} key={k}>
                      {l.names[k]}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <strong>
                {people[i]} · {choice ? l.names[choice] : l.absent}
              </strong>
            )}
            {choice && <p>“{l.voices[choice]}”</p>}
            {(onChange || choice) && <small>{source}</small>}
          </div>
        ))}
      </div>
      {onChange && (
        <button
          type="button"
          disabled={!responses.some(Boolean)}
          className="pc-text pd-reset"
          onClick={() => onChange([null, null])}
        >
          {l.reset}
        </button>
      )}
      <div
        className="pd-result"
        role={onChange ? 'status' : undefined}
        aria-atomic={onChange ? true : undefined}
      >
        {scene ? (
          <>
            <div>
              <h4>{a === c ? l.same : l.strengths}</h4>
              <p>{scene[0]}</p>
            </div>
            <div>
              <h4>{l.why}</h4>
              <p>{scene[1]}</p>
            </div>
            <div className="pd-try">
              <h4>{l.try}</h4>
              <p>“{scene[2]}”</p>
            </div>
          </>
        ) : (
          <p>{l.missing}</p>
        )}
      </div>
    </section>
  );
}
