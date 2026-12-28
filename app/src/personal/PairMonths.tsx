import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Locale } from '../data/repository';
import { addMonths, civilInstant, civilParts, monthDays, regionalToday } from '../domain/civil-date';
import { cycleName } from '../domain/day-cycle';
import { Icon } from '../Icons';
import { known } from './baziStrengthRules';
import { pairLabels } from './pairLabels';
import { pairMonthsLabels } from './pairMonthsLabels';
import type { Couple } from './pairReadingRules';
import { chineseDayLink } from './pairTimingLabels';
import { pairDay } from './pairYearRules';
import { calendarLabels } from './timelineCalendarLabels';
import { timelineLabels } from './timelineLabels';
import { timelineBounds, timelineStep } from './timelineRules';
import './pairMonths.css';

type Props = { charts: Couple; locale: Locale; start: string; date: string; onDate: (date: string) => void };

export function PairMonths(props: Props) {
  const bounds = timelineBounds(props.start, true);
  if (!bounds) return <p role="status">{timelineLabels(props.locale).invalid}</p>;
  return <MonthView key={props.start} {...props} {...bounds} />;
}

function MonthView({ charts, locale, start, end, date, onDate }: Props & { end: string }) {
  const id = useId();
  const today = regionalToday();
  const l = pairMonthsLabels(locale);
  const tl = timelineLabels(locale);
  const nav = calendarLabels(locale);
  const p = pairLabels(locale);
  const clamp = (d: string) => (d < start ? start : d > end ? end : d);
  const [selected, select] = useState(() =>
    clamp(civilParts(date) && date >= start && date <= end ? date : today),
  );
  const grid = useRef<HTMLDivElement>(null);
  const follow = useRef(false);
  const month = selected.slice(0, 7);
  const { year, month: monthNumber } = civilParts(selected)!;
  const from = Number(start.slice(0, 4));
  const to = Number(end.slice(0, 4));
  const days = monthDays(selected, 1);
  const weekdays = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const months = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' });
  const prev = clamp(addMonths(selected, -1));
  const next = clamp(addMonths(selected, 1));
  const first = charts[0].pillars[2] ?? { unavailable: 'context' as const };
  const second = charts[1].pillars[2] ?? { unavailable: 'context' as const };
  const chosen = pairDay(selected, first, second)!;
  const upcoming = Array.from({ length: 12 }, (_, i) => addMonths(today, i)).filter(
    (d) => d.slice(0, 7) >= start.slice(0, 7) && d.slice(0, 7) <= end.slice(0, 7),
  );

  useLayoutEffect(() => {
    if (follow.current) {
      follow.current = false;
      grid.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus();
    }
  }, [selected]);

  function move(e: KeyboardEvent<HTMLDivElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const targets: Record<string, string> = {
      Home: month + '-01',
      End: days.filter((d) => d.startsWith(month)).at(-1)!,
      PageUp: prev,
      PageDown: next,
      ArrowRight: timelineStep(selected, 2, 1),
      ArrowLeft: timelineStep(selected, 2, -1),
      ArrowUp: timelineStep(selected, 2, -7),
      ArrowDown: timelineStep(selected, 2, 7),
    };
    if (!Object.hasOwn(targets, e.key)) return;
    e.preventDefault();
    const target = clamp(targets[e.key]!);
    if (target !== selected) {
      follow.current = true;
      select(target);
    }
  }

  return (
    <section className="pair-months" lang={locale} aria-labelledby={id}>
      <div className="pm-title">
        <h3 id={id}>{l.title}</h3>
        {today >= start && today <= end && (
          <button className="pm-today" type="button" onClick={() => select(clamp(regionalToday()))}>
            {tl.today}
          </button>
        )}
      </div>
      <p>
        {upcoming.length === 12 && l.shortcuts + ' '}
        {l.guide}
      </p>
      <div className="pm-shortcuts">
        {upcoming.map((d) => (
          <button
            type="button"
            key={d}
            data-month={d.slice(0, 7)}
            aria-pressed={d.startsWith(month)}
            onClick={() => select(clamp(d))}
          >
            {d.slice(0, 7)}
          </button>
        ))}
      </div>
      <div className="pm-layout">
        <div>
          <div className="pm-nav">
            <button
              type="button"
              className="pm-prev"
              aria-label={nav.previous}
              disabled={month === start.slice(0, 7)}
              onClick={() => select(prev)}
            >
              <Icon name="left" />
            </button>
            <select
              className="pm-year"
              aria-label={tl.units[0]}
              value={year}
              onChange={(e) => select(clamp(addMonths(selected, (Number(e.target.value) - year) * 12)))}
            >
              {Array.from({ length: to - from + 1 }, (_, i) => (
                <option key={i}>{from + i}</option>
              ))}
            </select>
            <select
              className="pm-month"
              aria-label={tl.units[1]}
              value={monthNumber}
              onChange={(e) => select(clamp(addMonths(selected, Number(e.target.value) - monthNumber)))}
            >
              {Array.from({ length: 12 }, (_, i) => {
                const d = addMonths(selected, i + 1 - monthNumber);
                return (
                  <option
                    key={i}
                    value={i + 1}
                    disabled={d.slice(0, 7) < start.slice(0, 7) || d.slice(0, 7) > end.slice(0, 7)}
                  >
                    {months.format(civilInstant(d))}
                  </option>
                );
              })}
            </select>
            <button
              type="button"
              className="pm-next"
              aria-label={nav.next}
              disabled={month === end.slice(0, 7)}
              onClick={() => select(next)}
            >
              <Icon name="right" />
            </button>
          </div>
          <div
            className="pm-grid"
            role="group"
            aria-label={month}
            aria-describedby={id + '-key'}
            ref={grid}
            onKeyDown={move}
          >
            {days.slice(0, 7).map((d) => (
              <span key={'w' + d} aria-hidden="true">
                {weekdays.format(civilInstant(d))}
              </span>
            ))}
            {days.map((d, i) => {
              if (!d.startsWith(month)) return i < 7 ? <span key={d} aria-hidden="true" /> : null;
              const day = d < start || d > end ? null : pairDay(d, first, second);
              const label = [
                d,
                weekdays.format(civilInstant(d)),
                day?.name,
                day?.pinyin,
                ...(day?.links.map(
                  (links, slot) =>
                    p.people[slot] +
                    ' · ' +
                    (!links ? p.missing : links.length ? links.map((x) => p.links[x]).join(' · ') : p.noLink),
                ) ?? []),
              ]
                .filter(Boolean)
                .join(' · ');
              return (
                <button
                  type="button"
                  key={d}
                  data-date={d}
                  aria-label={label}
                  disabled={!day}
                  aria-current={d === today ? 'date' : undefined}
                  aria-pressed={d === selected}
                  tabIndex={d === selected ? 0 : -1}
                  onClick={() => select(d)}
                >
                  <b>{Number(d.slice(-2))}</b>
                  {day && (
                    <span aria-hidden="true">
                      {day.links.map((links, index) => (
                        <i key={index}>{!links ? '?' : links.length ? '●' : '○'}</i>
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p id={id + '-key'}>{l.key}</p>
        </div>
        <div className="pm-reading pc-panel" data-date={selected}>
          <div aria-live="polite" aria-atomic="true">
            <h4>
              <time dateTime={selected}>{selected}</time> · {weekdays.format(civilInstant(selected))} ·{' '}
              <span lang="zh-Hans">{chosen.name}</span> {locale !== 'zh-Hans' && chosen.pinyin}
            </h4>
            {chosen.links.map((links, slot) => {
              const pillar = slot === 0 ? first : second;
              const natal = known(pillar) ? cycleName(pillar.stem, pillar.branch) : null;
              return (
                <article
                  key={slot}
                  data-slot={slot}
                  data-state={!links ? 'missing' : links.length ? 'linked' : 'none'}
                >
                  <b>
                    {p.people[slot]} {natal && <span lang="zh-Hans">{natal.name}</span>}
                  </b>
                  {!links || !natal ? (
                    <p>{p.missing}</p>
                  ) : (
                    <>
                      <p className="pm-evidence">
                        {links.length
                          ? links
                              .map((link) =>
                                locale === 'zh-Hans'
                                  ? chineseDayLink(natal.name, chosen.name, link)
                                  : p.links[link],
                              )
                              .join(' · ')
                          : p.noLink}
                      </p>
                      <p className="pm-advice">
                        {(links.length
                          ? links.map((link) => l.ideas[link][slot])
                          : [l.ideas.none[slot]]
                        ).join(' ')}
                      </p>
                    </>
                  )}
                </article>
              );
            })}
          </div>
          <button
            type="button"
            className="pm-apply"
            disabled={date === selected}
            onClick={() => onDate(selected)}
          >
            {date === selected ? l.active : l.apply}
          </button>
          <p>
            {start} – {end}
          </p>
        </div>
      </div>
    </section>
  );
}
