import { useId, useState, type KeyboardEvent } from 'react';
import type { Locale } from '../data/repository';
import {
  addMonths,
  civilInstant,
  civilParts,
  formatCivil,
  monthDays,
  regionalToday,
  weekday as weekdayIndex,
} from '../domain/civil-date';
import { cycleName } from '../domain/day-cycle';
import { Icon } from '../Icons';
import { known } from './baziStrengthRules';
import { pairLabels } from './pairLabels';
import type { Couple } from './pairReadingRules';
import { chineseDayLink, pairTimingLabels } from './pairTimingLabels';
import { pairWeddingsLabels } from './pairWeddingsLabels';
import { emptyWeddingContext, hasWeddingContext, type WeddingContext } from './pairWeddingsContext';
import { contextLabels } from './pairWeddingsContextLabels';
import { WeddingHourSummary, WeddingInputs, WeddingLinks } from './WeddingContext';
import { initialFilters, householdPrompt } from './pairWeddingsSearch';
import { WeddingSearch, type SearchProps } from './WeddingSearch';
import type { Pillar } from './protocol';
import { pairDay } from './pairYearRules';
import { timelineLabels } from './timelineLabels';
import './pairWeddings.css';

type Props = {
  charts: Couple;
  locale: Locale;
  start: string;
  end: string;
  dates: string[];
  onChange?: ((dates: string[]) => void) | undefined;
  onPick?: ((date: string) => void) | undefined;
  wedding?: WeddingContext | undefined;
  onWedding?: ((value: WeddingContext) => void) | undefined;
  date?: string | undefined;
};

function navigate(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
  const key = keys.indexOf(event.key);
  if (key < 0) return;
  const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
  const i = buttons.findIndex((b) => b === event.target);
  if (i < 0) return;
  event.preventDefault();
  const target = [i - 1, i + 1, i - 7, i + 7, 0, buttons.length - 1][key]!;
  const active = buttons.filter((b) => !b.disabled);
  const next = key === 4 ? active[0] : key === 5 ? active.at(-1) : buttons[target];
  next?.focus();
}

type MonthProps = Pick<Props, 'locale' | 'start' | 'end' | 'dates' | 'date'> &
  SearchProps & {
    toggle: (value: string) => void;
  };

function WeddingMonth({ locale, start, end, dates, date, toggle, ...search }: MonthProps) {
  const id = useId();
  const l = pairTimingLabels(locale);
  const tl = timelineLabels(locale);
  const [anchor, browse] = useState(() => date || dates[0] || regionalToday());
  const first = start.slice(0, 7) + '-01',
    last = end.slice(0, 7) + '-01';
  const clamp = (d: string) => (d < first ? first : d > last ? last : d);
  const month = clamp(anchor.slice(0, 7) + '-01');
  const parts = civilParts(month)!;
  const from = Number(start.slice(0, 4)),
    to = Number(end.slice(0, 4));
  const names = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' });
  const weekdays = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const days = monthDays(month, 1);
  const available = (d: string) => d >= start && d <= end && (dates.length < 3 || dates.includes(d));
  const tab = days.find((d) => d.startsWith(month.slice(0, 7)) && available(d));
  return (
    <div className="pw-calendar">
      <div className="pw-nav">
        <button
          className="pw-prev"
          aria-label={l.prev + ' · ' + tl.units[1]}
          type="button"
          disabled={month === first}
          onClick={() => browse(addMonths(month, -1))}
        >
          <Icon name="left" />
        </button>
        <select
          className="pw-year"
          aria-label={tl.units[0]}
          value={parts.year}
          onChange={(e) => browse(clamp(formatCivil(Number(e.target.value), parts.month, 1)))}
        >
          {Array.from({ length: to - from + 1 }, (_, i) => (
            <option key={i}>{from + i}</option>
          ))}
        </select>
        <select
          className="pw-month"
          aria-label={tl.units[1]}
          value={parts.month}
          onChange={(e) => browse(formatCivil(parts.year, Number(e.target.value), 1))}
        >
          {Array.from({ length: 12 }, (_, i) => {
            const d = formatCivil(parts.year, i + 1, 1);
            return (
              <option key={i} value={i + 1} disabled={d < first || d > last}>
                {names.format(civilInstant(d))}
              </option>
            );
          })}
        </select>
        <button
          className="pw-next"
          aria-label={l.next + ' · ' + tl.units[1]}
          type="button"
          disabled={month === last}
          onClick={() => browse(addMonths(month, 1))}
        >
          <Icon name="right" />
        </button>
      </div>
      <div
        className="pw-grid"
        role="group"
        aria-describedby={id}
        aria-label={month.slice(0, 7)}
        onKeyDown={navigate}
      >
        {days.slice(0, 7).map((d) => (
          <span key={'w' + d} aria-hidden="true">
            {weekdays.format(civilInstant(d))}
          </span>
        ))}
        {days.map((d, i) => {
          if (!d.startsWith(month.slice(0, 7))) return i < 7 ? <span aria-hidden="true" key={d} /> : null;
          const selected = dates.includes(d);
          return (
            <button
              key={d}
              type="button"
              className="pw-day"
              data-date={d}
              data-current={date === d}
              aria-label={d + ' · ' + weekdays.format(civilInstant(d))}
              aria-pressed={selected}
              tabIndex={d === tab || (selected && dates.length === 3) ? 0 : -1}
              disabled={!available(d)}
              onClick={() => toggle(d)}
            >
              {Number(d.slice(-2))}
            </button>
          );
        })}
      </div>
      <span id={id} className="pw-status" aria-live="polite">
        {month.slice(0, 7)} · {start} – {end}
      </span>
      <WeddingSearch
        {...search}
        locale={locale}
        month={month}
        days={days}
        start={start}
        end={end}
        dates={dates}
        toggle={toggle}
      />
    </div>
  );
}

export function PairWeddings({
  charts,
  locale,
  start,
  end,
  dates,
  onChange,
  onPick,
  date,
  wedding = emptyWeddingContext,
  onWedding,
}: Props) {
  const id = useId();
  const [filters, filter] = useState(initialFilters);
  const l = pairWeddingsLabels(locale);
  const p = pairLabels(locale);
  const first = start < '1900-01-01' ? '1900-01-01' : start;
  const last = end > '2100-12-31' ? '2100-12-31' : end;
  if (!civilParts(start) || !civilParts(end) || first > last)
    return <p role="status">{timelineLabels(locale).invalid}</p>;
  const valid = (d: string) => !!civilParts(d) && d >= first && d <= last;
  const chosen = [...new Set(dates.filter(valid))].slice(0, 3).sort();
  const extra = hasWeddingContext(wedding) && (!!onChange || chosen.length > 0);
  const selected = date && valid(date) ? date : '';
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  const missing = { unavailable: 'context' } as const;
  const pillars: [Pillar, Pillar] = [charts[0].pillars[2] ?? missing, charts[1].pillars[2] ?? missing];
  function toggle(value: string) {
    if (chosen.includes(value)) onChange?.(chosen.filter((d) => d !== value));
    else if (chosen.length < 3 && valid(value)) onChange?.([...chosen, value].sort());
  }
  return (
    <section
      className={onChange ? 'pair-weddings' : 'pair-weddings is-print'}
      data-context={extra || undefined}
      lang={locale}
      aria-labelledby={id}
    >
      <div className="pw-heading">
        <h3 id={id}>{l.title}</h3>
        {onChange && (
          <span className="pw-count" role="status">
            {l.chosen} {chosen.length}/3{chosen.length === 3 && ' · ' + l.full}
          </span>
        )}
      </div>
      {onChange && (
        <>
          <p>{l.guide}</p>
          <WeddingMonth
            key={selected}
            start={first}
            end={last}
            locale={locale}
            dates={chosen}
            date={selected}
            toggle={toggle}
            filters={filters}
            filter={filter}
            pillars={pillars}
          />
          {onWedding && <WeddingInputs locale={locale} wedding={wedding} onWedding={onWedding} />}
        </>
      )}
      {chosen.length !== dates.length && <p role="status">{l.omitted}</p>}
      {extra && <WeddingHourSummary locale={locale} wedding={wedding} pillars={pillars} />}
      <div className="pw-cards">
        {chosen.map((d) => {
          const day = pairDay(d, ...pillars)!;
          const dayIndex = weekdayIndex(d);
          const conflicts = filters.away.flatMap((away, index) =>
            away === dayIndex ? [p.people[index]] : [],
          );
          return (
            <article className="pw-candidate" key={d} data-date={d} data-current={d === selected}>
              <h4>
                <time dateTime={d}>{d}</time> {weekday.format(civilInstant(d))}
              </h4>
              <div className="pw-pillar">
                {l.pillar} <strong lang="zh-Hans">{day.name}</strong>
                {locale !== 'zh-Hans' && <span lang="zh-Latn">{day.pinyin}</span>}
              </div>
              <div className="pw-people">
                {day.links.map((links, i) => {
                  const pillar = pillars[i]!;
                  const natal = known(pillar) ? cycleName(pillar.stem, pillar.branch) : null;
                  const evidence =
                    !links || !natal
                      ? p.missing
                      : !links.length
                        ? l.noLinks
                        : links
                            .map((link) =>
                              locale === 'zh-Hans'
                                ? chineseDayLink(natal.name, day.name, link)
                                : p.links[link],
                            )
                            .join(locale === 'zh-Hans' ? '，' : ' · ');
                  return (
                    <div
                      key={i}
                      data-person={i}
                      data-state={!links ? 'missing' : links.length ? 'linked' : 'none'}
                    >
                      <b>
                        {p.people[i]} {natal && <span lang="zh-Hans">{natal.name}</span>}
                      </b>
                      <span>{evidence}</span>
                    </div>
                  );
                })}
              </div>
              {extra && <WeddingLinks day={day} locale={locale} wedding={wedding} />}
              <div className="pw-household">
                <strong>{l.household}</strong> · {l.plans[householdPrompt(dayIndex)]}
                {onChange && conflicts.length > 0 && (
                  <span className="pw-conflict">
                    {conflicts.join(' / ')} · {l.conflict}
                  </span>
                )}
              </div>
              {onChange && (
                <div className="pw-actions">
                  {onPick && (
                    <button
                      type="button"
                      className="pw-inspect"
                      aria-label={(d === selected ? l.current : l.inspect) + ' ' + d}
                      aria-pressed={d === selected}
                      onClick={() => onPick(d)}
                    >
                      {d === selected ? l.current : l.inspect}
                    </button>
                  )}
                  <button
                    type="button"
                    className="pw-remove pc-text"
                    aria-label={l.remove + ' ' + d}
                    onClick={() => toggle(d)}
                  >
                    {l.remove}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
      <p>
        {chosen.length ? l.note : l.empty}
        {extra && ' ' + contextLabels(locale).rule}
      </p>
    </section>
  );
}
