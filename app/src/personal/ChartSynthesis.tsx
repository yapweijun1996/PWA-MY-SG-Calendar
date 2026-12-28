import { useId } from 'react';
import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { readingMaster } from './baziReadingRules';
import { known } from './baziStrengthRules';
import { synthesisLabels } from './chartSynthesisLabels';
import { chartSynthesis } from './chartSynthesisRules';
import { branches, stems } from './common';
import { synthesisText } from './chartSynthesisText';
import { labels } from './labels';
import type { BaziResult } from './protocol';
import { reportLabels } from './reportLabels';
import { ziweiLabels } from './ziweiLabels';
import type { Chart } from './ziweiLayers';
import './chartSynthesis.css';

type Props = {
  locale: Locale;
  bazi: BaziResult | null;
  ziwei: Chart | null;
  ziweiGap: string;
  synthetic: boolean;
};

export function ChartSynthesis({ locale, bazi, ziwei, ziweiGap, synthetic }: Props) {
  const id = useId();
  const r = reportLabels(locale),
    p = labels(locale),
    b = baziLabels(locale),
    z = ziweiLabels(locale);
  const l = synthesisLabels(locale);
  const day = readingMaster(bazi);
  const unresolved = bazi?.pillars[2];
  const rows = bazi && ziwei && day ? chartSynthesis(bazi, ziwei, locale) : null;
  return (
    <section className="pc-synthesis" aria-labelledby={id}>
      <h3 id={id}>
        {r.synthesis}
        {synthetic && <span className="pc-stamp">{p.example}</span>}
      </h3>
      <p>
        {l.guide}
        {rows?.some((row) => row.ready && !row.stars.length) && ' ' + l.empty}
      </p>
      {!ziwei && (
        <p className="pcs-gap">
          {p.ziwei} · {ziweiGap}
        </p>
      )}
      {!day && (
        <p className="pcs-gap">
          {p.bazi} · {unresolved ? b.reason(unresolved, 2) || l.gap : r.missing}
        </p>
      )}
      {!rows?.length || !day ? (
        <p className="pcs-gap">{l.blank}</p>
      ) : (
        <>
          <p className="pcs-start">
            {b.master} · {stems[day.stem]}
            {b.elements[day.element]}
          </p>
          {rows.map((row) => {
            const { index, pillar, ready } = row;
            const topic = ['year', 'month', 'day', 'hour'][index];
            if (!ready)
              return (
                <div key={index} className="pcs-topic pcs-gap" data-topic={topic}>
                  <h4>{b.names[index]} · —</h4>
                  <p>{(pillar && !known(pillar) && b.reason(pillar, index)) || l.gap}</p>
                </div>
              );
            const { cell, stars, earlier, god, main } = row;
            const text = synthesisText(locale, row);
            return (
              <div key={index} className="pcs-topic" data-topic={topic}>
                <h4>
                  {b.names[index]} · {text.heading}
                </h4>
                <p className="pcs-bazi">{text.bazi}</p>
                {earlier === undefined && stars.length > 0 && <p className="pcs-ziwei">{row.summary}</p>}
                <p className="pcs-link">{text.link}</p>
                <p className="pcs-evidence">
                  {p.bazi} · {stems[pillar.stem]}
                  {branches[pillar.branch]} {god === null ? b.master : b.gods[god]}
                  {earlier === undefined && (
                    <>
                      {' '}
                      · {l.main} {stems[main.stem]}
                      {locale === 'zh-Hans' ? '（' : ' ('}
                      {b.gods[main.god]}
                      {locale === 'zh-Hans' ? '）' : ')'}
                    </>
                  )}
                  <br />
                  {p.ziwei} · {text.palace} {stems[cell.stem]}
                  {branches[cell.branch]}
                  {earlier === undefined && (
                    <> · {stars.length ? stars.map((star) => z.stars[star]).join(' / ') : z.empty}</>
                  )}
                </p>
              </div>
            );
          })}
          <p className="pcs-review">{l.review}</p>
        </>
      )}
    </section>
  );
}
