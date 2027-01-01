// The complete chart page: every table and rule of the calculation, for readers who want to check it.
import { useEffect, useState } from 'react';
import type { Locale } from '../../data/repository';
import { formatter } from '../../messages/presentation';
import { Icon } from '../../Icons';
import { Bazi } from '../Bazi';
import { BaziDepth } from '../BaziDepth';
import { BaziReading } from '../BaziReading';
import { Correction, cityName, clock } from '../BirthForm';
import { offsetLabel } from '../birthCalendar';
import { Dayun } from '../Dayun';
import { labels } from '../labels';
import { privateLabels } from '../privateLabels';
import type { PrivateBazi } from '../privateAdapter';
import { engine } from './engine';
import { natalEvidence } from '../baziStrengthRules';
import { agreesWithMonth, type Level, birthData, solarChart, type Birth } from './facts';

type Loaded = { result: PrivateBazi; solarEdge: boolean; offset: number };

export function FullChart({
  locale,
  level,
  birth,
  solarEdge,
  back,
  title,
}: {
  locale: Locale;
  level: Level;
  birth: Birth;
  solarEdge: string;
  back: () => void;
  title: string;
}) {
  const l = labels(locale),
    p = privateLabels(locale);
  const [policy, setPolicy] = useState(birth.policy);
  const [loaded, set] = useState<Loaded | 'failed' | null>(null);
  const [selected, select] = useState(2);
  const data = birthData(birth);
  useEffect(() => {
    const abort = new AbortController();
    const input = birthData(birth);
    Promise.all([
      solarChart(input, policy, engine, abort.signal),
      engine.offset(birth.city, input, abort.signal),
    ]).then(
      ([chart, offset]) => set({ ...chart, offset }),
      () => abort.signal.aborted || set('failed'),
    );
    return () => abort.abort();
  }, [birth, policy]);
  const showVerdict = !!loaded && loaded !== 'failed' && agreesWithMonth(level, natalEvidence(loaded.result));
  const time = clock(birth.minute);
  const ruleApplies = time === null || time.startsWith('23:') || data.longitude !== null;
  return (
    <>
      <div className="pc-nav">
        <div className="pc-width">
          <button className="pc-text pc-return" onClick={back}>
            <Icon name="left" />
            <span>{title}</span>
          </button>
          <h1 tabIndex={-1}>{l.pillars}</h1>
          <div className="pc-tools" />
        </div>
      </div>
      <div className="pc-width">
        <div className="pc-result-head">
          <div>
            <h2>
              {l.pillars} <span className="pc-stamp">{p.stamp}</span>
            </h2>
            <p>
              {cityName(birth.city, locale)} ·{' '}
              {formatter(locale)(birth.date, { year: 'numeric', month: 'long', day: 'numeric' })} ·{' '}
              {time ?? l.unknown} {loaded && loaded !== 'failed' && `(${offsetLabel(loaded.offset)})`}
            </p>
          </div>
        </div>
        {ruleApplies && (
          <label className="pc-rule">
            {l.rule}
            <select value={policy} onChange={(e) => setPolicy(Number(e.target.value))}>
              {l.policies.bazi.map((name, i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        {ruleApplies && <p className="pc-conditional">{p.limits}</p>}
        {time === null && <p className="pc-note">{p.partial}</p>}
        {!loaded || loaded === 'failed' ? (
          <p role="status">{loaded ? l.failed : l.busy}</p>
        ) : (
          <>
            <Correction locale={locale} date={birth.date} result={loaded.result} baziOnly />
            {loaded.solarEdge && <p className="pc-note">{solarEdge}</p>}
            <BaziReading result={loaded.result} locale={locale} interactive />
            <Bazi
              locale={locale}
              policy={policy}
              selected={selected}
              onSelect={select}
              result={loaded.result}
            />
            <BaziDepth showVerdict={showVerdict} locale={locale} result={loaded.result} />
            <Dayun
              showVerdict={showVerdict}
              offsetSeconds={loaded.offset}
              locale={locale}
              result={loaded.result}
              date={birth.date}
              minute={birth.minute}
            />
          </>
        )}
        <p className="pc-caption">{p.scope}</p>
      </div>
    </>
  );
}
