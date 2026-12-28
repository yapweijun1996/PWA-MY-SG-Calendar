import { useId, type ReactNode } from 'react';
import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { tr } from './common';
import { pairBoardReading } from './pairBoardReading';
import type { compareCharts } from './pairRules';
import { pairBoard } from './pairBoardText';
import { pairLabels } from './pairLabels';
import type { PairPurpose } from './pairPurpose';
import { selectionPositions, type pairSelection } from './pairSelection';
import './pairBoard.css';

type Props = {
  locale: Locale;
  purpose: PairPurpose;
  row: number;
  col: number;
  pillars: [string[], string[]];
  reading: ReturnType<typeof pairSelection>;
  onSelect: (row: number, col: number) => void;
  grid: ReturnType<typeof compareCharts>['grid'];
  guide: ReactNode;
};

export function PairBoard({ locale, purpose, row, col, pillars, grid, reading, onSelect, guide }: Props) {
  const text = pairBoard(locale, purpose, row, col, reading);
  const detail = reading.signal ? pairBoardReading(locale, { row, col }, { pillars, grid }) : null;
  const topics = selectionPositions(locale);
  const names = baziLabels(locale).names;
  const people = pairLabels(locale).people;
  const id = useId();
  return (
    <div className="pair-board" lang={locale}>
      <div
        className="pair-board-topics"
        role="group"
        aria-label={tr(locale, '选择对照主题', 'Choose a topic', 'Pilih topik', 'தலைப்பைத் தேர்ந்தெடுங்கள்')}
      >
        {topics.map((name, i) => (
          <button
            key={i}
            type="button"
            data-board-topic={i}
            aria-pressed={row === i && col === i}
            aria-controls={id}
            onClick={() => onSelect(i, i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="pair-board-layout" id={id}>
        {detail && (
          <div className="pair-board-evidence" aria-live="polite" aria-atomic="true">
            <strong>{detail.headline}</strong>
            <p>{detail.explanation}</p>
            {detail.comparison && (
              <details>
                <summary>
                  {tr(
                    locale,
                    '换个位置看',
                    'Compare another position',
                    'Bandingkan kedudukan lain',
                    'வேறொரு இடத்துடன் ஒப்பிடுங்கள்',
                  )}
                </summary>
                <p>{detail.comparison}</p>
              </details>
            )}
          </div>
        )}
        {(['left', 'right'] as const).map((side, i) => {
          const index = i === 0 ? row : col;
          const glyph = pillars[i]?.[index] ?? '—';
          return (
            <section className="pair-board-note" data-side={i} key={side} aria-labelledby={id + '-' + side}>
              <h3 id={id + '-' + side}>
                <span>{people[i]}</span>
                <span>
                  {names[index]} <b lang="zh-Hans">{glyph}</b>
                </span>
              </h3>
              <p>
                <span data-guide-spot={side}>{text[side]}</span>
              </p>
            </section>
          );
        })}
        <div className="pair-board-guide">{guide}</div>
        <div className="pair-board-close">
          <p aria-live="polite" aria-atomic="true">
            <span data-guide-spot="conclusion">{text.conclusion}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
