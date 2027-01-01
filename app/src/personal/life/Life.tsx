import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Locale } from '../../data/repository';
import { Icon } from '../../Icons';
import { cardId } from './Asked';
import { clockText } from './birth';
import { addCard } from './aiTools';
import { Glyph, Layer, LifeContext, type Life as LifeState } from './bits';
import { aiBrief } from './brief';
import { canCall } from './call';
import type { Question } from './cards';
import { displayName, isMinor, selfFor, wordsFor, type Words } from './compose';
import { circleFor } from './circle';
import { CirclePage, type Pick } from './CirclePage';
import { AskPage, type AskPick } from './AskPage';
import { momentAt } from './ask';
import { DaysPage, daySelection, firstPick, type DayPick } from './DaysPage';
import { engine } from './engine';
import { focusYear } from './luck';
import { buildChart, usualPolicy, type Birth, type Chart } from './facts';
import { FullChart } from './FullChart';
import { exampleOther, PairPage } from './PairPage';
import { forOwner, ruleKind } from './relations';
import { PersonForm } from './PersonForm';
import { SelfPage } from './SelfPage';
import {
  clearAll,
  load,
  looks,
  mostPeople,
  patchView,
  save,
  viewOf,
  type Partner,
  type Saved,
} from './store';
import { CallStrip, Chat, Sorry } from './Talk';
import { Story, Timeline } from './Timeline';
import { useAi } from './useAi';
import { useCharts } from './useCharts';
import './life.css';

type Sheet = 'menu' | 'clear' | 'remove' | 'look' | 'story' | 'ask';
const blank = (person: Birth): Saved => ({
  person,
  partners: [],
  look: null,
  job: null,
  love: null,
  fit: {},
  cards: [],
});
const exampleOf = (name: string): Birth => ({
  name,
  sex: 'male',
  city: 'MY-14',
  date: '1992-04-17',
  minute: 14 * 60 + 30,
  solar: true,
  policy: usualPolicy,
});

export function Life({ locale, dark, close }: { locale: Locale; dark: boolean; close: () => void }) {
  const w = wordsFor(locale);
  const [now, setNow] = useState(() => new Date());
  const [saved, setSaved] = useState<Saved | null>(null);
  /** What the database already holds. */
  const stored = useRef<Saved | null>(null);
  const [loaded, setLoaded] = useState(false);
  /** Whose reading is open. Empty for the owner of the record. */
  const [chosen, choose] = useState('');
  const who = saved?.partners.some((p) => p.id === chosen) ? chosen : '';
  const { chartOf, put } = useCharts(saved ? [saved.person, ...saved.partners.map((p) => p.birth)] : []);
  const [pick, setPick] = useState<Pick>({ kind: 'family', groups: {} });
  const [dayPick, setDayPick] = useState<DayPick>(firstPick);
  const [askPick, setAskPick] = useState<AskPick>({ topic: null, place: '', at: 0 });
  const [kept, keep] = useState(true);
  const [form, fill] = useState<'edit' | 'add' | ''>('');
  const [requestedKin, setKin] = useState(3);
  /** The person whom the reader is asked about before removing. */
  const [leaving, leave] = useState('');
  const [full, showFull] = useState(false);
  const [tab, setTab] = useState(0);
  const [year, setYear] = useState(() => focusYear(now));
  const [sheet, open] = useState<Sheet | ''>('');
  const [glow, point] = useState('');
  const [failed, fail] = useState('');
  const [copied, setCopied] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  // A phone can keep the page open for days. Back on a later day, start from that day, but keep a year the reader chose.
  useEffect(() => {
    const back = () => {
      const today = new Date();
      if (document.hidden || today.toDateString() === now.toDateString()) return;
      setYear((y) => (y === focusYear(now) ? focusYear(today) : y));
      setNow(today);
    };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [now]);

  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    const abort = new AbortController();
    load()
      .then((found) => {
        if (!found || abort.signal.aborted) return;
        stored.current = found;
        setSaved(found);
      })
      .catch(() => {})
      .finally(() => {
        if (!abort.signal.aborted) setLoaded(true);
      });
    return () => abort.abort();
  }, []);

  useEffect(() => {
    if (!saved || saved === stored.current) return;
    stored.current = saved;
    save(saved).then(
      () => keep(true),
      () => keep(false),
    );
  }, [saved]);
  // Builds on the newest data, because tools may change it several times before the page draws again.
  const update = useCallback(
    (patch: Partial<Saved>) => setSaved((data) => data && patchView(data, who, patch)),
    [who],
  );
  const updateAll = useCallback(
    (patch: Partial<Saved>) => setSaved((data) => data && { ...data, ...patch }),
    [],
  );
  const patchPartner = (id: string, change: Partial<Partner>) =>
    setSaved(
      (data) =>
        data && { ...data, partners: data.partners.map((p) => (p.id === id ? { ...p, ...change } : p)) },
    );
  const show = useCallback((id: string) => {
    point(id);
    // The tab or card may still have to appear, and the almanac to load.
    const until = performance.now() + 5000;
    const look = () => {
      const found = document.getElementById(id);
      if (found) {
        const row = found.querySelector(':scope.fold > details');
        if (row instanceof HTMLDetailsElement) row.open = true;
        found.scrollIntoView({ block: 'start' });
      } else if (performance.now() < until) requestAnimationFrame(look);
    };
    requestAnimationFrame(() => requestAnimationFrame(look));
  }, []);
  /** The record of the person on screen, and their chart. */
  const mine = saved && viewOf(saved, who);
  const result = mine && chartOf(mine.person);
  const chart = result && result !== 'failed' ? result : null;
  const u = chart ? selfFor(w, chart, now).ui : w.ui;
  const name = mine && chart ? displayName(mine.person.name, chart, w, now) : '';
  const waiting = !loaded || (!!mine && !result);
  const life: LifeState | null = mine && chart ? { w, chart, now, saved: mine, glow, show, update } : null;
  // People are compared from the owner's side, whoever is on screen.
  const owned = saved && chartOf(saved.person);
  const owner: LifeState | null =
    saved && owned && owned !== 'failed'
      ? { w, chart: owned, now, saved, glow, show, update: updateAll }
      : null;
  const minor = !!owner && isMinor(owner.chart, now);
  const kin = forOwner(requestedKin, minor);
  const circle = circleFor(w);
  const days = tab === 3 && owner && circle && daySelection(owner, chartOf, circle.days, dayPick);
  const top = () => {
    point('');
    dialog.current!.scrollTop = 0;
  };
  const go = (next: number) => {
    setTab(next);
    top();
  };
  const keepCard = (q: Question) =>
    setSaved((data) => data && patchView(data, who, { cards: addCard(viewOf(data, who).cards, q) }));
  const ai = useAi({
    page: () =>
      mine && chart
        ? {
            w,
            chart,
            now,
            saved: mine,
            keep: keepCard,
            chartOf: (p) => buildChart(p.birth, engine, AbortSignal.timeout(20_000)),
            moment: () =>
              momentAt(askPick.place || saved!.person.city, new Date(), engine, AbortSignal.timeout(20_000)),
          }
        : null,
    point: ({ card, part, days, topic }, calling) => {
      // An open sheet covers the page, and the conversation shows the card there.
      if (sheet) return;
      if (card) {
        setTab(0);
        show(cardId(card));
      } else if (part && calling) {
        setTab(1);
        show(part);
      } else if (days && calling && !who) {
        const { people: group, ...ask } = days;
        setDayPick((old) => ({ ...ask, groups: { ...old.groups, [ask.event]: group } }));
        setTab(3);
        show(days.date ? 'day-asked' : 'days');
      } else if (topic && calling && !who) {
        setAskPick((old) => ({ ...old, topic, at: Date.now() }));
        setTab(4);
        show('ask-answer');
      }
    },
  });
  /** From the chat: the answer appears there, and its card is kept on the page. */
  const chatAsk = (q: Question) => {
    keepCard(q);
    ai.local(q);
  };
  const chatYear = (y: number) => {
    open('');
    setTab(0);
    setYear(y);
    show('year');
  };
  function copy() {
    const done =
      navigator.clipboard?.writeText(aiBrief(chart!, w, now, mine!)) ??
      Promise.reject(new Error('No clipboard'));
    done.then(
      () => setCopied(u.copied),
      () => setCopied(u.copyFail),
    );
  }
  const ask = (q: Question) => {
    keepCard(q);
    open('');
    setTab(0);
    show(cardId(q));
  };
  function enter(person: Birth, next: Chart) {
    // Answers about "does it fit" belong to the old chart. Other people's answers stay out too, for the same reason.
    ai.reset();
    put(person, next);
    setSaved(saved ? patchView(saved, who, { person, fit: {} }) : blank(person));
    fill('');
    setYear(focusYear(now));
    go(0);
  }
  /** Everything on the page follows the person, so nothing said about the last one stays. */
  function lookAt(id: string) {
    if (id !== who) ai.reset();
    choose(id);
    fill('');
    open('');
    setYear(focusYear(now));
    go(0);
  }
  function startAdding(kind: number) {
    ai.hangUp();
    open('');
    setKin(kind);
    fill('add');
    top();
  }
  function join(birth: Birth, next: Chart) {
    const added: Partner = { id: crypto.randomUUID(), kind: kin, birth };
    put(birth, next);
    setSaved((data) => data && { ...data, partners: [...data.partners, added] });
    if (days) {
      const { event, group } = days;
      const ids = [...group.map((m) => m.id), added.id];
      setDayPick({ ...dayPick, event, groups: { ...dayPick.groups, [event]: ids } });
      fill('');
      return top();
    }
    if (tab !== 2) return lookAt(added.id);
    const kind = (['couple', 'family', 'family', 'friend', 'work', 'family'] as const)[ruleKind(kin)]!;
    const group = pick.groups[kind];
    setPick({ kind, groups: { ...pick.groups, ...(group && { [kind]: [...group, added.id] }) } });
    fill('');
    top();
  }
  function askRemove(id: string) {
    leave(id);
    open('remove');
  }
  function drop(id: string) {
    setSaved((data) => data && { ...data, partners: data.partners.filter((p) => p.id !== id) });
    if (id === who) lookAt('');
    else open('');
  }
  async function clear() {
    ai.reset();
    try {
      await clearAll();
      setSaved(null);
      choose('');
      setPick({ kind: 'family', groups: {} });
      setDayPick(firstPick);
      setAskPick({ topic: null, place: '', at: 0 });
      open('');
      setTab(0);
      fill('');
      top();
    } catch {
      fail(u.clearFail);
    }
  }
  const look = saved?.look ?? (dark ? 'night' : 'paper');
  const adding =
    saved && owner && (form === 'add' || (tab === 2 && !!circle && !saved.partners.length && !form));
  const addForm = adding && (
    <PersonForm
      key="add"
      w={w}
      now={now}
      initial={null}
      relation={{
        label: selfFor(w, owner.chart, now).ui.kind,
        minor,
        kind: kin,
        change: setKin,
        alone: true,
      }}
      example={exampleOther(u.pairExampleName)}
      done={join}
      cancel={form === 'add' ? () => fill('') : undefined}
    />
  );
  const viewed = saved?.partners.find((p) => p.id === who);
  const gone = saved?.partners.find((p) => p.id === leaving);
  return (
    <dialog
      ref={dialog}
      lang={full ? locale : w.lang}
      className="pc"
      data-theme={dark ? 'dark' : 'light'}
      data-palette="amber"
      data-density="roomy"
      aria-label={u.title}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        e.stopPropagation();
        if (full) showFull(false);
        else close();
      }}
    >
      {full && saved && chart ? (
        <FullChart
          level={chart.level}
          locale={locale}
          birth={mine!.person}
          title={u.title}
          solarEdge={u.solarEdge}
          back={() => showFull(false)}
        />
      ) : (
        <div className="life-app" data-look={look}>
          {waiting ? (
            <main>
              <Top w={w} close={close} />
              <p role="status" className="gap">
                {u.working}
              </p>
            </main>
          ) : form === 'add' && adding ? (
            <main className="narrow">
              <Top w={w} close={close} />
              {addForm}
            </main>
          ) : !life || form === 'edit' ? (
            <main className="narrow">
              <Top w={w} close={close} />
              <PersonForm
                key={who}
                w={w}
                now={now}
                initial={mine?.person ?? null}
                example={exampleOf(u.exampleName)}
                done={enter}
                cancel={life ? () => fill('') : who ? () => lookAt('') : undefined}
              />
            </main>
          ) : (
            <LifeContext
              value={
                ai.access?.access === 'open'
                  ? { ...life, tell: { who, send: ai.send, credit: ai.access.credit } }
                  : life
              }
            >
              <div className="columns">
                <main>
                  <Top w={w} close={close}>
                    <button
                      className="who"
                      aria-label={u.data(name)}
                      onClick={() => {
                        setCopied('');
                        open('menu');
                      }}
                    >
                      <span className="seal">{w.stem(life.chart.me).slice(-1)}</span>
                      <span>
                        <b>{name}</b>
                        <small>{birthLine(life, w)}</small>
                      </span>
                    </button>
                    <button className="text" onClick={() => open('menu')}>
                      {u.switch} ▾
                    </button>
                  </Top>
                  <div className="seg tabs" role="group" aria-label={u.title}>
                    {[...u.tabs, ...(circle ? [circle.days.words.tab, circle.ask.words.tab] : [])].map(
                      (name, i) => (
                        <button key={name} aria-pressed={tab === i} onClick={() => go(i)}>
                          {name}
                        </button>
                      ),
                    )}
                  </div>
                  {tab === 0 && (
                    <Timeline
                      ask={ask}
                      year={year}
                      setYear={setYear}
                      story={() => open('story')}
                      deeper={(id) => {
                        go(1);
                        if (id) show(id);
                      }}
                    />
                  )}
                  {tab === 1 && (
                    <SelfPage
                      full={() => {
                        ai.hangUp();
                        showFull(true);
                      }}
                    />
                  )}
                  {tab === 2 && owner && (
                    <LifeContext value={owner}>
                      {!circle ? (
                        <PairPage remove={askRemove} />
                      ) : (
                        addForm || (
                          <CirclePage
                            circle={circle}
                            chartOf={chartOf}
                            pick={pick}
                            setPick={setPick}
                            add={(kind) => startAdding({ family: 2, couple: 0, friend: 3, work: 4 }[kind])}
                            edit={(id) => {
                              lookAt(id);
                              fill('edit');
                            }}
                            patch={patchPartner}
                            remove={askRemove}
                          />
                        )
                      )}
                    </LifeContext>
                  )}
                  {days && owner && circle && (
                    <LifeContext value={owner}>
                      <DaysPage
                        circle={circle}
                        selection={days}
                        pick={dayPick}
                        setPick={setDayPick}
                        add={(event) => {
                          startAdding({ marry: 0, move: 1, open: 4, sign: 4, travel: 3 }[event]);
                        }}
                      />
                    </LifeContext>
                  )}
                  {tab === 4 && owner && circle && (
                    <LifeContext value={owner}>
                      <AskPage
                        circle={circle}
                        pick={{ ...askPick, place: askPick.place || owner.saved.person.city }}
                        setPick={setAskPick}
                      />
                    </LifeContext>
                  )}
                </main>
                <aside aria-label={u.askTitle}>
                  <Chat ai={ai} ask={chatAsk} pickYear={chatYear} />
                </aside>
              </div>
              {ai.live ? (
                <CallStrip ai={ai} fixed />
              ) : (
                <div className="dock">
                  {/* A call can end with the sheet closed, so its reason is shown here too. */}
                  {!sheet && <Sorry why={ai.trouble} />}

                  <div className="asker">
                    <button className="line" onClick={() => open('ask')}>
                      {u.ask}
                    </button>
                    {ai.access?.access === 'open' && ai.access.voice && canCall() && (
                      <button
                        className="round"
                        aria-label={w.ai.call}
                        disabled={!ai.access.credit}
                        onClick={() => {
                          open('ask');
                          ai.phone();
                        }}
                      >
                        <Glyph name="phone" />
                      </button>
                    )}
                  </div>
                </div>
              )}
              {sheet === 'story' && (
                <Layer label={u.story} className="tall" close={() => open('')}>
                  <Story close={() => open('')} />
                </Layer>
              )}
              {sheet === 'ask' && (
                <Layer label={u.askTitle} className="tall talking" close={() => open('')}>
                  <Chat ai={ai} ask={chatAsk} pickYear={chatYear} close={() => open('')} />
                </Layer>
              )}
              {sheet === 'menu' && (
                <Layer label={u.data(name)} title={u.whose} className="sheet" close={() => open('')}>
                  <div className="persons">
                    {[
                      {
                        id: '',
                        birth: saved!.person,
                        tag: owner ? selfFor(w, owner.chart, now).ui.self : w.ui.self,
                      },
                      ...saved!.partners.map((p) => ({ ...p, tag: w.pairKinds[forOwner(p.kind, minor)]! })),
                    ].map((p) => (
                      <button key={p.id} aria-current={p.id === who} onClick={() => lookAt(p.id)}>
                        <span>
                          <b>
                            {p.id || !owner ? p.birth.name : displayName(p.birth.name, owner.chart, w, now)}
                          </b>
                          <small>
                            {p.tag} · {p.birth.date.replaceAll('-', '.')}
                          </small>
                        </span>
                        {p.id === who && <em>{u.viewing}</em>}
                      </button>
                    ))}
                    {saved!.partners.length < mostPeople && (
                      <button onClick={() => startAdding(3)}>＋ {u.addPair}</button>
                    )}
                  </div>
                  <h2 className="gap">{u.data(name)}</h2>
                  <p className="soft small">{kept ? u.saved : u.unsaved}</p>
                  <button
                    className="line"
                    onClick={() => {
                      open('');
                      ai.hangUp();
                      fill('edit');
                      top();
                    }}
                  >
                    {u.edit}
                  </button>
                  <button className="line" onClick={copy}>
                    {u.copy}
                  </button>
                  <p className="small soft">{u.copyText}</p>
                  <p className="small" role="status">
                    {copied}
                  </p>
                  {viewed && (
                    <button className="line" onClick={() => askRemove(who)}>
                      {u.removePair}
                    </button>
                  )}
                  <button className="line" onClick={() => open('look')}>
                    {u.look}
                  </button>
                  <button
                    className="line bad"
                    onClick={() => {
                      fail('');
                      open('clear');
                    }}
                  >
                    {u.clear}
                  </button>
                </Layer>
              )}
              {sheet === 'clear' && (
                <Layer label={u.clearAsk} className="sheet" close={() => open('')}>
                  <h2>{u.clearAsk}</h2>
                  <p>{u.clearText}</p>
                  <p className="err" role="alert">
                    {failed}
                  </p>
                  <button className="go" onClick={() => void clear()}>
                    {u.clearYes}
                  </button>
                  <button className="text" onClick={() => open('')}>
                    {u.clearNo}
                  </button>
                </Layer>
              )}
              {sheet === 'remove' && gone && (
                <Layer label={u.removeAsk(gone.birth.name)} className="sheet" close={() => open('')}>
                  <h2>{u.removeAsk(gone.birth.name)}</h2>
                  <p>{u.removeText}</p>
                  <button className="go" onClick={() => drop(gone.id)}>
                    {u.removePair}
                  </button>
                  <button className="text" onClick={() => open('')}>
                    {u.clearNo}
                  </button>
                </Layer>
              )}
              {sheet === 'look' && (
                <Layer label={u.look} className="sheet" close={() => open('')}>
                  <h2>{u.look}</h2>
                  <div className="seg" role="group" aria-label={u.look}>
                    {looks.map((id) => (
                      <button key={id} aria-pressed={look === id} onClick={() => life.update({ look: id })}>
                        {u.looks[id]}
                      </button>
                    ))}
                  </div>
                  <button className="go" onClick={() => open('')}>
                    {u.done}
                  </button>
                </Layer>
              )}
            </LifeContext>
          )}
        </div>
      )}
    </dialog>
  );
}

function Top({ w, close, children }: { w: Words; close: () => void; children?: React.ReactNode }) {
  return (
    <header>
      <button className="ic" aria-label={w.ui.back} onClick={close}>
        <Icon name="left" />
      </button>
      {children ?? <h1>{w.ui.title}</h1>}
    </header>
  );
}

function birthLine({ saved, chart }: LifeState, w: Words) {
  const { date, minute } = saved.person;
  const clock = clockText(minute);
  const day = date.replaceAll('-', '.');
  if (clock === null) return `${day} ${w.ui.unknownTime}`;
  return `${day} ${chart.solar ? w.ui.solarClock(clock, clockText(chart.solar.minute)!) : clock}`;
}
