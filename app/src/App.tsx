import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { addDays, addMonths, civilInstant, regionalToday } from './domain/civil-date';
import { chineseLookup, lunarMonthLength } from './domain/chinese-calendar';
import { holidayQuery } from './domain/holidays';
import { schedule } from './domain/planning';
import { regions } from './domain/regions';
import { catalogs } from './messages/catalogs';
import {
  categoryNames,
  entitlementName,
  eventCategory,
  formatter,
  lunarDate,
  regionName,
  yearSymbol,
} from './messages/presentation';
import { words } from './messages/workspace';
import { locales, type Locale } from './data/repository';
import { allLayers, defaultHeritageStyle, effectiveLayout, layerIds, layouts, resolveView } from './layouts';
import { HeritageFrame } from './Heritage';
import { TearOff } from './TearOff';
import { TongShengMethod } from './TongSheng';
import { LayoutSwitcher } from './LayoutSwitcher';
import { useCalendar } from './data/use-calendar';
import { ChartLanguage, chartOpening, useChartPreference } from './chart-language';
import { usePwa } from './pwa/use-pwa';
import { useAlmanac } from './wasm/use-almanac';
import { useAstro, useEngine } from './wasm/use-astro';
import { eventName } from './messages/events';
import { CalendarSources, RegionalDetails, RegionalSources, OtherCalendars } from './RegionalDetails';
import { AstronomyDetails } from './AstronomyDetails';
import { CalendarGrid, bounded, weekOf, type View, type Layers } from './CalendarGrid';
import { Planner, Upcoming } from './Planner';
import { SchoolDay, SchoolList } from './School';
import { useSchoolHolidays } from './data/use-school-holidays';
import { Icon, Logo } from './Icons';
import { Modal } from './Modal';
import { ChineseSource } from './ChineseSource';
import { SkyPanel } from './SkyPanel';
import { SettingsPanel } from './SettingsPanel';

function chartsUnavailable() {
  return {
    default: ({ locale }: { locale: Locale; dark: boolean }) => (
      <p role="alert">{catalogs[locale].missing}</p>
    ),
  };
}
// Separate lazy loaders keep Vite's CSS dependencies paired with their own entry point.
const ChartEntry =
  import.meta.env.MODE === 'charts'
    ? lazy(() => import('./personal/ChartEntry').catch(chartsUnavailable))
    : (import.meta.env.MODE === 'private-charts' && location.hostname === '127.0.0.1') ||
        (import.meta.env.MODE === 'mobile-charts' &&
          location.protocol === 'https:' &&
          location.origin === import.meta.env.VITE_CHART_ORIGIN)
      ? lazy(() => import('./personal/PrivateEntry').catch(chartsUnavailable))
      : null;

// Opt-in BaZi for the ordinary build. The chart previews keep their own entry.
const BaziEntry = __BAZI__ ? lazy(() => import('./personal/BaziEntry').catch(chartsUnavailable)) : null;
// Browser agents can use the same calculations without opening the page.
if (__BAZI__) void import('./personal/life/agent').then((m) => m.offerTools()).catch(() => undefined);

const narrowDesktop = window.matchMedia?.('(min-width:961px) and (max-width:1359px)');
// Used until the user picks a theme; the stored choice then wins.
const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
function watchLayout(change: () => void) {
  narrowDesktop?.addEventListener('change', change);
  return () => narrowDesktop?.removeEventListener('change', change);
}

// On desktop the central pane scrolls; on smaller screens the window does.
function scrollToTop() {
  const main = document.getElementById('calendar-main');
  if (main) main.scrollTop = 0;
  window.scrollTo(0, 0);
}

type Panel = 'settings' | 'holidays' | 'planner' | 'sky' | 'details' | 'layers' | 'layout';
export function App() {
  const data = useCalendar();
  const language = useChartPreference(!!ChartEntry && import.meta.env.MODE !== 'charts');
  const pwa = usePwa(async () => {
    await Promise.all([data.flushPreferences(), language.flush()]);
  });
  const canUpdate = pwa.status === 'available' || pwa.status === 'blocked';
  const { preferences, pack, holidays, setPreferences } = data;
  const {
    locale,
    selectedDate,
    region,
    weekStart,
    dark = systemDark,
    heritageStyle = defaultHeritageStyle,
    density = 'comfortable',
    calendarSize = 'fit',
    showHijri = true,
    showSaka = true,
    view: requestedView = 'month',
    layers = allLayers,
    compare: compareChoice = false,
  } = preferences;
  const layout = effectiveLayout(preferences.layout);
  const tearOff = layout === 'heritage' && heritageStyle === 'red-tear-off';
  // The printed wall calendars carry their own month or year title in the masthead.
  const framed = layout === 'heritage' && !tearOff;
  const t = catalogs[locale],
    w = words(locale),
    format = formatter(locale);
  // Holds the civil date, not a timestamp, so the minute tick re-renders only when the day changes.
  const [today, setToday] = useState(() => regionalToday());
  const setView = (next: View) => setPreferences((p) => ({ ...p, view: next }));
  const view = resolveView(layout, requestedView);
  const [browsing, browse] = useState<string | null>(null);
  // A later visit to Almanac must not reopen a session behind its native dialog.
  const [destination, open] = useState<Panel | 'charts' | null>(() =>
    ChartEntry &&
    (location.hash === '#charts' ||
      (import.meta.env.MODE === 'private-charts' && ['#pair', '#home'].includes(location.hash)) ||
      import.meta.env.MODE === 'mobile-charts')
      ? 'charts'
      : null,
  );
  const panel = destination === 'charts' ? 'sky' : destination;
  const readerLocale = language.value?.locale ?? 'zh-Hans';
  const launch =
    __MOBILE_CHARTS__ && destination === 'charts' ? (
      <div className="chart-launch" lang={readerLocale} role="status" aria-busy={!language.loaded}>
        <Icon name="sky" />
        {language.loaded && chartOpening[readerLocale]}
      </div>
    ) : null;
  const datePicker = useRef<HTMLInputElement>(null);
  const autoRail = useSyncExternalStore(watchLayout, () => narrowDesktop?.matches ?? false);
  const [railChoice, setRail] = useState<boolean | null>(null);
  // The Focus layout sets the default; the two header buttons are temporary overrides of it.
  const rail = railChoice ?? (layout === 'focus' || layout === 'compact' || autoRail);
  const [hiddenChoice, hide] = useState<boolean | null>(null);
  const hidden = hiddenChoice ?? layout === 'focus';
  const setCompare = (next: boolean) => setPreferences((p) => ({ ...p, compare: next }));
  const [state, setState] = useState('MY-01');
  const compare = compareChoice || layout === 'comparison';
  const setLayers = (next: Layers) => setPreferences((p) => ({ ...p, layers: next }));
  const anchor = tearOff ? selectedDate : (browsing ?? selectedDate);
  const month = anchor.slice(0, 7);
  const school = useSchoolHolidays();
  const engine = useEngine();
  const sky = useAstro(engine, month, weekStart, selectedDate);
  const showTongSheng = preferences.showTongSheng ?? true;
  const almanac = useAlmanac(engine, selectedDate, tearOff && showTongSheng);
  const lunar = chineseLookup(selectedDate, pack);
  const stale = [pack, holidays].some(
    (p) => p && civilInstant(today).getTime() - civilInstant(p.verifiedAt).getTime() > 90 * 86400000,
  );
  const scope = compare ? ['SG', region === 'SG' ? state : region] : [region];
  const week = weekOf(anchor, weekStart);
  const monthTitle = format(anchor, { month: 'long', year: 'numeric' });
  const title =
    view === 'year'
      ? anchor.slice(0, 4)
      : view === 'month'
        ? monthTitle
        : format(week, { month: 'short', day: 'numeric' }) +
          ' – ' +
          format(addDays(week, 6), { day: 'numeric', month: 'short', year: 'numeric' });
  useEffect(() => {
    const timer = window.setInterval(() => setToday(regionalToday()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.appName;
  }, [locale, t.appName]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  }, [dark]);
  function select(date: string) {
    if (!bounded(date)) return;
    setPreferences((p) => ({ ...p, selectedDate: date }));
    browse(null);
    if (layout !== 'focus') hide(false);
  }
  function pick(date: string) {
    select(date);
    if (!tearOff) setView('month');
    open(null);
    scrollToTop();
  }
  function step(n: number) {
    const next = view === 'week' ? addDays(anchor, n * 7) : addMonths(anchor, n * (view === 'year' ? 12 : 1));
    return view === 'week' &&
      weekOf(next, weekStart) <= '2100-12-31' &&
      addDays(weekOf(next, weekStart), 6) >= '1900-01-01' &&
      !bounded(next)
      ? n < 0
        ? '1900-01-01'
        : '2100-12-31'
      : next;
  }
  function move(n: number) {
    const next = step(n);
    if (bounded(next)) browse(next);
  }
  function setRegion(id: string) {
    if (id !== 'SG') setState(id);
    setPreferences((p) => ({ ...p, region: id }));
  }
  const stateOptions = regions.slice(1).map((r) => (
    <option key={r.id} value={r.id}>
      {regionName(r.id, locale)}
    </option>
  ));
  const regionControl = (
    <label className="region-label" title={regionName(region, locale, true)}>
      <span aria-hidden="true">{region === 'SG' ? '🇸🇬' : '🇲🇾'}</span>
      <select value={region} aria-label={t.region} onChange={(e) => setRegion(e.target.value)}>
        <option value="SG">{w.singapore}</option>
        <optgroup label={w.malaysia}>{stateOptions}</optgroup>
      </select>
      <Icon name="down" />
    </label>
  );
  const comparison = (
    <div className="comparison">
      <label>
        <input
          type="checkbox"
          checked={compare}
          disabled={layout === 'comparison'}
          onChange={(e) => setCompare(e.target.checked)}
        />
        {w.compare}
      </label>
      {compare && region === 'SG' && (
        <select aria-label={w.malaysia} value={state} onChange={(e) => setState(e.target.value)}>
          {stateOptions}
        </select>
      )}
    </div>
  );
  const layerNames = { lunar: t.chinese, holidays: t.publicHoliday, festivals: w.festivals, sky: w.sky };
  const filters = (
    <div className="filters">
      {layerIds.map((key) => (
        <label key={key} className={key}>
          <input
            type="checkbox"
            checked={layers[key]}
            onChange={() => setLayers({ ...layers, [key]: !layers[key] })}
          />
          {layerNames[key]}
        </label>
      ))}
    </div>
  );
  const navLabels = {
    calendar: w.calendar,
    holidays: w.holidays,
    planner: w.planner,
    sky: BaziEntry ? w.almanacMenu : w.almanac,
    settings: t.settings,
  };
  const titles = { ...navLabels, sky: w.sky, details: w.more, layers: w.layers, layout: w.layout };
  const viewNames = { month: t.month, week: w.week, year: t.year };
  const views = (Object.keys(viewNames) as View[]).filter((v) => layouts[layout].views.includes(v));
  const directions = {
    month: [t.previous, t.next],
    week: [w.previousWeek, w.nextWeek],
    year: [w.previousYear, w.nextYear],
  }[view];
  const names = categoryNames(locale);
  const context = scope.map((id) => regionName(id, locale, !compare)).join(' / ');
  const plannerProps = { locale, today, regions: scope, pack: holidays, pick };
  const highlights = scope.flatMap((id) =>
    [
      ...holidayQuery(selectedDate, id, holidays).records,
      ...holidayQuery(selectedDate, id, holidays, 'cultural-observance').records,
    ].map((event) => ({ id, event })),
  );
  // The phone summary may share a title; full details always keep each jurisdiction and source.
  const [first, second] = highlights;
  const shared =
    compare &&
    highlights.length === 2 &&
    first &&
    second &&
    first.id !== second.id &&
    first.event.eventId === second.event.eventId &&
    first.event.kind === second.event.kind &&
    first.event.status === second.event.status &&
    first.event.entitlement === second.event.entitlement &&
    first.event.nameKey === second.event.nameKey;
  const dateHead = (sheet: boolean) => (
    <div className="date-head" aria-live="polite">
      <h2>{format(selectedDate, { month: 'long', day: 'numeric', year: 'numeric' })}</h2>
      <p className="day-context">
        {format(selectedDate, { weekday: 'long' })} · {context}
      </p>
      {lunar.status === 'available' ? (
        <>
          <p className="lunar-line">
            {t.chinese} · <strong className="lunar-detail">{lunarDate(lunar.record, locale)}</strong>
          </p>
          <small>{yearSymbol(lunar.record, locale)}</small>
        </>
      ) : (
        <p>{t.unavailable}</p>
      )}
      {!sheet &&
        (shared ? highlights.slice(0, 1) : highlights).map(({ id, event }) => (
          <strong className="mobile highlight" key={event.id}>
            {compare && !shared ? regionName(id, locale) + ' · ' : ''}
            {eventCategory(event, locale)} · {eventName(event.nameKey, locale)}
            {event.entitlement && ' · ' + entitlementName(event.entitlement, locale)}
            {event.status !== 'verified' &&
              ' · ' + (event.status === 'disputed' ? t.disputed : t.provisional)}
          </strong>
        ))}
      {!sheet && (
        <button className="expand plain" aria-label={w.more} title={w.more} onClick={() => open('details')}>
          <Icon name="right" />
        </button>
      )}
    </div>
  );
  const partialCulture = compare
    ? scope.filter(
        (id) => holidayQuery(selectedDate, id, holidays, 'cultural-observance').coverage !== 'verified',
      )
    : [];
  const schoolDay = scope.map((id) => (
    <SchoolDay key={id} pack={school} region={id} locale={locale} date={selectedDate} folded={tearOff} />
  ));
  const events = (
    <>
      {scope.map((id) => (
        <RegionalDetails
          key={id}
          comparison={compare}
          date={selectedDate}
          region={id}
          locale={locale}
          pack={holidays}
        />
      ))}
      {!tearOff && schoolDay}
      {partialCulture.length > 0 && (
        <p className="small culture-note">
          {partialCulture.length < scope.length &&
            partialCulture.map((id) => regionName(id, locale)).join(' / ') + ' · '}
          {t.culturalIncomplete}
        </p>
      )}
    </>
  );
  const sources = (
    <details className="sources">
      <summary>{t.source}</summary>
      <ChineseSource pack={pack} locale={locale} />
      {scope.map((id) => (
        <RegionalSources key={id} date={selectedDate} region={id} locale={locale} pack={holidays} />
      ))}
      <CalendarSources {...{ locale, showHijri, showSaka }} />
      {tearOff && showTongSheng && <TongShengMethod locale={locale} />}
    </details>
  );
  const details = (
    <>
      {events}
      <OtherCalendars date={selectedDate} {...{ locale, showHijri, showSaka }} />
      <AstronomyDetails date={selectedDate} locale={locale} astro={sky} />
      {sources}
    </>
  );
  const nextHoliday = scope
    .flatMap((id) => schedule(holidays, id))
    .filter((event) => event.date > selectedDate)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const sizeControl = (
    <label className="calendar-size">
      <span>{w.calendarSize}</span>
      <select
        value={calendarSize}
        onChange={(e) => setPreferences((p) => ({ ...p, calendarSize: e.target.value as 'fit' | 'scroll' }))}
      >
        <option value="fit">{w.fitScreen}</option>
        <option value="scroll">{w.scrollCalendar}</option>
      </select>
    </label>
  );
  const coverage = scope.filter((id) => holidayQuery(anchor, id, holidays).coverage !== 'verified');
  // The Planner layout lists every holiday on the page already; the tear-off prints its own next holiday.
  const upcoming = layout !== 'planner' && <Upcoming {...plannerProps} open={() => open('holidays')} />;
  const reading = panel === 'sky' && ChartEntry && (
    <ChartLanguage.Provider value={language.value}>
      <ChartEntry locale={locale} dark={dark} today={today} pwa={pwa} autoOpen={destination === 'charts'} />
    </ChartLanguage.Provider>
  );
  // Wait for stored preferences so the first paint is not the default language, theme and layout.
  if (!data.loaded || !language.loaded)
    return <main id="calendar-main">{launch ?? <CalendarProgress label={t.loading} />}</main>;
  return (
    <>
      <div
        inert={pwa.status === 'updating'}
        data-layout={layout}
        data-density={density}
        data-calendar-size={calendarSize}
        data-tear-off={tearOff || undefined}
        className={'workspace' + (rail ? ' compact' : '') + (hidden ? ' wide' : '')}
      >
        <a className="skip-link" href="#calendar-main">
          {t.skip}
        </a>
        <header className="sidebar">
          <div className="brand">
            <Logo />
            <strong>{t.appName}</strong>
          </div>
          <button
            className="collapse plain"
            aria-label={rail ? w.expandNav : w.collapseNav}
            title={rail ? w.expandNav : w.collapseNav}
            aria-expanded={!rail}
            onClick={() => setRail(!rail)}
          >
            <Icon name={rail ? 'menu' : 'left'} />
          </button>
          {regionControl}
          <nav aria-label={w.menu}>
            {(Object.keys(navLabels) as (keyof typeof navLabels)[]).map((key) => (
              <button
                key={key}
                className={'nav-' + key}
                title={titles[key]}
                aria-label={key === 'sky' ? undefined : titles[key]}
                aria-current={key === (panel ?? 'calendar') ? 'page' : undefined}
                onClick={() => {
                  if (key === 'calendar') {
                    if (!tearOff) setView('month');
                    browse(null);
                    scrollToTop();
                  } else if (key === 'planner' && layout === 'planner') {
                    // The Planner layout already shows the planner on the page.
                    document.querySelector('.planner-pane')?.scrollIntoView();
                  } else open(key);
                }}
              >
                <Icon name={key} />
                <span>
                  {key === 'sky' ? (
                    <>
                      <span className="desktop">{w.sky}</span>
                      <span className={BaziEntry ? 'mobile bazi-menu' : 'mobile'}>{navLabels.sky}</span>
                    </>
                  ) : (
                    navLabels[key]
                  )}
                </span>
              </button>
            ))}
          </nav>
          <div className="layer-group">
            <h3 className="eyebrow">{w.layers}</h3>
            {filters}
            {comparison}
          </div>
          <div className="utilities">
            <label className="language-label" title={t.language}>
              <Icon name="globe" />
              <span>{locale === 'zh-Hans' ? '中文' : locale.toUpperCase()}</span>
              <select
                value={locale}
                aria-label={t.language}
                onChange={(e) => setPreferences((p) => ({ ...p, locale: e.target.value as Locale }))}
              >
                {locales.map((code) => (
                  <option key={code} value={code}>
                    {{ en: 'English', 'zh-Hans': '简体中文', ms: 'Bahasa Melayu', ta: 'தமிழ்' }[code]}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="plain"
              aria-label={w.theme}
              title={w.theme}
              aria-pressed={dark}
              onClick={() => setPreferences((p) => ({ ...p, dark: !dark }))}
            >
              <Icon name={dark ? 'sun' : 'sky'} />
            </button>
          </div>
        </header>
        <main id="calendar-main" tabIndex={-1}>
          {!__MOBILE_CHARTS__ && canUpdate && !pwa.deferred && (
            <section className="notice update-banner" data-status={pwa.status} aria-label={t.newVersion}>
              <p role="status">{pwa.status === 'blocked' ? t.updateBlocked : t.newVersion}</p>
              <button onClick={() => void pwa.update()}>
                {pwa.status === 'blocked' ? t.retryUpdate : t.update}
              </button>
              <button onClick={pwa.defer}>{t.later}</button>
            </section>
          )}
          {!__MOBILE_CHARTS__ && pwa.status === 'failed' && (
            <p className="notice" role="alert">
              {t.updateFailed}
            </p>
          )}
          {!data.online && (
            <p className="notice" role="status">
              {t.offline}
            </p>
          )}
          {!data.ready && <CalendarProgress label={t.loading} />}
          {data.ready && !pack && (
            <p className="notice" role="status">
              {t.missing}
            </p>
          )}
          {!data.persistent && (
            <p className="notice" role="status">
              {t.session}
            </p>
          )}
          {data.refreshFailed && (
            <p className="notice" role="alert">
              {data.invalidData ? t.invalidData : t.refreshFailed}
            </p>
          )}
          {stale && <p className="notice">{t.stale}</p>}
          <div className="toolbar">
            {!tearOff && (
              <>
                <h1 aria-live="polite" className={framed ? 'framed' : undefined}>
                  {title}
                </h1>
                <div className="arrows">
                  {[-1, 1].map((n) => (
                    <button
                      className="plain"
                      key={n}
                      aria-label={directions[n < 0 ? 0 : 1]}
                      title={directions[n < 0 ? 0 : 1]}
                      disabled={!bounded(step(n))}
                      onClick={() => move(n)}
                    >
                      <Icon name={n < 0 ? 'left' : 'right'} />
                    </button>
                  ))}
                </div>
                <button className="today-button" onClick={() => select(today)}>
                  {t.today}
                </button>
                {views.length > 1 && (
                  <>
                    <div className="views">
                      {views.map((v) => (
                        <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>
                          {viewNames[v]}
                        </button>
                      ))}
                    </div>
                    <select
                      className="view-select"
                      aria-label={w.view}
                      value={view}
                      onChange={(e) => setView(e.target.value as View)}
                    >
                      {views.map((v) => (
                        <option key={v} value={v}>
                          {viewNames[v]}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </>
            )}
            {tearOff && (
              <>
                <div className="tear-month">
                  <button
                    className="plain"
                    aria-label={t.previous}
                    disabled={!bounded(addMonths(selectedDate, -1))}
                    onClick={() => select(addMonths(selectedDate, -1))}
                  >
                    <Icon name="left" />
                  </button>
                  <button
                    className="plain"
                    title={t.jump}
                    onClick={() => {
                      // The native picker needs browser support; Settings always has the same field.
                      try {
                        datePicker.current!.showPicker();
                      } catch {
                        open('settings');
                      }
                    }}
                  >
                    {format(selectedDate, { month: 'short', year: 'numeric' })}
                  </button>
                  <input
                    ref={datePicker}
                    type="date"
                    aria-hidden="true"
                    tabIndex={-1}
                    min="1900-01-01"
                    max="2100-12-31"
                    value={selectedDate}
                    onChange={(e) => e.target.value && select(e.target.value)}
                  />
                  <button
                    className="plain"
                    aria-label={t.next}
                    disabled={!bounded(addMonths(selectedDate, 1))}
                    onClick={() => select(addMonths(selectedDate, 1))}
                  >
                    <Icon name="right" />
                  </button>
                </div>
                <button className="today-button" onClick={() => select(today)}>
                  {t.today}
                </button>
              </>
            )}
            <button
              className="tool plain"
              aria-label={w.layout}
              title={w.layout}
              onClick={() => open('layout')}
            >
              <Icon name="layout" />
              <span className="tool-label">{w.layout}</span>
            </button>
            <button
              className="tool layer-button plain"
              aria-label={w.layers}
              title={w.layers}
              onClick={() => open('layers')}
            >
              <Icon name="layers" />
              <span className="tool-label">{w.layersShort}</span>
            </button>
            {!tearOff && (
              <button
                className="panel-toggle plain"
                aria-label={hidden ? w.showDay : w.hideDay}
                title={hidden ? w.showDay : w.hideDay}
                aria-expanded={!hidden}
                onClick={() => hide(!hidden)}
              >
                <Icon name="panel" />
              </button>
            )}
          </div>
          {!tearOff && (compare || rail) && (
            <p className={`comparison-label${compare ? '' : ' rail-context'}`}>{context}</p>
          )}
          {tearOff ? (
            <TearOff
              date={selectedDate}
              lunar={lunar.status === 'available' ? lunar.record : null}
              lunarDays={lunar.status === 'available' ? lunarMonthLength(lunar.record, pack) : null}
              {...{ today, locale, region, context, select, sky, almanac, nextHoliday }}
              sources={
                <>
                  {schoolDay}
                  {sources}
                </>
              }
              {...{ showTongSheng, showHijri, showSaka }}
            >
              {events}
            </TearOff>
          ) : (
            (() => {
              const gridFor = (regions: string[], label = title) => (
                <CalendarGrid
                  {...{
                    preferences,
                    pack,
                    holidays,
                    sky,
                    layers,
                    regions,
                    today,
                    hijri:
                      showHijri &&
                      (layout === 'cultural' || (layout === 'heritage' && heritageStyle === 'kalendar-kuda')),
                    saka: showSaka && layout === 'cultural',
                    view,
                    anchor,
                    title: label,
                    select,
                    browse,
                    move,
                  }}
                  openMonth={(date) => {
                    browse(date);
                    setView('month');
                  }}
                />
              );
              const grid = gridFor(scope);
              // Comparison shows one month grid per jurisdiction; Week keeps the single merged grid.
              if (layout === 'comparison' && view === 'month')
                return (
                  <div className="compare-grids">
                    <div className="compare-cols">
                      {scope.map((id) => (
                        <section key={id} aria-label={regionName(id, locale)}>
                          <h2 className="compare-region">{regionName(id, locale)}</h2>
                          {gridFor([id], title + ' · ' + regionName(id, locale))}
                        </section>
                      ))}
                    </div>
                  </div>
                );
              return framed && heritageStyle !== 'red-tear-off' ? (
                <HeritageFrame {...{ view, anchor, locale, pack, context, showHijri }} style={heritageStyle}>
                  {grid}
                </HeritageFrame>
              ) : (
                grid
              );
            })()
          )}
          {!tearOff && (
            <>
              <div className="legend">
                {(Object.keys(names) as (keyof typeof names)[]).map(
                  (key) =>
                    (key === 'phase' || key === 'term' ? layers.sky && view !== 'year' : layers[key]) && (
                      <span key={key} className={key}>
                        <i />
                        {names[key]}
                      </span>
                    ),
                )}
              </div>
              <p id="keyboard-help" className="sr-only">
                {t.help}
              </p>
              {data.ready && coverage.length > 0 && (
                <div
                  className={
                    hidden || anchor.slice(0, 4) !== selectedDate.slice(0, 4) ? 'coverage' : 'coverage mobile'
                  }
                >
                  {coverage.map((id) => (
                    <small key={id}>
                      {regionName(id, locale)} · {anchor.slice(0, 4)} ·{' '}
                      {holidayQuery(anchor, id, holidays).coverage === 'unknown' ? w.unknown : w.partial}
                    </small>
                  ))}
                </div>
              )}
              <aside className="day-detail" aria-label={t.details}>
                {dateHead(false)}
                {panel !== 'details' && details}
                {!hidden && upcoming}
              </aside>
              {hidden && upcoming}
            </>
          )}
          {layout === 'planner' && (
            <section className="planner-pane" aria-label={titles.planner}>
              <Planner {...plannerProps} planning />
            </section>
          )}
          <footer>
            <span>{data.ready && pack ? (data.persistent ? t.cached : t.session) : t.missing}</span>
            <button
              className="plain"
              disabled={data.busy || !data.online}
              onClick={() => void data.refresh()}
            >
              {data.busy ? t.refreshing : t.refresh}
            </button>
            <button
              className="plain"
              disabled={pwa.status === 'checking' || pwa.status === 'updating'}
              onClick={() => void pwa.check()}
            >
              {pwa.status === 'checking' ? t.updateChecking : t.checkUpdate}
            </button>
            {/* Its own button: a check must never turn into an update under the pointer. */}
            {pwa.status === 'blocked' && (
              <p className="notice" id="update-blocked">
                {t.updateBlocked}
              </p>
            )}
            {canUpdate && (
              <button
                className="plain"
                aria-describedby={pwa.status === 'blocked' ? 'update-blocked' : undefined}
                onClick={() => void pwa.update()}
              >
                {pwa.status === 'blocked' ? t.retryUpdate : t.update}
              </button>
            )}
            {__MOBILE_CHARTS__ && pwa.status === 'failed' && <p role="status">{t.updateFailed}</p>}
            {pwa.status === 'current' && <p role="status">{t.noUpdate}</p>}
            {pwa.status === 'unsupported' && <p role="status">{t.notSupported}</p>}
            <small className="version" data-build={pwa.build}>
              {pwa.build}
            </small>
          </footer>
        </main>
        {panel && (
          <Modal title={titles[panel]} label={t.close} close={() => open(null)} loading={launch}>
            {panel === 'details' && (
              <>
                {dateHead(true)}
                {details}
              </>
            )}
            {panel === 'layout' && (
              <>
                {sizeControl}
                <LayoutSwitcher
                  {...{ locale, layout, heritageStyle }}
                  onLayout={(id) => {
                    if (id === 'heritage' && heritageStyle === 'red-tear-off') browse(null);
                    setPreferences((p) => ({ ...p, layout: id }));
                    setRail(null);
                    hide(null);
                  }}
                  onStyle={(id) => {
                    if (id === 'red-tear-off') browse(null);
                    setPreferences((p) => ({ ...p, heritageStyle: id }));
                  }}
                />
              </>
            )}
            {panel === 'layers' && (
              <>
                {filters}
                {comparison}
              </>
            )}
            {(panel === 'holidays' || panel === 'planner') && (
              <>
                {regionControl}
                {comparison}
                {layout !== 'planner' && (
                  <button
                    className="switch"
                    onClick={(e) => {
                      e.currentTarget.closest('dialog')?.scrollTo(0, 0);
                      open(panel === 'planner' ? 'holidays' : 'planner');
                    }}
                  >
                    {panel === 'planner' ? w.upcoming : w.planner}
                    <Icon name="right" />
                  </button>
                )}
                {panel === 'holidays' &&
                  scope.map((id) => (
                    <SchoolList key={id} pack={school} region={id} locale={locale} today={today} />
                  ))}
                <Planner {...plannerProps} planning={panel === 'planner'} />
              </>
            )}
            {launch ? reading : <Suspense fallback={null}>{reading}</Suspense>}
            {panel === 'sky' && BaziEntry && (
              <Suspense fallback={null}>
                <BaziEntry locale={locale} dark={dark} />
              </Suspense>
            )}
            {panel === 'sky' && <SkyPanel {...{ sky, month, monthTitle, locale, pick }} />}
            {panel === 'settings' && (
              <SettingsPanel
                {...{ preferences, setPreferences }}
                jump={(date) => {
                  select(date);
                  if (!tearOff) setView('month');
                }}
              >
                {filters}
                {comparison}
              </SettingsPanel>
            )}
          </Modal>
        )}
      </div>
      {pwa.status === 'updating' && (
        <div className="update-overlay" role="alert" aria-busy="true">
          <p>{t.updating}</p>
        </div>
      )}
    </>
  );
}

function CalendarProgress({ label }: { label: string }) {
  return (
    <p role="status">
      <progress aria-label={label} /> {label}
    </p>
  );
}
