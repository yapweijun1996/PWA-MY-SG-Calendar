import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import { branches, stems } from './common';
import type { PrivateBazi } from './privateAdapter';
import { radarData, radarModes, type RadarMode } from './pairRadarRules';
import { radarLabels } from './pairRadarLabels';
import './pairRadar.css';

interface Props {
  charts: [PrivateBazi, PrivateBazi];
  locale: Locale;
  print?: boolean;
}
type Series = ReturnType<typeof radarData>;
const axes = [0, 1, 2, 3, 4];

function point(i: number, r: number) {
  const angle = (i * 2 * Math.PI) / 5;
  return { x: Math.sin(angle) * r, y: -Math.cos(angle) * r };
}

function coordinates(points: ReturnType<typeof point>[]) {
  return points.map(({ x, y }) => x.toFixed(2) + ',' + y.toFixed(2)).join(' ');
}

function Marker({ side }: { side: number }) {
  return side === 0 ? (
    <circle r="7" stroke="currentColor" strokeWidth="2.8" fill="var(--pc-paper)" />
  ) : (
    <path d="M0 -5 5 0 0 5 -5 0Z" fill="currentColor" />
  );
}

function Key({ side }: { side: number }) {
  return (
    <svg aria-hidden="true" viewBox="-20 -10 40 20" width="32" height="16">
      <path
        d="M-20 0H20"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeDasharray={side ? '6 4' : undefined}
      />
      <Marker side={side} />
    </svg>
  );
}

function Plot({ series, selected }: { series: Series[]; selected: number | null }) {
  const print = selected === null;
  // Leave room for the two outermost markers beside the touch targets.
  const step = print ? 25 : 22;
  return (
    <svg
      className="pradar-plot"
      viewBox={print ? '-154 -144 308 278' : '-190 -176 380 334'}
      aria-hidden="true"
    >
      <g fill="none" stroke="var(--pc-line)" strokeWidth="1.4">
        {[4, 3, 2, 1].map((n) => (
          <polygon
            key={n}
            points={coordinates(axes.map((i) => point(i, n * step)))}
            fill={n % 2 ? 'var(--pc-paper)' : 'var(--pc-wash)'}
            fillOpacity=".62"
          />
        ))}
        {axes.map((i) => (
          <line
            key={i}
            x2={point(i, 108).x}
            y2={point(i, 108).y}
            stroke={i === selected ? 'var(--pc-gold)' : undefined}
            strokeWidth={i === selected ? 2.5 : undefined}
          />
        ))}
      </g>
      {series.map(({ counts }, side) => {
        if (!counts) return null;
        const nodes = counts.map((n, i) => point(i, n * step));
        return (
          <g key={side} className="pradar-series" data-side={side}>
            <polygon
              points={coordinates(nodes)}
              fill="currentColor"
              fillOpacity=".10"
              stroke="currentColor"
              strokeWidth={side ? 2.8 : 3.5}
              strokeLinejoin="round"
              strokeDasharray={side ? '7 5' : undefined}
            />
            {nodes.map(({ x, y }, i) => (
              <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
                <Marker side={side} />
              </g>
            ))}
          </g>
        );
      })}
      {print &&
        axes.map((i) => (
          <text
            key={i}
            {...point(i, 126)}
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--pc-ink)"
            fontSize="22"
          >
            {'木火土金水'[i]}
          </text>
        ))}
    </svg>
  );
}

export function PairRadar({ charts, locale, print = false }: Props) {
  const [mode, setMode] = useState<RadarMode>('visible');
  const [selected, setSelected] = useState(0);
  const id = useId();
  const l = radarLabels(locale);
  const series = charts.map((chart) => radarData(chart, print ? 'visible' : mode));
  const missing = series.flatMap(({ missing }, side) =>
    missing.length ? [l.people[side] + ' · ' + missing.map((i) => l.names[i]).join(' / ')] : [],
  );
  const legend = (side: number) => (
    <strong className="pradar-key" data-side={side}>
      <Key side={side} />
      {l.people[side]} {series[side]!.coverage}/4
    </strong>
  );
  const count = (s: Series, i: number) => s.counts?.[i] ?? '—';
  const partial = missing.length > 0 && (
    <div className="pradar-partial">
      {l.partial} · {missing.join(' · ')}
    </div>
  );

  if (print)
    return (
      <section className="pair-radar is-print" aria-labelledby={id} lang={locale}>
        <Plot series={series} selected={null} />
        <div>
          <h3 id={id}>
            {l.title} · {l.visible} (0–4)
          </h3>
          <table aria-labelledby={id}>
            <thead>
              <tr>
                <th scope="col">{l.coverage}</th>
                {series.map((_, side) => (
                  <th key={side} scope="col">
                    {legend(side)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {l.elements.map((name, i) => (
                <tr key={i}>
                  <th scope="row">
                    {locale === 'zh-Hans' ? '' : '木火土金水'[i] + ' '}
                    {name}
                  </th>
                  {series.map((s, side) => (
                    <td key={side}>{count(s, i)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {partial}
          <div className="pradar-note">{l.printed}</div>
        </div>
      </section>
    );

  return (
    <section className="pair-radar pc-panel" lang={locale} aria-labelledby={id}>
      <div className="pradar-head">
        <h2 id={id}>{l.title}</h2>
        <div className="pc-switch pradar-modes" role="group" aria-label={l.source}>
          {radarModes.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={m === mode}
              aria-labelledby={id + '-' + m}
              aria-describedby={id + '-rule-' + m}
              aria-controls={id + '-detail'}
              onClick={() => setMode(m)}
            >
              <strong id={id + '-' + m}>{l[m]}</strong>
              <span className="pradar-rule" id={id + '-rule-' + m} data-mode={m}>
                {l.rule[m]}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="pradar-legend">
        {l.coverage}
        {legend(0)}
        {legend(1)}
      </div>
      <div className="pradar-note" id={id + '-guide'}>
        <span className="pradar-coverage">{l.coverageHelp}</span>{' '}
        <span className="pradar-scale">{l.scale}</span> <strong className="pradar-limit">{l.limit}</strong>
      </div>
      {partial}
      <div className="pradar-content">
        <div className="pradar-frame">
          <Plot key={mode} series={series} selected={selected} />
          <div className="pradar-axis" role="group" aria-label={l.select} aria-describedby={id + '-guide'}>
            {l.elements.map((name, i) => {
              const { x, y } = point(i, 145);
              return (
                <button
                  type="button"
                  key={i}
                  aria-pressed={i === selected}
                  aria-controls={id + '-detail'}
                  aria-label={[name, ...series.map((s, side) => l.people[side] + ' ' + count(s, i))].join(
                    ' · ',
                  )}
                  style={{ left: ((x + 190) / 380) * 100 + '%', top: ((y + 176) / 334) * 100 + '%' }}
                  onClick={() => setSelected(i)}
                >
                  {name}
                  <span>
                    {series.map((s, side) => (
                      <b key={side} data-side={side}>
                        {count(s, i)}
                      </b>
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <div className="pradar-hint">{l.select}</div>
          <div
            className="pradar-detail"
            role="status"
            aria-atomic="true"
            id={id + '-detail'}
            data-mode={mode}
            data-element={selected}
          >
            <h3>
              {l.elements[selected]} · {l[mode]}
            </h3>
            {series.map((s, side) => (
              <div className="pradar-row" key={side} data-side={side}>
                <strong className="pradar-key" data-side={side}>
                  <Key side={side} />
                  {l.people[side]} · {s.counts ? l.times(s.counts[selected]!) : '—'}
                </strong>
                <div>
                  {!s.counts
                    ? l.unknown
                    : s.evidence[selected]!.length
                      ? s.evidence[selected]!.map(({ pillar, stem, branch, visibleStem }) => (
                          <span key={pillar} className="pradar-source" data-pillar={pillar}>
                            {l.names[pillar]}{' '}
                            <b>
                              <span className="pradar-pillar" lang="zh-Hans">
                                <span data-counted={mode === 'visible'}>{stems[visibleStem]}</span>
                                <span data-counted={mode === 'hidden'}>{branches[branch]}</span>
                              </span>
                              {' → '}
                              {stems[stem]}
                              {locale === 'zh-Hans' ? '' : ' · '}
                              {l.elements[selected]}
                            </b>
                          </span>
                        ))
                      : l.none}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
