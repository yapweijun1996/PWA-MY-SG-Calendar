import { selfFor } from './compose';
import { suitable, answer, ask as wording, sameQuestion, readyFor, readyLabel, type Question } from './cards';
import { Bar, Card, Reason, useLife } from './bits';
import { focusYear } from './luck';

export type AskFn = (q: Question) => void;
export const cardId = (q: Question) => `ask-${JSON.stringify(q).replace(/\W+/g, '-')}`;

/** The answer to a ready question. The page and the chat show the same one. */
export function Result({ q, pickYear }: { q: Question; pickYear: (year: number) => void }) {
  const { w, chart, now, saved } = useLife();
  if (!suitable(q, chart, w, now)) return null;
  const r = answer(q, chart, w, now, saved);
  return (
    <>
      <h3>{r.title}</h3>
      {r.years && (
        <div className="rows">
          {r.years.map((y) => (
            <button key={y.year} className={y.year === r.top ? 'top' : ''} onClick={() => pickYear(y.year)}>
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
    </>
  );
}

/** Cards the reader asked for, newest first. */
export function Asked({ ask, pickYear }: { ask: AskFn; pickYear: (year: number) => void }) {
  const { w, chart, now, saved, update } = useLife();
  const u = selfFor(w, chart, now).ui;
  const cards = saved.cards.filter((q) => suitable(q, chart, w, now));
  if (!cards.length)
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
        {cards.map((q) => {
          const r = answer(q, chart, w, now, saved);
          const label = q.tool === 'shares' ? readyLabel(q, chart, w, now) : wording(q, w);
          return (
            <Card key={cardId(q)} id={cardId(q)}>
              <p className="small soft">{label}</p>
              <Result q={q} pickYear={pickYear} />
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
  const left = readyFor(chart, w, now, focusYear(now)).filter(
    (q) => !saved.cards.some((c) => sameQuestion(c, q)),
  );
  return (
    <div className="chips">
      {left.map((q) => (
        <button key={cardId(q)} onClick={() => ask(q)}>
          {readyLabel(q, chart, w, now)}
        </button>
      ))}
    </div>
  );
}
