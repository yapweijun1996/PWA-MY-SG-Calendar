import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import { letterLabels } from './pairLettersLabels';
import { letter, type Side } from './pairLettersRules';
import type { OverviewInput } from './pairOverviewRules';
import './pairLetters.css';

export function letterTitle(locale: Locale, side: Side): string {
  return letterLabels(locale).titles[side];
}

export function PairLetters({ side, ...input }: OverviewInput & { side?: Side }) {
  const id = useId();
  const [active, setActive] = useState<Side>(0);
  const current = side ?? active;
  const {
    l,
    exercise,
    partner,
    placement,
    contrast,
    partial,
    coordination,
    evidence,
    reflectionOnDay,
    prompt,
    actions,
    needs,
    reflection,
    bridge,
    voice,
    request,
    balance,
  } = letter(input, current);
  return (
    <section
      className={'pair-letters ' + (side === undefined ? 'pc-panel' : 'is-print')}
      lang={input.locale}
      aria-labelledby={id}
    >
      {side === undefined && (
        <div className="pc-switch plet-switch" role="group" aria-label={l.switch}>
          {([0, 1] as const).map((i) => (
            <button
              key={i}
              type="button"
              data-side={i}
              aria-controls={id + '-body'}
              aria-pressed={current === i}
              onClick={() => setActive(i)}
            >
              {l.titles[i]}
            </button>
          ))}
        </div>
      )}
      <div className="plet-letter" data-side={current} id={id + '-body'}>
        <h3 id={id} aria-live={side === undefined ? 'polite' : undefined}>
          {l.titles[current]}
        </h3>
        <p className="plet-opening plet-day">{reflectionOnDay ?? exercise.missing}</p>
        <div className="plet-part">
          <h4>{l.chart}</h4>
          <p className="plet-evidence">{evidence}</p>
          {partner && <p>{partner}</p>}
          {contrast && <p>{contrast}</p>}
          {placement && <p>{placement}</p>}
          {prompt && <p>{prompt}</p>}
          {partial && <p className="plet-evidence">{exercise.partial}</p>}
          <p>{l.limit}</p>
        </div>
        <div className="plet-part">
          <h4>{exercise.home}</h4>
          <p className="plet-source" data-field="responses">
            {l.you} · {actions[0]} · {l.them} · {actions[1]}
          </p>
          {reflection && (
            <p>
              <strong>{l.you}</strong> · {reflection}
            </p>
          )}
          {bridge && (
            <p>
              <strong>{l.them}</strong> · {bridge}
            </p>
          )}
          {coordination && <p>{coordination}</p>}
        </div>
        <div className="plet-part">
          <h4>{exercise.love}</h4>
          <p className="plet-source" data-field="needs">
            {l.you} · {needs[0]} · {l.them} · {needs[1]}
          </p>
          {balance && <p>{balance}</p>}
          {(voice || request) && (
            <div className="plet-voice">
              {request && (
                <p>
                  <strong>{l.receive}</strong> · {request}
                </p>
              )}
              {voice && (
                <p>
                  <strong>{l.give}</strong> · {voice}
                </p>
              )}
            </div>
          )}
        </div>
        <div className="plet-part plet-end">
          <p>{l.closing}</p>
        </div>
      </div>
    </section>
  );
}
