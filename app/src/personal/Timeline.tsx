import { useEffect, useId, useState } from 'react';
import { loadPack, type Locale } from '../data/repository';
import { civilParts, regionalToday } from '../domain/civil-date';
import { cycleName } from '../domain/day-cycle';
import { Icon } from '../Icons';
import { request, useEngine } from '../wasm/use-astro';
import { baziLabels } from './baziLabels';
import { branches, stems } from './common';
import { labels } from './labels';
import type { BaziResult, ZiweiResult } from './protocol';
import { timelineLabels } from './timelineLabels';
import { TimelineCalendar } from './TimelineCalendar';
import { calendarLabels, elementLine } from './timelineCalendarLabels';
import {
  pilotLunar,
  pilotNoon,
  pilotPillars,
  timelineBounds,
  timelineMethod,
  timelinePalaces,
  timelineStep,
  transitGod,
  type Lookup,
  type Lunar,
  type Transit,
} from './timelineRules';
import { ziweiLabels } from './ziweiLabels';
import { layerLabels } from './ziweiLayerLabels';
import './timeline.css';

type Result = BaziResult | ZiweiResult | undefined;
type Props = {
  locale: Locale;
  date: string;
  bazi: Result;
  ziwei: Result;
  onPalace: (id: number) => void;
  onPillar?: ((id: number) => void) | undefined;
  lunarLookup?: Lookup<Lunar> | undefined;
  baziLookup?: Lookup<BaziResult> | undefined;
};

export function Timeline(props: Props) {
  const { locale, date, bazi, ziwei } = props;
  const id = useId();
  const [open, toggle] = useState(false);
  const l = timelineLabels(locale);
  const hasBazi = !!bazi && 'pillars' in bazi;
  const hasZiwei = !!ziwei && 'palaces' in ziwei;
  if (!hasBazi && !hasZiwei) return null;
  const bounds = timelineBounds(date, (!hasBazi || !!props.baziLookup) && (!hasZiwei || !!props.lunarLookup));
  if (!bounds) return null;
  return (
    <section className="pc-panel pc-timeline" lang={locale} data-method={timelineMethod} aria-label={l.title}>
      <button
        className="pc-disclosure tl-toggle"
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => toggle(!open)}
      >
        <Icon name="calendar" />
        {calendarLabels(locale).title}
        <Icon name="down" />
      </button>
      <div id={id} hidden={!open} className="tl-body">
        <h3>{l.title}</h3>
        {open && <Explorer key={date} {...props} {...bounds} />}
      </div>
    </section>
  );
}

type Response = { date: string; solar: Transit[] | null; lunar: Lunar | null };
function Explorer({
  locale,
  bazi,
  ziwei,
  onPalace,
  onPillar,
  baziLookup,
  lunarLookup,
  start,
  end,
}: Props & { start: string; end: string }) {
  const l = timelineLabels(locale);
  const readings = calendarLabels(locale);
  const app = labels(locale);
  const bz = baziLabels(locale);
  const zw = ziweiLabels(locale);
  const engine = useEngine();
  const [today] = useState(() => regionalToday());
  const [date, select] = useState(() => (today < start ? start : today > end ? end : today));
  const [unit, step] = useState(2);
  const [reply, save] = useState<Response>();
  const [retry, refresh] = useState(0);
  const valid = !!civilParts(date) && date >= start && date <= end;
  const natal = bazi && 'pillars' in bazi ? bazi : null;
  const chart = ziwei && 'palaces' in ziwei ? ziwei : null;
  const hasBazi = !!natal;
  const hasZiwei = !!chart;
  useEffect(() => {
    if (!valid) return;
    const controller = new AbortController();
    const { signal } = controller;
    const solar = async () => {
      if (!hasBazi) return null;
      if (baziLookup) return (await baziLookup(date, signal)).pillars.slice(0, 3);
      return pilotPillars(await request(engine, (a) => a.researchAtUt(pilotNoon(date))));
    };
    const lunar = async () => {
      if (!hasZiwei) return null;
      if (lunarLookup) return lunarLookup(date, signal);
      return pilotLunar(date, await loadPack());
    };
    void Promise.all([solar().catch(() => null), lunar().catch(() => null)]).then(([solar, lunar]) => {
      if (!signal.aborted) save({ date, solar, lunar });
    });
    return () => controller.abort();
  }, [date, valid, hasBazi, hasZiwei, engine, baziLookup, lunarLookup, retry]);

  const data = reply?.date === date ? reply : null;
  const lunar = data?.lunar;
  const palace = chart && lunar ? timelinePalaces(chart, lunar) : null;
  const master = natal?.pillars[2];
  const missing = data && ((hasBazi && !data.solar) || (hasZiwei && !lunar));
  const retryLookup = () => {
    save(undefined);
    refresh((n) => n + 1);
  };
  return (
    <>
      <div className="tl-controls">
        <label>
          {l.date}
          <input type="date" min={start} max={end} value={date} onChange={(e) => select(e.target.value)} />
        </label>
        {today >= start && today <= end && (
          <button type="button" className="pc-text" onClick={() => select(today)}>
            {l.today}
          </button>
        )}
        <div className="pc-switch" role="group" aria-label={l.step}>
          {l.units.map((label, i) => (
            <button key={i} type="button" aria-pressed={i === unit} onClick={() => step(i)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {!valid ? (
        <p role="alert">
          {l.invalid} · {start} – {end}
        </p>
      ) : (
        <>
          <TimelineCalendar
            locale={locale}
            date={date}
            today={today}
            start={start}
            end={end}
            natal={natal}
            select={select}
          />
          <div className="tl-strip" role="group" aria-label={l.date}>
            {[-2, -1, 0, 1, 2].map((offset) => {
              const target = timelineStep(date, unit, offset);
              const segment = target.split('-')[unit];
              return (
                <button
                  type="button"
                  key={offset}
                  aria-label={target}
                  aria-pressed={!offset}
                  disabled={target < start || target > end}
                  onClick={() => select(target)}
                >
                  <span>{segment}</span>
                </button>
              );
            })}
          </div>
          <div aria-live="polite" aria-atomic="true">
            {!data ? (
              <p role="status">{app.busy}</p>
            ) : (
              <>
                <div className="tl-context">
                  <strong>{date}</strong>
                  {natal && (
                    <span>
                      {bz.master} · {master && 'stem' in master ? stems[master.stem] : bz.noMaster}
                    </span>
                  )}
                  {lunar && (
                    <span>
                      {l.lunar} · {lunar.year} / {lunar.leap ? zw.leap : ''}
                      {lunar.month} / {lunar.day}
                    </span>
                  )}
                  {palace && (
                    <span>
                      {palace.cycle} · {layerLabels(locale).sui} {palace.age}
                    </span>
                  )}
                </div>
                <div className="tl-cards">
                  {l.rows.map((row, i) => {
                    const pillar = data.solar?.[i];
                    const god = pillar && natal ? transitGod(natal, pillar) : null;
                    const id = palace?.ids[i];
                    const position = id == null ? null : chart?.palaces[id];
                    const stars = position
                      ? chart?.stars
                          .flatMap((branch, star) => (branch === position.branch ? [zw.stars[star]] : []))
                          .join(' · ')
                      : null;
                    const pair =
                      pillar && 'stem' in pillar ? cycleName(pillar.stem, pillar.branch).name : null;
                    return (
                      <section key={i} data-period={['year', 'month', 'day'][i]}>
                        <h4>{row}</h4>
                        {natal && (
                          <button
                            className="pc-text"
                            type="button"
                            data-pillar={i}
                            disabled={!pair || !onPillar}
                            onClick={() => onPillar?.(i)}
                          >
                            <span>
                              <small>{app.pillars}</small>
                              {pair ? (
                                <>
                                  <b lang="zh-Hans">{pair}</b> {god === null ? bz.noMaster : bz.gods[god]}
                                </>
                              ) : pillar && 'unavailable' in pillar ? (
                                bz.gaps[pillar.unavailable]
                              ) : (
                                l.unavailable
                              )}
                            </span>
                            {pair && onPillar && <Icon name="right" />}
                          </button>
                        )}
                        {chart && (
                          <button
                            className="pc-text"
                            type="button"
                            data-palace={id ?? undefined}
                            disabled={id == null}
                            onClick={() => {
                              if (id != null) onPalace(id);
                            }}
                          >
                            <span>
                              <small>
                                {app.ziwei} · {l.at}
                              </small>
                              {id != null ? (
                                <>
                                  <b lang="zh-Hans">{branches[chart.palaces[id]!.branch]}</b> {zw.palaces[id]}
                                </>
                              ) : (
                                l.unavailable
                              )}
                            </span>
                            {id != null && <Icon name="right" />}
                          </button>
                        )}
                        {(god !== null || id != null) && (
                          <div className="tl-reading">
                            {god !== null && master && 'stem' in master && pillar && 'stem' in pillar && (
                              <p data-source="bazi" data-god={god}>
                                <strong>
                                  {elementLine(
                                    locale,
                                    god,
                                    bz.elements[Math.floor(master.stem / 2)]!,
                                    bz.elements[Math.floor(pillar.stem / 2)]!,
                                  )}
                                </strong>{' '}
                                · {readings.prompts[god]}
                              </p>
                            )}
                            {id != null && (
                              <p data-source="ziwei" data-position={id}>
                                <span className="tl-stars">
                                  {zw.major} · {stars || zw.empty}
                                </span>
                                <strong>{readings.themes[id]}</strong> · {readings.periods[i]}
                              </p>
                            )}
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
                <p className="tl-note">{readings.note}</p>
                {missing && (
                  <p role="status">
                    {l.failed}{' '}
                    <button type="button" className="pc-text" onClick={retryLookup}>
                      {app.retry}
                    </button>
                  </p>
                )}
                {lunar && !palace && <p>{l.outside}</p>}
                {palace?.leap && <p>{l.leap}</p>}
              </>
            )}
          </div>
        </>
      )}
      {natal && <p>{l.bazi}</p>}
      {chart && <p>{l.ziwei}</p>}
    </>
  );
}
