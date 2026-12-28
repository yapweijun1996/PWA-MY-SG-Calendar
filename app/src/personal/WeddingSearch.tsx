import { useState } from 'react';
import type { Locale } from '../data/repository';
import { civilInstant } from '../domain/civil-date';
import { cycleName } from '../domain/day-cycle';
import { known } from './baziStrengthRules';
import { pairLabels } from './pairLabels';
import { pairWeddingsLabels } from './pairWeddingsLabels';
import {
  dayOptions,
  initialFilters,
  linkOptions,
  searchMonth,
  type WeddingFilters,
} from './pairWeddingsSearch';
import type { Pillar } from './protocol';

export type SearchProps = {
  pillars: [Pillar, Pillar];
  filters: WeddingFilters;
  filter: (value: WeddingFilters) => void;
};
type Props = SearchProps & {
  month: string;
  days: string[];
  locale: Locale;
  start: string;
  end: string;
  dates: string[];
  toggle: (date: string) => void;
};

const previewSize = 6;

export function WeddingSearch({
  month,
  days,
  locale,
  start,
  end,
  dates,
  toggle,
  pillars,
  filters,
  filter,
}: Props) {
  const l = pairWeddingsLabels(locale);
  const p = pairLabels(locale);
  const [expanded, expand] = useState(false);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const week = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  const hits = searchMonth(days, month, start, end, pillars, filters);
  const sides = [0, 1] as const;
  const people = pillars.map((pillar) => (known(pillar) ? cycleName(pillar.stem, pillar.branch).name : null));
  function change(next: WeddingFilters) {
    filter(next);
    expand(false);
  }
  return (
    <details className="pw-search">
      <summary>
        {l.search} · {month.slice(0, 7)} <span>{hits.length}</span>
      </summary>
      <p>{l.filterGuide}</p>
      <div className="pw-filters">
        <label>
          {l.dayType}
          <select
            className="pw-filter"
            value={filters.days}
            onChange={(e) => change({ ...filters, days: dayOptions[e.target.selectedIndex]! })}
          >
            {dayOptions.map((key) => (
              <option key={key} value={key}>
                {l.days[key]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {l.tradition}
          <select
            className="pw-tradition"
            value={filters.tradition}
            onChange={(e) => change({ ...filters, tradition: linkOptions[e.target.selectedIndex]! })}
          >
            {linkOptions.map((key) => (
              <option key={key} value={key}>
                {key === 'all'
                  ? l.any
                  : key === 'either' || key === 'both' || key === 'none'
                    ? l[key]
                    : l.specific + ' · ' + p.links[key]}
              </option>
            ))}
          </select>
        </label>
        {sides.map((side) => (
          <label key={side}>
            {p.people[side]} · {l.away}
            <select
              className="pw-family"
              data-side={side}
              value={filters.away[side] ?? ''}
              onChange={(e) => {
                const away: WeddingFilters['away'] = [...filters.away];
                away[side] = e.target.value === '' ? null : Number(e.target.value);
                change({ ...filters, away });
              }}
            >
              <option value="">{l.any}</option>
              {days.slice(0, 7).map((date, i) => (
                <option key={date} value={(i + 1) % 7}>
                  {week.format(civilInstant(date))}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {people.includes(null) && <p className="pw-unresolved">{l.unknown}</p>}
      <div className="pw-result-heading">
        <strong role="status" className="pw-total">
          {l.results} · {hits.length}
        </strong>
        <button type="button" className="pw-reset pc-text" onClick={() => change(initialFilters)}>
          {l.reset}
        </button>
      </div>
      {hits.length === 0 && <p className="pw-no-results">{l.noneFound}</p>}
      {dates.length === 3 && <p>{l.full}</p>}
      <ol className="pw-hits">
        {hits.slice(0, expanded ? hits.length : previewSize).map((day) => {
          const selected = dates.includes(day.date);
          const action = selected ? l.remove : l.add;
          return (
            <li key={day.date} className="pw-hit" data-date={day.date}>
              <div className="pw-hit-date">
                <time dateTime={day.date}>{day.date}</time>
                <span>
                  {weekday.format(civilInstant(day.date))} · <b lang="zh-Hans">{day.name}</b>
                </span>
              </div>
              <div className="pw-hit-people">
                {day.links.map((links, i) => (
                  <div
                    key={i}
                    data-side={i}
                    data-state={!links ? 'missing' : links.length ? 'linked' : 'none'}
                  >
                    <strong>
                      {p.people[i]} {people[i]}
                    </strong>{' '}
                    ·{' '}
                    {!links
                      ? p.missing
                      : links.length
                        ? links.map((link) => p.links[link]).join(' / ')
                        : l.noLinks}
                  </div>
                ))}
              </div>
              <button
                className="pw-add"
                type="button"
                aria-label={action + ' ' + day.date}
                aria-pressed={selected}
                disabled={!selected && dates.length === 3}
                onClick={() => toggle(day.date)}
              >
                {action}
              </button>
            </li>
          );
        })}
      </ol>
      {hits.length > previewSize && (
        <button className="pw-more" type="button" aria-expanded={expanded} onClick={() => expand(!expanded)}>
          {expanded ? l.fewer : l.more}
        </button>
      )}
    </details>
  );
}
