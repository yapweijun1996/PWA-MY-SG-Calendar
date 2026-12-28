import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import { lifeLabels, lifeTopics, type LifeTopic } from './pairLifeLabels';
import './pairLife.css';

interface Props {
  locale: Locale;
  print?: boolean;
}

const options = [0, 1] as const;
type Choice = (typeof options)[number];

export function PairLife({ locale, print = false }: Props) {
  const id = useId();
  const [topic, setTopic] = useState<LifeTopic>('home');
  const [choices, setChoices] = useState<Record<LifeTopic, Choice>>({ home: 0, money: 0, education: 0 });
  const l = lifeLabels(locale);
  const current = l[topic];
  const heading = (
    <>
      <h3 id={id}>{l.title}</h3>
      <p>{l.scope}</p>
    </>
  );
  if (print)
    return (
      <section className="pair-life is-print" aria-labelledby={id} lang={locale}>
        {heading}
        {lifeTopics.map((key) => {
          const item = l[key];
          return (
            <section key={key} className="pair-life-item">
              <h4>
                {item.name} · {item.scene}
              </h4>
              {key === 'education' && <p className="pair-life-optional">{l.optional}</p>}
              <p>{item.situation}</p>
              <p>
                <strong>{l.ask}</strong> · {item.question}
              </p>
              <div className="pair-life-examples">
                {item.plans.map(([name, example], i) => (
                  <div key={i}>
                    <strong>{name}</strong>
                    <p>{example}</p>
                  </div>
                ))}
              </div>
              <p>{item.check}</p>
            </section>
          );
        })}
      </section>
    );
  return (
    <section className="pair-life pc-panel" aria-labelledby={id} lang={locale}>
      {heading}
      <div className="pc-switch pair-life-choices" role="group" aria-labelledby={id}>
        {lifeTopics.map((key) => (
          <button
            key={key}
            type="button"
            data-life={key}
            aria-pressed={topic === key}
            aria-controls={id + '-detail'}
            onClick={() => setTopic(key)}
          >
            {l[key].name}
          </button>
        ))}
      </div>
      <div id={id + '-detail'} className="pair-life-detail">
        <div aria-live="polite" aria-atomic="true">
          <h4>{current.scene}</h4>
          {topic === 'education' && <p className="pair-life-optional">{l.optional}</p>}
          <p>{current.situation}</p>
          <div className="pair-life-question">
            <strong>{l.ask}</strong>
            <p>{current.question}</p>
          </div>
        </div>
        <div>
          <h4 id={id + '-choose'}>{l.choose}</h4>
          <div className="pair-life-plans" role="group" aria-labelledby={id + '-choose'}>
            {options.map((i) => (
              <button
                key={i}
                type="button"
                data-plan={i}
                aria-controls={id + '-example'}
                aria-pressed={choices[topic] === i}
                onClick={() => setChoices((prev) => ({ ...prev, [topic]: i }))}
              >
                <span aria-hidden="true">{i === 0 ? 'A' : 'B'}</span>
                {current.plans[i][0]}
              </button>
            ))}
          </div>
          <div id={id + '-example'} className="pair-life-agreement" role="status" aria-atomic="true">
            <strong>{l.sample}</strong>
            <p>{current.plans[choices[topic]][1]}</p>
          </div>
        </div>
      </div>
      <div className="pair-life-check">
        <strong>{l.revisit}</strong> {current.check}
      </div>
    </section>
  );
}
