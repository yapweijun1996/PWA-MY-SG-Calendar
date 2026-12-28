import type { Locale } from '../data/repository';
import { pairFirstLook } from './pairFirstLook';
import { pairEveryday } from './pairEveryday';
import { readingLabels } from './readingLabels';
import { reading, PAIR_READING_METHOD, type Couple } from './pairReadingRules';
import './pairReading.css';

export function pairReadingLines(charts: Couple, locale: Locale): string[] {
  const r = reading(charts, locale);
  const zh = locale === 'zh-Hans';
  const inventory = zh
    ? (r.partial || '只看每柱开头的字（明干），') + r.inventory.join('')
    : [r.l.elements, ...r.inventory, r.partial, r.partial ? r.l.partial : null].filter(Boolean).join(' · ');
  return [...r.insight.perspectives, inventory, r.palace, r.prompt, r.l.scope + ' · ' + PAIR_READING_METHOD];
}

export function PairReading({ charts, locale }: { charts: Couple; locale: Locale }) {
  const r = reading(charts, locale);
  const { l, insight } = r;
  const intro = pairFirstLook(insight.facts, locale);
  const rl = readingLabels(locale);
  const example = pairEveryday(insight.facts, locale);
  const zh = locale === 'zh-Hans';
  return (
    <div className="pair-reading" lang={locale}>
      {intro && (
        <p className="pc-meaning">
          <strong>{rl.meaning}</strong> · {r.portraits[0]!.person} · {intro.angles[0]}
          <br />
          {r.portraits[1]!.person} · {intro.angles[1]}
        </p>
      )}
      <p>{l.scope}</p>
      {r.partial && (
        <p className="pr-partial">
          <strong>{r.partial}</strong>
          {!zh && ' · '}
          {l.partial}
        </p>
      )}
      <section className="pr-palace">
        <h4>{l.palace}</h4>
        <p>{l.basis}</p>
        <div className="pr-portraits">
          {r.portraits.map((x) => (
            <section key={x.person}>
              <p>{x.perspective}</p>
            </section>
          ))}
        </div>
        <strong>{r.palace}</strong>
      </section>
      <section className="pr-prompt">
        <h4>{l.discuss}</h4>
        <p>{r.prompt}</p>
        {example && (
          <>
            <h4>{rl.example}</h4>
            <p>{example}</p>
          </>
        )}
      </section>
      <section className="pr-elements">
        <h4>{l.elements}</h4>
        {r.interaction && <strong>{r.interaction}</strong>}
        {r.interactionNote && <p>{r.interactionNote}</p>}
        {insight.facts.day && <p>{insight.dayEvidence}</p>}
        <dl>
          {r.portraits.map((x) => (
            <div key={x.person}>
              <dt>
                {x.person}
                {zh ? '的' : ' · '}
                {l.visible}
              </dt>
              <dd>{x.evidence}</dd>
            </div>
          ))}
        </dl>
        <ul role="list">
          {r.inventory.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p>{l.limit}</p>
      </section>
      <small>{PAIR_READING_METHOD}</small>
    </div>
  );
}
