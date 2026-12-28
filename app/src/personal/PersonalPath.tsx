import { useId } from 'react';
import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { known } from './baziStrengthRules';
import { branches, stems } from './common';
import { type decades, type Direction, type Missing, visibleRelations } from './dayunCycles';
import { dayunLabels } from './dayunLabels';
import { labels } from './labels';
import { pathLabels } from './personalPathLabels';
import type { BaziResult } from './protocol';
import { reportLabels } from './reportLabels';
import { transitGod } from './timelineRules';
import { ziweiInsight } from './ziweiInsight';
import { ziweiLabels } from './ziweiLabels';
import { layerLabels } from './ziweiLayerLabels';
import type { Chart, decadeLayer } from './ziweiLayers';
import './personalPath.css';

interface Props {
  locale: Locale;
  bazi: BaziResult | null;
  ziwei: Chart | null;
  ziweiGap: string;
  dy: Direction | null;
  dx: Direction | null;
  issue: Missing | null;
  ranges: ReturnType<typeof decades> | null;
  periods: ReturnType<typeof decadeLayer>;
  synthetic: boolean;
}

const themes = [
  { id: 'career', palace: 8, family: 3 },
  { id: 'wealth', palace: 4, family: 2 },
] as const;
const focusPalaces = [0, 8, 4];

export function PersonalPath({
  locale,
  bazi,
  ziwei: zw,
  ziweiGap,
  dy,
  dx,
  issue,
  ranges,
  periods,
  synthetic,
}: Props) {
  const heading = useId();
  const l = pathLabels(locale),
    p = labels(locale),
    report = reportLabels(locale),
    b = baziLabels(locale),
    z = ziweiLabels(locale),
    d = dayunLabels(locale),
    layer = layerLabels(locale);
  const day = bazi?.pillars[2];
  const hasDay = day && known(day);
  const rows =
    bazi && hasDay
      ? (visibleRelations(bazi)?.rows.filter(({ index, god }) => {
          const pillar = bazi.pillars[index];
          return index < 4 && pillar && known(pillar) && transitGod(bazi, pillar) === god;
        }) ?? [])
      : [];
  const excluded = bazi
    ? b.names.filter((_, i) => (i === 2 ? !hasDay : !rows.some((row) => row.index === i)))
    : [];
  const palaceName = (i: number) => z.palaces[i] + (locale === 'zh-Hans' && i !== 0 ? '宫' : '');
  const spans =
    zw && dx && periods?.length === 12
      ? focusPalaces.map((i) => ({ i, ...periods[i]! })).sort((a, c) => a.first - c.first)
      : null;

  return (
    <section className="personal-path" aria-labelledby={heading}>
      <h3 id={heading}>
        {l.title}
        {synthetic && <span className="pc-stamp">{p.example}</span>}
      </h3>
      <p>{l.scope}</p>
      {(!bazi || !hasDay) && (
        <p className="path-gap">
          {p.bazi} · {bazi ? b.noMaster : report.missing}
        </p>
      )}
      {hasDay && excluded.length > 0 && (
        <p className="path-gap">
          {l.missing} · {excluded.join(' / ')}
        </p>
      )}
      {!zw && (
        <p className="path-gap">
          {p.ziwei} · {ziweiGap}
        </p>
      )}
      {themes.map(({ id, palace, family }) => {
        const info = l[id];
        const reading = zw ? ziweiInsight(zw, locale, palace) : null;
        const matches = rows.filter(({ god }) => Math.floor(god / 2) === family);
        const branch = zw?.palaces[palace]?.branch;
        const stars = zw?.stars.flatMap((v, i) => (v === branch ? [z.stars[i]] : []));
        return (
          <div className="path-topic" data-path-topic={id} key={id}>
            <h4>{info.title}</h4>
            <p>{info.explanation}</p>
            {hasDay && (
              <p className="path-source">
                <strong>
                  {p.bazi} · {b.master} {stems[day.stem]}
                </strong>
                {' · '}
                {matches.length
                  ? matches
                      .map(({ index, stem, god }) => [b.names[index], stems[stem], b.gods[god]].join(' '))
                      .join(' / ')
                  : rows.length
                    ? l.none
                    : d.noReading}
              </p>
            )}
            {branch !== undefined && (
              <p className="path-source">
                <strong>
                  {p.ziwei} · {palaceName(palace)} {branches[branch]}
                </strong>
                {' · '}
                {stars?.length ? stars.join(' / ') : z.empty}
              </p>
            )}
            {reading && (
              <div className="path-natal">
                <p>{reading.summary}</p>
                {reading.facts.opposite.stars.length > 0 && <p>{reading.axis}</p>}
              </div>
            )}
            <p className="path-reflect">
              <strong>{l.prompt}</strong> · {matches.length ? info.focus : info.general}
            </p>
          </div>
        );
      })}
      <div className="path-topic" data-path-topic="stages">
        <h4>{l.stages}</h4>
        {dy && ranges ? (
          <div className="path-stages" data-system="bazi">
            <strong>
              {d.title} · {d[dy]} · {d.ages}
            </strong>
            <ol>
              {ranges.map((step) => {
                const god = bazi && hasDay ? transitGod(bazi, step) : null;
                return (
                  <li key={step.name}>
                    <strong>{step.name}</strong>
                    {god !== null && ' · ' + b.gods[god]}
                    <br />
                    {d.age(step.earliest)}
                    {step.earliest !== step.latest && ' – ' + d.age(step.latest)}
                  </li>
                );
              })}
            </ol>
          </div>
        ) : (
          <p className="path-gap">{!bazi ? d.missing.context : issue ? d.missing[issue] : l.dyGap}</p>
        )}
        {zw &&
          (dx && spans ? (
            <div className="path-stages" data-system="ziwei">
              <strong>
                {layer.names.decade} · {d[dx]} · {layer.sui}
              </strong>
              <p>{l.dxRule}</p>
              <ol>
                {spans.map(({ i, first, last, year, end }) => (
                  <li key={i}>
                    <strong>{palaceName(i)}</strong> · {first}–{last} ({year}–{end})
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <p className="path-gap">{l.dxGap}</p>
          ))}
        <p className="path-reflect">
          <strong>{l.prompt}</strong> · {l.review}
        </p>
      </div>
    </section>
  );
}
