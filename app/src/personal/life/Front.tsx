// The first screen in direct words: now, the coming year, the next turn, ten years at a glance, common questions, and a check of the past.
import { useState, type ReactNode } from 'react';
import { Card, Fit, Listen, Reason, Situation, useLife } from './bits';
import { ageIn, selfFor, monthYear, type YearCard } from './compose';
import { composeFront, yearOf, type Question, type SaidYear, type View } from './direct';
import type { Direct } from './direct.zh';
import { readerFor } from './stage';
import type { Tone } from './luck';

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

type Point = { tone: Tone; tag: string; title: string; text: string; tip?: string | undefined; why: string };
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
  const [label, dates] = id === 'turn' ? when.split('，') : [when];
  return (
    <Card id={id} className={first ? 'first' : ''}>
      <Badge tone={p.tone}>{p.tag}</Badge>
      <p className="when">
        {label}
        {dates && (
          <>
            <br />
            {dates}
          </>
        )}
      </p>
      <h2 className={first ? 'big' : ''}>{p.title}</h2>
      <p>{p.text}</p>
      {children}
      {p.tip && <p className="tip">{p.tip}</p>}
      <div className="acts">
        <Reason about={when}>{p.why}</Reason>
        {more}
      </div>
    </Card>
  );
}

export function Questions({ asks, deeper }: { asks: Question[]; deeper: (id: string) => void }) {
  const { w, chart, now } = useLife();
  const deeperLabel = selfFor(w, chart, now).ui.deeper;
  return (
    <>
      {asks.map((a, i) => {
        const body = a.target ? (
          <button
            className="text deeper"
            aria-label={deeperLabel + ' ' + a.q}
            onClick={() => deeper(a.target!)}
          >
            {deeperLabel}
          </button>
        ) : (
          <>
            <p>{a.text}</p>
            <div className="acts">
              <Reason about={a.q}>{a.why}</Reason>
            </div>
          </>
        );
        return (
          <Card key={a.id} id={'q-' + a.id}>
            {i < 4 ? (
              <>
                <p className="when">{a.q}</p>
                <h3>{a.a}</h3>
                {body}
              </>
            ) : (
              <details>
                <summary>
                  <span className="when">{a.q}</span>
                  <b>{a.a}</b>
                </summary>
                {body}
              </details>
            )}
          </Card>
        );
      })}
    </>
  );
}
export function Front({
  deeper,
  d,
  focus,
  year,
  setYear,
  months,
}: {
  deeper: (id: string) => void;
  d: Direct;
  focus: number;
  year: number;
  setYear: (y: number) => void;
  months: (y: number) => void;
}) {
  const { w, chart, now, saved } = useLife();
  const [view, setView] = useState<View>('all');
  const u = d.ui;
  const f = composeFront(chart, w, d, now, focus, saved);
  const shown = f.ten.find((x) => x.view === view)!;
  const picked = year !== focus && shown.years.some((y) => y.year === year);
  const other = picked ? yearOf(chart, year, w, d, readerFor(chart, now, saved), f.now?.decade) : null;
  const answers = f.past.map((p) => saved.fit[p.id]).filter((x) => x === 0 || x === 1);
  const yes = answers.filter((x) => x === 0).length;
  const left = f.now && Math.max(1, Math.round((f.now.decade.end.getTime() - now.getTime()) / 2629800000));
  const until = f.now && u.until(monthYear(w, f.now.decade.end), left!);
  const noon = chart.noon.decades && (chart.noon.month ? w.ui.noonTurn : w.ui.noonDecades);
  const ten = u.ten(shown.years.length);
  const monthly = (y: number) => (
    <button className="text" onClick={() => months(y)}>
      {w.ui.monthly}
    </button>
  );
  const point = (y: SaidYear) => ({ ...y, tip: undefined });
  const lines = [
    f.now && { id: 'now', text: `${u.now(ageIn(chart, now))}：${f.now.title}。${f.now.text}${until}` },
    {
      id: year === focus ? 'year' : 'focus',
      text: `${f.year.when}，${f.year.title}。${f.year.text}${f.year.areas.map((a) => `${a.name}：${a.verdict}。${a.text}`).join('')}`,
    },
    f.turn && {
      id: 'turn',
      text: `${u.then(monthYear(w, f.turn.decade.start), monthYear(w, f.turn.decade.end))}：${f.turn.title}。${f.turn.text}${f.turn.tip}`,
    },
    ...f.asks.map((a) => ({
      id: `q-${a.id}`,
      text: `${a.q}${a.a}。${a.target ? '' : a.text}`.replaceAll('。。', '。'),
    })),
    { id: 'ten', text: `${ten}。${f.ten[0]!.text}` },
  ].filter((x) => !!x);
  return (
    <>
      {f.now && (
        <Verdict id="now" first when={u.now(ageIn(chart, now))} p={{ ...f.now, tip: undefined }}>
          <p className="small soft gap">
            {until} {noon}
          </p>
        </Verdict>
      )}
      <div className="grid">
        <Verdict
          id={year === focus ? 'year' : 'focus'}
          when={u.year(focus)}
          p={point(f.year)}
          more={monthly(focus)}
        >
          <Areas areas={f.year.areas} />
        </Verdict>
        {f.turn && (
          <Verdict
            id="turn"
            when={u.then(monthYear(w, f.turn.decade.start), monthYear(w, f.turn.decade.end))}
            p={f.turn}
          />
        )}
      </div>
      <Listen key={focus} lines={lines} />
      <h2 className="head">{u.asks}</h2>
      <p className="small soft">{u.pick}</p>
      <Situation of="job" />
      <Situation of="love" />
      <div className="grid answers">
        <Questions asks={f.asks} deeper={deeper} />
      </div>
      <Card id="ten">
        <h2>{ten}</h2>
        <div className="lens" role="group" aria-label={ten}>
          {f.ten.map((x, i) => (
            <button key={x.view} aria-pressed={x.view === view} onClick={() => setView(x.view)}>
              {u.tenViews[i] || f.year.areas[0]!.name}
            </button>
          ))}
        </div>
        <p role="status">{shown.text}</p>
        <div className="ten" role="group" aria-label={ten}>
          {shown.years.map((y) => (
            <button
              key={y.year}
              className={y.sign}
              aria-pressed={y.year === year}
              onClick={() => setYear(y.year)}
            >
              <span>{y.year}</span>
              <b>{y.tag}</b>
            </button>
          ))}
        </div>
        <p className="small soft" role="status">
          {other ? u.tenOpen(year) : u.tenSub}
        </p>
      </Card>
      {other && (
        <Verdict key={year} id="year" when={u.year(year)} p={point(other)} more={monthly(year)}>
          <Areas areas={other.areas} />
        </Verdict>
      )}
      {f.life && (
        <Card id={f.life.id}>
          <p className="when">{d.life.head}</p>
          <h2>{f.life.title}</h2>
          <p>{f.life.text}</p>
          <div className="acts">
            <Reason about={d.life.head}>{f.life.why}</Reason>
          </div>
        </Card>
      )}
      {!f.own && (
        <Card id={f.temper.id}>
          <p className="when">{u.temper}</p>
          <p>{f.temper.text}</p>
          <div className="acts">
            <Reason about={u.temper}>{f.temper.why}</Reason>
          </div>
        </Card>
      )}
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
            <Reason about={u.past}>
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
