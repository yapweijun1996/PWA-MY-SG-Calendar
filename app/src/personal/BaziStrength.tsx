import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { depthLabels } from './baziDepthLabels';
import { seasonSummary, strengthLabels } from './baziStrengthLabels';
import { compareDecades, natalEvidence, STRENGTH_VERSION } from './baziStrengthRules';
import { stems } from './common';
import { FiveElements } from './FiveElements';
import type { decades } from './dayunCycles';
import { dayunLabels } from './dayunLabels';
import type { BaziResult } from './protocol';
import './baziStrength.css';

type Props = { showVerdict?: boolean; locale: Locale; result: BaziResult };

export function BaziStrength({ locale, result, showVerdict = true }: Props) {
  const title = useId();
  const summary = seasonSummary(result, locale, showVerdict);
  if (!summary) return null;
  return (
    <section className="bs-month" aria-labelledby={title}>
      <h4 id={title}>{summary.title}</h4>
      <FiveElements locale={locale} result={result} />
      <ul className="bs-table" role="list">
        {summary.rows.map((row) => (
          <li key={row.name}>
            <strong>{row.name}</strong> <span>{row.state}</span> <span>{row.exposed}</span>{' '}
            <span>{row.roots}</span> {row.role && <b>{row.role}</b>}
          </li>
        ))}
      </ul>
      <p>{summary.note}</p>
      <small>{summary.version}</small>
    </section>
  );
}

type Steps = ReturnType<typeof decades>;

export function BaziStrengthTrack({ locale, result, steps, showVerdict = true }: Props & { steps: Steps }) {
  const id = useId();
  const [choice, setChoice] = useState<{ selected: number; other: number } | null>(null);
  const l = strengthLabels(locale);
  const d = depthLabels(locale);
  const dy = dayunLabels(locale);
  const bz = baziLabels(locale);
  const chart = natalEvidence(result);
  const pair = chart && choice ? compareDecades(chart, steps[choice.selected]!, steps[choice.other]!) : null;
  function ages(s: Steps[number]) {
    return dy.age(s.earliest) + (s.earliest === s.latest ? '' : ' – ' + dy.age(s.latest));
  }
  return (
    <>
      {chart ? (
        <button
          type="button"
          className="pc-text bs-toggle"
          aria-expanded={!!choice}
          aria-controls={id}
          onClick={() => setChoice(choice ? null : { selected: 0, other: 1 })}
        >
          <span aria-hidden="true">{choice ? '−' : '＋'}</span>
          {choice ? l.hide : l.show}
        </button>
      ) : (
        <p>{l.incomplete}</p>
      )}
      {pair && <p>{l.guide}</p>}
      <ol className={pair ? 'dy-track bs-steps' : 'dy-track'} role="list">
        {steps.map((s, i) => {
          const fields = (
            <>
              <span className="dy-number" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <strong lang="zh-Hans">{s.name}</strong>
              {locale !== 'zh-Hans' && <span lang="zh-Latn">{s.pinyin}</span>}
              <span className="dy-age">{ages(s)}</span>
            </>
          );
          return (
            <li key={s.name}>
              {pair && choice ? (
                <button
                  type="button"
                  aria-pressed={choice.selected === i}
                  aria-controls={id}
                  onClick={() => setChoice({ selected: i, other: i === 0 ? 1 : i - 1 })}
                >
                  {fields}
                </button>
              ) : (
                fields
              )}
            </li>
          );
        })}
      </ol>
      <div id={id} hidden={!pair}>
        {pair && choice && chart && (
          <section className="bs-comparison" aria-label={l.show}>
            <div className="bs-pick pc-rule">
              <label>
                {l.other}
                <select
                  value={choice.other}
                  onChange={(e) => setChoice({ ...choice, other: Number(e.target.value) })}
                >
                  {steps.map((s, i) =>
                    i === choice.selected ? null : (
                      <option key={s.name} value={i}>
                        {s.name} · {ages(s)}
                      </option>
                    ),
                  )}
                </select>
              </label>
            </div>
            <p>
              {bz.master} ·{' '}
              <strong>
                {stems[chart.day.stem]} {bz.elements[chart.master]}
              </strong>
              {!showVerdict
                ? null
                : chart.use === null
                  ? ' · ' + d.inconclusive
                  : ' · ' +
                    d.use +
                    ' ' +
                    bz.elements[chart.use] +
                    (chart.favour === null ? '' : ' · ' + d.favour + ' ' + bz.elements[chart.favour])}
            </p>
            <div className="bs-pair">
              {(['selected', 'other'] as const).map((key) => {
                const evidence = pair[key];
                const step = steps[choice[key]]!;
                return (
                  <section key={key}>
                    <h4>
                      {l[key]} · <span lang="zh-Hans">{step.name}</span>
                    </h4>
                    <p>{ages(step)}</p>
                    <dl>
                      {[evidence.stem, evidence.principal].map((item, i) => (
                        <div key={i}>
                          <dt>{i === 0 ? bz.stem : l.main + ' · ' + evidence.branch}</dt>
                          <dd>
                            <strong lang="zh-Hans">{stems[item.stem]}</strong> · {bz.elements[item.element]} ·{' '}
                            {bz.gods[item.god]}
                          </dd>
                          {showVerdict && item.match && (
                            <dd>
                              <b>{d[item.match]}</b>
                            </dd>
                          )}
                        </div>
                      ))}
                    </dl>
                  </section>
                );
              })}
            </div>
            <p className="bs-diff" role="status">
              <strong>
                {steps[choice.selected]!.name} / {steps[choice.other]!.name}
              </strong>
              {(['additions', 'shared', 'removals'] as const).map((key) => (
                <span key={key}>
                  {l[key]} · {pair[key].map((i) => bz.elements[i]).join(' / ') || d.none}
                </span>
              ))}
            </p>
            <p>{l.note}</p>
            <small>{STRENGTH_VERSION}</small>
          </section>
        )}
      </div>
    </>
  );
}
