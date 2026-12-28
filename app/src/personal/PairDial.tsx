import type { ReactNode } from 'react';
import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { baziLabels } from './baziLabels';
import { pairLabels } from './pairLabels';
import { selectionPositions } from './pairSelection';
import './pairDial.css';

type Props = {
  locale: Locale;
  pillars: [string[], string[]];
  row: number;
  col: number;
  controls: string;
  children: ReactNode;
  onSelect: (row: number, col: number) => void;
  inspect: () => void;
};

export function PairDial({ locale, pillars, row, col, controls, onSelect, inspect, children }: Props) {
  const l = pairLabels(locale);
  const b = baziLabels(locale);
  const positions = selectionPositions(locale);
  const y = (index: number) => 40 + index * 80;
  return (
    <details className="pair-dial" open>
      <summary>
        <Icon name="method" />
        {l.dial}
        <Icon name="down" />
      </summary>
      <div className="pdl-layout">
        <div className="pdl-picker">
          <p>{l.guideDial}</p>
          <div className="pdl-head">
            {l.people.map((person) => (
              <strong key={person}>{person}</strong>
            ))}
          </div>
          <div className="pdl-field">
            <svg aria-hidden="true" className="pdl-sky" viewBox="0 0 320 320" fill="none">
              <g stroke="currentColor" opacity=".6">
                <circle cx="160" cy="160" r="143" strokeDasharray="1 7" />
                <circle cx="160" cy="160" r="135" />
                {Array.from({ length: 24 }, (_, i) => (
                  <path
                    key={i}
                    d={i % 3 ? 'M160 25v5' : 'M160 25v12'}
                    transform={'rotate(' + i * 15 + ' 160 160)'}
                  />
                ))}
                <circle cx="121" cy="160" r="80" />
                <circle cx="199" cy="160" r="80" />
                <path d="M160 42V278M40 160H280" strokeDasharray="2 6" />
              </g>
              <path
                fill="currentColor"
                d="M160 141Q161 159 173 160Q161 161 160 179Q159 161 147 160Q159 159 160 141"
              />
            </svg>
            <svg
              aria-hidden="true"
              className="pdl-thread"
              viewBox="0 0 320 320"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                key={row + '-' + col}
                pathLength="1"
                stroke="currentColor"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                d={`M119 ${y(row)} C155 ${y(row)} 135 160 160 160 S165 ${y(col)} 201 ${y(col)}`}
              />
            </svg>
            {pillars.map((group, side) => (
              <div key={side} className="pdl-side" role="group" aria-label={l.people[side]}>
                {group.map((glyph, index) => (
                  <button
                    type="button"
                    key={index}
                    aria-pressed={(side ? col : row) === index}
                    data-pillar={index}
                    aria-controls={controls}
                    aria-label={[l.people[side], positions[index], b.names[index], glyph].join(' ')}
                    onClick={() => (side ? onSelect(row, index) : onSelect(index, col))}
                  >
                    <strong>{positions[index]}</strong>
                    <small>
                      {b.names[index]} <span lang="zh-Hans">{glyph}</span>
                    </small>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="pdl-match">
          {children}
          <button type="button" className="pc-text pdl-find" onClick={inspect}>
            {l.table}
            <Icon name="down" />
          </button>
        </div>
      </div>
    </details>
  );
}
