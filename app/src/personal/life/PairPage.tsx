import { useEffect, useState } from 'react';
import { composePair, displayName, aboutChild, selfFor, isMinor, join, pairKind } from './compose';
import { Bar, Card, Fit, Listen, Reason, useLife } from './bits';
import { engine } from './engine';
import { buildChart, usualPolicy, type Birth, type Chart } from './facts';
import { forOwner, relations } from './relations';
import { PersonForm } from './PersonForm';
import { mostPeople, type Partner } from './store';

export const exampleOther = (name: string): Birth => ({
  name,
  sex: 'female',
  city: 'SG',
  date: '1994-08-12',
  minute: 9 * 60 + 20,
  solar: true,
  policy: usualPolicy,
});

export function PairPage({ remove }: { remove: (id: string) => void }) {
  const { w, chart, now, saved, update } = useLife();
  const u = selfFor(w, chart, now).ui;
  const [id, choose] = useState(saved.partners[0]?.id ?? '');
  const [form, open] = useState<'new' | 'edit' | null>(saved.partners.length ? null : 'new');
  const [kind, setKind] = useState(isMinor(chart, now) ? 3 : 0);
  const partner = saved.partners.find((p) => p.id === id) ?? saved.partners[0];
  if (form || !partner) {
    const edited = form === 'edit' ? partner : undefined;
    return (
      <PersonForm
        key={form ?? 'new'}
        w={w}
        now={now}
        initial={edited?.birth ?? null}
        relation={{
          label: u.kind,
          minor: isMinor(chart, now),
          kind: forOwner(edited?.kind ?? kind, isMinor(chart, now)),
          change: (k) => (edited ? patch(edited, { kind: k }) : setKind(k)),
        }}
        example={exampleOther(u.pairExampleName)}
        cancel={partner ? () => open(null) : undefined}
        done={(birth) => {
          if (edited) patch(edited, { birth });
          else {
            const next = { id: crypto.randomUUID(), kind, birth };
            update({ partners: [...saved.partners, next] });
            choose(next.id);
          }
          open(null);
        }}
      />
    );
  }
  function patch(p: Partner, change: Partial<Partner>) {
    update({ partners: saved.partners.map((x) => (x.id === p.id ? { ...x, ...change } : x)) });
  }
  return (
    <>
      <div className="chips people" role="group" aria-label={u.tabs[2]}>
        {saved.partners.map((p) => (
          <button key={p.id} aria-pressed={p.id === partner.id} onClick={() => choose(p.id)}>
            {p.birth.name}
          </button>
        ))}
        {saved.partners.length < mostPeople && (
          <button
            onClick={() => {
              setKind(isMinor(chart, now) ? 3 : 0);
              open('new');
            }}
          >
            + {u.addPair}
          </button>
        )}
      </div>
      <PairResult
        key={partner.id + JSON.stringify(partner.birth)}
        partner={partner}
        setKind={(k) => patch(partner, { kind: k })}
        edit={() => open('edit')}
        remove={() => remove(partner.id)}
      />
    </>
  );
}

export function PairResult({
  partner,
  setKind,
  edit,
  remove,
}: {
  partner: Partner;
  setKind: (kind: number) => void;
  edit: () => void;
  remove: () => void;
}) {
  const { w, chart, now, saved } = useLife();
  const u = selfFor(w, chart, now).ui;
  const [other, set] = useState<Chart | 'failed' | null>(null);
  const { birth } = partner;
  useEffect(() => {
    const abort = new AbortController();
    buildChart(birth, engine, abort.signal).then(
      (c) => set(c),
      () => abort.signal.aborted || set('failed'),
    );
    return () => abort.abort();
  }, [birth]);
  const tools = (
    <div className="acts">
      <button className="text" onClick={edit}>
        {u.edit}
      </button>
      <button className="text" onClick={remove}>
        {u.removePair}
      </button>
    </div>
  );
  if (!other || other === 'failed')
    return (
      <section className="card" role="status">
        <p>{other ? u.errOther : u.working}</p>
        {other && tools}
      </section>
    );
  const kind = pairKind(chart, other, partner.kind, now);
  const r = composePair(chart, other, birth.name, kind, w, now);
  const names = [displayName(saved.person.name, chart, w, now), birth.name];
  const lines = [
    { id: 'pair-top', text: join(w, [r.summary, r.note]) },
    ...r.parts.map((p) => ({
      id: p.id,
      text: join(w, [`${p.title}${w.lang === 'zh-Hans' ? '。' : '.'}`, ...p.text]),
    })),
    { id: 'pair-advice', text: join(w, r.advice) },
  ];
  return (
    <>
      <Card id="pair-top">
        <h2>{names.join(w.lang === 'zh-Hans' ? '和' : ' & ')}</h2>
        <div className="chips" role="group" aria-label={u.kind}>
          {relations(isMinor(chart, now), kind, isMinor(other, now)).map((i) => (
            <button key={i} aria-pressed={kind === i} onClick={() => setKind(i)}>
              {w.pairKinds[i]}
            </button>
          ))}
        </div>
        <p className="gap">{r.summary}</p>
        {!r.hourKnown && <p className="small soft">{u.timeUnknownPair}</p>}
        <p className="small soft">{r.note}</p>
        {tools}
      </Card>
      <Listen key={w.lang + kind} lines={lines} />
      <div className="grid">
        {r.parts.map((p) => (
          <Card key={p.id} id={p.id}>
            <span className={`tag ${p.tone}`}>{w.tones[p.tone]}</span>
            <p className="when">{p.area}</p>
            <h3>{p.title}</h3>
            {p.text.map((t) => (
              <p key={t} className="lines">
                {t}
              </p>
            ))}
            <div className="acts">
              <Reason>{p.why}</Reason>
              <Fit id={`${partner.id}/${p.id}`} />
            </div>
          </Card>
        ))}
      </div>
      <Card id="pair-advice">
        <h2>{aboutChild(w, chart, now) ? '两个人可以这样做' : w.pairAdviceTitle}</h2>
        <ol className="steps">
          {r.advice.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ol>
      </Card>
      <div className="grid">
        <article className="card">
          <h3>{w.pairAreas.years}</h3>
          <ul className="plan">
            {r.years.map((y) => (
              <li key={y.year} className={y.state}>
                <b>{y.year}</b>
                <span>{y.text}</span>
              </li>
            ))}
          </ul>
          <div className="acts">
            <Reason>{r.yearsWhy}</Reason>
          </div>
        </article>
        <article className="card">
          <h3>{w.tools.shares}</h3>
          <div className="shares two">
            <div className="key">
              <span />
              <span>{names[0]}</span>
              <span>{names[1]}</span>
            </div>
            {w.themes.map((name, t) => (
              <div key={name}>
                <span>{name}</span>
                {[chart, other].map((c, i) => (
                  <span key={names[i]! + i} className="half">
                    <Bar value={c.shares[t]!} />
                    <small>{c.shares[t]}%</small>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </article>
      </div>
      <p className="foot small soft">{u.foot}</p>
    </>
  );
}
