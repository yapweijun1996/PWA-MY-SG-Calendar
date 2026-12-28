import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { locales, type Locale } from '../data/repository';
import type { PwaState } from '../pwa/use-pwa';
import { Icon } from '../Icons';
import { words } from '../messages/workspace';
import { formatter } from '../messages/presentation';
import { catalogs } from '../messages/catalogs';
import { useChartAppearance, useChartLanguage } from '../chart-language';
import { ChartAppearanceMenu } from './ChartAppearanceMenu';
import { BaziDepth } from './BaziDepth';
import { ChartReport } from './ChartReport';
import { Timeline } from './Timeline';
import type { CalendarKind, ReviewedBirth } from './birthCalendar';
import { Dayun } from './Dayun';
import { BaziReading } from './BaziReading';
import { Bazi } from './Bazi';
import { Ziwei } from './Ziwei';
import { calculate } from './adapter';
import type { Method, BaziResult, ZiweiResult } from './protocol';
import { examples } from './examples.js';
import { labels } from './labels';
import type { PrivateBazi } from './privateAdapter';
import type { RecordInput } from './privateInput';
import { blankPair, confirmDraftLoad, leavePair, type BirthDraft } from './readingSession';
import { tr } from './common';
import { ChartJump } from './ChartJump';
import './charts.css';
import './ink.css';

const languages = { 'zh-Hans': '简体中文', en: 'English', ms: 'Bahasa Melayu', ta: 'தமிழ்' };
const zones: Record<string, string> = { SG: 'Asia/Singapore', MY: 'Asia/Kuala_Lumpur', EAST: 'Asia/Kuching' };
type Props = {
  today: string;
  locale: Locale;
  dark: boolean;
  pwa?: PwaState | undefined;
  tools?: typeof import('./PrivateEntry').tools | undefined;
};
function toMinute(clock: string | null) {
  return clock === null ? null : Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
}
const methods = ['bazi', 'ziwei'] as const;

export default function ChartEntry({
  today,
  locale,
  dark,
  tools,
  pwa,
  autoOpen,
}: Props & { autoOpen: boolean }) {
  const [session, show] = useState<Locale | null>(autoOpen ? 'zh-Hans' : null);
  const opener = useRef<HTMLButtonElement>(null);
  const l = labels(locale);
  useEffect(() => {
    if (['#charts', '#pair', '#home'].includes(location.hash))
      history.replaceState(history.state, '', location.pathname + location.search);
    const clear = () => show(null);
    window.addEventListener('pagehide', clear);
    return () => window.removeEventListener('pagehide', clear);
  }, []);
  return (
    <>
      <button
        className="pc-entry"
        disabled={!!tools?.Update && pwa?.status === 'updating'}
        ref={opener}
        onClick={() => show(locale)}
        aria-haspopup="dialog"
      >
        <Icon name="sky" />
        {l.title} · {tools?.labels(locale).stamp ?? l.example}
        <Icon name="right" />
      </button>
      {session &&
        createPortal(
          <Session
            locale={session}
            today={today}
            tools={tools}
            pwa={pwa}
            dark={dark}
            close={() => {
              show(null);
              requestAnimationFrame(() => opener.current?.focus());
            }}
          />,
          document.body,
        )}
    </>
  );
}

function Seal({ text }: { text: string }) {
  return <span className="pc-stamp">{text}</span>;
}

function Session({
  today,
  locale: initial,
  dark: initialDark,
  tools,
  pwa,
  close,
}: Props & { close: () => void }) {
  const { locale, setLocale, notice: languageNotice } = useChartLanguage(initial);
  const { appearance, setAppearance, notice: appearanceNotice } = useChartAppearance(initialDark, locale);
  const { dark } = appearance;
  const [home, setHome] = useState(
    !!tools && (location.hash === '#home' || (import.meta.env.MODE === 'mobile-charts' && !location.hash)),
  );
  const [started, setStarted] = useState(!home);
  const updating = !!tools?.Update && pwa?.status === 'updating';
  const library = useRef<HTMLDivElement>(null);
  const [usedLibrary, setUsedLibrary] = useState(false);
  const [pair, setPair] = useState(!!tools && location.hash === '#pair');
  const [method, switchMethod] = useState<Method>('bazi');
  const [example, setExample] = useState(0);
  const [personal, setPersonal] = useState<ReviewedBirth | null>(null);
  const [editing, setEditing] = useState(!!tools);
  const [draft, setDraft] = useState<BirthDraft | null>(null);
  const [pairInput, setPairInput] = useState(blankPair);
  const privateMode = !!tools && (editing || !!personal);
  const current = pair ? 'pair' : method;
  const tabs = privateMode ? [...methods, 'pair' as const] : methods;
  const strings = tools?.labels(locale);
  const active = privateMode ? strings : null;
  const [selected, select] = useState({ bazi: 2, ziwei: 0 });
  const [rules, setRules] = useState({ bazi: 0, ziwei: 0 });
  const [results, setResults] = useState<Partial<Record<Method, BaziResult | PrivateBazi | ZiweiResult>>>({});
  const [combined, setCombined] = useState(false);
  const [busy, working] = useState(false);
  const [error, fail] = useState('');
  const pending = useRef<AbortController | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const revealResult = useRef(false);
  const picker = useRef<HTMLSelectElement>(null);
  const l = labels(locale);
  const item =
    personal && tools
      ? { date: personal.data.date, clock: tools.clock(personal.data.minute), region: personal.data.region }
      : examples[example]!;
  const stamp = active?.stamp ?? l.example;
  const editLabel = active?.edit ?? l.edit;
  const date = formatter(locale)(item.date, { year: 'numeric', month: 'long', day: 'numeric' });
  const place = personal && tools ? tools.cityName(personal.city, locale) : l.areas[item.region];
  const offsetSeconds = personal?.offsetSeconds ?? 28800;
  const offset = tools?.offsetLabel(offsetSeconds) ?? 'UTC+08:00';
  const result = results[method];
  // The chart and the review step share a heading ref. The result must have
  // committed before placing focus, especially when the device is busy.
  useLayoutEffect(() => {
    if (!revealResult.current || !result) return;
    revealResult.current = false;
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest('.pc-result-head')?.scrollIntoView?.({ block: 'start' });
  }, [result]);
  // Wait for React to commit both charts before moving focus to the combined chapter.
  useLayoutEffect(() => {
    if (!combined || !result) return;
    const section = dialog.current?.querySelector<HTMLElement>('.pc-synthesis');
    if (!section) return;
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start' });
  }, [combined, result]);
  const missingHour = method === 'ziwei' && item.clock === null;
  const isBazi = method === 'bazi';
  const notice = active
    ? missingHour
      ? active.missing
      : item.clock === null
        ? active.partial
        : !isBazi && personal?.data.longitude != null
          ? active.civil
          : ''
    : isBazi
      ? item.clock === null
        ? l.partial
        : example === 5
          ? l.boundary
          : ''
      : missingHour
        ? l.hourNeeded
        : example === 4
          ? l.lunar
          : '';
  const policy = rules[method];
  const policyApplies = personal
    ? !isBazi || item.clock === null || item.clock.startsWith('23:') || personal.data.longitude !== null
    : isBazi
      ? example === 2 || item.clock === null
      : example === 3;
  const title = isBazi ? l.pillars : l.ziwei;
  const issue = error === 'fetch-failed' ? l.fetch : error === 'abi-mismatch' ? l.mismatch : l.failed;
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    node.querySelector('h1')?.focus({ preventScroll: true });
    return () => {
      pending.current?.abort();
      node.close();
    };
  }, []);
  function leave(ended: boolean) {
    if (tools?.Update) {
      const writing = dialog.current?.querySelector('[aria-busy="true"]');
      pwa?.readerSurface?.(ended && !writing && !busy ? 'ended' : 'active');
    }
    close();
  }
  function cancel() {
    pending.current?.abort();
    pending.current = null;
    working(false);
    fail('');
  }
  function edit(next: number) {
    cancel();
    setResults({});
    select({ bazi: 2, ziwei: 0 });
    setRules({ bazi: 0, ziwei: 0 });
    setExample(next);
    requestAnimationFrame(() => {
      picker.current?.focus({ preventScroll: true });
      dialog.current?.scrollTo(0, 0);
    });
  }
  function loadForReview(record: RecordInput) {
    if (!pending.current && confirmDraftLoad(locale, draft, personal, record)) void review(record, 'civil');
  }
  async function review(record: RecordInput, kind: CalendarKind) {
    if (!tools || pending.current) return;
    const request = new AbortController();
    pending.current = request;
    working(true);
    fail('');
    try {
      const next = await tools.resolveBirth(record, kind, request.signal);
      if (request.signal.aborted) return;
      setPersonal(next);
      setDraft(null);
      setEditing(false);
      setResults({});
      select({ bazi: 2, ziwei: 0 });
      setRules({ bazi: 0, ziwei: 0 });
      dialog.current?.scrollTo(0, 0);
      requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    } catch (e) {
      if (!request.signal.aborted) fail(e instanceof Error ? e.message : 'engine-failed');
    } finally {
      if (pending.current === request) {
        pending.current = null;
        working(false);
      }
    }
  }
  function changeMode(local: boolean) {
    if (local === privateMode) return;
    setPair(false);
    setPersonal(null);
    setDraft(null);
    setPairInput(blankPair());
    setEditing(local);
    edit(0);
  }
  function editCurrent() {
    if (personal) setEditing(true);
    edit(example);
  }
  function changeMethod(next: Method | 'pair') {
    if (next === current) return;
    cancel();
    setCombined(false);
    if (pair) setPairInput(leavePair);
    setPair(next === 'pair');
    if (next !== 'pair') switchMethod(next);
    dialog.current?.scrollTo(0, 0);
  }
  function navigate(next?: Method | 'pair') {
    if (!next) document.dispatchEvent(new Event('chart-home'));
    setHome(!next);
    if (next) {
      setStarted(true);
      if (next === 'pair') changeMode(true);
      changeMethod(next);
    }
    requestAnimationFrame(() => {
      dialog.current?.scrollTo(0, 0);
      dialog.current
        ?.querySelector<HTMLElement>(next ? '#tab-' + next : 'h1')
        ?.focus({ preventScroll: true });
    });
  }
  function arrow(event: KeyboardEvent<HTMLButtonElement>) {
    const { key, currentTarget } = event;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    const index = tabs.findIndex((id) => currentTarget.id === 'tab-' + id);
    const step = key === 'ArrowRight' ? 1 : -1;
    const id =
      key === 'Home'
        ? tabs[0]
        : key === 'End'
          ? tabs[tabs.length - 1]
          : tabs[(index + step + tabs.length) % tabs.length];
    document.getElementById('tab-' + id)?.focus();
  }
  async function run(both = false) {
    if (pending.current || missingHour) return;
    const request = new AbortController();
    pending.current = request;
    working(true);
    fail('');
    try {
      const compute = (name: Method) =>
        results[name] ??
        (personal && tools
          ? tools.calculate(
              name,
              name === 'bazi' ? personal.data : { ...personal.data, longitude: null },
              rules[name],
              request.signal,
            )
          : calculate(name, example, rules[name], request.signal));
      const next = both
        ? await Promise.all([compute('bazi'), compute('ziwei')]).then(([bazi, ziwei]) => ({ bazi, ziwei }))
        : { [method]: await compute(method) };
      if (!request.signal.aborted) {
        revealResult.current = !both;
        setCombined(both);
        setResults((old) => ({ ...old, ...next }));
      }
    } catch (e) {
      if (!request.signal.aborted) fail(e instanceof Error ? e.message : 'failed');
      request.abort();
    } finally {
      if (pending.current === request) {
        pending.current = null;
        working(false);
      }
    }
  }
  const ruleControl = policyApplies && (
    <label className="pc-rule">
      {isBazi ? l.rule : l.leap}
      <select
        disabled={busy}
        value={policy}
        onChange={(event) => {
          const next = Number(event.target.value);
          fail('');
          setRules({ ...rules, [method]: next });
          const remaining = { ...results };
          delete remaining[method];
          setResults(remaining);
        }}
      >
        {l.policies[method].map((name, i) => (
          <option key={name} value={i}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
  const view = {
    locale,
    policy,
    selected: selected[method],
    onSelect: (id: number) => select({ ...selected, [method]: id }),
  };
  return (
    <dialog
      ref={dialog}
      lang={locale}
      className="pc"
      data-theme={dark ? 'dark' : 'light'}
      data-palette={appearance.palette}
      data-density={appearance.density}
      aria-label={l.title + ' · ' + stamp}
      onCancel={(e) => {
        // A cancelled file picker bubbles through this dialog and the almanac portal.
        e.stopPropagation();
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        if (!updating) leave(false);
      }}
    >
      <div className="pc-nav" inert={updating}>
        <div className="pc-width">
          <button className="pc-text pc-return" onClick={() => leave(false)}>
            <Icon name="left" />
            <span>{words(locale).almanac}</span>
          </button>
          <h1 tabIndex={-1}>
            {tools && !home ? (
              <button
                type="button"
                className="pc-text pc-home-link"
                disabled={busy}
                onClick={() => navigate()}
              >
                <Icon name="home" />
                <span>{tools.homeLabels(locale).home}</span>
              </button>
            ) : (
              l.title
            )}
          </h1>
          <div className="pc-tools">
            <label className="pc-locale" title={catalogs[locale].language}>
              <Icon name="globe" />
              <span>{languages[locale]}</span>
              <select
                aria-label={catalogs[locale].language}
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
              >
                {locales.map((id) => (
                  <option key={id} lang={id} value={id}>
                    {languages[id]}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="pc-text"
              aria-label={dark ? l.light : l.dark}
              onClick={() => setAppearance({ ...appearance, dark: !dark })}
            >
              <Icon name={dark ? 'sun' : 'sky'} />
            </button>
            <ChartAppearanceMenu locale={locale} appearance={appearance} setAppearance={setAppearance} />
            <button className="pc-end" onClick={() => leave(true)}>
              {l.end}
            </button>
          </div>
        </div>
      </div>
      {appearanceNotice && (
        <p role="status" className="pc-width">
          {appearanceNotice}
        </p>
      )}
      {languageNotice && (
        <p role="status" className="pc-width">
          {languageNotice}
        </p>
      )}
      {started && (
        <div className="pc-width" hidden={home} inert={updating}>
          {tools?.Install && editing && !home && <tools.Install locale={locale} />}
          {tools && strings && !pair && (
            <div className="pc-session-tools">
              <div className="pc-switch" role="group" aria-label={l.title}>
                <button type="button" aria-pressed={privateMode} onClick={() => changeMode(true)}>
                  {strings.local}
                </button>
                <button type="button" aria-pressed={!privateMode} onClick={() => changeMode(false)}>
                  {l.example}
                </button>
              </div>
              {privateMode && (
                <tools.ProfileVault
                  locale={locale}
                  record={editing || !personal ? null : { city: personal.city, data: personal.data }}
                  canLoad={!busy && (editing || !result)}
                  onLoad={loadForReview}
                />
              )}
            </div>
          )}
          <div className="pc-tabs" role="tablist" aria-label={l.title}>
            {tabs.map((id) => (
              <button
                key={id}
                id={'tab-' + id}
                aria-controls="pc-view"
                role="tab"
                aria-selected={current === id}
                tabIndex={current === id ? 0 : -1}
                onKeyDown={arrow}
                onClick={() => changeMethod(id)}
              >
                {l[id]}
              </button>
            ))}
          </div>
          <div id="pc-view" role="tabpanel" aria-labelledby={'tab-' + current}>
            {pair && tools ? (
              <tools.PairChart
                locale={locale}
                current={editing ? null : personal}
                input={pairInput}
                setInput={setPairInput}
              />
            ) : !result ? (
              <div className="pc-review pc-panel">
                <div className="pc-scene">
                  <div className="pc-intro">
                    <div className="pc-kicker">
                      <span aria-hidden="true">✦</span> {l.title}
                    </div>
                    <h2>
                      {title} <Seal text={stamp} />
                    </h2>
                  </div>
                </div>
                {editing && tools ? (
                  <>
                    <tools.ReusePair
                      locale={locale}
                      members={pairInput.members}
                      load={loadForReview}
                      disabled={busy}
                    />
                    <tools.Form
                      locale={locale}
                      initial={personal}
                      draft={draft}
                      setDraft={setDraft}
                      busy={busy}
                      issue={error}
                      clearIssue={() => fail('')}
                      review={(record, kind) => void review(record, kind)}
                    />
                  </>
                ) : (
                  <div className="pc-fields">
                    <h2 ref={heading} tabIndex={-1}>
                      {l.review}
                    </h2>
                    {active ? (
                      <button type="button" className="pc-text pc-edit" onClick={editCurrent}>
                        <Icon name="layers" />
                        {active.edit}
                      </button>
                    ) : (
                      <label className="pc-picker">
                        {l.picker}
                        <select ref={picker} value={example} onChange={(e) => edit(Number(e.target.value))}>
                          {l.cases.map((name, i) => (
                            <option key={name} value={i}>
                              0{i + 1} · {name}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <dl>
                      {[
                        [l.place, place],
                        [l.zone, zones[item.region] + ' · ' + offset],
                        [l.date, date],
                        ...(active && personal
                          ? [
                              [
                                active.lunarDate,
                                personal.lunar
                                  ? [
                                      personal.lunar.year,
                                      personal.lunar.leap ? active.leapMonth : null,
                                      personal.lunar.month,
                                      personal.lunar.day,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')
                                  : active.lunar,
                              ],
                            ]
                          : []),
                        [l.time, item.clock ?? l.unknown],
                        ...(active && personal?.data.longitude != null && isBazi
                          ? [[active.longitude, personal.data.longitude + '° E']]
                          : []),
                      ].map(([key, value]) => (
                        <div key={key}>
                          <dt>{key}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                    {active && personal && (item.date < '1982-01-01' || item.date > '2025-12-31') && (
                      <p className="pc-conditional">{active.historic}</p>
                    )}
                    {ruleControl}
                    {active && policyApplies && (
                      <p className="pc-conditional">{isBazi ? active.limits : active.leap}</p>
                    )}
                    {notice && <p className="pc-note">{notice}</p>}
                    {error && (
                      <p role="alert" className="pc-note">
                        {issue}
                      </p>
                    )}
                    {busy ? (
                      <div className="pc-progress">
                        <span role="status">{l.busy}</span>
                        <button className="pc-text" onClick={cancel}>
                          {l.cancel}
                        </button>
                      </div>
                    ) : missingHour ? (
                      <button
                        className="pc-go"
                        onClick={() => (personal ? editCurrent() : picker.current?.focus())}
                      >
                        {editLabel}
                        <Icon name="left" />
                      </button>
                    ) : (
                      <button className="pc-go" onClick={() => void run()}>
                        {error ? l.retry : active ? active[method] : isBazi ? l.showBazi : l.showZiwei}
                        <Icon name="right" />
                      </button>
                    )}
                    {!busy && item.clock !== null && (
                      <button type="button" className="pc-together" onClick={() => void run(true)}>
                        <Icon name="document" />
                        {tr(
                          locale,
                          '一次排两盘，读白话报告',
                          'Read BaZi and Zi Wei together',
                          'Baca BaZi dan Zi Wei bersama',
                          'BaZi, Zi Wei இரண்டையும் சேர்த்து வாசிக்கவும்',
                        )}
                      </button>
                    )}
                    <p className="pc-privacy">
                      <svg
                        aria-hidden="true"
                        width="18"
                        height="20"
                        viewBox="0 0 20 22"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        fill="none"
                      >
                        <path d="M10 2 18 5V10Q18 16 10 20Q2 16 2 10V5ZM6 10l3 3 5-5" />
                      </svg>
                      {active?.privacy ?? l.privacy}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="pc-result-head">
                  <div>
                    <h2 ref={heading} tabIndex={-1}>
                      {title} <Seal text={stamp} />
                    </h2>
                    <p>
                      {place} · {date} · {item.clock ?? l.unknown} ({offset})
                    </p>
                  </div>
                  <button className="pc-text" onClick={editCurrent}>
                    <Icon name="layers" />
                    {editLabel}
                  </button>
                </div>
                {(!('palaces' in result) || result.lunar.leap) && ruleControl}
                <div className="pc-result-tools">
                  <Timeline
                    locale={locale}
                    date={item.date}
                    bazi={results.bazi}
                    ziwei={results.ziwei}
                    lunarLookup={tools?.getLunar}
                    baziLookup={tools?.noonPillars}
                    onPalace={(id) => {
                      changeMethod('ziwei');
                      select({ ...selected, ziwei: id });
                      requestAnimationFrame(() =>
                        dialog.current?.querySelector('.zw-detail')?.scrollIntoView({ block: 'start' }),
                      );
                    }}
                    onPillar={(id) => {
                      changeMethod('bazi');
                      select({ ...selected, bazi: id });
                      requestAnimationFrame(() =>
                        dialog.current?.querySelector('.bz-chart')?.scrollIntoView({ block: 'start' }),
                      );
                    }}
                  />
                  <ChartReport
                    initialSynthesis={combined}
                    offsetSeconds={offsetSeconds}
                    offset={offset}
                    locale={locale}
                    date={item.date}
                    clock={item.clock}
                    place={place}
                    zone={zones[item.region]}
                    bazi={results.bazi}
                    ziwei={results.ziwei}
                    palace={selected.ziwei}
                    baziPolicy={rules.bazi}
                    ziweiPolicy={rules.ziwei}
                    History={privateMode ? tools?.History : undefined}
                    synthetic={!personal}
                  />
                </div>
                {'pillars' in result ? (
                  <>
                    {tools && 'solarMinute' in result && (
                      <tools.Correction locale={locale} date={item.date} result={result} />
                    )}
                    <BaziReading result={result} locale={locale} interactive />
                    <Bazi {...view} result={result} />
                    <BaziDepth locale={locale} result={result} />
                    <Dayun
                      offsetSeconds={offsetSeconds}
                      locale={locale}
                      result={result}
                      date={item.date}
                      minute={toMinute(item.clock)}
                    />
                  </>
                ) : 'unavailable' in result ? (
                  <div className="pc-panel pc-blocked" role="status">
                    <p>
                      {result.unavailable === 'lunar'
                        ? (active?.lunar ?? l.lunar)
                        : result.unavailable === 'time'
                          ? l.hourNeeded
                          : l.blocked}
                    </p>
                    <button className="pc-go" onClick={editCurrent}>
                      {editLabel}
                    </button>
                  </div>
                ) : (
                  <Ziwei {...view} result={result} />
                )}
                {!('unavailable' in result) && <ChartJump locale={locale} />}
              </>
            )}
          </div>
          <p className="pc-caption">{active?.scope ?? l.scope}</p>
        </div>
      )}
      {tools && home && (
        <div className="pc-width" inert={updating}>
          <tools.ChartHome
            locale={locale}
            today={today}
            resume={started ? current : null}
            onOpen={navigate}
          />
          {!started && (
            <div
              className="pc-library"
              ref={library}
              onClickCapture={() => setUsedLibrary(true)}
              onInputCapture={() => setUsedLibrary(true)}
            >
              <tools.ProfileVault
                locale={locale}
                record={null}
                onLoad={(record) => {
                  navigate('bazi');
                  void review(record, 'civil');
                }}
              />
            </div>
          )}
          {tools.Install && <tools.Install locale={locale} />}
          <p className="pc-caption">{strings?.scope}</p>
        </div>
      )}
      {tools?.Update && pwa && (
        <tools.Update
          locale={locale}
          pwa={pwa}
          home={home}
          active={started || busy}
          usedLibrary={usedLibrary}
          library={library}
        />
      )}
    </dialog>
  );
}
