import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { addDays, addMonths, civilInstant, civilParts, regionalToday } from './domain/civil-date';
import { chineseLookup } from './domain/chinese-calendar';
import { holidayQuery } from './domain/holidays';
import { regions } from './domain/regions';
import { catalogs } from './messages/catalogs';
import {
  categoryNames,
  eventCategory,
  formatter,
  lunarDate,
  regionName,
  yearSymbol,
} from './messages/presentation';
import { words } from './messages/workspace';
import { locales, type Density, type Locale } from './data/repository';
import { allLayers, defaultHeritageStyle, effectiveLayout, layerIds, layouts, resolveView } from './layouts';
import { HeritageFrame } from './Heritage';
import { LayoutSwitcher } from './LayoutSwitcher';
import { useCalendar } from './data/use-calendar';
import { usePwa } from './pwa/use-pwa';
import { useAstro } from './wasm/use-astro';
import { eventName } from './messages/events';
import { CalendarSources, RegionalDetails, RegionalSources, OtherCalendars } from './RegionalDetails';
import { AstronomyDetails } from './AstronomyDetails';
import { CalendarGrid, bounded, skyMarkers, weekOf, type View, type Layers } from './CalendarGrid';
import { Planner, Upcoming } from './Planner';
import { Icon, Logo } from './Icons';

const narrowDesktop = window.matchMedia?.('(min-width:961px) and (max-width:1359px)');
// Used until the user picks a theme; the stored choice then wins.
const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
function watchLayout(change: () => void) {
  narrowDesktop?.addEventListener('change', change);
  return () => narrowDesktop?.removeEventListener('change', change);
}

type Panel = 'settings' | 'holidays' | 'planner' | 'sky' | 'details' | 'layers' | 'layout';
function Modal({
  title,
  close,
  label,
  children,
}: {
  title: string;
  close: () => void;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!,
      opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="dialog-heading" onCancel={close}>
      <div className="dialog-heading">
        <h2 id="dialog-heading">{title}</h2>
        <button aria-label={label} title={label} className="plain" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="dialog-body">{children}</div>
    </dialog>
  );
}
export function App() {
  const data = useCalendar(),
    pwa = usePwa(data.flushPreferences);
  const { preferences, pack, holidays, setPreferences } = data;
  const {
    locale,
    selectedDate,
    region,
    weekStart,
    dark = systemDark,
    heritageStyle = defaultHeritageStyle,
    density = 'comfortable',
    view: requestedView = 'month',
    layers = allLayers,
    compare: compareChoice = false,
  } = preferences;
  const layout = effectiveLayout(preferences.layout);
  const t = catalogs[locale],
    w = words(locale),
    format = formatter(locale);
  const [now, setNow] = useState(() => Date.now());
  const setView = (next: View) => setPreferences((p) => ({ ...p, view: next }));
  const view = resolveView(layout, requestedView);
  const [browsing, browse] = useState<string | null>(null);
  const [panel, open] = useState<Panel | null>(null);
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
  const [dateError, setDateError] = useState(false);
  const today = regionalToday(() => new Date(now));
  const anchor = browsing ?? selectedDate;
  const month = anchor.slice(0, 7);
  const sky = useAstro(month, weekStart, selectedDate);
  const lunar = chineseLookup(selectedDate, pack);
  const stale = [pack, holidays].some((p) => p && now - civilInstant(p.verifiedAt).getTime() > 90 * 86400000);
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
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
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
    setView('month');
    open(null);
    window.scrollTo(0, 0);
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
    sky: w.almanac,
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
  const details = (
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
      {partialCulture.length > 0 && (
        <p className="small culture-note">
          {partialCulture.length < scope.length &&
            partialCulture.map((id) => regionName(id, locale)).join(' / ') + ' · '}
          {t.culturalIncomplete}
        </p>
      )}
      <OtherCalendars date={selectedDate} locale={locale} />
      <AstronomyDetails date={selectedDate} locale={locale} astro={sky} />
      <details className="sources">
        <summary>{t.source}</summary>
        <section>
          <h3>{t.sourceName}</h3>
          <p>{pack ? `${pack.start} – ${pack.end}` : t.range}</p>
          {pack && (
            <>
              <p className="version">
                {t.version}: {pack.version}
              </p>
              <details>
                <summary>
                  {t.verified}: {pack.verifiedAt}
                </summary>
                <p>{t.notHoliday}</p>
                {pack.sources.map((source) => (
                  <p key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {source.year} · {t.chinese} (CSV)
                    </a>
                  </p>
                ))}
                <p lang="en">{pack.sources[0]?.attribution}</p>
                <a href="https://data.gov.hk/en/terms-and-conditions" target="_blank" rel="noreferrer">
                  {t.sourceTerms}
                </a>
              </details>
            </>
          )}
        </section>
        {scope.map((id) => (
          <RegionalSources key={id} date={selectedDate} region={id} locale={locale} pack={holidays} />
        ))}
        <CalendarSources locale={locale} />
      </details>
    </>
  );
  const coverage = scope.filter((id) => holidayQuery(anchor, id, holidays).coverage !== 'verified');
  // Wait for stored preferences so the first paint is not the default language, theme and layout.
  if (!data.loaded)
    return (
      <main id="calendar-main">
        <p role="status">{t.loading}</p>
      </main>
    );
  return (
    <>
      <div
        inert={pwa.status === 'updating'}
        data-layout={layout}
        data-density={density}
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
                    setView('month');
                    browse(null);
                    window.scrollTo(0, 0);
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
                      <span className="mobile">{w.almanac}</span>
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
          {pwa.status === 'available' && !pwa.deferred && (
            <section className="notice update-banner" aria-label={t.newVersion}>
              <p>{t.newVersion}</p>
              <button onClick={() => void pwa.update()}>{t.update}</button>
              <button onClick={pwa.defer}>{t.later}</button>
            </section>
          )}
          {pwa.status === 'failed' && (
            <p className="notice" role="alert">
              {t.updateFailed}
            </p>
          )}
          {!data.online && (
            <p className="notice" role="status">
              {t.offline}
            </p>
          )}
          {!data.ready && <p role="status">{t.loading}</p>}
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
            <h1 aria-live="polite">{title}</h1>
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
            <button className="plain" aria-label={w.layout} title={w.layout} onClick={() => open('layout')}>
              <Icon name="layout" />
            </button>
            <button
              className="layer-button plain"
              aria-label={w.layers}
              title={w.layers}
              onClick={() => open('layers')}
            >
              <Icon name="layers" />
            </button>
            <button
              className="panel-toggle plain"
              aria-label={hidden ? w.showDay : w.hideDay}
              title={hidden ? w.showDay : w.hideDay}
              aria-expanded={!hidden}
              onClick={() => hide(!hidden)}
            >
              <Icon name="panel" />
            </button>
          </div>
          {(compare || rail) && (
            <p className={`comparison-label${compare ? '' : ' rail-context'}`}>{context}</p>
          )}
          {(() => {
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
                  hijri: layout === 'cultural' || (layout === 'heritage' && heritageStyle === 'kalendar-kuda'),
                  saka: layout === 'cultural',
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
            return layout === 'heritage' ? (
              <HeritageFrame {...{ view, anchor, locale, pack, context }} style={heritageStyle}>
                {grid}
              </HeritageFrame>
            ) : (
              grid
            );
          })()}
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
          </aside>
          {layout === 'planner' ? (
            <section className="planner-pane" aria-label={titles.planner}>
              <Planner {...plannerProps} planning />
            </section>
          ) : (
            <Upcoming {...plannerProps} open={() => open('holidays')} />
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
              onClick={() => void (pwa.status === 'available' ? pwa.update() : pwa.check())}
            >
              {pwa.status === 'available'
                ? t.update
                : pwa.status === 'checking'
                  ? t.updateChecking
                  : t.checkUpdate}
            </button>
            {pwa.status === 'current' && <p role="status">{t.noUpdate}</p>}
            {pwa.status === 'unsupported' && <p role="status">{t.notSupported}</p>}
            <small className="version" data-build={pwa.build}>
              {pwa.build}
            </small>
          </footer>
        </main>
        {panel && (
          <Modal title={titles[panel]} label={t.close} close={() => open(null)}>
            {panel === 'details' && (
              <>
                {dateHead(true)}
                {details}
              </>
            )}
            {panel === 'layout' && (
              <LayoutSwitcher
                {...{ locale, layout, heritageStyle }}
                onLayout={(id) => {
                  setPreferences((p) => ({ ...p, layout: id }));
                  setRail(null);
                  hide(null);
                }}
                onStyle={(id) => setPreferences((p) => ({ ...p, heritageStyle: id }))}
              />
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
                {layout !== 'planner' && (<button
                  className="switch"
                  onClick={(e) => {
                    e.currentTarget.closest('dialog')?.scrollTo(0, 0);
                    open(panel === 'planner' ? 'holidays' : 'planner');
                  }}
                >
                  {panel === 'planner' ? w.upcoming : w.planner}
                  <Icon name="right" />
                </button>)}
                <Planner {...plannerProps} planning={panel === 'planner'} />
              </>
            )}
            {panel === 'sky' && (
              <>
                <h3>{monthTitle}</h3>
                <p>{t.astronomyNote}</p>
                {sky.status !== 'ready' ? (
                  <p>{sky.status === 'loading' ? t.astroLoading : t.astroUnavailable}</p>
                ) : (
                  Array.from(sky.days.keys())
                    .filter((d) => d.startsWith(month))
                    .map((d) => {
                      const labels = skyMarkers(sky, d, locale).map((item) => item.label);
                      return (
                        labels.length > 0 && (
                          <button key={d} className="plan" onClick={() => pick(d)}>
                            <strong>{format(d, { weekday: 'short', day: 'numeric', month: 'short' })}</strong>
                            {labels.join(' · ')}
                          </button>
                        )
                      );
                    })
                )}
                <p>±1 · {t.astroUncertain}</p>
              </>
            )}
            {panel === 'settings' && (
              <>
                <label>
                  {t.weekStart}
                  <select
                    value={weekStart}
                    onChange={(e) =>
                      setPreferences((p) => ({ ...p, weekStart: Number(e.target.value) as 0 | 1 }))
                    }
                  >
                    <option value="1">{t.monday}</option>
                    <option value="0">{t.sunday}</option>
                  </select>
                </label>
                <label>
                  {w.density}
                  <select
                    value={density}
                    onChange={(e) => setPreferences((p) => ({ ...p, density: e.target.value as Density }))}
                  >
                    <option value="comfortable">{w.densityComfortable}</option>
                    <option value="dense">{w.densityDense}</option>
                  </select>
                </label>
                <label>
                  {t.jump}
                  <input
                    type="date"
                    min="1900-01-01"
                    max="2100-12-31"
                    value={selectedDate}
                    onChange={(e) => {
                      const date = e.target.value;
                      const valid = Boolean(civilParts(date)) && bounded(date);
                      setDateError(!valid);
                      if (valid) {
                        select(date);
                        setView('month');
                      }
                    }}
                    aria-invalid={dateError}
                  />
                </label>
                {dateError && <p role="alert">{t.dateInvalid}</p>}
                {filters}
                {comparison}
                <h3>{t.about}</h3>
                <p>{t.license}</p>
                <p>{t.translation}</p>
                <p>{t.install}</p>
                <p>{t.help}</p>
                <p>{t.allData}</p>
              </>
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
