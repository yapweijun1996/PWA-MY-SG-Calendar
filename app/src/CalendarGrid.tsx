import { useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { addDays, addMonths, monthDays, weekday } from './domain/civil-date';
import { chineseLookup, type ChinesePack } from './domain/chinese-calendar';
import { hijriLookup } from './domain/hijri-calendar';
import { sakaLookup } from './domain/saka-calendar';
import { holidayQuery, type HolidayPack } from './domain/holidays';
import { isWeekend } from './domain/regions';
import type { Locale, Preferences } from './data/repository';
import { catalogs, lunarLabel } from './messages/catalogs';
import {
  categoryNames,
  entitlementName,
  eventCategory,
  formatter,
  lunarDate,
  regionName,
} from './messages/presentation';
import { words } from './messages/workspace';
import { compactEventName, eventName } from './messages/events';
import { solarTermName } from './messages/solar-terms';
import { phaseKey } from './AstronomyDetails';
import type { Sky } from './wasm/use-astro';
import type { Layers, View } from './layouts';

export type { Layers, View } from './layouts';
type Marker = {
  kind: keyof ReturnType<typeof categoryNames>;
  label: string;
  name: string;
  brief?: string | undefined;
  category: string;
};
export function skyMarkers(sky: Sky, date: string, locale: Locale) {
  const day = sky.days.get(date),
    t = catalogs[locale];
  const items: Marker[] = [];
  if (day?.solarTerm) {
    const name = solarTermName(day.solarTerm.longitude, locale) + (day.solarTerm.uncertain ? ' ±1' : '');
    items.push({ kind: 'term', category: t.solarTerm, name, label: name });
  }
  if (day?.moonPhase) {
    const name = t[phaseKey[day.moonPhase.phase]] + (day.moonPhase.uncertain ? ' ±1' : '');
    items.push({ kind: 'phase', category: t.moonPhase, name, label: name });
  }
  return items;
}
function EventMarkers({ items, more }: { items: Marker[]; more: string }) {
  if (!items.length) return null;
  return (
    <span className="markers" aria-hidden="true">
      {items.slice(0, 2).map(({ kind, name, brief }, index) => (
        <span key={index} className={'marker ' + kind}>
          <i />
          <span>{name}</span>
          {index === 0 && brief && <b className="brief">{brief}</b>}
        </span>
      ))}
      {items.length > 2 && (
        <small>
          +{items.length - 2}
          <span> {more}</span>
        </small>
      )}
    </span>
  );
}
export function weekOf(date: string, start: number) {
  return addDays(date, -((weekday(date) - start + 7) % 7));
}
export function bounded(date: string) {
  return date >= '1900-01-01' && date <= '2100-12-31';
}
interface Props {
  preferences: Preferences;
  pack: ChinesePack | null;
  holidays: HolidayPack | null;
  sky: Sky;
  layers: Layers;
  regions: string[];
  today: string;
  hijri?: boolean;
  saka?: boolean;
  view: View;
  anchor: string;
  title: string;
  select: (date: string) => void;
  browse: (date: string) => void;
  move: (step: number) => void;
  openMonth: (date: string) => void;
}
export function CalendarGrid({
  preferences,
  pack,
  holidays,
  sky,
  layers,
  regions,
  today,
  hijri = false,
  saka = false,
  view,
  anchor,
  title,
  select,
  browse,
  move,
  openMonth,
}: Props) {
  const table = useRef<HTMLTableElement>(null);
  const regionKey = regions.join();
  // Measure the actual space below the weekday heading: mastheads, notices, wrapped
  // toolbars and browser zoom cannot be represented by a fixed vh subtraction.
  useLayoutEffect(() => {
    const grid = table.current;
    if (!grid || view !== 'month' || preferences.calendarSize === 'scroll') return;
    const wrap = grid.parentElement;
    const heading = grid.tHead;
    if (!wrap || !heading) return;
    // Comparison grids all measure from the first heading, so stacked grids get the same rows.
    const reference = grid.closest('.compare-cols')?.querySelector('thead') ?? heading;
    const main = grid.closest('main');
    const poster = grid.closest('.heritage-frame');
    const legend = main?.querySelector<HTMLElement>('.legend');
    const nav = document.querySelector<HTMLElement>('.sidebar nav');
    const summary = main?.querySelector<HTMLElement>('.day-detail .date-head');
    const upcoming = main?.querySelector<HTMLElement>('.upcoming > .plain');
    // The Planner layout keeps shorter rows so its list starts on the first screen.
    const tallest = preferences.layout === 'planner' ? 96 : 144;
    // Compact, dense and side-by-side grids always keep their dots.
    const dots =
      preferences.layout === 'compact' || preferences.density === 'dense' || grid.closest('.compare-cols');
    const measure = () => {
      const rows = grid.tBodies[0]?.rows.length ?? 5;
      const navTop =
        nav && getComputedStyle(nav).position === 'fixed' && getComputedStyle(nav).display !== 'none'
          ? nav.getBoundingClientRect().top
          : innerHeight;
      // Fit keeps what explains the grid on screen with it: a poster's key inside its frame, then the legend.
      const outer = (grid.closest('.compare-grids') ?? poster ?? wrap).getBoundingClientRect();
      const below =
        (poster ? outer.bottom - wrap.getBoundingClientRect().bottom : 0) +
        (legend ? Math.max(0, legend.getBoundingClientRect().bottom - outer.bottom) : 0);
      const bottom = Math.min(innerHeight, navTop) - 10 - below;
      // Add back both scroll offsets (desktop pane, small-screen window) so rows stay put.
      const top = reference.getBoundingClientRect().bottom + (main?.scrollTop ?? 0) + window.scrollY;
      // The CSS minimum is a floor, not a clipping boundary. Table cells may grow
      // with text, and the central pane then scrolls normally on genuinely short screens.
      let height = Math.max(44, Math.min(tallest, (bottom - top) / rows));
      // On mobile, reserve complete lines below the grid when the dates still have room.
      // On short screens the summary scrolls into view instead of squeezing touch targets.
      if (navTop < innerHeight && !poster && !grid.closest('.compare-cols')) {
        // Wider screens show the holiday next to its heading. Keep the date visible
        // without taking space from the grid's longer event labels.
        const stacked =
          upcoming?.parentElement && getComputedStyle(upcoming.parentElement).display === 'block';
        for (const element of [summary, stacked ? upcoming : null]) {
          if (!element || !element.offsetHeight) continue;
          const space = element.getBoundingClientRect().bottom - outer.bottom;
          const available = (navTop - 8 - top - space) / rows;
          if (available >= 62) height = Math.min(height, available);
        }
      }
      const value = `${height}px`;
      if (wrap.style.getPropertyValue('--fit-row') !== value) wrap.style.setProperty('--fit-row', value);
      // Event names show only where two of them and the "+n more" line fit under the date row
      // without growing it: 15px a line, 18px for the gaps and the count. Narrower cells keep dots.
      const day = grid.querySelector<HTMLElement>('.day:not(.adjacent)');
      const head = day?.querySelector<HTMLElement>('.cell-top');
      let lines = 0;
      if (day && head && !dots && day.clientWidth >= 104) {
        const style = getComputedStyle(day);
        const free =
          height -
          parseFloat(style.paddingTop) -
          parseFloat(style.paddingBottom) -
          parseFloat(style.rowGap) -
          head.offsetHeight;
        lines = free >= 82 ? 2 : free >= 50 ? 1 : 0;
      }
      if (lines) wrap.dataset.names = String(lines);
      else delete wrap.dataset.names;

      // Keep every other marker and the overflow count. Fit the first label only when
      // its actual translation fits the space left by those siblings.
      const brief = !dots && !poster && !lines && !hijri && !saka && height >= 62;
      wrap.toggleAttribute('data-brief', brief);
      if (brief) {
        const labels = [...grid.querySelectorAll<HTMLElement>('.brief')];
        const fits = labels.map((label) => {
          const row = label.closest<HTMLElement>('.markers')!;
          const gap = parseFloat(getComputedStyle(row).columnGap);
          const rest = [...row.children]
            .slice(1)
            .reduce((sum, item) => sum + item.getBoundingClientRect().width + gap, 0);
          return label.scrollWidth + rest + 4 <= row.clientWidth;
        });
        labels.forEach((label, i) => label.toggleAttribute('data-visible', fits[i]));
      }
    };
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    // Older embedded browsers and DOM test environments lack ResizeObserver.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    if (observer) {
      for (const element of [
        main,
        poster?.querySelector('.kuda-masthead, .heritage-head'),
        document.querySelector('.toolbar'),
        reference,
        legend,
        nav,
        summary,
        upcoming,
      ]) {
        if (element) observer.observe(element);
      }
    }
    document.fonts?.addEventListener('loadingdone', schedule);
    window.addEventListener('resize', schedule);
    measure();
    return () => {
      wrap.removeAttribute('data-brief');
      document.fonts?.removeEventListener('loadingdone', schedule);
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
    };
  }, [
    view,
    anchor,
    preferences.calendarSize,
    preferences.locale,
    preferences.layout,
    preferences.heritageStyle,
    preferences.density,
    layers.lunar,
    layers.holidays,
    layers.festivals,
    layers.sky,
    holidays,
    sky.days,
    regionKey,
    preferences.weekStart,
    hijri,
    saka,
  ]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const { locale, weekStart, selectedDate } = preferences;
  const format = formatter(locale),
    t = catalogs[locale],
    w = words(locale);
  const first = weekOf(anchor, weekStart);
  const days =
    view === 'week' ? Array.from({ length: 7 }, (_, i) => addDays(first, i)) : monthDays(anchor, weekStart);
  if (view === 'month' && !days[35]?.startsWith(anchor.slice(0, 7))) days.splice(35);
  const labels = days.slice(0, 7).map((d) => format(d, { weekday: 'short' }));
  function marks(date: string) {
    const items: Marker[] = [];
    // Presentation order only: holiday, observance, term, phase; retain each jurisdiction.
    for (const category of ['public-holiday', 'cultural-observance'] as const) {
      for (const region of regions) {
        const kind = category === 'public-holiday' ? 'holidays' : 'festivals';
        if (!layers[kind]) continue;
        for (const event of holidayQuery(date, region, holidays, category).records) {
          const prefix = regions.length > 1 ? regionName(region, locale) + ' · ' : '';
          const status =
            event.status === 'verified'
              ? ''
              : event.status === 'disputed'
                ? t.disputed + ': '
                : t.provisional + ': ';
          const name = eventName(event.nameKey, locale);
          const label =
            prefix +
            status +
            name +
            (event.observedFor ? ' · ' + t.observed : '') +
            (event.entitlement ? ' · ' + entitlementName(event.entitlement, locale) : '');
          items.push({
            kind,
            label,
            category: eventCategory(event, locale),
            brief:
              regions.length === 1 && !event.entitlement
                ? (status ? '?' : '') + compactEventName(event.nameKey, locale, !!event.observedFor)
                : undefined,
            name: (status ? '? ' : '') + (regions.length > 1 ? event.country + ' · ' : '') + name,
          });
        }
      }
    }
    if (layers.sky && view !== 'year') items.push(...skyMarkers(sky, date, locale));
    return items;
  }
  if (view === 'year')
    return (
      <div className="year-grid">
        {Array.from({ length: 12 }, (_, i) => {
          const month = anchor.slice(0, 4) + '-' + String(i + 1).padStart(2, '0');
          const start = month + '-01';
          return (
            <button key={month} onClick={() => openMonth(start)}>
              <strong>{format(start, { month: 'long' })}</strong>
              <span className="mini" aria-hidden="true">
                {days.slice(0, 7).map((d) => (
                  <b key={d}>{format(d, { weekday: 'narrow' })}</b>
                ))}
                {monthDays(start, weekStart).map((d) => {
                  const visible = d.startsWith(month);
                  const kind = visible && marks(d)[0]?.kind;
                  return (
                    <span
                      key={d}
                      className={[
                        kind,
                        visible && d === selectedDate && 'chosen',
                        visible && d === today && 'now',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {visible ? Number(d.slice(-2)) : ''}
                    </span>
                  );
                })}
              </span>
            </button>
          );
        })}
      </div>
    );
  function keyDown(event: KeyboardEvent, date: string) {
    const first = weekOf(date, weekStart);
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    let next = event.key === 'Home' ? first : event.key === 'End' ? addDays(first, 6) : undefined;
    if (Object.hasOwn(offsets, event.key)) next = addDays(date, offsets[event.key]!);
    if (event.key === 'PageUp' || event.key === 'PageDown')
      next = addMonths(date, (event.shiftKey ? 12 : 1) * (event.key === 'PageUp' ? -1 : 1));
    if (!next || !bounded(next)) return;
    event.preventDefault();
    browse(next);
    requestAnimationFrame(() =>
      table.current?.querySelector<HTMLButtonElement>(`[data-date="${next}"]`)?.focus(),
    );
  }
  return (
    <>
      <div
        className={'grid-wrap ' + view}
        onTouchStart={(e) => {
          const point = e.touches[0];
          touch.current = point && e.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
        }}
        onTouchCancel={() => {
          touch.current = null;
        }}
        onTouchEnd={(e) => {
          const point = e.changedTouches[0],
            start = touch.current;
          touch.current = null;
          if (!point || !start) return;
          const dx = point.clientX - start.x;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(point.clientY - start.y) * 1.6)
            move(dx < 0 ? 1 : -1);
        }}
      >
        <table ref={table} role="grid" aria-label={title} aria-describedby="keyboard-help">
          <thead>
            <tr>
              {labels.map((label, i) => (
                <th
                  key={i}
                  scope="col"
                  data-weekday={weekday(days[i]!)}
                  aria-label={format(days[i]!, { weekday: 'long' })}
                >
                  <span>{label}</span>
                  <small>{format(days[i]!, { weekday: 'narrow' })}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody key={days[0]}>
            {Array.from({ length: days.length / 7 }, (_, r) => (
              <tr key={r}>
                {days.slice(r * 7, r * 7 + 7).map((date) => {
                  const selected = date === selectedDate,
                    isToday = date === today,
                    dow = weekday(date),
                    // A merged grid tints only the days that are rest days in every region shown.
                    weekend = regions.every((region) => isWeekend(dow, region));
                  const islamic = hijri ? hijriLookup(date) : null,
                    indian = saka ? sakaLookup(date) : null;
                  const result = chineseLookup(date, pack);
                  const lunar =
                    result.status === 'available'
                      ? lunarLabel(result.record.month, result.record.day, result.record.leapMonth, locale)
                      : '—';
                  const items = marks(date);
                  const description = items.map((item) => item.category + ': ' + item.label).join('; ');
                  return (
                    <td role="gridcell" aria-selected={selected} key={date}>
                      <button
                        data-date={date}
                        disabled={!bounded(date)}
                        tabIndex={date === anchor ? 0 : -1}
                        aria-current={isToday ? 'date' : undefined}
                        aria-label={[
                          format(date, { dateStyle: 'full' }),
                          layers.lunar &&
                            (result.status === 'available'
                              ? t.chinese + ' ' + lunarDate(result.record, locale)
                              : t.unavailable),
                          islamic?.status === 'available' &&
                            t.hijri + ' ' + islamic.day + '/' + islamic.month + '/' + islamic.year,
                          indian?.status === 'available' &&
                            t.saka + ' ' + indian.day + '/' + indian.month + '/' + indian.year,
                          description,
                        ]
                          .filter(Boolean)
                          .join('; ')}
                        title={description || undefined}
                        className={[
                          'day',
                          weekend && 'weekend',
                          dow === 6 && 'sat',
                          dow === 0 && 'sun',
                          selected && 'selected',
                          isToday && 'today',
                          view === 'month' && !date.startsWith(anchor.slice(0, 7)) && 'adjacent',
                          items.some((item) => item.kind === 'holidays') && 'holiday',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onKeyDown={(e) => keyDown(e, date)}
                        onClick={() => select(date)}
                      >
                        <span className="cell-top">
                          <span className="civil-day">{Number(date.slice(-2))}</span>
                          {layers.lunar && <span className="lunar-day">{lunar}</span>}
                          {islamic?.status === 'available' && (
                            <span className="hijri-day" aria-hidden="true" title={t.hijriEstimate}>
                              {w.hijriPrefix}
                              {islamic.month}·{islamic.day}
                            </span>
                          )}
                          {indian?.status === 'available' && (
                            <span className="saka-day" aria-hidden="true" title={t.sakaNote}>
                              {w.sakaPrefix}
                              {indian.month}·{indian.day}
                            </span>
                          )}
                        </span>
                        <EventMarkers items={items} more={w.moreEvents} />
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {view === 'week' && (
        <div className="agenda">
          {days.filter(bounded).map((d) => (
            <button key={d} onClick={() => select(d)}>
              <strong>{format(d, { weekday: 'short', month: 'short', day: 'numeric' })}</strong>
              <span>
                {marks(d).map((item, i) => (
                  <span className={item.kind} key={i}>
                    {item.label}
                  </span>
                ))}
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
