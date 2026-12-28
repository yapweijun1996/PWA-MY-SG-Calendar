// The first screen in direct words: now, the coming year, the next turn, ten years at a glance, common questions, and a check of the past.
import type { ReactNode } from 'react';
import { Card, Fit, Listen, Reason, useLife } from './bits';
import { monthYear, type YearCard } from './compose';
import { composeFront, sayYear } from './direct';
import type { Direct } from './direct.zh';
import { judgeYear, type Tone } from './luck';

const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={`tone ${tone}`}>{children}</span>
);

/** Work, money and love of one year, each with its verdict first. */
export function Areas({ areas }: { areas: NonNullable<YearCard['areas']> }) {
  return (
    <dl className="areas">
      {areas.map((a) => (
        <div key={a.id}>
          <dt>{a.name}</dt>
          <dd>
            <b>{a.verdict}</b>
            {a.text}
          </dd>
        </div>
      ))}
    </dl>
  );
}

type Point = { tone: Tone; tag: string; title: string; text: string; tip: string; why: string };
function Verdict({
  id,
  when,
  p,
  children,
  more,
  first = false,
}: {
  id: string;
  when: string;
  p: Point;
  children?: ReactNode;
  more?: ReactNode;
  first?: boolean;
}) {
  return (
    <Card id={id} className={first ? 'first' : ''}>
      <Badge tone={p.tone}>{p.tag}</Badge>
      <p className="when">{when}</p>
      <h2 className={first ? 'big' : ''}>{p.title}</h2>
      <p>{p.text}</p>
      {children}
      <p className="tip">{p.tip}</p>
      <div className="acts">
        <Reason>{p.why}</Reason>
        {more}
      </div>
    </Card>
  );
}

export function Front({
  d,
  focus,
  year,
  setYear,
  months,
}: {
  d: Direct;
  focus: number;
  year: number;
  setYear: (y: number) => void;
  months: (y: number) => void;
}) {
  const { w, chart, now, saved } = useLife();
  const u = d.ui;
  const f = composeFront(chart, w, d, now, focus);
  const picked = year === focus ? null : f.ten.find((y) => y.year === year);
  const other = picked && sayYear(chart, judgeYear(chart, year), w, d);
  const answers = f.past.map((p) => saved.fit[p.id]).filter((x) => x === 0 || x === 1);
  const yes = answers.filter((x) => x === 0).length;
  const left = f.now && Math.max(1, Math.round((f.now.decade.end.getTime() - now.getTime()) / 2629800000));
  const monthly = (y: number) => (
    <button className="text" onClick={() => months(y)}>
      {w.ui.monthly}
    </button>
  );
  const lines = [
    f.now && { id: 'now', text: `${u.now}，${f.now.title}。${f.now.text}${f.now.tip}` },
    {
      id: year === focus ? 'year' : 'focus',
      text: `${f.year.when}，${f.year.title}。${f.year.text}${f.year.areas.map((a) => `${a.name}：${a.verdict}。${a.text}`).join('')}${f.year.tip}`,
    },
    f.turn && {
      id: 'turn',
      text: `${u.then(monthYear(w, f.turn.decade.start))}：${f.turn.title}。${f.turn.text}${f.turn.tip}`,
    },
    { id: 'ten', text: `${u.ten}。${f.run}` },
  ].filter((x) => !!x);
  return (
    <>
      {f.now && (
        <Verdict
          id="now"
          first
          when={`${u.now}，${u.age(f.now.decade.age)}到${u.age(f.now.decade.age + 9)}`}
          p={f.now}
        >
          <p className="small soft gap">{u.left(left!)}</p>
        </Verdict>
      )}
      <Listen key={focus} lines={lines} />
      <div className="grid">
        <Verdict id={year === focus ? 'year' : 'focus'} when={u.next(focus)} p={f.year} more={monthly(focus)}>
          <Areas areas={f.year.areas} />
        </Verdict>
        {f.turn && <Verdict id="turn" when={u.then(monthYear(w, f.turn.decade.start))} p={f.turn} />}
      </div>
      <Card id="ten">
        <h2>{u.ten}</h2>
        <p>{f.run}</p>
        <div className="ten" role="group" aria-label={u.ten}>
          {f.ten.map((y) => (
            <button
              key={y.year}
              className={y.tone}
              aria-pressed={y.year === year}
              onClick={() => setYear(y.year)}
            >
              <span>{y.year}</span>
              <b>{y.tag}</b>
            </button>
          ))}
        </div>
        <p className="small soft">{u.tenSub}</p>
      </Card>
      {other && (
        <Verdict key={year} id="year" when={other.when} p={other} more={monthly(year)}>
          <Areas areas={other.areas} />
        </Verdict>
      )}
      <h2 className="head">{u.asks}</h2>
      <div className="grid">
        {f.asks.map((a) => (
          <Card key={a.id} id={`q-${a.id}`}>
            <p className="when">{a.q}</p>
            <h3>{a.a}</h3>
            <p>{a.text}</p>
            <div className="acts">
              <Reason>{a.why}</Reason>
            </div>
          </Card>
        ))}
      </div>
      {f.past.length > 0 && (
        <Card id="past" className="past-check">
          <h2>{u.past}</h2>
          <p className="soft">{u.pastSub}</p>
          {f.past.map((p) => (
            <div key={p.id} className="recall">
              <p>
                <b>{p.when}</b> {p.q}
              </p>
              <Fit id={p.id} full names={u.pastFits} />
            </div>
          ))}
          {answers.length > 0 && (
            <p className="tip" role="status">
              {yes > answers.length / 2 ? u.pastGood : yes === 0 ? u.pastBad : u.pastHalf}
            </p>
          )}
          <div className="acts">
            <Reason>
              {f.past.map((p) => (
                <span key={p.id} className="row">
                  {p.why}
                </span>
              ))}
            </Reason>
          </div>
        </Card>
      )}
    </>
  );
}
