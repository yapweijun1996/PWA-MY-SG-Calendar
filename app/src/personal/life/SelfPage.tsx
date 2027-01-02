import { useState, type ReactNode } from 'react';
import {
  ageIn,
  adviceNow,
  composeSelf,
  isChild,
  isMinor,
  sayPart,
  selfFor,
  word,
  type Part,
} from './compose';
import { Card, Fit, Listen, Reason, Situation, useLife } from './bits';
import { personWords } from './self.zh';

/** Advice has nothing to agree with, so it only shows its reason. */
const advice = ['me-now', 'me-luck', 'me-house'];
const markOf = (part: Pick<Part, 'id' | 'mark'>) => part.mark ?? part.id;
function Foot({ part }: { part: Pick<Part, 'id' | 'why' | 'mark'> }) {
  return (
    <div className="acts">
      <Reason>{part.why}</Reason>
      {!advice.includes(part.id) && <Fit id={markOf(part)} />}
    </div>
  );
}
function Body({ part, area, children }: { part: Part; area?: string; children?: ReactNode }) {
  return (
    <Card id={part.id}>
      {area && <p className="when">{area}</p>}
      <h3>{part.title}</h3>
      {part.text.map((t) => (
        <p key={t} className="lines">
          {t}
        </p>
      ))}
      {children}
      {part.tip && <p className="tip">{part.tip}</p>}
      <Foot part={part} />
    </Card>
  );
}

const Rows = ({ rows }: { rows: { name: string; habits: string[] }[] }) =>
  rows.map((r) => (
    <div key={r.name} className="habit">
      <b>{r.name}</b>
      {r.habits.map((x) => (
        <p key={x}>{x}</p>
      ))}
    </div>
  ));

function House({ house }: { house: NonNullable<ReturnType<typeof composeSelf>['house']> }) {
  const [chosen, choose] = useState(house.first);
  const side = house.sides[chosen]!;
  return (
    <Body part={house} area={house.area}>
      <div className="ten house" role="group" aria-label={house.area}>
        {[7, 0, 1, 6, null, 2, 5, 4, 3].map((i) => {
          if (i === null) return <b key="centre">{house.centre}</b>;
          const { name, mark, good } = house.sides[i]!;
          return (
            <button
              key={i}
              className={good ? 'good' : 'bad'}
              aria-pressed={chosen === i}
              onClick={() => choose(i)}
            >
              <b>{name}</b>
              <span>{mark}</span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <b>
          {side.name} · {side.mark}
        </b>
        {side.lines.map(({ place, good, text }) => (
          <p className="lines" key={place}>
            <b className={good ? 'when' : 'bad'}>
              {place} {good ? '✓' : '✗'}
            </b>{' '}
            {text}
          </p>
        ))}
      </div>
    </Body>
  );
}

export function SelfPage({ full }: { full: () => void }) {
  const life = useLife();
  const { w, chart, now, saved, show } = life;
  const u = selfFor(w, chart, now).ui;
  const [health, openHealth] = useState(false);
  const [pillars, openPillars] = useState(false);
  const s = composeSelf(chart, w, now, saved);
  const child = isChild(chart, now);
  const sections: Record<string, string> = {
    'me-study': '学习',
    'me-talent': '长处',
    'me-home': '家人',
    'me-raise': child ? '引导' : '朋友',
    'me-trade': '长大以后',
  };
  const showNow = !child && !s.pupil && !s.young;
  const today = adviceNow(chart, w, now, saved.job, saved.love);
  const colon = w.lang === 'zh-Hans' ? '：' : ': ';
  const jumps = [...u.jumps, u.sky, u.ziwei, u.house];
  const targets = [
    showNow ? 'me-now' : null,
    'me-type',
    s.face && 'me-face',
    'me-help',
    s.career && 'me-work',
    !s.pupil && !s.young && 'me-money',
    s.love && 'me-love',
    (!s.pupil || s.young) && 'me-home',
    'me-health',
    'me-luck',
    s.time && 'me-time',
    s.sky && 'me-sky',
    s.ziwei && 'me-zw',
    s.house?.id,
  ];
  const judged = s.all.filter((p) => !advice.includes(p.id));
  const said = judged.filter((p) => saved.fit[markOf(p)] === 0).length;
  const lines = s.all
    .filter((p) => p.id !== 'me-health' || health)
    .map((p) => ({ id: p.id, text: sayPart(p, w) }));
  return (
    <>
      <Listen key={String(health) + w.lang} lines={lines} />
      <div className="jump" role="navigation" aria-label={u.deeper}>
        {targets.map(
          (id, i) =>
            id && (
              <button key={id} onClick={() => show(id)}>
                {jumps[i]}
              </button>
            ),
        )}
      </div>
      {child && !s.pupil && <p className="tip">{u.child}</p>}
      {ageIn(chart, now) < 3 && <p className="tip">{u.baby}</p>}
      <Card id={s.core.id}>
        <div className="core">
          <span className="glyph" aria-hidden="true">
            {w.stem(chart.me).slice(-1)}
          </span>
          <div>
            {(s.young || s.match) && <p className="when">{s.young ? '性格' : personWords.core}</p>}
            <h2>{s.core.title}</h2>
          </div>
        </div>
        {s.core.text.map((t) => (
          <p key={t} className="lines">
            {t}
          </p>
        ))}
        <Foot part={s.core} />
      </Card>
      {s.young?.slice(1).map((part) => (
        <Body key={part.id} part={part} area={sections[part.id]!} />
      ))}
      <div className="grid">
        {showNow && (
          <Card id="me-now">
            <h2>{u.nowTitle}</h2>
            <p className="small soft">{u.nowSub}</p>
            <Situation of="job" />
            {!isMinor(chart, now) && <Situation of="love" />}
            {(today.job || today.love) && (
              <>
                {today.lead && <p className="gap">{today.lead}</p>}
                {[today.job, today.love].map(
                  (a) =>
                    a && (
                      <p className="tip" key={a.name}>
                        <b>
                          {a.name}
                          {colon}
                        </b>
                        {a.text}
                      </p>
                    ),
                )}
                <Foot part={today} />
              </>
            )}
          </Card>
        )}
        <Card id={s.type.id}>
          <p className="small soft">{s.pupil && !child ? '你的命格' : u.yourType}</p>
          <h2>{s.type.title}</h2>
          <p className="when">{s.type.line}</p>
          <p>{s.type.text[0]}</p>
          {s.type.tip && <p className="tip">{s.type.tip}</p>}
          <Foot part={s.type} />
        </Card>
        {s.face && (
          <Card id={s.face.id}>
            <h3>{s.face.title}</h3>
            <div className="faces">
              <div>
                <small>{u.faceOut}</small>
                <p>{s.face.outer}</p>
              </div>
              <div className="in">
                <small>{u.faceIn}</small>
                <p>{s.face.inner}</p>
              </div>
            </div>
            <p>{s.face.text[0]}</p>
            <Foot part={s.face} />
          </Card>
        )}
        {s.pull && (
          <Card id={s.pull.id}>
            <p className="small soft">{u.pullHead}</p>
            <h3>{s.pull.title}</h3>
            <div className="tug">
              {s.pull.sides.map((t) => (
                <span key={t} style={{ flexGrow: chart.shares[t] }}>
                  {w.shortThemes[t]} {chart.shares[t]}%
                </span>
              ))}
            </div>
            <p>{s.pull.text[0]}</p>
            <p className="tip">{s.pull.tip}</p>
            <Foot part={s.pull} />
          </Card>
        )}
        {s.stress && <Body part={s.stress} area={u.stressHead} />}
        {s.blind && <Body part={s.blind} area={u.blindHead} />}
      </div>
      <h2 className="head">{u.life}</h2>
      <div className="grid">
        <Body part={s.help} area={u.areas.help} />
        {s.career && (
          <Body part={s.work} area={u.areas.work}>
            <p className="small soft gap">{u.consider}</p>
            <div className="tags">
              {s.work.jobs.map((j) => (
                <span key={j}>{j}</span>
              ))}
            </div>
            <p className="small soft gap">
              {u.helpFields}
              {colon}
              {s.work.fields}
            </p>
          </Body>
        )}
        {!s.young && !s.pupil && <Body part={s.money} area={s.match ? personWords.money : u.areas.money} />}
        {s.love && (
          <Body part={s.love} area={s.match ? personWords.love : u.areas.love}>
            {s.match && <Situation of="love" />}
          </Body>
        )}
        {s.match && <Body part={s.match} area={personWords.match} />}
        {!s.young && !s.pupil && <Body part={s.home} area={u.areas.home} />}
        {s.kids && <Body part={s.kids} area={u.areas.kids} />}
        {s.guide && <Body part={s.guide} area={u.areas.guide} />}
        {health ? (
          <Body part={s.health} area={u.areas.health} />
        ) : (
          <Card id="me-health">
            <p className="when">{u.areas.health}</p>
            <p>{u.healthWarn}</p>
            <button className="line" onClick={() => openHealth(true)}>
              {u.healthOpen}
            </button>
          </Card>
        )}
        <Body part={s.luck} area={u.areas.luck}>
          <Rows rows={s.luck.rows} />
        </Body>
        {s.sky && (
          <Body part={s.sky} area={u.sky}>
            <Rows rows={s.sky.rows} />
          </Body>
        )}
      </div>
      {s.ziwei && (
        <>
          <h2 className="head" id="me-zw">
            {s.ziwei.head}
          </h2>
          <p className="small soft">{s.ziwei.note}</p>
          <div className="grid">
            {s.ziwei.parts.map((part) => (
              <Body key={part.id} part={part} area={part.area} />
            ))}
          </div>
        </>
      )}
      {s.house && <House key={s.house.first} house={s.house} />}
      {s.time && (
        <Card id={s.time.id}>
          <h2>{s.time.title}</h2>
          <ol className="turns">
            {s.time.turns.map((x) => (
              <li key={x.label} className={x.now ? 'on' : ''}>
                <p className="when">{x.label}</p>
                <small>{x.when}</small>
                {!x.summaryOnly && <h3>{x.title}</h3>}
                {x.text && <p>{x.text}</p>}
              </li>
            ))}
          </ol>
          <Foot part={s.time} />
        </Card>
      )}
      {said > 0 && <p className="foot">{u.fitCount(said, judged.length)}</p>}
      <article className="card">
        {s.match && <p className="when">{personWords.pillars}</p>}
        <div className="pillars">
          {w.shortSeats.map((name, i) => {
            const p = chart.pillars[i];
            return (
              <div key={name} className={i === 2 ? 'me' : ''}>
                <small>{name}</small>
                <b>{p ? w.stem(p.stem).slice(-1) : '?'}</b>
                <b>{p ? w.branch(p.branch).slice(-1) : '?'}</b>
                {w.lang !== 'zh-Hans' && p && <small>{word(w, p).split(' ').slice(0, 2).join(' ')}</small>}
              </div>
            );
          })}
        </div>
        <div className="acts">
          <button className="text" aria-expanded={pillars} onClick={() => openPillars(!pillars)}>
            {pillars ? u.pillarsHide : u.pillars}
          </button>
          <button className="text" onClick={full}>
            {u.full}
          </button>
          {pillars && <p className="why">{u.pillarsWhy(w.stem(chart.me))}</p>}
        </div>
      </article>
      <p className="foot small soft">{u.foot}</p>
    </>
  );
}
