import { useEffect, useRef, useState } from 'react';
import { resolveBirth } from '../birthCalendar';
import { birthRegion, firstBirthYear, isPrivateBirth } from '../privateInput';
import { clockText, nearMidnight, placeName, places } from './birth';
import type { Words } from './compose';
import { engine } from './engine';
import { birthData, buildChart, usualPolicy, type Birth, type Chart, type Sex } from './facts';

type Props = {
  w: Words;
  now: Date;
  initial: Birth | null;
  /** Present when the form is for the other person. */
  relation?: { partner: boolean; kind: number; change: (kind: number) => void; alone?: boolean };
  example: Birth;
  done: (birth: Birth, chart: Chart) => void;
  cancel?: (() => void) | undefined;
};
type Problem = 'errDate' | 'errSex' | 'errTime' | 'errLunar' | 'errClock' | 'errBoundary' | 'errOther';
const two = (n: number) => String(n).padStart(2, '0');

export function PersonForm({ w, now, initial, relation, example, done, cancel }: Props) {
  const u = w.ui;
  const today = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  const [name, setName] = useState(initial?.name ?? '');
  const [date, setDate] = useState(initial?.date ?? '');
  const [lunar, setLunar] = useState(false);
  const [parts, setParts] = useState({ year: '', month: 1, day: 1, leap: false });
  const [time, setTime] = useState(clockText(initial?.minute ?? null) ?? '');
  const [sex, setSex] = useState<Sex | ''>(initial?.sex ?? '');
  const [city, setCity] = useState(initial?.city ?? 'MY-14');
  const [solar, setSolar] = useState(initial?.solar ?? true);
  const [policy, setPolicy] = useState(initial?.policy ?? usualPolicy);
  const [problem, fail] = useState<Problem | ''>('');
  const [busy, working] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const minute = /^\d\d:\d\d/.test(time) ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5)) : null;
  const late = nearMidnight(minute, solar);

  function stop(what: Problem, field?: string) {
    fail(what);
    if (field) form.current?.querySelector<HTMLElement>(`[name=${field}]`)?.focus();
  }
  async function run(birth: Birth, kind: 'civil' | 'lunar' | 'leap') {
    request.current?.abort();
    const abort = new AbortController();
    request.current = abort;
    fail('');
    working(true);
    try {
      let next = birth;
      if (kind !== 'civil') {
        const data = birthData(birth);
        const found = await resolveBirth({ city: birth.city, data }, kind, abort.signal);
        next = { ...birth, date: found.data.date };
        if (next.date > today) throw new Error('future');
      }
      const chart = await buildChart(next, engine, abort.signal);
      if (!abort.signal.aborted) done(next, chart);
    } catch (e) {
      if (abort.signal.aborted) return;
      const code = e instanceof Error ? e.message : '';
      stop(
        code === 'boundary'
          ? 'errBoundary'
          : code.startsWith('clock-')
            ? 'errClock'
            : code === 'invalid-birth' && kind !== 'civil'
              ? 'errLunar'
              : code === 'future'
                ? 'errDate'
                : 'errOther',
      );
    } finally {
      if (request.current === abort) working(false);
    }
  }
  function submit() {
    const chosen = lunar ? `${parts.year.padStart(4, '0')}-${two(parts.month)}-${two(parts.day)}` : date;
    // A lunar date such as 30 February does not exist in the civil calendar, so the engine checks it instead.
    const probe = { date: chosen, minute: null, region: birthRegion(city), longitude: null };
    const good = lunar
      ? Number(parts.year) >= firstBirthYear && Number(parts.year) <= now.getFullYear()
      : isPrivateBirth(probe) && chosen <= today;
    if (!good) return stop('errDate', lunar ? 'lunar-year' : 'date');
    if (time && minute === null) return stop('errTime', 'time');
    if (!sex) return stop('errSex', 'sex');
    void run(
      {
        name: name.trim().slice(0, 20) || (relation ? u.other : u.me),
        sex,
        city,
        date: chosen,
        minute,
        solar,
        policy: late ? policy : usualPolicy,
      },
      !lunar ? 'civil' : parts.leap ? 'leap' : 'lunar',
    );
  }
  const numbers = (count: number) => Array.from({ length: count }, (_, i) => i + 1);
  return (
    <form
      ref={form}
      className="entry"
      noValidate
      autoComplete="off"
      aria-busy={busy}
      inert={busy}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div>
        <h2 className="big">{relation?.alone ? u.addPair : relation ? u.pairTitle : u.formTitle}</h2>
        <p className="soft">{relation ? u.pairSub : u.formSub}</p>
      </div>
      {relation && (
        <div className="lab">
          {u.kind}
          <div className="chips" role="group" aria-label={u.kind}>
            {w.pairKinds.map(
              (k, i) =>
                (i > 0 || relation.partner) && (
                  <button
                    type="button"
                    key={k}
                    aria-pressed={relation.kind === i}
                    onClick={() => relation.change(i)}
                  >
                    {k}
                  </button>
                ),
            )}
          </div>
        </div>
      )}
      <label>
        {relation ? u.pairName : u.name}
        <input
          name="name"
          value={name}
          maxLength={20}
          placeholder={relation ? undefined : u.nameHint}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      {lunar ? (
        <div className="lab">
          {u.date}
          <div className="three">
            <input
              name="lunar-year"
              inputMode="numeric"
              maxLength={4}
              placeholder={u.lunarParts[0]}
              aria-label={u.lunarParts[0]}
              aria-invalid={problem === 'errDate' || problem === 'errLunar'}
              value={parts.year}
              onChange={(e) => setParts({ ...parts, year: e.target.value.replace(/\D/g, '') })}
            />
            {(['month', 'day'] as const).map((key, i) => (
              <select
                key={key}
                aria-label={u.lunarParts[i + 1]}
                value={parts[key]}
                onChange={(e) => setParts({ ...parts, [key]: Number(e.target.value) })}
              >
                {numbers(i ? 30 : 12).map((n) => (
                  <option key={n} value={n}>
                    {n} {u.lunarParts[i + 1]!.toLowerCase()}
                  </option>
                ))}
              </select>
            ))}
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={parts.leap}
              onChange={(e) => setParts({ ...parts, leap: e.target.checked })}
            />
            {u.leap}
          </label>
        </div>
      ) : (
        <label>
          {u.date}
          <input
            type="date"
            name="date"
            min={`${firstBirthYear}-01-01`}
            max={today}
            value={date}
            aria-invalid={problem === 'errDate'}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
      )}
      <label className="check">
        <input
          type="checkbox"
          checked={lunar}
          onChange={(e) => {
            setLunar(e.target.checked);
            fail('');
          }}
        />
        {u.lunar}
      </label>
      <label>
        {u.time}
        <input type="time" name="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </label>
      {minute !== null && (
        <label className="check">
          <input type="checkbox" checked={solar} onChange={(e) => setSolar(e.target.checked)} />
          <span>
            {u.solar}
            <small>{u.solarHint}</small>
          </span>
        </label>
      )}
      {late && (
        <label>
          {u.lateRule}
          <select value={policy} onChange={(e) => setPolicy(Number(e.target.value))}>
            {u.lateRules.map((rule, i) => (
              <option key={rule} value={i}>
                {rule}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="lab">
        {u.sex}
        <div className="seg" role="group" aria-label={u.sex}>
          {(['male', 'female'] as const).map((id) => (
            <button type="button" name="sex" key={id} aria-pressed={sex === id} onClick={() => setSex(id)}>
              {u[id]}
            </button>
          ))}
        </div>
      </div>
      <label>
        {u.place}
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          {places.map(({ region, cities }) => (
            <optgroup key={region} label={u.birthPlaces[region]}>
              {cities.map((id) => (
                <option key={id} value={id}>
                  {placeName(id, w.lang)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <p className="err" role="alert">
        {problem && u[problem]}
      </p>
      <button type="submit" className="go">
        {busy ? u.working : relation?.alone ? u.goPerson : relation ? u.pairGo : u.go}
      </button>
      {cancel && (
        <button type="button" className="line" onClick={cancel}>
          {u.cancel}
        </button>
      )}
      {!initial && (
        <button type="button" className="text" onClick={() => void run(example, 'civil')}>
          {relation ? u.pairExample : u.example}
        </button>
      )}
      {!relation && <p className="soft small">{u.privacy}</p>}
    </form>
  );
}
