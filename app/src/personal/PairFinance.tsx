import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import type { Couple } from './pairReadingRules';
import { financeScenes, financeDiscussion, type FinanceScene } from './pairFinanceRules';
import './pairFinance.css';

type Props = { charts: Couple; locale: Locale; print?: boolean };
type Choice = 0 | 1;

export function PairFinance({ charts, locale, print = false }: Props) {
  const id = useId();
  const [active, setScene] = useState<FinanceScene>('daily');
  const [choices, choose] = useState<Record<FinanceScene, Choice>>({ daily: 0, goal: 0, family: 0 });
  const model = financeDiscussion(charts, locale);
  const { l } = model;
  function scene(key: FinanceScene) {
    const { situation, name, basis, options } = l[key];
    const { question, evidence } = model[key];
    const current = choices[key];
    return (
      <div className="pf-scene" data-scene={key} key={print ? key : undefined}>
        <div
          className="pf-situation"
          aria-live={print ? undefined : 'polite'}
          aria-atomic={print ? undefined : true}
        >
          <h4>{name}</h4>
          <p>{situation}</p>
          <p className="pf-question">{question}</p>
        </div>
        {print ? (
          <div className="pf-examples">
            {options.map(([caption, line], i) => (
              <p key={i}>
                <strong>{caption}</strong> · “{line}”
              </p>
            ))}
          </div>
        ) : (
          <>
            <div className="pc-switch pf-options" role="group" aria-label={l.choose}>
              {([0, 1] as const).map((choice) => (
                <button
                  key={choice}
                  type="button"
                  data-choice={choice}
                  aria-pressed={choice === current}
                  aria-controls={id + '-agreement'}
                  onClick={() => choose((previous) => ({ ...previous, [key]: choice }))}
                >
                  {options[choice][0]}
                </button>
              ))}
            </div>
            <p className="pf-agreement" id={id + '-agreement'} role="status" aria-atomic="true">
              “{options[current][1]}”
            </p>
          </>
        )}
        <p className="pf-evidence">
          <strong>{basis}</strong> · {evidence}
        </p>
      </div>
    );
  }
  return (
    <section
      className={'pair-finance ' + (print ? 'is-print' : 'pc-panel')}
      aria-labelledby={id}
      lang={locale}
    >
      <h3 id={id}>{l.title}</h3>
      <p className="pf-intro">{l.intro}</p>
      {print ? (
        financeScenes.map(scene)
      ) : (
        <>
          <div className="pc-switch pf-switch" role="group" aria-labelledby={id}>
            {financeScenes.map((key) => (
              <button
                key={key}
                type="button"
                data-scene={key}
                aria-pressed={active === key}
                aria-controls={id + '-scene'}
                onClick={() => setScene(key)}
              >
                {l[key].name}
              </button>
            ))}
          </div>
          <div id={id + '-scene'}>{scene(active)}</div>
        </>
      )}
    </section>
  );
}
