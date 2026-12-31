// Which day to choose for a wedding, a move and so on. What it says comes from circle.ts.
import { useEffect, useState } from 'react';
import type { AdvicePack } from '../../domain/day-advice';
import { Reason, useLife, type Life } from './bits';
import type { Circle } from './circle';
import { ageIn } from './facts';
import {
  defaultEvent,
  firstDay,
  lastDay,
  loadPack,
  planDays,
  spans,
  type DayAsk,
  type DayCard,
  type Event,
} from './days';
import { peopleOf, type ChartOf } from './people';

/** Kept by the page above, so that it survives a look at another tab. */
export type DayPick = Omit<DayAsk, 'event'> & {
  event: Event | null;
  groups: Partial<Record<Event, string[]>>;
};
export const firstPick: DayPick = { event: null, span: 90, weekend: false, date: '', groups: {} };

/** Rendering and adding through either the page or the people menu need the same effective selection. */
export function daySelection(life: Life, chartOf: ChartOf, days: Circle['days'], pick: DayPick) {
  const { people, ...rest } = peopleOf(life, chartOf);
  const list = days.events(people);
  const wanted = defaultEvent(ageIn(life.chart, life.now), life.saved.love, pick.event);
  const event = list.some((e) => e.id === wanted) ? wanted : list[0]!.id;
  const max = days.max(event);
  const pool = days.pool(event, people);
  const chosen = pool.filter((m) => pick.groups[event]?.includes(m.id));
  // Somebody who was just added comes last, and takes the last place in a full group.
  const fits = chosen.length > max ? [...chosen.slice(0, max - 1), chosen.at(-1)!] : chosen;
  const group = fits.length ? fits : days.start(event, people);
  return { people, ...rest, list, event, group, pool, max };
}

export function DaysPage({
  circle,
  selection,
  pick,
  setPick,
  add,
}: {
  circle: Circle;
  selection: ReturnType<typeof daySelection>;
  pick: DayPick;
  setPick: (pick: DayPick) => void;
  add: (event: Event) => void;
}) {
  const life = useLife();
  const { w, now } = life;
  const { days } = circle,
    t = days.words;
  const [pack, setPack] = useState<AdvicePack | 'failed' | null>(null);
  const [full, fill] = useState('');
  useEffect(() => {
    let current = true;
    loadPack()
      .then((found) => current && setPack(found))
      .catch(() => current && setPack('failed'));
    return () => {
      current = false;
    };
  }, []);
  const { people, charts, waiting, failed, list, event, group, pool, max } = selection;
  const change = (patch: Partial<DayPick>) => {
    fill('');
    setPick({ ...pick, event, ...patch });
  };
  function toggle(id: string) {
    const ids = group.map((m) => m.id);
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    if (!next.length) return;
    if (next.length > max) return fill(people.find((m) => m.id === id)!.name);
    change({ groups: { ...pick.groups, [event]: next } });
  }
  if (waiting || !pack) return <p role="status">{w.ui.working}</p>;
  if (pack === 'failed')
    return (
      <p role="alert" className="card">
        {t.failed}
      </p>
    );
  const [from, to] = [firstDay(now), lastDay(now)];
  const date = pick.date >= from && pick.date <= to ? pick.date : '';
  const r = planDays(circle, pack, { ...pick, event, date }, group, charts, now);
  return (
    <>
      <div className="lens kinds" role="group" aria-label={t.what}>
        {list.map((e) => (
          <button key={e.id} aria-pressed={e.id === event} onClick={() => change({ event: e.id })}>
            {e.name}
          </button>
        ))}
      </div>
      <section className="card" id="days">
        <p className="verdict">{r.title}</p>
        <p>{r.lead}</p>
      </section>
      <section className="card">
        <p className="soft">{t.who}</p>
        <div className="chips" role="group" aria-label={t.who}>
          {pool.map((m) => (
            <button key={m.id} aria-pressed={group.includes(m)} onClick={() => toggle(m.id)}>
              {m.name}
            </button>
          ))}
          <button onClick={() => add(event)}>＋ {w.ui.addPair}</button>
        </div>
        <p className="small bad" role="status">
          {full && circle.words.full(max, full)}
        </p>
        {!!failed.length && (
          <p className="small bad" role="status">
            {circle.words.failed(failed.join('、'))}
          </p>
        )}
        <div className="lens spans" role="group" aria-label={t.span}>
          {spans.map((n) => (
            <button key={n} aria-pressed={n === pick.span} onClick={() => change({ span: n })}>
              {t.spans[n]}
            </button>
          ))}
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={pick.weekend}
            onChange={(e) => change({ weekend: e.target.checked })}
          />
          <span>{t.weekend}</span>
        </label>
        <label className="gap">
          {t.check}
          <input
            type="date"
            name="day"
            min={from}
            max={to}
            value={pick.date}
            onChange={(e) => change({ date: e.target.value })}
          />
        </label>
      </section>
      {r.asked && <Day c={r.asked} id="day-asked" />}
      {!!r.best.length && <h3 className="head">{t.best}</h3>}
      <div className="picked">
        {r.best.map((c) => (
          <Day key={c.date} c={c} />
        ))}
      </div>
      {!!r.best.length && <p className="card tip">{r.todo}</p>}
      {!!r.more.length && (
        <section className="card">
          <p className="soft">{t.more}</p>
          <div className="chips" role="group" aria-label={t.more}>
            {r.more.map((d) => (
              <button
                key={d.date}
                aria-pressed={d.date === date}
                onClick={() => {
                  change({ date: d.date });
                  life.show('day-asked');
                }}
              >
                {d.name}
              </button>
            ))}
          </div>
        </section>
      )}
      {r.worst && (
        <>
          <h3 className="head">{t.worst}</h3>
          <Day c={r.worst} />
        </>
      )}
      <p className="small soft gap">{r.note}</p>
      <p className="foot small soft">{w.ui.foot}</p>
    </>
  );
}

const tone = { top: 'smooth', good: '', fair: 'mixed', plain: 'mixed', bad: 'heavy' };
function Day({ c, id }: { c: DayCard; id?: string }) {
  return (
    <article className="card ruling" id={id}>
      <span className={`tone ${tone[c.level]}`}>{c.tag}</span>
      <p className="when">{c.when}</p>
      <h3>{c.title}</h3>
      {c.lines.map((x) => (
        <p key={x}>{x}</p>
      ))}
      <div className="acts">
        <Reason about={c.when}>{c.why}</Reason>
      </div>
    </article>
  );
}
