import type { ReactNode } from 'react';
import type { Locale } from './data/repository';
import { addDays } from './domain/civil-date';
import type { LunarRecord } from './domain/chinese-calendar';
import { bounded } from './CalendarGrid';
import { TongSheng } from './TongSheng';
import { Icon } from './Icons';
import { catalogs } from './messages/catalogs';
import { formatter, lunarDate, yearSymbol } from './messages/presentation';
import { words } from './messages/workspace';

// Original mirrored carp ornament, drawn locally so the binding works offline.
function Carp() {
  return (
    <svg viewBox="0 0 120 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M9 51q12-10 25 0t25 0 25 0 27 0M25 58q10-6 20 0t20 0 20 0" />
      <path d="M32 43Q46 2 87 19l9 9-8 1 4 4Q55 26 40 46L23 29l12 4-2-14 10 6M46 21l5-13 24 7M73 16q-9 7-3 16M64 34l-11 9 1-7" />
      <circle cx="82" cy="23" r="2" fill="currentColor" />
      <path d="M43 30q6 2 6-5 6 2 6-5 6 3 7-4M47 35q6 1 6-5 6 1 6-5 6 1 6-5M93 29q17 9 15-3" />
    </svg>
  );
}

interface Props {
  showTongSheng: boolean;
  date: string;
  today: string;
  locale: Locale;
  lunar: LunarRecord | null;
  context: string;
  select: (date: string) => void;
  children: ReactNode;
}

export function TearOff({ showTongSheng, date, today, locale, lunar, context, select, children }: Props) {
  const t = catalogs[locale],
    w = words(locale),
    format = formatter(locale);
  const previous = addDays(date, -1),
    next = addDays(date, 1);
  return (
    <article className="tear-off" aria-labelledby="tear-off-title">
      <h1 id="tear-off-title" className="sr-only">
        {w.styleRedTearOff}
      </h1>
      <div className="tear-masthead" aria-hidden="true">
        <div>
          <Carp />
          <span lang="zh-Hans">福</span>
          <Carp />
        </div>
      </div>
      <div className="tear-sheet">
        <div className="tear-folio">
          <div className="tear-date" aria-live="polite" aria-atomic="true">
            <time dateTime={date} aria-current={date === today ? 'date' : undefined}>
              <span className="sr-only">{format(date, { dateStyle: 'full' })}</span>
              <span className="tear-period" aria-hidden="true">
                <span>{format(date, { year: 'numeric' })}</span>
                <span>{format(date, { month: 'long' })}</span>
                <span>{format(date, { weekday: 'long' })}</span>
              </span>
              <span className="tear-number" aria-hidden="true">
                {Number(date.slice(-2))}
              </span>
            </time>
          </div>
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
        </div>
        <div className="tear-lunar">
          <h2>{t.chinese}</h2>
          {lunar ? (
            <>
              <strong>{lunarDate(lunar, locale)}</strong>
              <p>{yearSymbol(lunar, locale)}</p>
            </>
          ) : (
            <p>{t.unavailable}</p>
          )}
        </div>
        {showTongSheng && <TongSheng date={date} locale={locale} />}
        <div className="tear-details">
          <p className="tear-region">{context}</p>
          {children}
        </div>
      </div>
    </article>
  );
}
