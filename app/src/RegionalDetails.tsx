import { holidayQuery, type HolidayPack } from './domain/holidays';
import { sakaLookup, sakaMethod } from './domain/saka-calendar';
import { hijriLookup, hijriMethod } from './domain/hijri-calendar';
import { catalogs } from './messages/catalogs';
import { eventName } from './messages/events';
import { calendarDate, entitlementName, eventCategory, regionName } from './messages/presentation';
import { words } from './messages/workspace';
import type { Locale } from './data/repository';

interface DayProps {
  date: string;
  locale: Locale;
}
interface RegionProps extends DayProps {
  region: string;
  pack: HolidayPack | null;
}

interface CalendarProps {
  locale: Locale;
  showHijri: boolean;
  showSaka: boolean;
}

export function OtherCalendars({ date, locale, showHijri, showSaka }: DayProps & CalendarProps) {
  if (!showHijri && !showSaka) return null;
  const t = catalogs[locale],
    saka = showSaka && sakaLookup(date),
    hijri = showHijri && hijriLookup(date);
  return (
    <section className="regional-details" aria-label={words(locale).dates}>
      {saka && (
        <>
          <h3>{t.saka}</h3>
          {saka.status === 'available' ? (
            <p data-saka={`${saka.year}-${saka.month}-${saka.day}`}>{calendarDate(saka, locale)}</p>
          ) : (
            <p>{t.unknownLabel}</p>
          )}
        </>
      )}
      {hijri && (
        <>
          <h3>{t.hijri}</h3>
          {hijri.status === 'available' ? (
            <p data-hijri={`${hijri.year}-${hijri.month}-${hijri.day}`}>{calendarDate(hijri, locale)}</p>
          ) : (
            <p>{t.unknownLabel}</p>
          )}
        </>
      )}
    </section>
  );
}
export function CalendarSources({ locale, showHijri, showSaka }: CalendarProps) {
  const t = catalogs[locale];
  return (
    <section>
      {showSaka && (
        <>
          <h3>{t.saka}</h3>
          <p>{t.sakaNote}</p>
          <a href={sakaMethod.source} rel="noreferrer" target="_blank">
            IMD · {t.source}
          </a>
        </>
      )}
      {showHijri && (
        <>
          <h3>{t.hijri}</h3>
          <p>{t.hijriEstimate}</p>
          <p>{t.hijriDayBoundary}</p>
          <p>
            {hijriMethod.id} · {hijriMethod.version} · 1900–2100
          </p>
          <a href={hijriMethod.source} target="_blank" rel="noreferrer">
            USNO · {t.source}
          </a>
        </>
      )}
      <h3>{t.astronomy}</h3>
      <p>{t.astronomyNote}</p>
      <p>1900–2100 · UTC+8</p>
    </section>
  );
}
export function RegionalDetails({
  date,
  region,
  locale,
  pack,
  comparison = false,
}: RegionProps & { comparison?: boolean }) {
  const t = catalogs[locale],
    w = words(locale);
  const holidays = holidayQuery(date, region, pack),
    cultural = holidayQuery(date, region, pack, 'cultural-observance');
  return (
    <section className="event-section" aria-label={regionName(region, locale, true)}>
      <h3>{comparison ? regionName(region, locale, true) : t.holidays}</h3>
      {[...holidays.records, ...cultural.records].map((event) => (
        <article
          key={event.id}
          data-event-id={event.id}
          className={'event ' + (event.kind === 'cultural-observance' ? 'festivals' : 'holidays')}
        >
          <h3>
            <i aria-hidden="true" />
            {eventName(event.nameKey, locale)}
          </h3>
          <p className="tag">
            {eventCategory(event, locale)}
            {event.observedFor && ' · ' + pack?.records.find((r) => r.id === event.observedFor)?.date}
          </p>
          {event.entitlement && <p className="tag">{entitlementName(event.entitlement, locale)}</p>}
          {event.status !== 'verified' && <p>{event.status === 'disputed' ? t.disputed : t.provisional}</p>}
        </article>
      ))}
      {holidays.coverage === 'verified' && !holidays.records.length && <p>{t.noEvents}</p>}
      {holidays.coverage === 'unknown' && <p className="notice">{t.coverageUnknown}</p>}
      {holidays.coverage === 'incomplete' && (
        <details className="limits">
          <summary>
            {!holidays.records.length && w.noRecord + ' '}
            {w.partial}
          </summary>
          <p>{t.coverageIncomplete}</p>
        </details>
      )}
      {!comparison && cultural.coverage !== 'verified' && <p className="small">{t.culturalIncomplete}</p>}
    </section>
  );
}
export function RegionalSources({ date, region, locale, pack }: RegionProps) {
  if (!pack) return null;
  const t = catalogs[locale],
    year = Number(date.slice(0, 4));
  const events = [
    ...holidayQuery(date, region, pack).records,
    ...holidayQuery(date, region, pack, 'cultural-observance').records,
  ];
  // Festival sources belong to their own days; listing all of them every day would bury the rest.
  const refs = new Set(
    pack.coverage
      .filter((row) => row.region === region && row.year === year && row.category === 'public-holiday')
      .flatMap((row) => row.sourceRefs),
  );
  for (const event of events) for (const id of event.sourceRefs) refs.add(id);
  if (!refs.size) return null;
  return (
    <section>
      <h3>
        {regionName(region, locale, true)} · {year}
      </h3>
      {pack.sources
        .filter((source) => refs.has(source.id))
        .map((source) => {
          const names = events
            .filter((e) => e.sourceRefs.includes(source.id))
            .map((e) => eventName(e.nameKey, locale));
          return (
            <details key={source.id} data-source-id={source.id}>
              <summary>
                {names.length ? names.join(', ') + ' · ' : ''}
                {source.publisher}
              </summary>
              <p>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title}
                </a>
              </p>
              <p>
                {t.verified}: {source.verifiedAt}
              </p>
              <p>{source.attribution}</p>
              <a href={source.license} target="_blank" rel="noreferrer">
                {source.rightsKind === 'dataset-license' ? t.sourceTerms : t.source}
              </a>
            </details>
          );
        })}
      <p className="version">
        {t.version}: {pack.version}
      </p>
    </section>
  );
}
