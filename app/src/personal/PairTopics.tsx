import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import type { Couple } from './pairReadingRules';
import { topicIds, topicModel, type TopicId } from './pairTopicsRules';
import './pairTopics.css';

const icons = {
  love: 'M12 21 3.5 12.5A5.6 5.6 0 0 1 12 5.2a5.6 5.6 0 0 1 8.5 7.3Z',
  money:
    'M3 7V6a2 2 0 0 1 2-2h13v3M5 7h14a2 2 0 0 1 2 2v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6M21 11h-5a2.5 2.5 0 0 0 0 5h5',
  family: 'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  communication:
    'M21 13a4 4 0 0 1-4 4h-6l-6 4v-4a3 3 0 0 1-2-3V8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4ZM7 9h10M7 12h6',
};

interface Props {
  charts: Couple;
  locale: Locale;
  print?: boolean;
}

export function PairTopics({ charts, locale, print = false }: Props) {
  const [active, setActive] = useState<TopicId>('love');
  const id = useId();
  const { items, labels } = topicModel(charts, locale);
  const item = items[active];
  const header = (
    <>
      <h3 id={id}>{labels.title}</h3>
      <p>{labels.intro}</p>
    </>
  );
  if (print)
    return (
      <section lang={locale} aria-labelledby={id} className="pair-topics is-print">
        {header}
        <div className="pair-topic-grid">
          {topicIds.map((key) => (
            <div key={key} className="pair-topic-item">
              <strong>{labels[key].name}</strong>
              <p>{items[key].dialog.join(' ')}</p>
              <small>
                {labels.basis} · {items[key].basis}
              </small>
            </div>
          ))}
        </div>
      </section>
    );
  return (
    <section lang={locale} className="pair-topics pc-panel" aria-labelledby={id}>
      {header}
      <div className="pair-topic-choices pc-switch" role="group" aria-labelledby={id}>
        {topicIds.map((key) => (
          <button
            key={key}
            type="button"
            data-topic={key}
            aria-pressed={key === active}
            aria-controls={id + '-detail'}
            onClick={() => setActive(key)}
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={icons[key]} />
            </svg>
            {labels[key].name}
          </button>
        ))}
      </div>
      <div className="pair-topic-detail" id={id + '-detail'} role="status" aria-atomic="true">
        <div className="pair-topic-scene">
          <h4>
            {labels[active].name} · {labels.ask}
          </h4>
          <p>{item.dialog[0]}</p>
          <strong>{item.dialog[1]}</strong>
          <p>{labels[active].follow}</p>
        </div>
        <div className="pair-topic-basis">
          <h4>{labels.basis}</h4>
          <div>{item.basis}</div>
          {item.partial && <strong>{labels.general}</strong>}
          <p>{labels[active].note}</p>
        </div>
      </div>
    </section>
  );
}
