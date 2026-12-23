import type { ReactNode } from 'react';
import type { Locale } from './data/repository';
import { capitals } from './domain/capitals';
import { addDays, dayOfYear, isoWeek } from './domain/civil-date';
import type { LunarRecord } from './domain/chinese-calendar';
import { dayCycle } from './domain/day-cycle';
import type { CalendarEvent } from './domain/holidays';
import { hijriLookup } from './domain/hijri-calendar';
import { sakaLookup } from './domain/saka-calendar';
import { moonDay } from './domain/moon-day';
import { clock, skyTimes, termMinute } from './domain/sky-times';
import { tamilDate, type TamilMethod } from './domain/tamil-calendar';
import { phaseKey } from './AstronomyDetails';
import { bounded } from './CalendarGrid';
import { HourNotes, SheetRow, TongSheng, type SheetValue } from './TongSheng';
import { Icon } from './Icons';
import { second, secondLocale, sheetLabels } from './messages/almanac';
import { catalogs } from './messages/catalogs';
import { eventName } from './messages/events';
import { calendarDate, entitlementName, formatter, lunarDate, yearParts } from './messages/presentation';
import { solarTermName } from './messages/solar-terms';
import { moonPartText, tamilDateText } from './messages/tamil';
import { words } from './messages/workspace';
import type { AstroDay } from './wasm/engine';
import { almanacPreview, type Almanac } from './wasm/use-almanac';
import type { Sky } from './wasm/use-astro';

// Original ornaments, drawn locally so the sheet works offline.
function Carp() {
  return (
    <svg className="tear-carp" viewBox="0 0 92 48">
      <path d="M22 24C34 6 62 4 84 23 64 44 36 42 22 24ZM22 24 6 9q0 9 6 15-6 6-6 15ZM66 9q-9 14 0 31M40 11q8-8 18-6M44 38q6 6 14 4" />
      <path d="M34 18q6 3 0 7m8-12q7 4 0 9 7 5 0 10m9-22q7 5 0 10 7 5 0 11M34 25q6 3 0 6" />
      <circle cx="74" cy="20" r="2" />
    </svg>
  );
}
function Fret() {
  return (
    <svg className="tear-fret" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M1 19V1h18M5 19V5h14M5 12h7V5M9 19v-3h7V9h3" />
    </svg>
  );
}

interface Props {
  showTongSheng: boolean;
  showHijri: boolean;
  showSaka: boolean;
  date: string;
  today: string;
  locale: Locale;
  lunar: LunarRecord | null;
  lunarDays: 29 | 30 | null;
  almanac: Almanac;
  sky: Sky;
  nextHoliday: CalendarEvent | undefined;
  /** Its capital gives the place for sunrise and moonrise. */
  region: string;
  context: string;
  select: (date: string) => void;
  sources: ReactNode;
  children: ReactNode;
}

/** The event on this date, or the nearest one in the loaded days: later first, then earlier. */
function nearest<T>(sky: Sky, date: string, pick: (day: AstroDay) => T | null | undefined) {
  const found = [...sky.days]
    .flatMap(([on, day]) => {
      const value = day && pick(day);
      return value ? [{ on, value }] : [];
    })
    .sort((a, b) => a.on.localeCompare(b.on));
  return found.find((f) => f.on >= date) ?? found.at(-1);
}

export function TearOff({
  showTongSheng,
  showHijri,
  showSaka,
  date,
  today,
  locale,
  lunar,
  lunarDays,
  almanac,
  sky,
  nextHoliday,
  region,
  context,
  select,
  sources,
  children,
}: Props) {
  const t = catalogs[locale],
    w = words(locale),
    format = formatter(locale),
    chinese = formatter('zh-Hans');
  const other = secondLocale(locale),
    formatOther = formatter(other);
  const previous = addDays(date, -1),
    next = addDays(date, 1);
  const cycle = showTongSheng ? dayCycle(date) : null;
  const parts = lunar && { zh: yearParts(lunar, 'zh-Hans'), other: yearParts(lunar, other) };
  const calendar = (result: ReturnType<typeof hijriLookup> | ReturnType<typeof sakaLookup>): SheetValue =>
    result.status === 'available'
      ? { zh: `${result.month}月${result.day}日`, other: calendarDate(result, other) }
      : 'missing';
  const count = (id: 'dayOfYear' | 'week', value: number) => (
    <p className="tear-count" data-field={id}>
      <b lang="zh-Hans">
        第{value}
        {sheetLabels[id][0]}
      </b>{' '}
      <small lang={other}>
        {second(sheetLabels[id], locale)} {value}
      </small>
    </p>
  );
  const polarity =
    cycle && almanac.status !== 'unreviewed' ? sheetLabels[cycle.position % 2 ? 'yang' : 'yin'] : null;
  const hijri = showHijri && hijriLookup(date),
    saka = showSaka && sakaLookup(date);
  const astro = <T,>(
    pick: (day: AstroDay) => T | null | undefined,
    name: (value: T, locale: Locale) => string,
    time?: (value: T, on: string) => string,
  ): SheetValue => {
    if (sky.status !== 'ready') return sky.status === 'loading' ? 'loading' : 'missing';
    const found = nearest(sky, date, pick);
    if (!found) return 'missing';
    const short = { month: 'short', day: 'numeric' } as const;
    const same = found.on === date;
    const at = time?.(found.value, found.on) ?? '';
    return {
      zh: name(found.value, 'zh-Hans') + (same ? '' : ' ' + chinese(found.on, short)) + at,
      other: name(found.value, other) + (same ? '' : ' · ' + formatOther(found.on, short)),
    };
  };
  const place = capitals[region]!;
  const times = skyTimes(date, place);
  // Both methods, on one line when they agree.
  const vakya = almanacPreview ? tamilDate(date, place, 'vakya') : null,
    modern = almanacPreview ? tamilDate(date, place, 'modern') : null;
  const tamil = (result: typeof vakya): SheetValue => {
    if (!result) return almanacPreview ? 'missing' : 'pending';
    const note = result.uncertain ? sheetLabels.oneDay : null;
    return {
      zh: `${result.month}月${result.day}日` + (note ? `（${note[0]}）` : ''),
      other: tamilDateText(result, other === 'ta') + (note ? ` (${second(note, locale)})` : ''),
    };
  };
  const tamilAgrees = vakya?.month === modern?.month && vakya?.day === modern?.day;
  const moonPart = (kind: 'tithi' | 'nakshatra', method: TamilMethod): SheetValue => {
    const day = moonDay(date, place, method);
    return day
      ? { zh: moonPartText(kind, day, date, 'zh-Hans'), other: moonPartText(kind, day, date, other) }
      : 'missing';
  };
  const at = (minute: number | null | undefined): SheetValue =>
    minute === undefined
      ? 'missing'
      : minute === null
        ? { zh: sheetLabels.notToday[0], other: second(sheetLabels.notToday, locale) }
        : { zh: clock(minute), other: '' };
  const skyCells = [
    ['moonlight', times ? { zh: `${Math.round(times.illumination * 100)}%`, other: '' } : 'missing'],
    ['place', { zh: place.name[1], other: other === 'ta' ? place.name[2] : place.name[0] }],
    ['sunrise', at(times?.sun.rise)],
    ['sunset', at(times?.sun.set)],
    ['moonrise', at(times?.moon.rise)],
    ['moonset', at(times?.moon.set)],
  ] as const satisfies (readonly [keyof typeof sheetLabels, SheetValue])[];
  return (
    <article className="tear-off" aria-labelledby="tear-off-title">
      <h1 id="tear-off-title" className="sr-only">
        {w.styleRedTearOff}
      </h1>
      <div className="tear-masthead" aria-hidden="true">
        <Carp />
        <span lang="zh-Hans">福</span>
        <Carp />
      </div>
      <div className="tear-sheet">
        <div className="tear-face">
          <div className="tear-date" aria-live="polite" aria-atomic="true">
            <time dateTime={date} aria-current={date === today ? 'date' : undefined}>
              <span className="sr-only">{format(date, { dateStyle: 'full' })}</span>
              <span className="tear-period" aria-hidden="true">
                <Fret />
                <span>
                  <b lang="zh-Hans">{chinese(date, { year: 'numeric' })}</b>
                  <small lang={other}>
                    {second(sheetLabels.year, locale)} {date.slice(0, 4)}
                  </small>
                </span>
                <span>
                  <b lang="zh-Hans">{chinese(date, { month: 'long' })}</b>
                  <small lang={other}>{formatOther(date, { month: 'long' })}</small>
                </span>
                <span>
                  <b lang="zh-Hans">{chinese(date, { weekday: 'long' })}</b>
                  <small lang={other}>{formatOther(date, { weekday: 'long' })}</small>
                </span>
                <Fret />
              </span>
              <span className="tear-number" aria-hidden="true">
                {Number(date.slice(-2))}
              </span>
            </time>
            <button
              className="tear-prev"
              aria-label={w.previousDay}
              title={w.previousDay}
              disabled={!bounded(previous)}
              onClick={() => select(previous)}
            >
              <Icon name="left" />
            </button>
            <button
              className="tear-next"
              aria-label={w.nextDay}
              title={w.nextDay}
              disabled={!bounded(next)}
              onClick={() => select(next)}
            >
              <Icon name="right" />
            </button>
            {count('dayOfYear', dayOfYear(date))}
            {count('week', isoWeek(date))}
          </div>
          {lunar && parts && (
            <div className="tear-year">
              <p>
                <b lang="zh-Hans">{parts.zh.cycle}</b> <small lang={other}>{parts.other.cycle}</small>
              </p>
              <p>
                <b lang="zh-Hans">
                  {sheetLabels.zodiac[0]}
                  {parts.zh.animal}
                </b>{' '}
                <small lang={other}>{parts.other.animal}</small>
              </p>
              <span className="tear-seal" lang="zh-Hans" aria-hidden="true">
                {parts.zh.animal}
              </span>
            </div>
          )}
          <div className="tear-lunar">
            <h2>
              <b lang="zh-Hans">{sheetLabels.lunar[0]}</b>{' '}
              <small lang={other}>{second(sheetLabels.lunar, locale)}</small>
            </h2>
            {lunar ? (
              <p data-field="lunar-date">
                <b lang="zh-Hans">{lunarDate(lunar, 'zh-Hans', lunarDays)}</b>{' '}
                <small lang={other}>{lunarDate(lunar, other, lunarDays)}</small>
              </p>
            ) : (
              <p className="tear-missing">{t.unavailable}</p>
            )}
          </div>
          {cycle && (
            <div className="tear-cycle">
              <p>
                <b lang="zh-Hans">{sheetLabels.stemBranch[0]}</b>{' '}
                <small lang={other}>{second(sheetLabels.stemBranch, locale)}</small>
              </p>
              <strong lang="zh-Hans">{cycle.name}</strong> <span lang="zh-Latn">{cycle.pinyin}</span>
              <p data-field="cycle-order">
                <b lang="zh-Hans">
                  {sheetLabels.order[0]}
                  {cycle.position}/60{polarity && ' ' + polarity[0]}
                </b>{' '}
                <small lang={other}>
                  {second(sheetLabels.order, locale)} {cycle.position}/60
                  {polarity && ' · ' + second(polarity, locale)}
                </small>
              </p>
            </div>
          )}
        </div>
        {showTongSheng && <TongSheng {...{ date, locale, almanac, lunar, lunarDays }} />}
        <div className="tear-details">
          <section className="tear-block tear-culture" aria-labelledby="culture-title">
            <h2 id="culture-title">
              <span lang="zh-Hans">{sheetLabels.culture[0]}</span>{' '}
              <small lang={other}>{second(sheetLabels.culture, locale)}</small>
            </h2>
            <div className="tear-columns">
              <div className="tear-events">
                <p className="tear-region">{context}</p>
                {children}
                {nextHoliday && (
                  <p className="tear-upcoming">
                    <span>
                      {sheetLabels.nextHoliday[locale === 'zh-Hans' ? 0 : { en: 1, ms: 2, ta: 3 }[locale]]}
                    </span>{' '}
                    <b>{eventName(nextHoliday.nameKey, locale)}</b> ·{' '}
                    {format(nextHoliday.date, {
                      month: 'short',
                      day: 'numeric',
                      ...(nextHoliday.date.slice(0, 4) !== date.slice(0, 4) && { year: 'numeric' }),
                    })}
                    {nextHoliday.entitlement && ' · ' + entitlementName(nextHoliday.entitlement, locale)}
                  </p>
                )}
              </div>
              <div>
                {(hijri || saka) && (
                  <section aria-label={w.dates}>
                    <dl>
                      {hijri && (
                        <SheetRow
                          id="hijri"
                          label={sheetLabels.hijri}
                          value={calendar(hijri)}
                          locale={locale}
                        />
                      )}
                      {saka && (
                        <SheetRow id="saka" label={sheetLabels.saka} value={calendar(saka)} locale={locale} />
                      )}
                    </dl>
                  </section>
                )}
                <dl>
                  <SheetRow
                    id="tamil"
                    label={sheetLabels[tamilAgrees ? 'tamil' : 'tamilVakya']}
                    value={tamil(vakya)}
                    locale={locale}
                  />
                  {!tamilAgrees && (
                    <SheetRow
                      id="tamil-modern"
                      label={sheetLabels.tamilModern}
                      value={tamil(modern)}
                      locale={locale}
                    />
                  )}
                </dl>
              </div>
            </div>
            <dl className="tear-cells" data-cells={4}>
              <SheetRow
                id="term"
                label={sheetLabels.term}
                value={astro(
                  (day) => day.solarTerm,
                  (term, lang) => solarTermName(term.longitude, lang),
                  (term, on) => {
                    const minute = termMinute(on, term.longitude);
                    return minute === null ? '' : ' ' + clock(minute);
                  },
                )}
                locale={locale}
              />
              <SheetRow
                id="moon"
                label={sheetLabels.moon}
                value={astro(
                  (day) => day.moonPhase,
                  (moon, lang) => catalogs[lang][phaseKey[moon.phase]],
                )}
                locale={locale}
              />
              {skyCells.map(([id, value]) => (
                <SheetRow key={id} id={id} label={sheetLabels[id]} value={value} locale={locale} />
              ))}
            </dl>
            {almanacPreview && (
              <dl className="tear-cells tear-moon-day" data-cells={4}>
                {(
                  [
                    ['tithiVakya', 'tithi', 'vakya'],
                    ['tithiModern', 'tithi', 'modern'],
                    ['starVakya', 'nakshatra', 'vakya'],
                    ['starModern', 'nakshatra', 'modern'],
                  ] as const
                ).map(([id, kind, method]) => (
                  <SheetRow
                    key={id}
                    id={id}
                    label={sheetLabels[id]}
                    value={moonPart(kind, method)}
                    locale={locale}
                  />
                ))}
              </dl>
            )}
          </section>
          <div className="tear-foot">
            {showTongSheng && almanac.status !== 'unreviewed' && <HourNotes date={date} locale={locale} />}
            {vakya && (
              <details className="tamil-method">
                <summary>
                  <b lang="zh-Hans">{sheetLabels.tamilMethod[0]}</b>{' '}
                  <small lang={other}>{second(sheetLabels.tamilMethod, locale)}</small>
                </summary>
                <p lang="zh-Hans">{sheetLabels.tamilNote[0]}</p>
                <p lang={other}>{second(sheetLabels.tamilNote, locale)}</p>
                <p lang="zh-Hans">{sheetLabels.moonNote[0]}</p>
                <p lang={other}>{second(sheetLabels.moonNote, locale)}</p>
              </details>
            )}
            {sources}
          </div>
        </div>
      </div>
      <div className="tear-pages" aria-hidden="true" />
    </article>
  );
}
