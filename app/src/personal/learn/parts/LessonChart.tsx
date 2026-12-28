import { cycleName } from '../../../domain/day-cycle';
import { Icon } from '../../../Icons';
import { learnLabels as l } from '../learnLabels';
import type { Card, Evidence, LearnChart, LearnContent, LearnLocale, Relation, TopicId } from '../contract';

export function localText(text: string, lang: LearnLocale) {
  if (lang === 'zh-Hans') return text;
  return text.split(/(\p{Script=Han}+)/u).map((part, index) =>
    index % 2 ? (
      <span key={index} lang="zh-Hans">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function CardText({ card, lang }: { card: Card; lang: LearnLocale }) {
  return <p data-card={card.id}>{localText(card.text[lang], lang)}</p>;
}

export function Character({
  part,
  index,
  lang,
}: {
  part: Evidence['part'];
  index: number;
  lang: LearnLocale;
}) {
  const { name, pinyin } = part === 'stem' ? cycleName(index, 0) : cycleName(0, index);
  const position = part === 'stem' ? 0 : 1;
  return (
    <span className="bl-character">
      <span lang="zh-Hans">{name[position]}</span>
      {lang !== 'zh-Hans' && <small>{pinyin.split(' ')[position]}</small>}
    </span>
  );
}

type ChartProps = { chart: LearnChart; content: LearnContent; lang: LearnLocale };

export function PillarTiles({
  chart,
  content,
  lang,
  selected,
  found,
  onTap,
}: ChartProps & {
  selected: number | null;
  found?: readonly number[];
  onTap: (index: number) => void;
}) {
  return (
    <div className="bl-pillars">
      {chart.pillars.map((pillar, index) => {
        const matched = found?.includes(index);
        return (
          <button
            type="button"
            className="pc-panel bl-pillar"
            key={index}
            aria-pressed={found ? matched : selected === index}
            data-active={selected === index}
            onClick={() => onTap(index)}
          >
            <span>{localText(content.pillars[index]!.name[lang], lang)}</span>
            {pillar ? (
              <span className="bl-stack">
                <Character part="stem" index={pillar.stem} lang={lang} />
                <Character part="branch" index={pillar.branch} lang={lang} />
              </span>
            ) : (
              <span className="bl-question-mark">?</span>
            )}
            {matched && <Icon name="check" />}
          </button>
        );
      })}
    </div>
  );
}

export function BranchPair({ chart, content, lang, relation }: ChartProps & { relation: Relation }) {
  return (
    <li className="pc-panel bl-link">
      <strong>{localText(content.terms[relation.kind].name[lang], lang)}</strong>
      <div className="bl-pair">
        {[relation.a, relation.b].map((index) => (
          <span key={index}>
            <Character part="branch" index={chart.pillars[index]!.branch} lang={lang} />
            {localText(content.pillars[index]!.name[lang], lang)}
          </span>
        ))}
      </div>
      <CardText card={content.relations[relation.kind]} lang={lang} />
    </li>
  );
}

/** One strip for all points, so a share is seen before any number. Known birth time only. */
export function ShareStrip({ chart, content, lang, topic }: ChartProps & { topic: TopicId }) {
  return (
    <figure className="bl-strip">
      <svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
        {chart.themes.map(({ id, element, share: [value] }, index) => {
          const x = chart.themes.slice(0, index).reduce((sum, theme) => sum + theme.share[0], 0);
          return (
            <rect
              key={id}
              x={x}
              y={id === topic ? 0 : 3}
              width={value}
              height={id === topic ? 12 : 6}
              data-element={element}
              data-topic={id === topic}
            />
          );
        })}
      </svg>
      <figcaption>
        <span className="sr-only">{l.shareChart[lang]}</span>
        {chart.themes.map(({ id, element }) => (
          <span key={id} data-element={element} data-topic={id === topic}>
            {localText(content.elements[element]!.name[lang], lang)}{' '}
            {localText(content.topics[id].name[lang], lang)}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
