import { useState } from 'react';
import type { Locale } from '../data/repository';
import { branches } from './common';
import { ziweiLabels } from './ziweiLabels';
import { flightLabels } from './ziweiFlightLabels';
import { layerLabels } from './ziweiLayerLabels';
import { compareLabels } from './ziweiCompareLabels';
import { depthLabels, type Depth, type Flight, type Step } from './ziweiDepth';
import type { activeDecade, annualLayer, Chart } from './ziweiLayers';
import './ziweiCompare.css';

type OverlayProps = {
  chart: Chart;
  locale: Locale;
  selected: number;
  select: (id: number) => void;
  year: number;
  decade: ReturnType<typeof activeDecade>;
  annual: ReturnType<typeof annualLayer>;
  depth: Depth | null;
  edge: Flight | undefined;
  mark: ((id: number) => string | null) | undefined;
};

export function ZiweiCompare({
  chart,
  locale,
  selected,
  select,
  year,
  decade,
  annual,
  depth,
  edge,
  mark,
}: OverlayProps) {
  const [all, setAll] = useState(false);
  const l = compareLabels(locale);
  const base = ziweiLabels(locale);
  const layers = layerLabels(locale);
  const names = base.palaces;
  const branch = (id: number) => branches[chart.palaces[id]!.branch];
  const columns = [
    { key: 'natal', name: base.natal, life: 0, roles: chart.palaces.map((_, i) => i) },
    ...(decade ? [{ key: 'decade', name: layers.decade, life: decade.id, roles: decade.roles }] : []),
    ...(annual
      ? [{ key: 'annual', name: layers.year, life: annual.roles.indexOf(0), roles: annual.roles }]
      : []),
  ];
  const links = new Set([selected, ...(depth?.relatives.map((p) => p.id) ?? [])]);
  if (!depth) columns.forEach((c) => links.add(c.life));
  if (edge) {
    links.add(edge.source);
    links.add(edge.id);
  }
  const ids = all ? columns[0]!.roles : [...links];
  return (
    <section className="zw-compare pc-panel" aria-label={l.compare}>
      <div className="zw-compare-head">
        <h4>
          {l.compare} · {year}
        </h4>
        <button
          type="button"
          className="pc-text"
          data-scope={all ? 'linked' : 'all'}
          onClick={() => setAll(!all)}
        >
          {all ? l.linked : l.all}
        </button>
      </div>
      <div className="pc-switch" role="group" aria-label={l.anchors}>
        {columns.map((c) => (
          <button
            type="button"
            key={c.key}
            data-anchor={c.key}
            aria-pressed={selected === c.life}
            onClick={() => select(c.life)}
          >
            {c.name} · {names[0]} {branch(c.life)}
          </button>
        ))}
      </div>
      {decade && (
        <p>
          {layers.decade} {decade.period.year}–{decade.period.end} · {layers.sui} {decade.period.first}–
          {decade.period.last}
        </p>
      )}
      <table aria-label={l.compare}>
        <thead>
          <tr>
            <th scope="col">{l.branch}</th>
            {columns.map((c) => (
              <th scope="col" key={c.key}>
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ids.map((id) => {
            const role = depth?.relatives.find((r) => r.id === id)?.role;
            const link = [role, mark?.(id)].filter(Boolean).join(' · ');
            return (
              <tr key={id} data-palace={id} data-selected={id === selected} data-linked={links.has(id)}>
                <th scope="row">
                  <button
                    type="button"
                    className="pc-text"
                    aria-pressed={selected === id}
                    onClick={() => select(id)}
                    aria-label={l.visit + ' · ' + names[id] + ' ' + branch(id)}
                  >
                    <span lang="zh-Hans">{branch(id)}</span>
                  </button>
                </th>
                {columns.map((c) => (
                  <td key={c.key} data-column={c.key}>
                    {names[c.roles[id]!]}
                    {c.key === 'natal' && link && <small>{link}</small>}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p>{l.rule}</p>
    </section>
  );
}

export function Trail({
  locale,
  steps,
  rewind,
  reset,
}: {
  locale: Locale;
  steps: Step[];
  rewind: (i: number) => void;
  reset: () => void;
}) {
  const l = compareLabels(locale);
  const d = depthLabels(locale);
  const { palaces } = ziweiLabels(locale);
  const { changes } = layerLabels(locale);
  const current = steps.at(-1)!.to;
  const actions = {
    visit: l.visit,
    trine: d.trine,
    opposite: d.opposite,
    'target-opposite': flightLabels(locale).opposite,
  };
  return (
    <section className="zw-trail" aria-label={l.tracking}>
      <strong>{l.tracking}</strong>
      <div className="zw-steps">
        {steps.map(({ from, trace, via }, i) => {
          const inbound = via === 'flight' && trace.mode === 'in';
          const label = via === 'flight' ? changes[trace.key! % 4] : actions[via];
          return (
            <span key={i}>
              <button type="button" className="pc-text" onClick={() => rewind(i)}>
                {i + 1} · {palaces[from]}
              </button>
              <small>
                {inbound ? '← ' : ''}
                {label}
                {inbound ? '' : ' →'}
              </small>
            </span>
          );
        })}
        <b aria-current="step">{palaces[current]}</b>
      </div>
      <div className="zw-trail-tools">
        <button type="button" className="pc-text zw-back" onClick={() => rewind(steps.length - 1)}>
          {l.back}
        </button>
        <button type="button" className="pc-text zw-reset" onClick={reset}>
          {l.reset}
        </button>
      </div>
      <p>
        {steps.some((s) => s.from === current) && l.returned + ' '}
        {l.manual}
      </p>
    </section>
  );
}
