// One question about now, read from a Qi Men board. What it says comes from circle.ts.
import { useEffect, useState } from 'react';
import { askNow, clockOf, momentAt, type Moment, type Matter } from './ask';
import { placeName, places } from './birth';
import { Reason, useLife } from './bits';
import type { Circle } from './circle';
import { engine } from './engine';
import { isChild, isMinor } from './compose';

/** Kept by the page above. `at` is the moment of the tap, so the answer never changes under the reader. */
export type AskPick = { topic: Matter | null; place: string; at: number };

export function AskPage({
  circle,
  pick,
  setPick,
}: {
  circle: Circle;
  pick: AskPick;
  setPick: (pick: AskPick) => void;
}) {
  const { w, chart, now } = useLife();
  const { ask } = circle,
    t = ask.words;
  const [moment, setMoment] = useState<(Moment & { at: number }) | 'failed' | null>(null);
  const { at, place, topic } = pick;
  useEffect(() => {
    if (!at) return;
    const abort = new AbortController();
    momentAt(place, new Date(at), engine, abort.signal)
      .then((found) => !abort.signal.aborted && setMoment({ ...found, at }))
      .catch(() => !abort.signal.aborted && setMoment('failed'));
    return () => abort.abort();
  }, [at, place]);
  const topics = ask.topics(isMinor(chart, now));
  const ready = moment && moment !== 'failed' && moment.at === at && moment.place === place ? moment : null;
  const r =
    topic && ready && topics.some((x) => x.id === topic)
      ? askNow(circle, topic, ready, isChild(chart, now))
      : null;
  return (
    <>
      <section className="card">
        <p className="verdict">{t.what}</p>
        <div className="chips" role="group" aria-label={t.what}>
          {topics.map((x) => (
            <button
              key={x.id}
              aria-pressed={x.id === topic}
              onClick={() => setPick({ ...pick, topic: x.id, at: Date.now() })}
            >
              {x.name}
            </button>
          ))}
        </div>
        <label className="gap">
          {isChild(chart, now) ? '孩子现在在哪里？' : t.where}
          <select name="where" value={place} onChange={(e) => setPick({ ...pick, place: e.target.value })}>
            {places.map(({ region, cities }) => (
              <optgroup key={region} label={w.ui.birthPlaces[region]}>
                {cities.map((id) => (
                  <option key={id} value={id}>
                    {placeName(id, w.lang)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      </section>
      {moment === 'failed' && (
        <p role="alert" className="card">
          {t.failed}
        </p>
      )}
      {r && ready && (
        <article className="card ruling" id="ask-answer">
          <span className={`tone ${{ good: 'smooth', fair: 'mixed', bad: 'heavy' }[r.level]}`}>{r.tag}</span>
          <h3>{r.title}</h3>
          <ul className="omens">
            {r.signs.map((x) => (
              <li key={x.name} className={x.ok ? 'ok' : ''}>
                {x.name} {x.ok ? '✓' : '✗'}
              </li>
            ))}
          </ul>
          {r.lines.map((x) => (
            <p key={x}>{x}</p>
          ))}
          <p className="tip">{r.todo}</p>
          {r.level !== 'good' && (
            <p>
              <b>{r.better.length ? t.better : t.none}</b>
              {r.better.map((x) => (
                <span className="slot" key={x}>
                  {x}
                </span>
              ))}
            </p>
          )}
          <p className="small soft">{t.clock(ready.civil, ready.solar, clockOf(ready.now.end))}</p>
          <div className="acts">
            <Reason>{r.why}</Reason>
          </div>
          <details>
            <summary>{t.plate}</summary>
            <ol className="plate">
              {r.plate.map((c) => (
                <li key={c.name} className={c.mark ? 'on' : ''}>
                  <b>{c.name}</b>
                  {c.text.map((x) => (
                    <span key={x}>{x}</span>
                  ))}
                </li>
              ))}
            </ol>
          </details>
        </article>
      )}
      <p className="foot small soft">{w.ui.foot}</p>
    </>
  );
}
