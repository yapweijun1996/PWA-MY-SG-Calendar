import { selfFor } from './compose';
import { useState } from 'react';
import { Asked, type AskFn } from './Asked';
import { cardOf, composeSelf, decadeCard, isChild, join, span, yearCard } from './compose';
import { Card, Fit, Glyph, Reason, useLife } from './bits';
import { pupilPage } from './circle';
import { adult } from './stage';
import { direct as chinese } from './direct.zh';
import { directPage, schoolTime, youngQuestions } from './direct';
import { Areas, Front, Questions } from './Front';
import { focusYear, lastDirect } from './luck';
import { solarYear, startYear } from './solarYear';
import { decadeAt, isKey, keyYears, readYear } from './reading';

export function Timeline({
  ask,
  year: selected,
  setYear,
  story,
  deeper,
}: {
  ask: AskFn;
  year: number;
  setYear: (y: number) => void;
  story: () => void;
  deeper: (id?: string) => void;
}) {
  const { w, chart, now, saved, show } = useLife();
  const u = selfFor(w, chart, now).ui;
  const focus = focusYear(now);
  const direct = directPage(w, chart, now);
  const young = youngQuestions(chart, w, now);
  const [more, openMore] = useState(false);
  const thisYear = solarYear(now);
  const pupil = pupilPage(chart, w, now);
  const grown = chart.born.year + adult;
  const folded = pupil && !more;
  const year = folded ? Math.min(selected, grown - 1) : selected;

  const first = chart.decades[0] && startYear(chart.decades[0]);
  // Childhood before the first ten-year period, then the periods. Without periods, only the years around now.
  const spans = [
    ...(first === undefined
      ? [{ from: thisYear - 3, to: thisYear + 6, decade: null }]
      : first > chart.born.year
        ? [{ from: chart.born.year, to: first - 1, decade: null }]
        : []),
    ...chart.decades.map((d) => {
      const from = startYear(d);
      return { from, to: from + 9, decade: d };
    }),
  ];
  // The periods end about age 100. Later years get a span of their own, without a period.
  const end = spans.at(-1)!.to;
  if (year > end) spans.push({ from: end + 1, to: Math.max(year, end + 10), decade: null });
  const visible = folded ? spans.filter((s) => s.from < grown && (!s.decade || s.decade.age < adult)) : spans;
  // A January start belongs to the preceding solar year. Keep that last school year reachable.
  const last = visible.at(-1);
  if (folded && last && last.to < grown - 1 && chart.decades.length) last.to = grown - 1;
  const current = decadeAt(chart, now);
  const at = Math.max(
    0,
    visible.findIndex((s) => year <= s.to),
  );
  const shown = visible[at]!;
  const d = shown.decade;
  const isNow = d !== null && d === chart.decades[current];
  const card = cardOf(chart, year, w, now, saved);
  const next = keyYears(
    chart,
    thisYear + 1,
    pupil ? Math.min(grown - 1, thisYear + 10) : thisYear + 10,
    1,
  )[0];
  const nextCard = next && yearCard(chart, next, w, now, saved);
  const self = composeSelf(chart, w, now, saved);
  const head = d ? decadeCard(chart, d, w, now, saved) : null;
  const years = Array.from({ length: shown.to - shown.from + 1 }, (_, i) => shown.from + i).filter(
    (y) => !folded || y < grown,
  );
  const pickYear = (y: number) => {
    setYear(y);
    show('year');
  };
  // The direct first screen holds ten years. Any other year opens the whole life below it.
  const outside = direct !== null && (year < focus || year > lastDirect(focus));
  // It stays open until the reader closes it, so choosing a year inside it never removes the pressed button.
  if (outside && !more) openMore(true);
  const life = (
    <>
      {!direct && (
        <div className="lead">
          {nextCard && (!pupil || nextCard.year !== year) && (
            <button className="next" onClick={() => pickYear(nextCard.year)}>
              <small>{u.nextKey(nextCard.when)}</small>
              <b>{nextCard.title}</b>
            </button>
          )}
          <button className="play" onClick={story}>
            <Glyph name="play" />
            {u.play}
          </button>
        </div>
      )}
      {visible.length > 1 && (
        <Decades
          label={u.eachDecade}
          at={at}
          items={visible.map((s) => {
            const here = s.decade ? s.decade === chart.decades[current] : current < 0 && thisYear <= s.to;
            return {
              key: s.from,
              past: s.to < thisYear && !here,
              top: here ? u.now : u.age(s.decade?.age ?? 0),
              name: s.decade
                ? (schoolTime(chart, w, now, s.decade)?.tag ?? w.shortThemes[s.decade.theme]!)
                : '–',
              go: () => setYear(here && thisYear >= s.from && thisYear <= s.to ? thisYear : s.from),
            };
          })}
        />
      )}
      {pupil && more && <p className="small soft">18岁起的年份和十年，讲的是长大以后的生活。</p>}
      <div className="duo">
        <section className="stage">
          {head ? (
            <>
              <p className="when">{head.when}</p>
              {(!direct || !isNow) && (
                <>
                  <h2>{head.title}</h2>
                  <p>{head.text}</p>
                </>
              )}
              {pupil && head.tip && <p className="tip">{head.tip}</p>}
              {isNow && (
                <>
                  <div className="left">
                    <i
                      style={{
                        width: `${((now.getTime() - d!.start.getTime()) / (d!.end.getTime() - d!.start.getTime())) * 100}%`,
                      }}
                    />
                  </div>
                  <p className="small soft">
                    {u.monthsLeft(Math.max(1, Math.round((d!.end.getTime() - now.getTime()) / 2629800000)))}
                  </p>
                </>
              )}
              {chart.noon.decades && (
                <p className="small soft">{chart.noon.month ? u.noonTurn : u.noonDecades}</p>
              )}
            </>
          ) : first === undefined ? (
            <p>{u.noDecades}</p>
          ) : (
            <>
              <h2>{year < first ? w.before[0] : u.afterDecades}</h2>
              {year < first && <p>{w.before[1]}</p>}
            </>
          )}
        </section>
        <div>
          <div className="years" role="group" aria-label={u.thisDecade}>
            {years.map((y) => {
              const key = isKey(readYear(chart, y));
              return (
                <button
                  key={y}
                  className={y === thisYear ? 'now' : ''}
                  aria-pressed={y === year}
                  aria-label={`${w.yearName(y)}${key ? `, ${u.key}` : ''}`}
                  onClick={() => setYear(y)}
                >
                  <span>{key ? '●' : ''}</span>
                  {y}
                </button>
              );
            })}
          </div>
          <p className="small soft">{u.dot}</p>
        </div>
      </div>
      {(!direct || outside) && (
        <Card id="year">
          <span className="tag">{card.tag}</span>
          <p className="when">{card.when}</p>
          <h2>{card.title}</h2>
          <p>{card.text}</p>
          {card.areas && year >= thisYear && <Areas areas={card.areas} />}
          {!card.areas && year >= thisYear && <p className="tip">{card.tip}</p>}
          <div className="acts">
            <Reason key={year}>{card.why}</Reason>
            <button className="text" onClick={() => ask({ tool: 'months', year })}>
              {u.monthly}
            </button>
          </div>
          {year < thisYear && (
            <>
              <p className="small soft">{u.fitAsk}</p>
              <Fit id={card.id} full />
            </>
          )}
        </Card>
      )}
    </>
  );
  return (
    <>
      {direct ? (
        <>
          <Front
            deeper={deeper}
            d={direct}
            focus={focus}
            year={year}
            setYear={(y) => (y === year || y === focus ? pickYear(y) : setYear(y))}
            months={(y) => ask({ tool: 'months', year: y })}
          />
          <button
            className="line"
            aria-expanded={more}
            onClick={() => {
              openMore(!more);
              if (more && outside) setYear(focus);
            }}
          >
            {more ? direct.ui.lifeHide : direct.ui.lifeShow}
          </button>
          {more && life}
        </>
      ) : (
        <>
          {young && (
            <div className="grid answers">
              <Questions asks={young} deeper={deeper} />
            </div>
          )}
          {life}
          {pupil && (
            <button
              className="line"
              aria-expanded={more}
              onClick={() => {
                if (more && year >= grown) setYear(Math.min(focus, grown - 1));
                openMore(!more);
              }}
            >
              {more ? chinese.ui.lifeHide : chinese.ui.lifeShow}
            </button>
          )}
        </>
      )}
      <Asked ask={ask} pickYear={pickYear} />
      {!direct && !young && !pupil && (
        <>
          <h2 className="head">{u.who}</h2>
          <article className="card">
            <h3>{self.core.title}</h3>
            <p>{self.pull ? self.core.text[1] + u.andPull(self.pull.title) : self.core.text[0]}</p>
            <button className="line" onClick={() => deeper()}>
              {u.deeper}
            </button>
          </article>
        </>
      )}
      {isChild(chart, now) && <p className="foot">{u.child}</p>}
      <p className="foot small soft">
        {chart.solarEdge && `${u.solarEdge} `}
        {u.foot}
      </p>
    </>
  );
}

function Decades({
  label,
  at,
  items,
}: {
  label: string;
  at: number;
  items: { key: number; past: boolean; top: string; name: string; go: () => void }[];
}) {
  // The strip starts at the open period, and later taps leave it where the reader scrolled.
  const [start] = useState(at);
  return (
    <div className="life" role="group" aria-label={label}>
      {items.map((x, i) => (
        <button
          key={x.key}
          className={x.past ? 'past' : ''}
          aria-pressed={i === at}
          ref={(node) => {
            if (node && i === start && !node.dataset.placed) {
              node.dataset.placed = 'yes';
              node.parentElement!.scrollLeft = node.offsetLeft - 110;
            }
          }}
          onClick={x.go}
        >
          <span>{x.top}</span>
          <b>{x.name}</b>
          <span>{x.key}</span>
        </button>
      ))}
    </div>
  );
}

/** The highlights, one screen at a time: who you are, the past, now and the future. */
export function useStory() {
  const { w, chart, now, saved } = useLife();
  const u = selfFor(w, chart, now).ui;
  const pupil = pupilPage(chart, w, now);
  const thisYear = pupil ? Math.min(now.getFullYear(), chart.born.year + adult - 1) : now.getFullYear();
  const self = composeSelf(chart, w, now, saved);
  const d = chart.decades[decadeAt(chart, now)];
  const today = d ? decadeCard(chart, d, w, now, saved) : cardOf(chart, thisYear, w, now, saved);
  const comma = w.lang === 'zh-Hans' ? '，' : ', ';
  return [
    {
      id: self.core.id,
      label: '',
      title: self.core.title,
      text: join(w, self.core.text),
      tip: '',
      why: self.core.why,
      past: false,
    },
    ...keyYears(chart, thisYear - 12, thisYear - 1, 1).map((y) => {
      const c = yearCard(chart, y, w, now, saved);
      return { ...c, label: `${u.past}${comma}${c.when}`, tip: '', past: true };
    }),
    { ...today, tip: today.tip ?? '', label: `${u.now}${comma}${d ? span(w, d) : today.when}`, past: false },
    ...keyYears(
      chart,
      thisYear + 1,
      pupil ? Math.min(thisYear + 10, chart.born.year + adult - 1) : thisYear + 10,
      2,
    ).map((y) => {
      const c = yearCard(chart, y, w, now, saved);
      return { ...c, label: `${u.future}${comma}${c.when}`, past: false };
    }),
  ];
}
export function Story({ close }: { close: () => void }) {
  const { w, chart, now } = useLife();
  const u = selfFor(w, chart, now).ui;
  const pages = useStory();
  const [page, turn] = useState(0);
  const p = pages[page]!;
  const last = page === pages.length - 1;
  return (
    <div className="story">
      <div className="bars" role="img" aria-label={u.page(page + 1, pages.length)}>
        {pages.map((x, i) => (
          <i key={x.id + i} className={i <= page ? 'on' : ''} />
        ))}
      </div>
      <button className="text shut" onClick={close}>
        {u.close}
      </button>
      <div className="page" key={page} aria-live="polite">
        {page === 0 ? (
          <p className="glyph" aria-hidden="true">
            {w.stem(chart.me).slice(-1)}
          </p>
        ) : (
          <p className="when">{p.label}</p>
        )}
        <h2>{p.title}</h2>
        <p>{p.text}</p>
        {p.tip && <p className="tip">{p.tip}</p>}
        <Reason>{p.why}</Reason>
        {p.past && (
          <>
            <p className="small soft">{u.fitAsk}</p>
            <Fit id={p.id} full />
          </>
        )}
      </div>
      <div className="move">
        {page > 0 ? (
          <button className="line" onClick={() => turn(page - 1)}>
            {u.prev}
          </button>
        ) : (
          <span />
        )}
        <button className="go" onClick={() => (last ? close() : turn(page + 1))}>
          {last ? u.end : u.next}
        </button>
      </div>
    </div>
  );
}
