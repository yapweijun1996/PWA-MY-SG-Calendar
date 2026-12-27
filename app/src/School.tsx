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
 * The official links, folded away above the public holidays. Local development also lists the dates;
 * published builds have no pack.
 */
export function SchoolList({ pack, region, locale, today }: Props & { today: string }) {
  const rows = schoolSchedule(pack, region).filter((record) => record.endDate >= today);
  const country = region === 'SG' ? 'SG' : 'MY';
  const links = sources.filter((source) => source.country === country);
  // KPM annexes A and B name these states directly. School groups are independent of rest days.
  const group = ['MY-02', 'MY-03', 'MY-11'].includes(region) ? 'A' : 'B';
  return (
    <details className="school-list">
      <summary>
        {schoolText('title', locale)} · {regionName(region, locale)}
        {country === 'MY' && (
          <span>
            {' '}
            · {schoolText('group', locale)} {group}
          </span>
        )}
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
      {links.map((source) => (
        <p key={source.id} className="small">
          <a href={source.url} title={source.title} target="_blank" rel="noreferrer">
            {source.session} · {schoolText(source.additional ? 'extra' : 'calendar', locale)}
            <span aria-hidden="true"> ↗</span>
          </a>
        </p>
      ))}
      <small>
        {country === 'MY' ? 'KPM' : 'MOE'} · {schoolText('checked', locale)}{' '}
        {links.map((source) => source.verifiedAt).sort()[0]}
      </small>
      {pack && <p className="small">{schoolText('preview', locale)}</p>}
    </details>
  );
}
