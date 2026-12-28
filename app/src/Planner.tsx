import { useState } from 'react';
import { addDays } from './domain/civil-date';
import { breaks, dependable, distance, schedule } from './domain/planning';
import { holidayQuery, type HolidayPack, type CalendarEvent } from './domain/holidays';
import { weekendStart } from './domain/regions';
import type { Locale } from './data/repository';
import { catalogs } from './messages/catalogs';
import { words } from './messages/workspace';
import { eventName } from './messages/events';
import { entitlementName, formatter, regionName } from './messages/presentation';
import { Icon } from './Icons';

interface Props {
  locale: Locale;
  today: string;
  regions: string[];
  pack: HolidayPack | null;
  pick: (date: string) => void;
}
function HolidayRow({
  row,
  today,
  locale,
  pick,
  compact,
}: { row: CalendarEvent; compact?: boolean } & Pick<Props, 'today' | 'locale' | 'pick'>) {
  const t = catalogs[locale],
    w = words(locale),
    format = formatter(locale);
  const days = distance(today, row.date);
  return (
    <button className="holiday-row" onClick={() => pick(row.date)}>
      <span className="date-tile">
        {format(row.date, { month: 'short' })}
        <b>{Number(row.date.slice(-2))}</b>
      </span>
      <span>
        <strong>{eventName(row.nameKey, locale)}</strong>
        <small>
          {format(row.date, { weekday: 'long', year: 'numeric', day: 'numeric', month: 'short' })} ·{' '}
          {row.country === 'SG' ? w.singapore : w.malaysia}
          {row.observedFor && ' · ' + t.observed}
          {row.entitlement && ' · ' + entitlementName(row.entitlement, locale)}
          {row.status !== 'verified' && ' · ' + (row.status === 'disputed' ? t.disputed : t.provisional)}
        </small>
      </span>
      {!compact && days >= 0 && <small>{days === 0 ? t.today : `${w.days}: ${days}`}</small>}
      <Icon name="right" />
    </button>
  );
}
export function Upcoming({ locale, today, regions, pack, pick, open }: Props & { open: () => void }) {
  const w = words(locale),
    t = catalogs[locale];
  const row = regions
    .flatMap((region) => schedule(pack, region))
    .filter((r) => r.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  return (
    <section className="upcoming">
      <button className="plain" onClick={open}>
        {w.upcoming}
        <Icon name="right" />
      </button>
      {row ? (
        <HolidayRow row={row} today={today} locale={locale} pick={pick} compact />
      ) : (
        <p>
          {regions.some((region) => holidayQuery(today, region, pack).coverage === 'unknown')
            ? t.coverageUnknown
            : w.empty}
        </p>
      )}
    </section>
  );
}
export function Planner({ locale, today, regions, pack, pick, planning }: Props & { planning: boolean }) {
  const [period, setPeriod] = useState('');
  const available = [
    ...new Set(
      pack?.coverage.filter((row) => row.category === 'public-holiday').map((row) => String(row.year)),
    ),
  ].sort();
  const yearFilter = !planning && available.includes(period) ? period : '';
  // null follows each region's own rest days; a choice overrides it for every region shown.
  const [weekend, setWeekend] = useState<number | null>(null);
  const w = words(locale),
    t = catalogs[locale],
    format = formatter(locale);
  const short = (date: string) => format(date, { dateStyle: 'medium' });
  return (
    <>
      {planning && (
        <>
          <label>
            {w.weekend}
            <select
              value={weekend ?? ''}
              onChange={(e) => setWeekend(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">{w.weekendRegional}</option>
              {[6, 5].map((start) => (
                <option key={start} value={start}>
                  {[start, start + 1]
                    .map((i) => format(addDays('1970-01-04', i), { weekday: 'long' }))
                    .join(' / ')}
                </option>
              ))}
            </select>
          </label>
          <p>{w.planNote}</p>
        </>
      )}
      {!planning && available.length > 0 && (
        <div className="holiday-period" role="group" aria-label={t.year}>
          {['', ...available].map((year) => (
            <button key={year} aria-pressed={yearFilter === year} onClick={() => setPeriod(year)}>
              {year || w.upcoming}
            </button>
          ))}
        </div>
      )}
      <div className="plans">
        {regions.map((region) => {
          const rows = schedule(pack, region).filter((r) =>
            yearFilter ? r.date.startsWith(yearFilter + '-') : r.date >= today,
          );
          const years = new Set([yearFilter || today.slice(0, 4), ...rows.map((r) => r.date.slice(0, 4))]);
          const opportunities = breaks(
            new Set(rows.filter(dependable).map((r) => r.date)),
            weekend ?? weekendStart(region),
            today,
          );
          return (
            <section key={region}>
              <h3>{regionName(region, locale, true)}</h3>
              {[...years].map((year) => {
                const status = holidayQuery(year + '-01-01', region, pack).coverage;
                return (
                  status !== 'verified' && (
                    <p key={year} className="notice">
                      {year} · {status === 'unknown' ? t.coverageUnknown : t.coverageIncomplete}
                    </p>
                  )
                );
              })}
              {!(planning ? opportunities : rows).length && <p>{w.empty}</p>}
              {planning
                ? opportunities.map(({ start, end, leave, length }) => (
                    <button
                      className="plan"
                      key={start + end}
                      onClick={() =>
                        pick(rows.find((r) => r.date >= start && r.date <= end && dependable(r))!.date)
                      }
                    >
                      <strong>
                        {short(start)} – {short(end)}
                      </strong>
                      <span>
                        {w.rest}: {length} · {w.leave}: {leave ? short(leave) : '0'}
                      </span>
                      <span className="strip">
                        {Array.from({ length }, (_, i) => {
                          const date = addDays(start, i);
                          return (
                            <span
                              key={date}
                              className={
                                date === leave
                                  ? 'leave'
                                  : rows.some((r) => r.date === date && dependable(r))
                                    ? 'holiday'
                                    : ''
                              }
                            >
                              {format(date, { weekday: 'narrow' })}
                              <b>{Number(date.slice(-2))}</b>
                            </span>
                          );
                        })}
                      </span>
                    </button>
                  ))
                : rows.map((row) => (
                    <HolidayRow key={row.id} row={row} locale={locale} today={today} pick={pick} />
                  ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
