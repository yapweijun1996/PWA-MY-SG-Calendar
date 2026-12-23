import type { Locale } from './data/repository';
import sources from './data/school-sources.json';
import { schoolOn, schoolSchedule, type SchoolHoliday, type SchoolPack } from './domain/school-holidays';
import { formatter, regionName } from './messages/presentation';
import { schoolLevel, schoolName, schoolText } from './messages/school';

interface Props {
  pack: SchoolPack | null;
  region: string;
  locale: Locale;
}
function when(record: SchoolHoliday, locale: Locale) {
  const format = formatter(locale);
  const day = (date: string) => format(date, { day: 'numeric', month: 'short', year: 'numeric' });
  const dates =
    record.startDate === record.endDate
      ? day(record.startDate)
      : `${day(record.startDate)} – ${day(record.endDate)}`;
  return [dates, record.levels?.map((level) => schoolLevel(level, locale)).join(', ')]
    .filter(Boolean)
    .join(' · ');
}

/**
 * School holidays on the selected day. Prints nothing on an ordinary school day.
 * The tear-off sheet has no spare height, so it names the holiday and folds the dates away.
 */
export function SchoolDay({
  pack,
  region,
  locale,
  date,
  folded = false,
}: Props & { date: string; folded?: boolean }) {
  const rows = schoolOn(pack, region, date);
  if (!rows.length) return null;
  const title = schoolText('title', locale);
  const list = rows.map((record) => (
    <p key={record.id} data-school-id={record.id}>
      <b>{schoolName(record, locale)}</b> <small>{when(record, locale)}</small>
    </p>
  ));
  return folded ? (
    <details className="school-day">
      <summary>
        {title} · {[...new Set(rows.map((record) => schoolName(record, locale)))].join(', ')}
      </summary>
      {list}
    </details>
  ) : (
    <section className="event-section school-day" aria-label={`${title} · ${regionName(region, locale)}`}>
      <h3>{title}</h3>
      {list}
    </section>
  );
}

/**
 * The official links, folded away below the public holidays. Local development also lists the dates;
 * published builds have no pack.
 */
export function SchoolList({ pack, region, locale, today }: Props & { today: string }) {
  const rows = schoolSchedule(pack, region).filter((record) => record.endDate >= today);
  const country = region === 'SG' ? 'SG' : 'MY';
  return (
    <details className="school-list">
      <summary>
        {schoolText('title', locale)} · {regionName(region, locale)}
      </summary>
      <p className="small">{schoolText(country === 'SG' ? 'noteSG' : 'noteMY', locale)}</p>
      {!pack ? (
        <p>{schoolText('links', locale)}</p>
      ) : rows.length ? (
        <ul>
          {rows.map((record) => (
            <li key={record.id}>
              <b>{schoolName(record, locale)}</b>
              <small>{when(record, locale)}</small>
            </li>
          ))}
        </ul>
      ) : (
        <p>{schoolText('none', locale)}</p>
      )}
      {sources
        .filter((source) => source.country === country)
        .map((source) => (
          <p key={source.id} className="small">
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.title}
            </a>{' '}
            · {source.publisher} · {schoolText('checked', locale)} {source.verifiedAt}
          </p>
        ))}
      {pack && <p className="small">{schoolText('preview', locale)}</p>}
    </details>
  );
}
