import { useState, type ReactNode } from 'react';
import { Card, Fit, Listen, Reason, Situation, useLife } from './bits';
import { selfFor, monthYear, type YearCard } from './compose';
import {
  areaText,
  composeFront,
  yearOf,
  type Question,
  type SaidYear,
  topicView,
  type sayRun,
} from './direct';
import type { Direct } from './direct.zh';
import { readerFor } from './stage';
import type { Tone } from './luck';
import { Told } from './Told';

const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={`tone ${tone}`}>{children}</span>
);

/** Work, money and love of one year, each with its verdict first. */
/** `other` is what the year brings beside the three, under a name of its own so that it does not read as part of the last one. */
export function Areas({
  areas,
  other,
}: {
  areas: NonNullable<YearCard['areas']>;
  other?: [string, string] | false;
}) {
  return (
    <dl className="areas">
      {areas.map((a) => (
        <div key={a.id}>
          <dt>{a.name}</dt>
          <dd>
            {a.verdict && <b>{a.verdict}</b>}
            {areaText(a)}
          </dd>
        </div>
      ))}
      {other && other[1] && (
        <div>
          <dt>{other[0]}</dt>
          <dd>{other[1]}</dd>
        </div>
      )}
    </dl>
  );
}

function SituationLine({ d }: { d: Direct }) {
  const {
    w,
    saved: { job, love },
  } = useLife();
  const [open, edit] = useState(false);
  const u = d.ui;
  const chosen = [job !== null && w.situations[job], love !== null && w.loves[love]]
    .filter(Boolean)
    .join('，');
  return (
    <>
      <button className="situation" aria-expanded={open} onClick={() => edit(!open)}>
        <span>
          {u.situation}
          <b>{chosen || u.empty}</b>
        </span>
        <b>{open ? u.collapse : chosen ? u.edit : u.choose}</b>
      </button>
      {open && (
        <>
          <Situation of="job" />
          <Situation of="love" />
        </>
      )}
    </>
  );
}

function Fold({
  id,
  when,
  title,
  badge,
  children,
  open,
  onOpen,
}: {
  id: string;
  when: string;
  title: string;
  badge?: ReactNode;
  children: ReactNode;
  open?: boolean | undefined;
  onOpen?: ((open: boolean) => void) | undefined;
}) {
  return (
    <Card id={id} className="fold">
      <details open={open} onToggle={onOpen && ((e) => onOpen(e.currentTarget.open))}>
        <summary>
          {badge}
          <span>
            <small>{when}</small>
            <b>{title}</b>
          </span>
        </summary>
        <div>{children}</div>
      </details>
    </Card>
  );
}

function Squares({
  run,
  label,
  year,
  pick,
}: {
  run: ReturnType<typeof sayRun>;
  label: string;
  year: number;
  pick: (year: number) => void;
}) {
  return (
    <div className="ten" role="group" aria-label={label}>
      {run.years.map((y) => (
        <button key={y.year} className={y.sign} aria-pressed={y.year === year} onClick={() => pick(y.year)}>
          <span>{y.year}</span>
          <b>{y.tag}</b>
        </button>
      ))}
    </div>
  );
}

export function Questions({
  asks,
  deeper,
  folded = false,
}: {
  folded?: boolean;
  asks: Question[];
  deeper: (id: string) => void;
}) {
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
        if (folded)
          return (
            <Fold key={a.id} id={'q-' + a.id} when={a.q} title={a.a}>
              {body}
            </Fold>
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
type FrontProps = {
  deeper: (id: string) => void;
  d: Direct;
  focus: number;
  year: number;
  setYear: (y: number) => void;
  months: (y: number) => void;
};

export function Front(props: FrontProps) {
  const { saved } = useLife();
  // Reset the choice without remounting the situation buttons under the reader’s fingers.
  return (
    <>
      <SituationLine d={props.d} />
      <Told />
      <Reading key={`${saved.job}/${saved.love}`} {...props} />
    </>
  );
}

function Reading({ deeper, d, focus, year, setYear, months }: FrontProps) {
  const { w, chart, now, saved, show } = useLife();
  const [index, choose] = useState(0);
  const [openYear, expand] = useState<number | null>(null);
  const [picked, pickedYear] = useState(false);
  const u = d.ui;
  const f = composeFront(chart, w, d, now, focus, saved);
  const topics = f.asks.slice(0, 3);
  const remaining = f.asks.slice(3);
  const answer = topics[index]!;
  const view = topicView(answer.id);
  const run = f.ten.find((x) => x.view === view);
  const overall = f.ten[0]!;
  const name = (a: Question) => f.year.areas.find((x) => x.id === topicView(a.id))?.name ?? u.helpers;
  const other =
    year !== focus && overall.years.some((y) => y.year === year)
      ? yearOf(chart, year, w, d, readerFor(chart, now, saved), f.now?.decade)
      : null;
  const selected = other ?? f.year;
  const area = selected.areas.find((a) => a.id === view);
  // The selected area moves into the full year when opened. Show and speak it only once.
  // "Should I change jobs?" has its own answer. The work of a year shows once the reader picks one.
  const closed = openYear !== selected.year;
  const preview = closed && (answer.id !== 'job' || picked) && area;
  const verdictOf = (y: SaidYear, a: SaidYear['areas'][number]) =>
    a.id === view && (answer.a.includes(a.verdict) || answer.text.includes(y.when + '：' + a.verdict))
      ? ''
      : a.verdict;
  const verdict = area ? verdictOf(selected, area) : '';
  const when = selected.when + ((preview && preview.half) || '');
  const areasOf = (y: SaidYear) =>
    y.areas.filter((a) => a !== preview).map((a) => ({ ...a, verdict: verdictOf(y, a) }));
  const yearId = (y: SaidYear) => (y.year === year ? 'year' : 'focus');
  const years = other ? [f.year, other] : [f.year];
  const answers = f.past.map((p) => saved.fit[p.id]).filter((x) => x === 0 || x === 1);
  const yes = answers.filter((x) => x === 0).length;
  const left = f.now && Math.max(1, Math.round((f.now.decade.end.getTime() - now.getTime()) / 2629800000));
  const until = f.now ? u.until(monthYear(w, f.now.decade.end), left!) : '';
  const noon = chart.noon.decades && (chart.noon.month ? w.ui.noonTurn : w.ui.noonDecades);
  const then = f.turn ? u.then(monthYear(w, f.turn.decade.start), monthYear(w, f.turn.decade.end)) : '';
  const ten = u.ten(overall.years.length);
  const full = (y: number) => {
    expand(y);
    setYear(y);
    show('year');
  };
  const spoken = (a: Question) => `${a.q}${a.a}。${a.target ? '' : a.text}`.replaceAll('。。', '。');
  const lines = [
    {
      id: 'q-' + answer.id,
      text: spoken(answer) + (preview ? when + '，' + (verdict && verdict + '。') + preview.text : ''),
    },
    f.now && { id: 'now', text: `${until}${f.now.title}。${f.now.text}` },
    ...years.map((y) => ({
      id: yearId(y),
      text:
        `${y.when}，${y.title}。${y.areasFirst ? '' : y.brief}` +
        areasOf(y)
          .map((a) => `${a.name}：${a.verdict && a.verdict + '。'}${areaText(a)}`)
          .join('') +
        (y.areasFirst ? y.brief : ''),
    })),
    f.turn && { id: 'turn', text: `${then}：${f.turn.title}。${f.turn.text}${f.turn.tip}` },
    { id: 'ten', text: `${ten}。${overall.text}` },
    ...remaining.map((a) => ({ id: 'q-' + a.id, text: spoken(a) })),
  ].filter((x) => !!x);
  return (
    <>
      <div className="lens topics" role="group" aria-label={u.topics}>
        {topics.map((a, i) => (
          <button
            key={a.id}
            id={i === index ? undefined : 'q-' + a.id}
            aria-pressed={i === index}
            onClick={() => {
              choose(i);
              expand(null);
            }}
          >
            {name(a)}
          </button>
        ))}
      </div>
      <Card id={'q-' + answer.id} className="first">
        <div role="status">
          <p className="when">{answer.q}</p>
          <h2 className="big">{answer.a}</h2>
        </div>
        {run && (
          <Squares
            run={run}
            label={name(answer) + ten}
            year={selected.year}
            pick={(y) => {
              expand(null);
              pickedYear(true);
              setYear(y);
            }}
          />
        )}
        {answer.text && <p>{answer.text}</p>}
        {area && (
          <div className="chosen-year">
            <div role="status">
              <p className="when">{when}</p>
              {preview && (
                <>
                  {verdict && <b>{verdict}</b>}
                  <p>{preview.text}</p>
                </>
              )}
            </div>
            <button className="text" onClick={() => full(selected.year)}>
              {closed ? u.fullYear : u.yearOpen}
            </button>
          </div>
        )}
        <div className="acts">
          <Reason key={answer.id} about={answer.q}>
            {answer.why}
          </Reason>
        </div>
      </Card>
      <Listen key={`${answer.id}/${focus}/${year}`} lines={lines} />
      <h2 className="head">{u.periods}</h2>
      {f.now && (
        <Fold id="now" when={until} title={f.now.title} badge={<Badge tone={f.now.tone}>{f.now.tag}</Badge>}>
          <p>{f.now.text}</p>
          {noon && <p className="small soft gap">{noon}</p>}
          <div className="acts">
            <Reason about={until}>{f.now.why}</Reason>
          </div>
        </Fold>
      )}
      {years.map((y) => (
        <Fold
          key={y.year}
          id={yearId(y)}
          when={u.year(y.year)}
          title={y.title}
          badge={<Badge tone={y.tone}>{y.tag}</Badge>}
          open={y === selected ? openYear === y.year : undefined}
          onOpen={y === selected ? (open) => expand(open ? y.year : null) : undefined}
        >
          {!y.areasFirst && y.brief && <p>{y.brief}</p>}
          <Areas areas={areasOf(y)} other={y.areasFirst && [u.other, y.brief]} />
          <div className="acts">
            <Reason about={y.when}>{y.why}</Reason>
            <button className="text" onClick={() => months(y.year)}>
              {w.ui.monthly}
            </button>
          </div>
        </Fold>
      ))}
      {f.turn && (
        <Fold
          id="turn"
          when={then}
          title={f.turn.title}
          badge={<Badge tone={f.turn.tone}>{f.turn.tag}</Badge>}
        >
          <p>{f.turn.text}</p>
          {f.turn.tip && <p className="tip">{f.turn.tip}</p>}
          <div className="acts">
            <Reason about={then}>{f.turn.why}</Reason>
          </div>
        </Fold>
      )}
      <Fold
        id="ten"
        badge={<Badge tone="mixed">{u.tenViews[0]}</Badge>}
        when={u.range(focus, overall.years.at(-1)!.year)}
        title={ten}
      >
        <p>{overall.text}</p>
        <Squares run={overall} label={ten} year={year} pick={full} />
      </Fold>
      <h2 className="head">{u.asks}</h2>
      <Questions folded asks={remaining} deeper={deeper} />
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
