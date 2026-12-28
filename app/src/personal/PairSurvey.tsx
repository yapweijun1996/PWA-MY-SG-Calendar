import { useEffect, useId, useRef } from 'react';
import type { Locale } from '../data/repository';
import { pairLabels } from './pairLabels';
import { surveyLabels, surveyScenes, surveyTitle } from './pairSurveyLabels';
import './pairSurvey.css';

export { surveyTitle };
type Answer = 0 | 1 | null;
export type Survey = {
  stage: 'first' | 'handoff' | 'second' | 'consent' | 'results';
  answers: [Answer[], Answer[]];
  consent: [boolean, boolean];
};
const count = surveyScenes('en').length;
const blank = (): Answer[] => Array(count).fill(null);
export function emptySurvey(): Survey {
  return { stage: 'first', answers: [blank(), blank()], consent: [false, false] };
}
function complete(row: Answer[]) {
  return row.length === count && row.filter((x) => x === 0 || x === 1).length === count;
}
function agreed(survey: Survey) {
  return survey.consent[0] && survey.consent[1] && complete(survey.answers[0]) && complete(survey.answers[1]);
}
export function surveyReady(survey: Survey): boolean {
  return survey.stage === 'results' && agreed(survey);
}

type Props = { locale: Locale; survey: Survey; onChange?: (next: Survey) => void };
const sides = [0, 1] as const;

export function PairSurvey({ locale, survey, onChange }: Props) {
  const id = useId();
  const { stage, answers, consent } = survey;
  const previous = useRef(stage);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (previous.current !== stage) heading.current?.focus();
    previous.current = stage;
  }, [stage]);
  const ready = surveyReady(survey);
  if (!onChange && !ready) return null;
  const l = surveyLabels(locale);
  const people = pairLabels(locale).people;
  const scenes = surveyScenes(locale);
  const side = stage === 'second' ? 1 : 0;
  const done = answers[side].filter((value) => value !== null).length;
  function edit(row: Answer[]) {
    const next: Survey['answers'] = [...answers];
    next[side] = row;
    onChange?.({ stage, answers: next, consent: [false, false] });
  }
  function redo(index: 0 | 1) {
    const next: Survey['answers'] = [...answers];
    next[index] = blank();
    onChange?.({ stage: index === 0 ? 'first' : 'second', answers: next, consent: [false, false] });
  }
  return (
    <section
      className={'pair-survey ' + (onChange ? 'pc-panel' : 'is-print')}
      lang={locale}
      aria-labelledby={id}
      data-stage={stage}
    >
      <h3 id={id} ref={heading} tabIndex={onChange ? -1 : undefined}>
        {surveyTitle(locale)}
      </h3>
      {onChange && !ready && <p className="psv-note">{l.intro}</p>}
      {onChange && (stage === 'first' || stage === 'second') && (
        <div key={side} data-side={side}>
          <div className="psv-progress" role="status">
            <strong>{people[side]}</strong>
            <progress max={count} value={done} aria-label={people[side]} />
            {done} / {count}
          </div>
          <div className="psv-grid">
            {scenes.map((scene, i) => (
              <fieldset key={scene.id} className="psv-question" data-index={i}>
                <legend>
                  <strong>
                    {i + 1} · {scene.topic}
                  </strong>
                  {scene.prompt}
                </legend>
                {sides.map((value) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name={id + '-' + side + '-' + scene.id}
                      autoComplete="off"
                      value={value}
                      checked={answers[side][i] === value}
                      onChange={() => {
                        const row = [...answers[side]];
                        row[i] = value;
                        edit(row);
                      }}
                    />
                    {scene.choices[value]}
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
          <button
            className="psv-finish"
            type="button"
            disabled={!complete(answers[side])}
            onClick={() =>
              onChange({ ...survey, stage: side === 0 && !complete(answers[1]) ? 'handoff' : 'consent' })
            }
          >
            {l.finish} · {done}/{count}
          </button>
        </div>
      )}
      {onChange && stage === 'handoff' && (
        <div className="psv-shield">
          <p>{l.handoff}</p>
          <button
            className="psv-start"
            type="button"
            onClick={() => onChange({ ...survey, stage: 'second' })}
          >
            {people[1]} · {l.start}
          </button>
        </div>
      )}
      {onChange && stage === 'consent' && (
        <div className="psv-shield">
          <p>{l.together}</p>
          {sides.map((i) => (
            <label key={i}>
              <input
                className="psv-consent"
                data-side={i}
                type="checkbox"
                checked={consent[i]}
                autoComplete="off"
                onChange={(e) => {
                  const next: Survey['consent'] = [...consent];
                  next[i] = e.target.checked;
                  onChange({ ...survey, consent: next });
                }}
              />
              {people[i]} · {l.agree}
            </label>
          ))}
          <button
            className="psv-reveal"
            type="button"
            disabled={!agreed(survey)}
            onClick={() => onChange({ ...survey, stage: 'results' })}
          >
            {l.reveal}
          </button>
        </div>
      )}
      {ready && (
        <>
          <p className="psv-note">{l.basis}</p>
          <div className="psv-grid">
            {scenes.map((scene, i) => {
              const a = answers[0][i]!,
                b = answers[1][i]!;
              return (
                <article key={scene.id} className="psv-result" data-match={a === b} data-topic={scene.id}>
                  <h4>
                    {scene.topic} <span>{a === b ? l.same : l.different}</span>
                  </h4>
                  <div className="psv-pair">
                    <span>
                      {people[0]} · {scene.choices[a]}
                    </span>
                    <span>
                      {people[1]} · {scene.choices[b]}
                    </span>
                  </div>
                  <p>
                    <strong>{l.try}</strong> · {scene.actions[a === b ? a : 2]}
                  </p>
                </article>
              );
            })}
          </div>
        </>
      )}
      {onChange && (
        <div className="psv-tools">
          {(ready || stage === 'consent') &&
            sides.map((i) => (
              <button
                key={i}
                type="button"
                className="pc-text psv-redo"
                data-side={i}
                onClick={() => redo(i)}
              >
                {people[i]} · {l.redo}
              </button>
            ))}
          <button
            type="button"
            className="pc-text psv-clear"
            disabled={stage === 'first' && !done && !complete(answers[1])}
            onClick={() => onChange(emptySurvey())}
          >
            {l.clear}
          </button>
        </div>
      )}
    </section>
  );
}
