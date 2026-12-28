import { useId } from 'react';
import type { Locale } from '../data/repository';
import type { OverviewInput } from './pairOverviewRules';
import { portraitLabels } from './pairPortraitLabels';
import { portrait } from './pairPortraitRules';
import './pairPortrait.css';

export function portraitTitle(locale: Locale) {
  return portraitLabels(locale).title;
}

export function PairPortrait({ print = false, ...input }: OverviewInput & { print?: boolean }) {
  const id = useId();
  const { l, topics, repair, evidence, question, sides, people, partial } = portrait(input);
  return (
    <section
      className={'pair-portrait ' + (print ? 'is-print' : 'pc-panel')}
      lang={input.locale}
      aria-labelledby={id}
    >
      <h3 id={id}>{l.title}</h3>
      <p className="ppor-intro">{l.intro}</p>
      <div className="ppor-topic">
        <h4>
          {l.basis} · {evidence}
        </h4>
        {question && <p>{question}</p>}
        <div className="ppor-two">
          {sides.map((view, i) => (
            <div key={i} data-viewpoint={i}>
              <strong>{people[i]}</strong>
              <p>{view?.own ?? l.missing}</p>
              {view?.partner && <p>{view.partner}</p>}
              {view?.contrast && <p>{view.contrast}</p>}
              {view?.placement && <p className="ppor-evidence">{view.placement}</p>}
            </div>
          ))}
        </div>
        {partial && <p className="ppor-evidence">{l.partial}</p>}
      </div>
      {topics.map(({ key, title, lines, plan }) => (
        <div className="ppor-topic" key={key} data-topic={key}>
          <h4>{title}</h4>
          <div className="ppor-two">
            {lines.map(({ person, source, answer, example }, side) => (
              <p className="ppor-line" key={side} data-side={side} data-source={source}>
                <strong>
                  {person} · {answer}
                </strong>
                {example && <span>{example}</span>}
              </p>
            ))}
          </div>
          <p>{plan}</p>
        </div>
      ))}
      <div className="ppor-topic" data-topic="repair">
        <h4>{l.repair}</h4>
        <p>{repair}</p>
      </div>
    </section>
  );
}
