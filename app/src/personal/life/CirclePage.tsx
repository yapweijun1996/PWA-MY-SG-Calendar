// Several people together, or any two of them. What it says comes from circle.ts.
import { useMemo, useState } from 'react';
import { Layer, useLife } from './bits';
import {
  factsOf,
  memberOf,
  type Circle,
  type Kind,
  type Level,
  type Member,
  type PairAnswer,
} from './circle';
import type { Birth, Chart } from './facts';
import { PairResult } from './PairPage';
import type { Partner } from './store';

/** Kept by the page above, so that it survives a look at another tab. */
export type Pick = { kind: Kind; groups: Partial<Record<Kind, string[]>> };
const levels: Level[] = ['good', 'plain', 'bad'];

export function CirclePage({
  circle,
  chartOf,
  pick,
  setPick,
  add,
  edit,
  patch,
  remove,
}: {
  circle: Circle;
  chartOf: (birth: Birth) => Chart | 'failed' | undefined;
  pick: Pick;
  setPick: (pick: Pick) => void;
  add: () => void;
  edit: (id: string) => void;
  patch: (id: string, change: Partial<Partner>) => void;
  remove: (id: string) => void;
}) {
  const { w, chart, now, saved } = useLife();
  const t = circle.words;
  const [lit, light] = useState('');
  const [only, show] = useState<Level | ''>('');
  const [two, open] = useState<{ pair: string[]; kind: Kind } | null>(null);
  const [deep, dive] = useState('');
  const [full, fill] = useState('');
  const found = saved.partners.map((p) => ({ p, chart: chartOf(p.birth) }));
  const waiting = found.some((x) => !x.chart);
  const failed = found.filter((x) => x.chart === 'failed').map((x) => x.p.birth.name);
  const taken = saved.partners.some((p) => p.kind === 0);
  const charts = new Map<string, Chart>([['', chart]]);
  const people: Member[] = [memberOf(chart, now, { id: '', name: saved.person.name, kin: null, taken })];
  for (const { p, chart: c } of found) {
    if (!c || c === 'failed') continue;
    charts.set(p.id, c);
    people.push(memberOf(c, now, { id: p.id, name: p.birth.name, kin: p.kind, taken: p.kind === 0 }));
  }
  const facts = factsOf(charts, now);
  const by = (id: string) => people.find((m) => m.id === id);

  const { kind } = pick;
  const { max } = circle.kinds.find((k) => k.id === kind)!;
  const pool = circle.pool(kind, people);
  const chosen = pool.filter((m) => pick.groups[kind]?.includes(m.id));
  // Somebody who was just added comes last, and takes the last place in a full group.
  const fits = chosen.length > max ? [...chosen.slice(0, max - 1), chosen.at(-1)!] : chosen;
  const left = chosen.filter((m) => !fits.includes(m)).map((m) => m.name);
  const notice = full ? t.full(max, full) : left.length ? t.left(max, left.join('、')) : '';
  const group = fits.length > 1 ? fits : circle.start(kind, people);
  const clear = () => {
    fill('');
    light('');
    show('');
  };
  function toggle(id: string) {
    const ids = group.map((m) => m.id);
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    if (next.length < 2) return;
    if (next.length > max) return fill(by(id)!.name);
    clear();
    setPick({ ...pick, groups: { ...pick.groups, [kind]: next } });
  }
  function node(id: string) {
    const from = lit;
    show('');
    if (from && from !== id) {
      light('');
      open({ pair: [from.slice(1), id.slice(1)], kind });
    } else light(from === id ? '' : id);
  }

  const partner = saved.partners.find((p) => p.id === deep);
  if (partner)
    return (
      <>
        <button className="text" onClick={() => dive('')}>
          ‹ {t.back}
        </button>
        <PairResult
          key={partner.id}
          partner={partner}
          setKind={(k) => patch(partner.id, { kind: k })}
          edit={() => edit(partner.id)}
          remove={() => remove(partner.id)}
        />
      </>
    );

  const head = (
    <>
      <div className="lens kinds" role="group" aria-label={t.what}>
        {circle.kinds.map((k) => (
          <button
            key={k.id}
            aria-pressed={k.id === kind}
            onClick={() => {
              clear();
              setPick({ ...pick, kind: k.id });
            }}
          >
            {k.name}
          </button>
        ))}
      </div>
      <section className="card">
        <p className="soft">{t.pick(max)}</p>
        <div className="chips" role="group" aria-label={t.pick(max)}>
          {pool.map((m) => (
            <button key={m.id} aria-pressed={group.includes(m)} onClick={() => toggle(m.id)}>
              {m.name}
            </button>
          ))}
          <button onClick={add}>＋ {w.ui.addPair}</button>
        </div>
        <p className="small bad" role="status">
          {notice}
        </p>
        {!!failed.length && (
          <p className="small bad" role="status">
            {t.failed(failed.join('、'))}
          </p>
        )}
      </section>
    </>
  );
  const deeper = (ids: string[]) => {
    const other = ids.find((id) => id !== '');
    return ids.includes('') && other ? (
      <button
        className="line"
        onClick={() => {
          open(null);
          dive(other);
        }}
      >
        {t.more}
      </button>
    ) : null;
  };
  const sheet = () => {
    const [a, b] = two!.pair.map(by);
    if (!a || !b) return null;
    const views = circle.views(a, b);
    const now_ = views.includes(two!.kind) ? two!.kind : circle.natural(a, b);
    return (
      <Layer
        label={`${a.name} · ${b.name}`}
        title={names(a, b)}
        className="sheet wide"
        close={() => open(null)}
      >
        {views.length > 1 && (
          <div className="lens kinds" role="group" aria-label={t.what}>
            {views.map((k) => (
              <button key={k} aria-pressed={k === now_} onClick={() => open({ ...two!, kind: k })}>
                {t.as(circle.kinds.find((x) => x.id === k)!.name)}
              </button>
            ))}
          </div>
        )}
        <Answer r={circle.pair(now_, a, b, facts)} />
        {deeper(two!.pair)}
      </Layer>
    );
  };
  if (waiting) return <p role="status">{w.ui.working}</p>;
  if (group.length < 2)
    return (
      <>
        {head}
        <p className="card">{t.few[kind]}</p>
      </>
    );
  if (group.length === 2) {
    const [a, b] = group as [Member, Member];
    return (
      <>
        {head}
        <section className="card" id="pair-answer">
          <h2>{names(a, b)}</h2>
          <Answer r={circle.pair(kind, a, b, facts)} />
          {deeper([a.id, b.id])}
        </section>
        <p className="foot small soft">{w.ui.foot}</p>
      </>
    );
  }
  const r = circle.group(kind, group, facts);
  const litName = lit && by(lit.slice(1))?.name;
  return (
    <>
      {head}
      <section className="card" id="circle">
        <p className="verdict">
          {r.title.map((x) => (
            <span key={x}>{x}</span>
          ))}
        </p>
        <p className="soft" role="status">
          {litName ? t.only(litName) : t.whole}
        </p>
        <Map_
          r={r.pairs}
          group={group}
          lit={lit}
          only={only}
          node={node}
          line={(pair) => open({ pair, kind })}
          label={t.map}
        />
        <div className="marks">
          {levels.map((l) => (
            <button
              key={l}
              className={l}
              aria-pressed={only === l}
              onClick={() => {
                light('');
                show(only === l ? '' : l);
              }}
            >
              <i />
              {t.levels[l]}
            </button>
          ))}
        </div>
      </section>
      <div className="found">
        {r.facts.map((x) => (
          <button
            key={x.q}
            onClick={() => {
              if ('pair' in x.go) return open({ pair: x.go.pair, kind: x.go.kind });
              show('');
              light(`#${x.go.person}`);
              document.getElementById('circle')?.scrollIntoView({ block: 'start' });
            }}
          >
            <span className="soft">{x.q}</span>
            <b>{x.title}</b>
            {x.text}
          </button>
        ))}
      </div>
      {r.note && <p className="small soft gap">{r.note}</p>}
      <section className="card every">
        <p className="soft">{t.every}</p>
        {r.pairs.map((p) => (
          <button key={p.a + p.b} onClick={() => open({ pair: [p.a, p.b], kind })}>
            <b>{names(by(p.a)!, by(p.b)!)}</b>
            <span>{p.word} ›</span>
          </button>
        ))}
      </section>
      <p className="foot small soft">{w.ui.foot}</p>
      {two && sheet()}
    </>
  );
}
const names = (a: Member, b: Member) => `${a.name}和${b.name}`;

function Answer({ r }: { r: PairAnswer }) {
  return (
    <div className="answer">
      <p className="verdict">{r.verdict}</p>
      {r.two && (
        <p className={`two ${r.two.agree ? 'same' : ''}`}>
          <b>{r.two.title}</b>
          {r.two.says.map((x) => (
            <span key={x}>{x}</span>
          ))}
        </p>
      )}
      {r.turn && (
        <div className="say">
          <small>{r.turn.q}</small>
          <b>{r.turn.title}</b>
          <p>{r.turn.text}</p>
          <p>{r.turn.more}</p>
        </div>
      )}
      {r.sees.map((s) => (
        <div key={s.who} className="say">
          <small>{s.who}</small>
          <b>{s.text}</b>
        </div>
      ))}
      {r.good && (
        <div className="say">
          <small>{r.good.q}</small>
          <p>{r.good.text}</p>
        </div>
      )}
      {r.trouble && (
        <div className="say">
          <small>{r.trouble.q}</small>
          {r.trouble.lines.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </div>
      )}
      {r.todo && (
        <div className="say">
          <small>{r.todo.q}</small>
          <b>{r.todo.text}</b>
        </div>
      )}
      {r.sky && (
        <div className="say">
          <small>{r.sky.q}</small>
          <b>{r.sky.title}</b>
          {r.sky.lines.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </div>
      )}
      <p className="small soft gap">
        {r.note}
        {r.sky?.note}
      </p>
    </div>
  );
}

/** A name inside a circle: smaller when it is long, then cut. */
function label(name: string) {
  const wide = (s: string) => [...s].reduce((n, c) => n + (c.charCodeAt(0) > 0x2e7f ? 1 : 0.58), 0);
  let text = name;
  while (wide(text) > 4.4) text = `${[...text].slice(0, text.endsWith('…') ? -2 : -1).join('')}…`;
  return { text, size: Math.min(17, 57 / wide(text)) };
}
function Map_({
  r,
  group,
  lit,
  only,
  node,
  line,
  label: title,
}: {
  r: { a: string; b: string; level: Level }[];
  group: Member[];
  lit: string;
  only: Level | '';
  node: (id: string) => void;
  line: (pair: string[]) => void;
  label: string;
}) {
  const spots = useMemo(
    () =>
      group.map((_, i) => {
        const turn = -Math.PI / 2 + (i * 2 * Math.PI) / group.length;
        return [180 + 132 * Math.cos(turn), 172 + 132 * Math.sin(turn)].map((n) => Number(n.toFixed(1)));
      }),
    [group],
  );
  const spot = (id: string) => spots[group.findIndex((m) => m.id === id)]!;
  // Plain lines go below the ones that matter.
  const lines = [...r].sort((x, y) => Number(x.level !== 'plain') - Number(y.level !== 'plain'));
  return (
    <svg className="map" viewBox="0 0 360 344" role="group" aria-label={title}>
      {lines.map(({ a, b, level }) => {
        const [x1, y1] = spot(a),
          [x2, y2] = spot(b);
        const dim = (lit && lit !== `#${a}` && lit !== `#${b}`) || (only && only !== level);
        return (
          <g key={a + b} className={`link ${level}${dim ? ' dim' : ''}`} onClick={() => line([a, b])}>
            <line className="touch" {...{ x1, y1, x2, y2 }} />
            <line className="ink" {...{ x1, y1, x2, y2 }} />
          </g>
        );
      })}
      {group.map((m, i) => {
        const [x, y] = spots[i]!,
          { text, size } = label(m.name);
        return (
          <g
            key={m.id}
            className={`node${lit === `#${m.id}` ? ' on' : ''}`}
            role="button"
            tabIndex={0}
            aria-pressed={lit === `#${m.id}`}
            aria-label={m.name}
            onClick={() => node(`#${m.id}`)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              node(`#${m.id}`);
            }}
          >
            <circle cx={x} cy={y} r="33" />
            <text x={x} y={y! + 6} style={{ fontSize: size }}>
              {text}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
