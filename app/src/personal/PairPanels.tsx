import { useEffect, useId, useRef, useState } from 'react';
import { Icon } from '../Icons';
import type { Locale } from '../data/repository';
import { labels } from './labels';
import { tr } from './common';
import { revealChartTarget } from './ChartJump';
import type { Member } from './PairChart';
import { calculatePrivate, type PrivateBazi } from './privateAdapter';
import type { ZiweiResult } from './protocol';
import { pairPanelLabels, pairTopicLabels } from './pairPanelLabels';
import { PairDynamics, type Responses } from './PairDynamics';
import { PairRelationship } from './PairRelationship';
import { PairOverview } from './PairOverview';
import { spouseLabels } from './pairSpouseLabels';
import { PairSpouse } from './PairSpouse';
import { PairFinance } from './PairFinance';
import { PairLife } from './PairLife';
import { PairNeeds, type Needs } from './PairNeeds';
import { PairTopics } from './PairTopics';
import { PairReading } from './PairReading';
import { PairZiwei } from './PairZiwei';
import { PairTiming } from './PairTiming';
import { emptyWeddingContext, type WeddingContext } from './pairWeddingsContext';
import { PairLetters } from './PairLetters';
import { PairFamily } from './PairFamily';
import { PairMonths } from './PairMonths';
import { PairSurvey, emptySurvey, surveyReady } from './PairSurvey';
import { PairPortrait } from './PairPortrait';
import { PairReport } from './PairReport';
import { usePairYear } from './usePairYear';
import './pairPanels.css';

const topicGroups = [
  ['start', ['overview']],
  ['connect', ['portrait', 'needs', 'survey', 'letters']],
  ['plan', ['family', 'life', 'months', 'timing']],
  ['compare', ['reading', 'stars', 'report']],
] as const;
const views = topicGroups.flatMap(([, items]) => items);
const icons = {
  overview: 'list',
  letters: 'document',
  family: 'home',
  months: 'calendar',
  portrait: 'method',
  survey: 'table',
  reading: 'layers',
  needs: 'heart',
  life: 'planner',
  stars: 'sky',
  timing: 'holidays',
  report: 'document',
} as const;
type View = (typeof views)[number];

async function starsFor({ birth }: Member, policy: number, signal: AbortSignal): Promise<ZiweiResult> {
  if (birth.data.minute === null) return { unavailable: 'time' };
  const result = await calculatePrivate('ziwei', { ...birth.data, longitude: null }, policy, signal);
  if ('pillars' in result) throw new Error('invalid-reply');
  return result;
}

export type PairSource = {
  locale: Locale;
  members: [Member, Member];
  charts: [PrivateBazi, PrivateBazi];
  policy: number;
};

function revealTimeline(layer: HTMLElement) {
  const range = layer.querySelector<HTMLDetailsElement>('.pair-range');
  if (!range) return;
  // Native details toggles before React mounts the chart controls.
  function reveal() {
    range?.querySelector<HTMLButtonElement>('.ptr-topics [data-topic=spouse]')?.click();
    requestAnimationFrame(() => {
      const rail = range?.querySelector<HTMLElement>('.ptr-timeline');
      const target =
        rail?.querySelector<HTMLElement>('[aria-current=true]') ?? range?.querySelector('summary');
      target?.focus({ preventScroll: true });
      (rail ?? target)?.scrollIntoView({ block: 'start' });
    });
  }
  if (range.open) reveal();
  else {
    range.addEventListener('toggle', () => requestAnimationFrame(reveal), { once: true });
    range.open = true;
  }
}

export function PairPanels(source: PairSource) {
  const { locale, members, charts } = source;
  const topics = pairTopicLabels(locale);
  const l = pairPanelLabels(locale),
    base = labels(locale);
  const a = members[0].birth.data.date,
    b = members[1].birth.data.date;
  const [stars, show] = useState<[ZiweiResult, ZiweiResult] | null>(null);
  const years = usePairYear(
    a > b ? a : b,
    stars?.some((side) => 'palaces' in side),
  );
  const { date, valid, pick, lunar, manual, setManual, year, retry } = years;
  const id = useId();
  const spouse = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLDivElement>(null);
  const [active, open] = useState<View | null>(null);
  const [survey, setSurvey] = useState(emptySurvey);
  const [responses, setResponses] = useState<Responses>([null, null]);
  const [needs, setNeeds] = useState<Needs>([null, null]);
  const [wedding, setWedding] = useState<WeddingContext>(emptyWeddingContext);
  const [dates, setDates] = useState<string[]>([]);
  const [visited, startTiming] = useState(false);
  const [timing, record] = useState<string[]>([]);
  const [rule, choose] = useState(0);
  const [issue, fail] = useState('');
  const [busy, working] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  function cancel() {
    pending.current?.abort();
    pending.current = null;
    working(false);
  }
  function switchView(view: View, answer = false) {
    if (active === 'stars') cancel();
    if (view === 'timing') startTiming(true);
    const close = view === active;
    open(close ? null : view);
    requestAnimationFrame(() => {
      const menu = nav.current;
      if (!menu) return;
      const control = menu.querySelector<HTMLButtonElement>('[data-open=' + view + ']');
      if (close) {
        (menu.closest('.pair-tools') ?? menu).scrollIntoView({ block: 'start' });
        control?.focus({ preventScroll: true });
        control?.scrollIntoView({ block: 'nearest' });
        return;
      }
      const layer = menu.parentElement?.querySelector<HTMLElement>('.pair-layer-' + view + ':not([hidden])');
      if (!layer) return;
      const input = answer
        ? layer.querySelector<HTMLElement>('.pair-dynamics select,.pair-needs select,.pair-needs button')
        : null;
      revealChartTarget(input ?? layer.querySelector<HTMLElement>('.pair-section-title'));
    });
  }
  async function run() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    working(true);
    fail('');
    try {
      const pair = await Promise.all([
        starsFor(members[0], rule, controller.signal),
        starsFor(members[1], rule, controller.signal),
      ]);
      if (!controller.signal.aborted) show(pair);
    } catch (e) {
      if (!controller.signal.aborted) fail(e instanceof Error ? e.message : 'engine-failed');
      controller.abort();
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        working(false);
      }
    }
  }
  const answerLinks = (
    <div className="pair-answer-links">
      <button
        className="pc-text"
        type="button"
        data-answer="reading"
        onClick={() => switchView('reading', true)}
      >
        {l.rainAnswer}
        <Icon name="right" />
      </button>
      <button className="pc-text" type="button" data-answer="needs" onClick={() => switchView('needs', true)}>
        {l.needAnswer}
        <Icon name="right" />
      </button>
    </div>
  );
  return (
    <div className="pair-panels">
      <div className="pair-shortcuts" lang={locale} ref={nav}>
        {topicGroups.map(([group, items]) => (
          <div key={group} data-topic-group={group} role="group" aria-labelledby={id + '-group-' + group}>
            <h3 id={id + '-group-' + group}>{topics.headings[group]}</h3>
            {items.map((view) => {
              const note = topics.descriptions[view];
              const noteId = id + '-note-' + view;
              return (
                <button
                  key={view}
                  type="button"
                  id={id + '-' + view}
                  data-open={view}
                  aria-expanded={active === view}
                  aria-controls={id + '-panel-' + view}
                  aria-label={l[view]}
                  aria-describedby={note ? noteId : undefined}
                  onClick={() => switchView(view)}
                >
                  <Icon name={icons[view]} />
                  <span>
                    {l[view]}
                    {note && <small id={noteId}>{note}</small>}
                  </span>
                  <Icon name="down" />
                </button>
              );
            })}
          </div>
        ))}
      </div>
      {valid && (
        <div className="pair-link">
          <span role="status">
            <time dateTime={date}>{date}</time>
            <span>
              {lunar === undefined ? base.busy : lunar === null ? l.unknown : l.linked + ' · ' + lunar}
            </span>
            {typeof manual === 'number' && (
              <span>
                {l.manual} · {manual}
              </span>
            )}
          </span>
          {lunar === null && (
            <button type="button" className="pc-text pair-retry" onClick={retry}>
              {base.retry}
            </button>
          )}
          {manual !== undefined && (
            <button type="button" className="pc-text pair-relink" onClick={() => setManual(undefined)}>
              {l.restore}
            </button>
          )}
        </div>
      )}
      {views.map((view) => (
        <section
          key={view}
          className={'pair-layer pair-layer-' + view}
          tabIndex={-1}
          hidden={active !== view}
          id={id + '-panel-' + view}
          aria-labelledby={id + '-' + view}
        >
          {active === view && (
            <div className="pair-section-bar">
              <h3 className="pair-section-title" tabIndex={-1}>
                {l[view]}
              </h3>
              <button type="button" className="pc-text" onClick={() => switchView(view)}>
                <Icon name="left" />
                {tr(locale, '返回主题', 'All topics', 'Semua topik', 'தலைப்புகள்')}
              </button>
            </div>
          )}
          {view === 'letters' && active === view && (
            <>
              <details className="plet-edit">
                <summary>
                  {l.write} · {[...responses, ...needs].filter(Boolean).length} / 4
                </summary>
                <PairDynamics locale={locale} charts={charts} responses={responses} onChange={setResponses} />
                <PairNeeds needs={needs} onChange={setNeeds} locale={locale} />
              </details>
              <PairLetters locale={locale} charts={charts} needs={needs} responses={responses} />
            </>
          )}
          {view === 'family' && active === view && (
            <PairFamily
              locale={locale}
              charts={charts}
              survey={surveyReady(survey) ? survey : emptySurvey()}
            />
          )}
          {view === 'months' && active === view && (
            <PairMonths locale={locale} charts={charts} start={a > b ? a : b} date={date} onDate={pick} />
          )}
          {view === 'overview' && active === view && (
            <>
              <PairOverview charts={charts} locale={locale} responses={responses} needs={needs} />
              {answerLinks}
              <PairRelationship charts={charts} locale={locale} responses={responses} needs={needs} />
            </>
          )}
          {view === 'survey' && active === view && (
            <PairSurvey locale={locale} survey={survey} onChange={setSurvey} />
          )}
          {view === 'portrait' && active === view && (
            <>
              {answerLinks}
              <PairPortrait locale={locale} charts={charts} responses={responses} needs={needs} />
            </>
          )}
          {view === 'reading' && active === view && (
            <>
              <PairReading charts={charts} locale={locale} />
              <PairDynamics locale={locale} charts={charts} responses={responses} onChange={setResponses} />
              <PairTopics charts={charts} locale={locale} />
            </>
          )}
          {view === 'needs' && active === view && (
            <PairNeeds needs={needs} onChange={setNeeds} locale={locale} />
          )}
          {view === 'life' && (
            <>
              <PairLife locale={locale} />
              <PairFinance charts={charts} locale={locale} />
            </>
          )}
          {view === 'stars' && (
            <>
              <p>{l.basis}</p>
              <label className="pc-rule">
                {base.leap}
                <select
                  value={rule}
                  disabled={busy}
                  onChange={(e) => {
                    choose(Number(e.target.value));
                    years.setAnchor(null);
                    show(null);
                    fail('');
                  }}
                >
                  {base.policies.ziwei.map((v, i) => (
                    <option key={v} value={i}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              {issue && (
                <p className="pc-note" role="alert">
                  {issue === 'fetch-failed'
                    ? base.fetch
                    : issue === 'abi-mismatch'
                      ? base.mismatch
                      : base.failed}
                </p>
              )}
              {stars ? (
                <>
                  {stars.some((side) => 'palaces' in side) && (
                    <button
                      type="button"
                      className="pc-text ptr-open"
                      onClick={(e) => revealTimeline(e.currentTarget.parentElement!)}
                    >
                      {l.years}
                      <Icon name="down" />
                    </button>
                  )}
                  <button
                    type="button"
                    className="pc-text ps-jump"
                    onClick={() => {
                      spouse.current?.focus({ preventScroll: true });
                      spouse.current?.scrollIntoView({ block: 'start' });
                    }}
                  >
                    {spouseLabels(locale).title}
                    <Icon name="down" />
                  </button>
                  <PairZiwei charts={stars} locale={locale} year={year} onYear={setManual} decade={years} />
                  <div className="ps-destination" ref={spouse} tabIndex={-1}>
                    <PairSpouse charts={stars} locale={locale} year={year} />
                  </div>
                </>
              ) : busy ? (
                <div className="pc-progress">
                  <span role="status">{base.busy}</span>
                  <button onClick={cancel}>{base.cancel}</button>
                </div>
              ) : (
                <button className="pc-go pair-zw-go" onClick={run}>
                  {l.run}
                  <Icon name="right" />
                </button>
              )}
            </>
          )}
          {view === 'timing' && visited && (
            <PairTiming
              charts={charts}
              births={[members[0].birth, members[1].birth]}
              locale={locale}
              onReport={record}
              date={date}
              onDate={pick}
              dates={dates}
              onDates={setDates}
              wedding={wedding}
              onWedding={setWedding}
            />
          )}
          {view === 'report' && active === view && (
            <PairReport
              {...source}
              survey={survey}
              responses={responses}
              wedding={wedding}
              dates={dates}
              needs={needs}
              stars={stars}
              rule={rule}
              timing={timing}
              year={year}
              manualYear={manual !== undefined}
              start={years.start}
            />
          )}
        </section>
      ))}
    </div>
  );
}
