import { useState } from 'react';
import { answer, ask as wording, sameQuestion, suggestions, type Question } from './cards';
import { Bar, Card, Reason, useLife } from './bits';
import { aiBrief } from './brief';
import { isChild } from './compose';
import { Talk } from './Talk';
import type { Ai } from './useAi';

export type AskFn = (q: Question) => void;
export const cardId = (q: Question) => `ask-${JSON.stringify(q).replace(/\W+/g, '-')}`;

/** Cards the reader asked for, newest first. */
export function Asked({ ask, pickYear }: { ask: AskFn; pickYear: (year: number) => void }) {
  const { w, chart, saved, update } = useLife();
  const u = w.ui;
  if (!saved.cards.length)
    return (
      <section className="empty">
        <h2>{u.cards}</h2>
        <p className="soft">{u.cardsEmpty}</p>
        <Questions ask={ask} />
      </section>
    );
  return (
    <section>
      <h2 className="head">{u.cards}</h2>
      <div className="asked">
        {saved.cards.map((q) => {
          const r = answer(q, chart, w);
          const label = wording(q, w);
          return (
            <Card key={cardId(q)} id={cardId(q)}>
              <p className="small soft">{label}</p>
              <h3>{r.title}</h3>
              {r.years && (
                <div className="rows">
                  {r.years.map((y) => (
                    <button
                      key={y.year}
                      className={y.year === r.top ? 'top' : ''}
                      onClick={() => pickYear(y.year)}
                    >
                      <b>{y.year}</b>
                      <span>{y.title}</span>
                      <small>{y.tag}</small>
                    </button>
                  ))}
                </div>
              )}
              {r.months && (
                <div className="months">
                  {r.months.map((m) => (
                    <div key={m.month} className={m.kind}>
                      <b>{m.name}</b>
                      <span>{m.tag}</span>
                    </div>
                  ))}
                </div>
              )}
              {r.shares && (
                <div className="shares">
                  {r.shares.map((s) => (
                    <div key={s.name}>
                      <span>{s.name}</span>
                      <Bar value={s.percent} />
                      <b>{s.percent}%</b>
                    </div>
                  ))}
                </div>
              )}
              {!r.years && !r.shares && <p className="gap">{r.say}</p>}
              {q.tool === 'topic' && <p className="gap">{r.say}</p>}
              <div className="acts">
                <Reason>{r.why}</Reason>
                <button
                  className="text"
                  aria-label={`${u.remove}: ${label}`}
                  onClick={() => update({ cards: saved.cards.filter((c) => c !== q) })}
                >
                  {u.remove}
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

export function Questions({ ask }: { ask: AskFn }) {
  const { w, chart, now, saved } = useLife();
  const left = suggestions(now.getFullYear(), isChild(chart, now)).filter(
    (q) => !saved.cards.some((c) => sameQuestion(c, q)),
  );
  return (
    <div className="chips">
      {left.map((q) => (
        <button key={cardId(q)} onClick={() => ask(q)}>
          {q.tool === 'years' ? w.questions.next3 : wording(q, w)}
        </button>
      ))}
    </div>
  );
}

/** The asking panel: a side column on a computer, a bottom sheet on a phone. */
export function AskPanel({ ask, ai, phone }: { ask: AskFn; ai: Ai; phone: () => void }) {
  const { w, chart, now } = useLife();
  const u = w.ui;
  const from = now.getFullYear();
  const [year, setYear] = useState(from + 1);
  const [copied, setCopied] = useState('');
  return (
    <div className="panel">
      <h2>{u.askTitle}</h2>
      <Talk ai={ai} open={ask} phone={phone} />
      <p className="small soft gap">{u.askSub}</p>
      <Questions ask={ask} />
      <form
        className="pick"
        onSubmit={(e) => {
          e.preventDefault();
          ask({ tool: 'months', year });
        }}
      >
        <label>
          {u.pickYear}
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {Array.from({ length: 21 }, (_, i) => from - 5 + i).map((y) => (
              <option key={y} value={y}>
                {w.yearName(y)}
              </option>
            ))}
          </select>
        </label>
        <button className="line">{u.monthly}</button>
      </form>
      <div className="copy">
        <button
          className="line"
          onClick={() => {
            const done =
              navigator.clipboard?.writeText(aiBrief(chart, w, now)) ?? Promise.reject(new Error());
            done.then(
              () => setCopied(u.copied),
              () => setCopied(u.copyFail),
            );
          }}
        >
          {u.copy}
        </button>
        <p className="small soft">{u.copyText}</p>
        <p className="small" role="status">
          {copied}
        </p>
      </div>
    </div>
  );
}
