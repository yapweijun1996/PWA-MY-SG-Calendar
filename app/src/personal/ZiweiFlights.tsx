import { useId } from 'react';
import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { branches } from './common';
import { depthLabels, type Depth, type Flight, type Trace, type Navigate } from './ziweiDepth';
import { flightLabels } from './ziweiFlightLabels';
import type { Chart } from './ziweiLayers';
import { palaceNames } from './ziweiLabels';
import { compareLabels } from './ziweiCompareLabels';
import './ziweiFlights.css';

type Props = {
  depth: Depth;
  result: Chart;
  locale: Locale;
  trace: Trace;
  choose: (next: Trace) => void;
  select: Navigate;
};

// Use the same clockwise branch order as the outer chart, regardless of palace rotation.
export function FlightMap({
  path,
  ring,
  relatives,
}: {
  relatives: number[];
  path: { source: number; target: number } | null;
  ring: readonly (readonly [number, number])[];
}) {
  const marker = useId();
  const source = path?.source ?? relatives[0]!;
  const target = path?.target ?? source;
  const points = ring.map(([row, col]) => ({ x: (col - 0.5) * 25, y: (row - 0.5) * 25 }));
  const a = points[source]!,
    b = points[target]!;
  const dx = 50 - a.x,
    dy = 50 - a.y;
  const triangle = relatives
    .slice(0, 3)
    .map((i) => points[i]!)
    .map(({ x, y }) => x + ',' + y)
    .join(' ');
  const own = points[relatives[0]!]!;
  const opposite = points[relatives[3]!]!;
  const curve =
    source === target
      ? 'C' + [50 - dy * 0.6, 50 + dx * 0.6, 50 + dy * 0.6, 50 - dx * 0.6].join(' ')
      : 'Q50 50';
  return (
    <svg
      className={path ? 'zw-flight-map' : 'zw-trine-map'}
      viewBox="0 0 100 100"
      aria-hidden="true"
      data-from={path?.source}
      data-to={path?.target}
    >
      <defs>
        <marker
          id={marker}
          viewBox="0 0 16 12"
          refX="15"
          refY="6"
          markerWidth="16"
          markerHeight="12"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M1 2L8 6 1 10 3 6Z" fill="currentColor" />
        </marker>
      </defs>
      <g fill="none" stroke="var(--pc-gold)" strokeWidth=".5">
        <circle cx="50" cy="50" r="37.5" />
        <circle cx="50" cy="50" r="35.5" strokeDasharray=".5 2" />
        <circle cx="50" cy="50" r="24" opacity=".35" />
      </g>
      <g
        className="zw-relations-map"
        fill="none"
        stroke="var(--pc-seal)"
        strokeWidth=".75"
        strokeDasharray="2 1.75"
      >
        <polygon points={triangle} />
        <line x1={own.x} y1={own.y} x2={opposite.x} y2={opposite.y} />
      </g>
      {path && (
        <path
          d={'M' + a.x + ' ' + a.y + curve + ' ' + b.x + ' ' + b.y}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          markerEnd={'url(#' + marker + ')'}
        />
      )}
      {points.map(({ x, y }, i) => {
        const active = i === source || i === target;
        return (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <circle
              r="7.2"
              fill={active ? (i === source ? 'var(--pc-ink)' : 'var(--pc-seal)') : 'var(--pc-paper)'}
            />
            <text
              lang="zh-Hans"
              y="3.2"
              textAnchor="middle"
              fontSize="9"
              fill={active ? 'var(--pc-paper)' : 'var(--pc-muted)'}
            >
              {branches[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function flightView({ depth, result, locale, trace, choose, select }: Props) {
  const l = flightLabels(locale);
  const compare = compareLabels(locale);
  const d = depthLabels(locale);
  const names = palaceNames[locale];
  const { mode } = trace;
  const modes = { out: l.out, in: l.in, self: d.self };
  const rows = { out: depth.flights, in: depth.incoming, self: depth.self }[mode];
  const resolved = rows.filter((p) => p.id >= 0);
  const active = resolved.find((p) => p.key === trace.key) ?? resolved[0];
  const index = active ? resolved.indexOf(active) : -1;
  const path = (p: Flight) => p.origin + ' → ' + p.value;
  function move(step: number) {
    const next = resolved[(index + step + resolved.length) % resolved.length];
    if (next) choose({ mode, key: next.key });
  }
  function follow(p: Flight) {
    // Keep the same directed edge in sight when switching endpoints.
    choose({ mode: mode === 'in' ? 'out' : 'in', key: p.key });
    select(mode === 'in' ? p.source : p.id, 'flight', p.key);
  }
  function mark(id: number) {
    if (!active) return null;
    if (id === active.source && id === active.id) return d.self;
    return id === active.source ? l.from : id === active.id ? l.to : null;
  }
  const empty = mode === 'self' ? l.noSelf : l.none;
  const strip = (
    <div className="zw-route">
      {resolved.length > 1 && (
        <button type="button" className="pc-text" aria-label={l.previous} onClick={() => move(-1)}>
          <Icon name="left" />
        </button>
      )}
      <div role="status" aria-atomic="true">
        <strong>
          {active
            ? modes[mode] + ' · ' + active.heading + ' · ' + (index + 1) + ' / ' + resolved.length
            : depth.flight}
        </strong>
        <span>{active ? path(active) : empty}</span>
      </div>
      {resolved.length > 1 && (
        <button type="button" className="pc-text" aria-label={l.next} onClick={() => move(1)}>
          <Icon name="right" />
        </button>
      )}
    </div>
  );
  const panel = (
    <div className="zw-flight">
      <h5>{depth.flight}</h5>
      <div className="pc-switch" role="group" aria-label={d.flight}>
        {(['out', 'in', 'self'] as const).map((m) => (
          <button
            type="button"
            key={m}
            data-flow={m}
            aria-pressed={mode === m}
            onClick={() => choose({ mode: m })}
          >
            {modes[m]}
          </button>
        ))}
      </div>
      {!rows.length && <p role="status">{empty}</p>}
      {rows.map((p) => {
        const other = mode === 'in' ? p.source : p.id;
        const linked = p.id >= 0 && p.source !== p.id;
        const heading = (
          <span>
            <b>{p.heading}</b>
            {path(p)}
          </span>
        );
        return (
          <div key={p.key} className="zw-depth-row" data-active={active === p}>
            {p.id < 0 ? (
              <span className="zw-withheld">{heading}</span>
            ) : (
              <button
                type="button"
                className="pc-text zw-trace"
                aria-label={l.trace + ' · ' + p.heading + ' · ' + path(p)}
                aria-pressed={p === active}
                onClick={() => choose({ mode, key: p.key })}
              >
                {heading}
              </button>
            )}
            {linked && (
              <button
                type="button"
                className="pc-text zw-jump"
                aria-label={l.jump + ' · ' + names[other] + ' · ' + p.heading}
                onClick={() => follow(p)}
              >
                <Icon name="right" />
              </button>
            )}
          </div>
        );
      })}
      {active && mode === 'out' && active.source !== active.id && (
        <button
          type="button"
          className="pc-text zw-continue"
          onClick={() => {
            choose({ mode: 'out' });
            select(active.id, 'flight', active.key);
          }}
        >
          <span>
            {compare.continue} · {names[active.id]}
          </span>
          <Icon name="right" />
        </button>
      )}
      {active && (
        <button
          type="button"
          className="pc-text zw-jump-opposite"
          disabled={active.opposite === depth.relatives[0]!.id}
          onClick={() => {
            choose({ mode: 'out' });
            select(active.opposite, 'target-opposite');
          }}
        >
          <span>
            {l.opposite} · {names[active.opposite]} {branches[result.palaces[active.opposite]!.branch]}
          </span>
          <Icon name="right" />
        </button>
      )}
      {depth.incomplete && <p className="zw-flight-gap">{l.gap}</p>}
      <p>{l.rule}</p>
    </div>
  );
  return { active, mark, panel, strip };
}
