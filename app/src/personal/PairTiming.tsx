import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../data/repository';
import { civilParts } from '../domain/civil-date';
import { Icon } from '../Icons';
import { noonPillars, type ReviewedBirth } from './birthCalendar';
import { CYCLE_METHOD, type Direction } from './dayunCycles';
import { dayunLabels } from './dayunLabels';
import { labels } from './labels';
import { pairLabels } from './pairLabels';
import { pairTimingLabels } from './pairTimingLabels';
import { chineseTimingReport, timingCycle, timingEvidence } from './pairTimingRules';
import type { PrivateBazi } from './privateAdapter';
import type { BaziResult } from './protocol';
import { timelineLabels } from './timelineLabels';
import { timelineBounds, timelineStep } from './timelineRules';
import { PairWeddings } from './PairWeddings';
import type { WeddingContext } from './pairWeddingsContext';
import { PairYear } from './PairYear';
import './pairTiming.css';

type Props = {
  charts: [PrivateBazi, PrivateBazi];
  births: [ReviewedBirth, ReviewedBirth];
  locale: Locale;
  onReport: (lines: string[]) => void;
  date?: string;
  dates?: string[];
  onDates?: (dates: string[]) => void;
  wedding?: WeddingContext | undefined;
  onWedding?: ((value: WeddingContext) => void) | undefined;
  onDate?: (date: string) => void;
};
type Response = { date: string; noon: BaziResult | null; signal: AbortSignal };
const slots = [0, 1] as const;

export function PairTiming({
  charts,
  births,
  locale,
  onReport,
  dates,
  onDates,
  wedding,
  onWedding,
  date: sharedDate,
  onDate,
}: Props) {
  const [directions, setDirections] = useState<(Direction | null)[]>([null, null]);
  const [localDate, setLocalDate] = useState('');
  const date = sharedDate ?? localDate;
  const detail = useRef<HTMLDivElement>(null);
  const [unit, step] = useState(2);
  const [attempt, retry] = useState(0);
  const [reply, save] = useState<Response>();
  const l = pairTimingLabels(locale);
  const d = dayunLabels(locale);
  const pair = pairLabels(locale);
  const timeline = timelineLabels(locale);
  const app = labels(locale);
  const a = births[0].data.date,
    b = births[1].data.date;
  const bounds = timelineBounds(a > b ? a : b, true);
  const valid = !!bounds && !!civilParts(date) && date >= bounds.start && date <= bounds.end;
  const current = valid && reply?.date === date && !reply.signal.aborted ? reply : null;
  const data = current?.noon ? timingEvidence(charts, current.noon, locale) : null;
  const cycles = slots.map((i) =>
    timingCycle(charts[i], births[i], directions[i] ?? null, valid ? date : '', locale),
  );
  const hasDirection = cycles.some((cycle) => cycle.steps.length);
  useEffect(() => {
    if (!valid) return;
    const controller = new AbortController();
    const { signal } = controller;
    void noonPillars(date, signal).then(
      (noon) => {
        if (!signal.aborted) save({ date, noon, signal });
      },
      () => {
        if (!signal.aborted) save({ date, noon: null, signal });
      },
    );
    return () => controller.abort();
  }, [date, valid, attempt]);

  // Use content identity so new tuple wrappers from a parent report render do not loop.
  // With a date selected, withhold this entire report section until that lookup succeeds.
  const lines =
    (date && !data) || (!date && !hasDirection)
      ? []
      : locale === 'zh-Hans'
        ? chineseTimingReport(date, data, cycles, directions)
        : [
            ...(valid ? [date + ' · ' + timeline.bazi] : []),
            ...cycles.map((cycle, i) => [pair.people[i], d.title, cycle.label].join(' · ')),
            ...(hasDirection ? [d.ages + ' · ' + l.approximate + ' · ' + CYCLE_METHOD] : []),
            ...(data
              ? [
                  ...data.transits.map((t) => [t.name, t.value, ...t.gods].join(' · ')),
                  ...data.links.map((link) => link.title + ' · ' + link.text),
                  l.limit,
                ]
              : [d.hint, d.timing, d.sequence]),
          ];
  const text = lines.join('\n');
  useEffect(() => {
    onReport(text ? text.split('\n') : []);
  }, [onReport, text]);

  function pick(value: string) {
    if (value === date) return;
    save(undefined);
    if (sharedDate === undefined) setLocalDate(value);
    onDate?.(value);
  }

  function openDay(value: string) {
    pick(value);
    requestAnimationFrame(() => {
      detail.current?.focus({ preventScroll: true });
      detail.current?.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    });
  }
  return (
    <div className="pair-timing" lang={locale}>
      {bounds && dates && onDates && (
        <PairWeddings
          {...bounds}
          charts={charts}
          locale={locale}
          dates={dates}
          onChange={onDates}
          wedding={wedding}
          onWedding={onWedding}
          onPick={openDay}
          date={valid ? date : ''}
        />
      )}
      {bounds && (
        <PairYear
          key={valid ? date : ''}
          charts={charts}
          locale={locale}
          start={bounds.start}
          end={bounds.end}
          date={valid ? date : ''}
          onPick={openDay}
        />
      )}
      <p>{l.guide}</p>
      <div className="pt-picker">
        <label>
          {l.date}
          <input
            className="pt-date"
            type="date"
            autoComplete="off"
            min={bounds?.start}
            max={bounds?.end}
            value={date}
            onChange={(event) => pick(event.target.value)}
          />
        </label>
        {date && (
          <button type="button" className="pc-text pt-clear" onClick={() => pick('')}>
            {l.clear}
          </button>
        )}
        {valid && bounds && (
          <div className="pt-step">
            <select
              className="pt-unit"
              aria-label={timeline.step}
              value={unit}
              onChange={(e) => step(Number(e.target.value))}
            >
              {timeline.units.map((name, index) => (
                <option key={index} value={index}>
                  {name}
                </option>
              ))}
            </select>
            {[-1, 1].map((delta) => {
              const target = timelineStep(date, unit, delta);
              const prev = delta < 0;
              return (
                <button
                  type="button"
                  className={prev ? 'pt-prev' : 'pt-next'}
                  key={delta}
                  disabled={target < bounds.start || target > bounds.end}
                  aria-label={[prev ? l.prev : l.next, timeline.units[unit], target].join(' ')}
                  onClick={() => pick(target)}
                >
                  <Icon name={prev ? 'left' : 'right'} />
                </button>
              );
            })}
          </div>
        )}
      </div>
      {date && !valid && (
        <p role="alert">
          {timeline.invalid} · {bounds?.start} – {bounds?.end}
        </p>
      )}
      {valid && (
        <div className="pt-detail" ref={detail} tabIndex={-1} aria-live="polite" aria-atomic="true">
          {!current ? (
            <p role="status">{app.busy}</p>
          ) : !data ? (
            <p role="alert">
              {timeline.failed}
              <button
                type="button"
                className="pc-text pt-retry"
                onClick={() => {
                  save(undefined);
                  retry((n) => n + 1);
                }}
              >
                {app.retry}
              </button>
            </p>
          ) : (
            <>
              <h4>
                {date} · {timeline.title}
              </h4>
              <section className="pt-wedding">
                <h4>{l.wedding}</h4>
                {data.links.map(({ title, text }, i) => (
                  <div key={i}>
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </div>
                ))}
                <p>{l.limit}</p>
              </section>
              <div className="pt-transits">
                {data.transits.map(({ name, value, gods }) => (
                  <div key={name} className="pt-transit">
                    <span>{name}</span>
                    <strong>{value}</strong>
                    {gods.map((god, i) => (
                      <span key={i}>{god}</span>
                    ))}
                  </div>
                ))}
              </div>
              <p>{timeline.bazi}</p>
            </>
          )}
        </div>
      )}
      <div className="pt-cycles">
        {cycles.map((cycle, i) => (
          <section key={i} className="pt-cycle">
            <label>
              {pair.people[i]} · {d.title}
              <select
                className="pt-direction"
                disabled={cycle.disabled}
                value={directions[i] ?? ''}
                onChange={(event) => {
                  const value = event.target.value;
                  setDirections((previous) =>
                    previous.map((old, index) =>
                      i === index ? (value === 'forward' || value === 'reverse' ? value : null) : old,
                    ),
                  );
                }}
              >
                <option value="">{d.direction}</option>
                <option value="forward">{d.forward}</option>
                <option value="reverse">{d.reverse}</option>
              </select>
            </label>
            {cycle.disabled && <p>{cycle.label}</p>}
            {cycle.steps.length > 0 && (
              <>
                {valid && (
                  <p className="pt-current">
                    {date.slice(0, 7)} · {cycle.label}
                  </p>
                )}
                <ol className="pt-steps" role="list">
                  {cycle.steps.map((s, index) => (
                    <li key={s.name} data-active={index === cycle.active}>
                      <b lang="zh-Hans">{s.name}</b>
                      <span>{s.age}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </section>
        ))}
      </div>
      {hasDirection && (
        <details className="pt-method">
          <summary>
            {d.ages} · {d.method}
          </summary>
          <p>{d.hint}</p>
          <p>{d.timing}</p>
          <p>
            {l.approximate} · {CYCLE_METHOD}
          </p>
        </details>
      )}
    </div>
  );
}
