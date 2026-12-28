import { useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import type { Locale } from '../data/repository';
import { civilInstant, monthDays } from '../domain/civil-date';
import { dayCycle } from '../domain/day-cycle';
import { Icon } from '../Icons';
import { baziLabels } from './baziLabels';
import { calendarLabels } from './timelineCalendarLabels';
import { timelineStep, transitGod } from './timelineRules';
import type { BaziResult } from './protocol';
import './timelineCalendar.css';

type Props = {
  locale: Locale;
  date: string;
  today: string;
  start: string;
  end: string;
  natal: BaziResult | null;
  select: (date: string) => void;
};

export function TimelineCalendar({ locale, date, today, start, end, natal, select }: Props) {
  const grid = useRef<HTMLDivElement>(null);
  const follow = useRef(false);
  const l = calendarLabels(locale);
  const bz = baziLabels(locale);
  const month = date.slice(0, 7);
  const days = monthDays(date, 1);
  const weekdays = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const heading = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', timeZone: 'UTC' });
  const clamp = (value: string) => (value < start ? start : value > end ? end : value);
  const prev = month === start.slice(0, 7) ? date : clamp(timelineStep(date, 1, -1));
  const next = month === end.slice(0, 7) ? date : clamp(timelineStep(date, 1, 1));
  useLayoutEffect(() => {
    if (follow.current) {
      follow.current = false;
      grid.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus();
    }
  }, [date]);
  function move(e: KeyboardEvent<HTMLDivElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const offsets = new Map([
      ['ArrowLeft', -1],
      ['ArrowRight', 1],
      ['ArrowDown', 7],
      ['ArrowUp', -7],
    ]);
    const offset = offsets.get(e.key);
    const targets = new Map([
      ['PageUp', prev],
      ['PageDown', next],
      ['Home', month + '-01'],
      ['End', days.filter((d) => d.startsWith(month)).at(-1)!],
    ]);
    const target = offset === undefined ? targets.get(e.key) : timelineStep(date, 2, offset);
    if (!target) return;
    e.preventDefault();
    const value = clamp(target);
    if (value !== date) {
      follow.current = true;
      select(value);
    }
  }
  return (
    <div className="tl-calendar" data-month={month}>
      <div className="tl-nav">
        <button
          type="button"
          className="tl-prev-month"
          aria-label={l.previous}
          disabled={prev === date}
          onClick={() => select(prev)}
        >
          <Icon name="left" />
        </button>
        <strong aria-live="polite">{heading.format(civilInstant(date))}</strong>
        <button
          type="button"
          className="tl-next-month"
          aria-label={l.next}
          disabled={next === date}
          onClick={() => select(next)}
        >
          <Icon name="right" />
        </button>
      </div>
      <div className="tl-grid" ref={grid} onKeyDown={move} role="group" aria-label={l.title}>
        {days.slice(0, 7).map((d) => (
          <span key={'w' + d} aria-hidden="true">
            {weekdays.format(civilInstant(d))}
          </span>
        ))}
        {days.map((d, i) => {
          if (!d.startsWith(month)) return i < 7 ? <span key={d} aria-hidden="true" /> : null;
          const disabled = d < start || d > end;
          const cycle = disabled ? null : dayCycle(d);
          const index = cycle ? cycle.position - 1 : null;
          const god =
            natal && index !== null ? transitGod(natal, { stem: index % 10, branch: index % 12 }) : null;
          const label = [
            d,
            weekdays.format(civilInstant(d)),
            cycle?.name,
            cycle?.pinyin,
            god === null ? null : bz.gods[god],
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            <button
              type="button"
              key={d}
              className="tl-day"
              data-date={d}
              data-god={god ?? undefined}
              aria-label={label}
              aria-current={today === d ? 'date' : undefined}
              aria-pressed={d === date}
              tabIndex={d === date ? 0 : -1}
              disabled={disabled}
              onClick={() => select(d)}
            >
              <b>{Number(d.slice(-2))}</b>
              {cycle && <span lang="zh-Hans">{cycle.name}</span>}
              {god !== null && <span className="tl-god">{bz.gods[god]}</span>}
            </button>
          );
        })}
      </div>
      <p>{l.guide}</p>
    </div>
  );
}
