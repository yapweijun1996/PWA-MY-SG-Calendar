import type { ReactNode } from 'react';
import { chineseLookup, type ChinesePack } from './domain/chinese-calendar';
import { monthDays } from './domain/civil-date';
import type { HeritageStyleId, View } from './layouts';
import type { Locale } from './data/repository';
import { formatter, yearSymbol } from './messages/presentation';
import { catalogs } from './messages/catalogs';
import { words } from './messages/workspace';

interface Props {
  style: Exclude<HeritageStyleId, 'red-tear-off'>;
  view: View;
  anchor: string;
  locale: Locale;
  pack: ChinesePack | null;
  context: string;
  showHijri: boolean;
  children: ReactNode;
}
/** Lunar years overlapping the displayed month, taken from the pack so a month spanning two years lists both. */
function lunarYears(anchor: string, pack: ChinesePack | null, locale: Locale) {
  const month = anchor.slice(0, 7);
  const names = new Set<string>();
  for (const date of monthDays(anchor, 1).filter((d) => d.startsWith(month))) {
    const result = chineseLookup(date, pack);
    if (result.status === 'available') names.add(yearSymbol(result.record, locale));
  }
  return [...names];
}
/** Presentation shell for the shared calendar grid: tokens come from `data-style`, data from the pack. */
export function HeritageFrame({ style, view, anchor, locale, pack, context, showHijri, children }: Props) {
  const format = formatter(locale);
  const years = view === 'month' ? lunarYears(anchor, pack, locale) : [];
  if (style === 'kalendar-kuda' && view === 'month') {
    const t = catalogs[locale],
      w = words(locale);
    return (
      <div className="heritage-frame kuda-month" data-style={style}>
        <header className="kuda-masthead">
          <p className="kuda-brand">{w.styleKalendarKuda}</p>
          <div className="kuda-ornament" aria-hidden="true">
            <svg viewBox="0 0 48 48" focusable="false">
              <path
                fill="currentColor"
                d="M9 40h30v4H9zm4-4c0-8 3-13 9-18l-7 2-6-4L23 5l1-4 6 5c10 2 13 12 9 30zm6-22 5-2-3-2z"
                fillRule="evenodd"
              />
            </svg>
          </div>
          <div className="kuda-period">
            <span className="heritage-month" aria-hidden="true">
              {format(anchor, { month: 'numeric' })}
            </span>
            <div>
              <h2>{format(anchor, { month: 'long', year: 'numeric' })}</h2>
              <p>{context}</p>
              {years.length > 0 && <p>{years.join(' / ')}</p>}
            </div>
          </div>
        </header>
        {children}
        {showHijri && (
          <p className="kuda-key">
            {w.hijriPrefix} · {t.hijri}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className="heritage-frame" data-style={style}>
      <div className="heritage-head">
        {view === 'month' && <span className="heritage-month">{Number(anchor.slice(5, 7))}</span>}
        <div className="heritage-title">
          <strong>{view === 'month' ? format(anchor, { month: 'long' }) : anchor.slice(0, 4)}</strong>
          {view === 'month' && <span>{anchor.slice(0, 4)}</span>}
        </div>
        <div className="heritage-meta">
          <span>{context}</span>
          {years.length > 0 && <span lang={locale}>{years.join(' / ')}</span>}
        </div>
      </div>
      {children}
    </div>
  );
}
