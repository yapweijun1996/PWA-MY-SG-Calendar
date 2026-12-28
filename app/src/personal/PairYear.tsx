import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { Locale } from '../data/repository';
import { civilInstant, civilParts, regionalToday } from '../domain/civil-date';
import { Icon } from '../Icons';
import { pairLabels } from './pairLabels';
import { pairTimingLabels } from './pairTimingLabels';
import { pairYear, type PairDay } from './pairYearRules';
import type { BaziResult } from './protocol';
import { timelineLabels } from './timelineLabels';
import './pairYear.css';

type Props = {
  charts: [BaziResult, BaziResult];
  locale: Locale;
  start: string;
  end: string;
  date: string;
  onPick: (date: string) => void;
};

function Marks({ days }: { days: PairDay[] }) {
  const start = (Number(days[0]!.date.slice(8)) - 1) * 3;
  return (
    <svg aria-hidden="true" viewBox="0 0 93 16" preserveAspectRatio="none">
      {([0, 1] as const).map((side) => {
        const row = 1 + side * 9;
        const unknown = days[0]?.links[side] === null;
        const path = days
          .map(({ date, links }) =>
            links[side]?.length ? 'M' + (Number(date.slice(8)) * 3 - 2) + ' ' + row + 'v5' : '',
          )
          .join('');
        return (
          <g key={side}>
            <path
              d={'M' + start + ' ' + (row + 2.5) + 'h' + days.length * 3}
              stroke="currentColor"
              opacity={unknown ? 1 : 0.22}
              strokeDasharray={unknown ? '3 3' : undefined}
            />
            <path d={path} stroke="currentColor" strokeWidth="1.6" />
          </g>
        );
      })}
    </svg>
  );
}

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'));
  const index = buttons.findIndex((button) => button === event.target);
  if (index < 0 || event.altKey || event.metaKey || event.ctrlKey) return;
  const last = buttons.length - 1;
  const target = new Map([
    ['ArrowDown', index + 1],
    ['ArrowRight', index + 1],
    ['ArrowUp', index - 1],
    ['ArrowLeft', index - 1],
    ['Home', 0],
    ['End', last],
  ]).get(event.key);
  if (target === undefined) return;
  event.preventDefault();
  buttons[Math.max(0, Math.min(target, last))]?.focus();
}

export function PairYear({ charts, locale, start, end, date, onPick }: Props) {
  const l = pairTimingLabels(locale);
  const p = pairLabels(locale);
  const tl = timelineLabels(locale);
  const id = useId();
  const from = Number(start.slice(0, 4)),
    to = Number(end.slice(0, 4));
  const selected = civilParts(date);
  const [year, setYear] = useState(
    () => selected?.year ?? Math.max(from, Math.min(to, Number(regionalToday().slice(0, 4)))),
  );
  const [month, setMonth] = useState(selected?.month ?? 0);
  const a = charts[0].pillars[2]!,
    b = charts[1].pillars[2]!;
  const months = useMemo(() => pairYear(year, start, end, a, b), [year, start, end, a, b]);
  const days = months[month - 1];
  const list = useRef<HTMLDivElement>(null);
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' });
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const next = month === 12 ? year < to : !!months[month]?.length;
  const prev = month === 1 ? year > from : !!months[month - 2]?.length;
  function browse(offset: number) {
    const index = month + offset;
    if (index === 0 || index === 13) setYear(year + offset);
    setMonth(index === 0 ? 12 : index === 13 ? 1 : index);
  }
  useEffect(() => {
    const node = list.current;
    if (!node) return;
    const active = node.querySelector<HTMLElement>('[aria-pressed="true"]');
    node.scrollTop = active ? active.offsetTop - node.clientHeight / 3 : 0;
  }, [days, date]);

  return (
    <section className="pair-year" aria-labelledby={id}>
      <div className="py-top">
        <h4 id={id}>{l.calendar}</h4>
        <select
          className="py-year"
          aria-label={tl.units[0]}
          value={year}
          onChange={(event) => {
            setYear(Number(event.target.value));
            setMonth(0);
          }}
        >
          {Array.from({ length: to - from + 1 }, (_, i) => (
            <option key={i}>{from + i}</option>
          ))}
        </select>
      </div>
      <p>{l.marks}</p>
      <div className="py-months" onKeyDown={moveFocus}>
        {months.map((items, i) => {
          const name = monthLabel.format(new Date(Date.UTC(year, i, 1)));
          const open = month === i + 1;
          return (
            <button
              key={i}
              type="button"
              data-month={i + 1}
              className="py-month"
              disabled={!items.length}
              aria-expanded={open}
              aria-controls={id + '-detail'}
              onClick={() => setMonth(open ? 0 : i + 1)}
            >
              {name}
              {items.length > 0 && <Marks days={items} />}
            </button>
          );
        })}
      </div>
      <div id={id + '-detail'} hidden={!days}>
        {days && (
          <>
            <div className="py-nav">
              <button
                type="button"
                className="py-prev"
                aria-label={l.prev + ' · ' + tl.units[1]}
                disabled={!prev}
                onClick={() => browse(-1)}
              >
                <Icon name="left" />
              </button>
              <strong aria-live="polite">{days[0]?.date.slice(0, 7)}</strong>
              <button
                type="button"
                className="py-next"
                aria-label={l.next + ' · ' + tl.units[1]}
                disabled={!next}
                onClick={() => browse(1)}
              >
                <Icon name="right" />
              </button>
            </div>
            <div className="py-row py-head" aria-hidden="true">
              <span>{tl.rows[2]}</span>
              <span>{p.people[0]}</span>
              <span>{p.people[1]}</span>
            </div>
            <div className="py-days" onKeyDown={moveFocus} ref={list}>
              {days.map((day) => {
                const week = weekday.format(civilInstant(day.date));
                const links = day.links.map((list) =>
                  !list ? p.missing : list.length ? list.map((key) => p.links[key]).join(' · ') : p.noLink,
                );
                const label = [
                  day.date,
                  week,
                  day.name,
                  day.pinyin,
                  ...links.map((text, i) => p.people[i] + ' · ' + text),
                ].join(' · ');
                return (
                  <button
                    key={day.date}
                    type="button"
                    className="py-row py-day"
                    data-date={day.date}
                    aria-label={label}
                    aria-pressed={day.date === date}
                    tabIndex={
                      day.date ===
                      (selected?.year === year && selected.month === month ? date : days[0]?.date)
                        ? 0
                        : -1
                    }
                    onClick={() => onPick(day.date)}
                  >
                    <span>
                      <b>{day.date.slice(8)}</b> {week} <strong lang="zh-Hans">{day.name}</strong>
                    </span>
                    {links.map((text, i) => (
                      <span key={i}>{day.links[i]?.length === 0 ? '·' : text}</span>
                    ))}
                  </button>
                );
              })}
            </div>
            <p>{l.days}</p>
          </>
        )}
      </div>
    </section>
  );
}
