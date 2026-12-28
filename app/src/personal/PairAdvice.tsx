import type { Locale } from '../data/repository';
import { readingLabels } from './readingLabels';
import { pairFocus } from './pairAdviceRules';
import { pairLabels } from './pairLabels';
import type { Couple } from './pairReadingRules';
import './pairAdvice.css';

export function PairAdvice({
  charts,
  locale,
  print = false,
  inReport = false,
  omitExample = false,
}: {
  charts: Couple;
  locale: Locale;
  print?: boolean;
  inReport?: boolean;
  omitExample?: boolean;
}) {
  const rl = readingLabels(locale);
  const { l, kind, basis, action, reason, context, practical, example } = pairFocus(charts, locale);
  if (inReport && practical) {
    return (
      <section className="pair-advice is-print" lang={locale} data-kind={kind}>
        <h3>
          {rl.main} · {practical.title}
        </h3>
        <p className="pa-action">{practical.question}</p>
        {!omitExample && (
          <p className="pa-reason">
            {rl.example} · {practical.example}
          </p>
        )}
      </section>
    );
  }
  const pair = pairLabels(locale);
  const names = basis?.links.map((key) => pair.links[key]).join(locale === 'zh-Hans' ? '、' : ' / ');
  return (
    <section className={'pair-advice' + (print ? ' is-print' : '')} lang={locale} data-kind={kind}>
      <h3>{l.title}</h3>
      <div className="pa-copy">
        <div>
          <p className="pa-action">{action}</p>
          <p className="pa-reason">{reason}</p>
        </div>
        {context && <p className="pa-context">{context}</p>}
      </div>
      {example && (
        <p className="pa-example">
          <strong>{rl.example}</strong> · {example}
        </p>
      )}
      {basis && (
        <p className="pa-basis">
          {l.basis} <span lang="zh-Hans">{basis.days.join(' × ')}</span>
          {names && ' · ' + names}
          {basis.partial && ' · ' + l.partial}
        </p>
      )}
    </section>
  );
}
