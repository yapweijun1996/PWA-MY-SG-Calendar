import type { ReactNode } from 'react';
import { chineseLookup, type ChinesePack } from './domain/chinese-calendar';
import { monthDays } from './domain/civil-date';
import type { HeritageStyleId, View } from './layouts';
import type { Locale } from './data/repository';
import { formatter, yearSymbol } from './messages/presentation';

interface Props {
  style: HeritageStyleId;
  view: View;
  anchor: string;
  locale: Locale;
  pack: ChinesePack | null;
  context: string;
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
export function HeritageFrame({ style, view, anchor, locale, pack, context, children }: Props) {
  const format = formatter(locale);
  const years = view === 'month' ? lunarYears(anchor, pack, locale) : [];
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
