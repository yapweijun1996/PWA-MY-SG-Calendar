import { useId, useRef, useState, type RefObject } from 'react';
import { Icon } from '../Icons';
import type { Locale } from '../data/repository';
import { tr } from './common';
import { baziLabels } from './baziLabels';
import { pairPanelLabels } from './pairPanelLabels';
import { pairLabels } from './pairLabels';
import { readingLabels } from './readingLabels';
import { pairDayGuide } from './pairDayGuide';
import { pairFirstLook } from './pairFirstLook';
import { pairPurpose, pairPurposes, type PairPurpose } from './pairPurpose';
import type { pairInsight } from './pairInsight';
import type { pairSelection } from './pairSelection';
import { PairSeal } from './PairSeal';
import { PairBoard } from './PairBoard';
import { PairGuide } from './PairGuide';
import { guideSteps } from './pairGuideSteps';
import './pairReader.css';

type Props = {
  locale: Locale;
  start: RefObject<HTMLHeadingElement | null>;
  insight: ReturnType<typeof pairInsight>;
  pillars: [string[], string[]];
  row: number;
  col: number;
  reading: ReturnType<typeof pairSelection>;
  evidence: (row: number, col: number) => string[];
  describe: (row: number, col: number) => string;
  onSelect: (row: number, col: number) => void;
  onInspect: (row: number, col: number) => void;
  onExplore: (view: 'overview' | 'reading') => void;
  onTools: () => void;
};

export function PairReader({
  locale,
  start,
  insight,
  pillars,
  row,
  col,
  reading,
  evidence,
  describe,
  onSelect,
  onInspect,
  onExplore,
  onTools,
}: Props) {
  const { facts, title, exchange } = insight;
  const { summary, partial } = facts.comparison;
  const opening = pairFirstLook(facts, locale);
  const guide = pairDayGuide(facts, locale);
  const [purpose, setPurpose] = useState<PairPurpose>('open');
  const [board, setBoard] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const screen = useRef<HTMLElement>(null);
  const proofId = useId();
  const prompt = pairPurpose(locale, purpose);
  const l = pairLabels(locale),
    panel = pairPanelLabels(locale),
    rl = readingLabels(locale);
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const views = [
    t('读本', 'Reader', 'Bacaan', 'வாசிப்பு'),
    t('双人白板', 'Pair board', 'Papan berdua', 'இருவர் பலகை'),
  ];
  const steps =
    opening && guide
      ? guideSteps({
          locale,
          board,
          purpose,
          row,
          col,
          reading,
          pillars,
          opening,
          links: board ? facts.comparison.grid[row]![col]! : facts.comparison.grid[2]![2]!,
        })
      : null;
  // A fresh controller releases timers, audio and outstanding replies on a scene change.
  const trigger = steps?.length ? (
    <PairGuide
      key={[locale, board, purpose, row, col].join('-')}
      locale={locale}
      board={board}
      screen={screen}
      steps={steps}
    />
  ) : null;
  function inspectLink(i: number, j: number, explicit: boolean) {
    return (
      <button
        className="pc-text pair-proof-link"
        data-proof={i + '-' + j}
        type="button"
        onClick={() => onInspect(i, j)}
      >
        {explicit ? baziLabels(locale).names[i] + ' · ' : ''}
        {l.cross}
        <Icon name="right" />
      </button>
    );
  }
  return (
    <section
      ref={screen}
      className="pc-panel pair-day"
      data-summary={summary}
      data-mode={board ? 'board' : 'reader'}
    >
      {opening && guide && (
        <div className="pair-format">
          <div className="pair-intent">
            <select
              aria-label={prompt.label}
              value={purpose}
              onChange={(event) => {
                const next = pairPurposes.find((key) => key === event.target.value);
                if (next) setPurpose(next);
              }}
            >
              {pairPurposes.map((id) => (
                <option key={id} value={id}>
                  {prompt.options[id]}
                </option>
              ))}
            </select>
            <div className="pc-switch" role="group" aria-label={prompt.depth}>
              {[false, true].map((level) => (
                <button
                  type="button"
                  key={String(level)}
                  aria-pressed={advanced === level}
                  aria-controls={proofId}
                  onClick={() => setAdvanced(level)}
                >
                  {level ? prompt.advanced : prompt.simple}
                </button>
              ))}
            </div>
          </div>
          <div
            className="pair-views"
            role="group"
            aria-label={t('阅读方式', 'Reading view', 'Paparan bacaan', 'வாசிப்பு முறை')}
          >
            {views.map((label, i) => (
              <button
                type="button"
                key={i}
                aria-pressed={board === (i === 1)}
                data-view={i ? 'board' : 'reader'}
                onClick={() => setBoard(i === 1)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="pair-headline">
        <h2 tabIndex={-1} ref={start}>
          {opening
            ? board && purpose === 'open'
              ? reading.example || reading.takeaway
              : prompt.title
            : l.missing}
        </h2>
        {opening && !board && <div className="pair-orb">{trigger}</div>}
        {opening
          ? !board && (
              <p className="pair-answer">
                <span data-guide-spot="answer">{steps?.[0]?.excerpt ?? opening.answer}</span>
              </p>
            )
          : evidence(2, 2).map((text, i) => <p key={i}>{text}</p>)}
        {partial && <p className="pair-partial">{l.partial}</p>}
      </div>
      {opening && guide && (
        <>
          {board ? (
            <PairBoard
              grid={facts.comparison.grid}
              {...{ locale, purpose, row, col, reading, pillars, onSelect }}
              guide={trigger}
            />
          ) : (
            <>
              <section className="pair-opening-topic">
                <h3>
                  <i aria-hidden="true">01</i>
                  {prompt.topic}
                </h3>
                <p className="pair-finding">
                  <span data-guide-spot="finding">{opening.finding}</span>
                </p>
              </section>
              <section className="pair-opening-ask" aria-live="polite" aria-atomic="true">
                <h3>
                  <i aria-hidden="true">02</i>
                  {prompt.ask}
                </h3>
                <div>
                  <p className="pair-question">
                    <span data-guide-spot="question">
                      {steps?.[2]?.excerpt ?? prompt.question ?? opening.example}
                    </span>
                  </p>
                  {prompt.advice ? (
                    <p className="pair-next">{prompt.advice}</p>
                  ) : (
                    <p className="pair-focus">{opening.title}</p>
                  )}
                </div>
              </section>
            </>
          )}
          <div className="pair-reader-tail">
            <details
              className="pair-reason"
              id={proofId}
              open={advanced}
              onToggle={(e) => setAdvanced(e.currentTarget.open)}
            >
              <summary>
                {prompt.basis}
                <Icon name="down" />
              </summary>
              {board ? (
                <>
                  <h3>{describe(row, col)}</h3>
                  <p>{reading.reason}</p>
                  <p>{reading.check}</p>
                  <p>{reading.scope}</p>
                  {inspectLink(row, col, false)}
                </>
              ) : (
                <>
                  <h3>{rl.evidence}</h3>
                  <p>{guide.labels}</p>
                  <strong>{guide.calculation}</strong>
                  {summary !== 'neutral' ? (
                    <>
                      <p>{title}</p>
                      {evidence(2, 2).map((text, i) => (
                        <span key={i}>{text}</span>
                      ))}
                    </>
                  ) : (
                    <p>{l.noLink}</p>
                  )}
                  {opening.comparesHours && (
                    <>
                      <h3>{describe(3, 3)}</h3>
                      {evidence(3, 3).map((text, i) => (
                        <span key={i}>{text}</span>
                      ))}
                    </>
                  )}
                  <h3>{rl.meaning}</h3>
                  <div className="pair-glyphs">
                    <PairSeal />
                    {pillars.map((group, i) => (
                      <div key={i}>
                        {l.people[i]} <strong lang="zh-Hans">{group[2]}</strong>
                        <span>{opening.angles[i]}</span>
                      </div>
                    ))}
                  </div>
                  <p>
                    {guide.meaning} {guide.method}
                  </p>
                  {exchange && <p className="pair-exchange">{exchange}</p>}
                  <h3>{rl.check}</h3>
                  <p>{opening.question}</p>
                  <p>{opening.advice}</p>
                  <div className="pair-proof-actions">
                    {inspectLink(2, 2, opening.comparesHours)}
                    {opening.comparesHours && inspectLink(3, 3, true)}
                  </div>
                </>
              )}
            </details>
            <button className="pc-go pair-start" type="button" onClick={() => onExplore('overview')}>
              {panel.overview}
              <Icon name="right" />
            </button>
          </div>
        </>
      )}
      <div className="pair-day-links">
        <button type="button" className="pc-text pair-read" onClick={() => onExplore('reading')}>
          {panel.reading}
          <Icon name="right" />
        </button>
        <button type="button" className="pc-text pair-jump" onClick={onTools}>
          {l.tools}
          <Icon name="down" />
        </button>
      </div>
    </section>
  );
}
