import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Locale } from '../../data/repository';
import { Icon } from '../../Icons';
import { AskPanel, cardId } from './Asked';
import { clockText } from './birth';
import { addCard } from './aiTools';
import { Layer, LifeContext, type Life as LifeState } from './bits';
import type { Question } from './cards';
import { wordsFor, type Words } from './compose';
import { engine } from './engine';
import { buildChart, usualPolicy, type Birth, type Chart } from './facts';
import { FullChart } from './FullChart';
import { PairPage } from './PairPage';
import { PersonForm } from './PersonForm';
import { SelfPage } from './SelfPage';
import { clearAll, load, looks, save, type Saved } from './store';
import { CallBar, Sorry } from './Talk';
import { Story, Timeline } from './Timeline';
import { useAi } from './useAi';
import './life.css';

type Sheet = 'menu' | 'clear' | 'look' | 'story' | 'ask';
const blank = (person: Birth): Saved => ({
  person,
  partners: [],
  look: null,
  job: null,
  love: null,
  fit: {},
  cards: [],
  ai: false,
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
  const u = w.ui;
  const [now] = useState(() => new Date());
  const [saved, setSaved] = useState<Saved | null>(null);
  /** What the database already holds. */
  const stored = useRef<Saved | null>(null);
  const [chart, setChart] = useState<Chart | null>(null);
  const [ready, setReady] = useState(false);
  const [kept, keep] = useState(true);
  const [editing, edit] = useState(false);
  const [full, showFull] = useState(false);
  const [tab, setTab] = useState(0);
  const [year, setYear] = useState(now.getFullYear());
  const [sheet, open] = useState<Sheet | ''>('');
  const [glow, point] = useState('');
  const [failed, fail] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    const abort = new AbortController();
    load()
      .then(async (found) => {
        if (!found || abort.signal.aborted) return;
        stored.current = found;
        setSaved(found);
        // A chart that no longer calculates leaves the details in the form for the reader to check.
        setChart(await buildChart(found.person, engine, abort.signal));
      })
      .catch(() => {
        if (!abort.signal.aborted) edit(true);
      })
      .finally(() => {
        if (!abort.signal.aborted) setReady(true);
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
    (patch: Partial<Saved>) => setSaved((data) => data && { ...data, ...patch }),
    [],
  );
  const show = useCallback((id: string) => {
    point(id);
    // Two frames: the tab or card may still have to appear.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' })),
    );
  }, []);
  const life: LifeState | null = saved && chart ? { w, chart, now, saved, glow, show, update } : null;
  const top = () => {
    point('');
    dialog.current!.scrollTop = 0;
  };
  const go = (next: number) => {
    setTab(next);
    top();
  };
  const keepCard = (q: Question) => setSaved((data) => data && { ...data, cards: addCard(data.cards, q) });
  const ai = useAi({
    page: () =>
      saved && chart
        ? {
            w,
            chart,
            now,
            saved,
            keep: keepCard,
            chartOf: (p) => buildChart(p.birth, engine, AbortSignal.timeout(20_000)),
          }
        : null,
    point: ({ card, part }, calling) => {
      // An open sheet covers the page, and the conversation shows the card there.
      if (sheet) return;
      if (card) {
        setTab(0);
        show(cardId(card));
      } else if (part && calling) {
        setTab(1);
        show(part);
      }
    },
  });
  const phone = () => {
    open('');
    ai.phone();
  };
  const ask = (q: Question) => {
    keepCard(q);
    open('');
    setTab(0);
    show(cardId(q));
  };
  function enter(person: Birth, next: Chart) {
    // Answers about "does it fit" belong to the old chart. Other people's answers stay out too, for the same reason.
    ai.reset();
    setSaved(saved ? { ...saved, person, fit: {} } : blank(person));
    setChart(next);
    edit(false);
    setYear(now.getFullYear());
    go(0);
  }
  async function clear() {
    ai.reset();
    try {
      await clearAll();
      setSaved(null);
      setChart(null);
      open('');
      setTab(0);
      edit(false);
      top();
    } catch {
      fail(u.clearFail);
    }
  }
  const look = saved?.look ?? (dark ? 'night' : 'paper');
  const form = !life || editing;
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
      {full && saved ? (
        <FullChart locale={locale} birth={saved.person} title={u.title} back={() => showFull(false)} />
      ) : (
        <div className="life-app" data-look={look}>
          {!ready ? (
            <main>
              <Top w={w} close={close} />
              <p role="status" className="gap">
                {u.working}
              </p>
            </main>
          ) : form ? (
            <main className="narrow">
              <Top w={w} close={close} />
              <PersonForm
                w={w}
                now={now}
                initial={saved?.person ?? null}
                example={exampleOf(u.exampleName)}
                done={enter}
                cancel={life ? () => edit(false) : undefined}
              />
            </main>
          ) : (
            <LifeContext value={life}>
              <div className="columns">
                <main>
                  <Top w={w} close={close}>
                    <button
                      className="who"
                      aria-label={u.data(life.saved.person.name)}
                      onClick={() => open('menu')}
                    >
                      <span className="seal">{w.stem(life.chart.me).slice(-1)}</span>
                      <span>
                        <b>{life.saved.person.name}</b>
                        <small>{birthLine(life, w)}</small>
                      </span>
                    </button>
                    <button className="text" onClick={() => open('look')}>
                      {u.look}
                    </button>
                  </Top>
                  <div className="seg tabs" role="group" aria-label={u.title}>
                    {u.tabs.map((name, i) => (
                      <button key={name} aria-pressed={tab === i} onClick={() => go(i)}>
                        {name}
                      </button>
                    ))}
                  </div>
                  {tab === 0 && (
                    <Timeline
                      ask={ask}
                      year={year}
                      setYear={setYear}
                      story={() => open('story')}
                      deeper={() => go(1)}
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
                  {tab === 2 && <PairPage />}
                </main>
                <aside aria-label={u.askTitle}>
                  <AskPanel ask={ask} ai={ai} phone={phone} />
                </aside>
              </div>
              {ai.live ? (
                <CallBar ai={ai} />
              ) : (
                (tab < 2 || ai.trouble) && (
                  <div className="dock">
                    {/* A call ends with the sheet closed, so its reason is shown here too. */}
                    {!sheet && <Sorry why={ai.trouble} />}
                    {tab < 2 && (
                      <button className="go" onClick={() => open('ask')}>
                        {u.ask}
                      </button>
                    )}
                  </div>
                )
              )}
              {sheet === 'story' && (
                <Layer label={u.story} className="tall" close={() => open('')}>
                  <Story close={() => open('')} />
                </Layer>
              )}
              {sheet === 'ask' && (
                <Layer label={u.askTitle} className="sheet" close={() => open('')}>
                  <AskPanel ask={ask} ai={ai} phone={phone} />
                  <button className="text" onClick={() => open('')}>
                    {u.close}
                  </button>
                </Layer>
              )}
              {sheet === 'menu' && (
                <Layer label={u.data(life.saved.person.name)} className="sheet" close={() => open('')}>
                  <h2>{u.data(life.saved.person.name)}</h2>
                  <p className="soft small">{kept ? u.saved : u.unsaved}</p>
                  <button
                    className="line"
                    onClick={() => {
                      open('');
                      ai.hangUp();
                      edit(true);
                      top();
                    }}
                  >
                    {u.edit}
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
                  <button className="text" onClick={() => open('')}>
                    {u.close}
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
