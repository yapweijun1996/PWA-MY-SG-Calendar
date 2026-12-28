// BaZi alone inside the ordinary calendar. Birth details live in component state
// only: no vault, history, export or preference write. Closing removes them.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Locale } from '../data/repository';
import { formatter } from '../messages/presentation';
import { words } from '../messages/workspace';
import { Icon } from '../Icons';
import { Bazi } from './Bazi';
import { BaziDepth } from './BaziDepth';
import { BaziReading } from './BaziReading';
import { Dayun } from './Dayun';
import { Correction, Form, cityName, clock } from './BirthForm';
import { offsetLabel, resolveBirth, type CalendarKind, type ReviewedBirth } from './birthCalendar';
import { tr } from './common';
import { labels } from './labels';
import { BaziLearn } from './learn/BaziLearn';
import { content } from './learn/cards';
import { learnLocales, type LearnLocale, type Person, type Text } from './learn/contract';
import { demos } from './learn/demos';
import { analyse } from './learn/themes';
import { calculatePrivate, type PrivateBazi } from './privateAdapter';
import type { RecordInput } from './privateInput';
import { privateLabels } from './privateLabels';
import type { BirthDraft } from './readingSession';
import './charts.css';
import './ink.css';
import './private.css';

type Props = { locale: Locale; dark: boolean };
type Chart = { birth: ReviewedBirth; result: PrivateBazi; policy: number };
type View = 'learn' | 'form' | 'report';

const people: readonly Person[] = demos.map(({ id, stage, name, birth, result }) => ({
  id,
  stage,
  name,
  birth,
  chart: analyse(result, 0)!,
}));

function birthLine({ city, data }: ReviewedBirth, locale: Locale) {
  const date = formatter(locale)(data.date, { year: 'numeric', month: 'long', day: 'numeric' });
  return `${cityName(city, locale)} · ${date} · ${clock(data.minute) ?? labels(locale).unknown}`;
}

export default function BaziEntry({ locale, dark }: Props) {
  const [open, show] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const clear = () => show(false);
    window.addEventListener('pagehide', clear);
    return () => window.removeEventListener('pagehide', clear);
  }, []);
  return (
    <>
      <button className="pc-entry" ref={opener} onClick={() => show(true)} aria-haspopup="dialog">
        <Icon name="sky" />
        {labels(locale).pillars}
        <Icon name="right" />
      </button>
      {open &&
        createPortal(
          <Session
            locale={locale}
            dark={dark}
            close={() => {
              show(false);
              requestAnimationFrame(() => opener.current?.focus());
            }}
          />,
          document.body,
        )}
    </>
  );
}

function Session({ locale, dark, close }: Props & { close: () => void }) {
  const l = labels(locale),
    p = privateLabels(locale);
  const [draft, setDraft] = useState<BirthDraft | null>(null);
  const [birth, setBirth] = useState<ReviewedBirth | null>(null);
  const [chart, setChart] = useState<Chart | null>(null);
  const [view, show] = useState<View>('learn');
  const [policy, setPolicy] = useState(0);
  const [selected, select] = useState(2);
  const [busy, working] = useState(false);
  const [error, fail] = useState('');
  const pending = useRef<AbortController | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    node.querySelector('h1')?.focus({ preventScroll: true });
    return () => {
      pending.current?.abort();
      node.close();
    };
  }, []);
  useLayoutEffect(() => {
    if (view !== 'learn') dialog.current!.scrollTop = 0;
    if (view === 'report' && chart) heading.current?.focus({ preventScroll: true });
  }, [view, chart]);
  const own = useMemo(() => {
    const reading = chart && analyse(chart.result, chart.policy);
    if (!reading) return null;
    const lines = learnLocales.map((id) => [id, birthLine(chart.birth, id)]);
    return {
      id: 'own',
      name: { 'zh-Hans': '我的命盘', en: 'My chart', ms: 'Carta saya' },
      birth: Object.fromEntries(lines) as Record<LearnLocale, string> satisfies Text,
      chart: reading,
    };
  }, [chart]);

  async function run(work: (signal: AbortSignal) => Promise<Chart>) {
    pending.current?.abort();
    const request = new AbortController();
    pending.current = request;
    working(true);
    fail('');
    try {
      const next = await work(request.signal);
      if (request.signal.aborted) return;
      setBirth(next.birth);
      setChart(next);
      // Without a certain day pillar the lesson has no starting point. The full page explains why.
      if (view === 'form') show(analyse(next.result, next.policy) ? 'learn' : 'report');
    } catch (e) {
      if (!request.signal.aborted) fail(e instanceof Error ? e.message : 'engine-failed');
    } finally {
      if (pending.current === request) {
        pending.current = null;
        working(false);
      }
    }
  }
  const calculate = async (from: ReviewedBirth, rule: number, signal: AbortSignal) => {
    const result = await calculatePrivate('bazi', from.data, rule, signal);
    if (!('pillars' in result)) throw new Error('invalid-reply');
    return { birth: from, result, policy: rule };
  };
  function submit(record: RecordInput, kind: CalendarKind) {
    select(2);
    void run(async (signal) => calculate(await resolveBirth(record, kind, signal), policy, signal));
  }
  function changeRule(rule: number) {
    setPolicy(rule);
    if (!birth) return;
    setChart(null);
    void run((signal) => calculate(birth, rule, signal));
  }
  function edit() {
    pending.current?.abort();
    pending.current = null;
    working(false);
    fail('');
    show('form');
  }

  const time = birth && clock(birth.data.minute);
  // The day-boundary rule matters only for a late, unknown or solar-corrected time.
  const ruleApplies = !!birth && (time === null || time.startsWith('23:') || birth.data.longitude !== null);
  const privacy = tr(
    locale,
    '资料只在本机计算，不会保存。关闭后即清除。',
    'Calculated on this device and never saved. Closing clears it.',
    'Dikira pada peranti ini dan tidak disimpan. Menutup akan memadamnya.',
    'இந்தச் சாதனத்தில் கணக்கிடப்படும்; சேமிக்கப்படாது. மூடினால் அழியும்.',
  );
  return (
    <dialog
      ref={dialog}
      lang={locale}
      className="pc"
      data-theme={dark ? 'dark' : 'light'}
      data-palette="amber"
      data-density="roomy"
      aria-label={l.pillars}
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        close();
      }}
    >
      <div className="pc-nav">
        <div className="pc-width">
          <button className="pc-text pc-return" onClick={close}>
            <Icon name="left" />
            <span>{words(locale).almanac}</span>
          </button>
          <h1 tabIndex={-1}>{l.pillars}</h1>
          <div className="pc-tools">
            <button className="pc-end" onClick={close}>
              {l.end}
            </button>
          </div>
        </div>
      </div>
      <div className="pc-width" hidden={view !== 'learn'}>
        <BaziLearn
          locale={locale}
          content={content}
          demos={people}
          own={own}
          onEnterOwn={edit}
          onDeeper={() => show('report')}
        />
      </div>
      <div className="pc-width" hidden={view === 'learn'}>
        <button className="pc-text" onClick={() => show('learn')}>
          <Icon name="left" />
          {tr(locale, '返回课程', 'Back to the lesson', 'Kembali ke pelajaran', 'பாடத்திற்குத் திரும்பு')}
        </button>
        {view === 'form' ? (
          <div className="pc-review pc-panel">
            {birth && error && !draft ? (
              <p role="alert" className="pc-note">
                {l.failed}
              </p>
            ) : null}
            <Form
              locale={locale}
              initial={birth}
              draft={draft}
              setDraft={setDraft}
              busy={busy}
              issue={error}
              clearIssue={() => fail('')}
              review={submit}
              privacy={privacy}
              submit={p.bazi}
              baziOnly
            />
            {busy && <p role="status">{l.busy}</p>}
          </div>
        ) : !chart ? (
          <p role="status">{error ? l.failed : l.busy}</p>
        ) : (
          <>
            <div className="pc-result-head">
              <div>
                <h2 ref={heading} tabIndex={-1}>
                  {l.pillars} <span className="pc-stamp">{p.stamp}</span>
                </h2>
                <p>
                  {cityName(chart.birth.city, locale)} ·{' '}
                  {formatter(locale)(chart.birth.data.date, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}{' '}
                  · {time ?? l.unknown} ({offsetLabel(chart.birth.offsetSeconds)})
                </p>
              </div>
              <button className="pc-text" onClick={edit}>
                <Icon name="layers" />
                {p.edit}
              </button>
            </div>
            {ruleApplies && (
              <label className="pc-rule">
                {l.rule}
                <select value={policy} onChange={(e) => changeRule(Number(e.target.value))}>
                  {l.policies.bazi.map((name, i) => (
                    <option key={name} value={i}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(chart.birth.data.date < '1982-01-01' || chart.birth.data.date > '2025-12-31') && (
              <p className="pc-conditional">{p.historic}</p>
            )}
            {ruleApplies && <p className="pc-conditional">{p.limits}</p>}
            {time === null && <p className="pc-note">{p.partial}</p>}
            <Correction locale={locale} date={chart.birth.data.date} result={chart.result} baziOnly />
            <BaziReading result={chart.result} locale={locale} interactive />
            <Bazi
              locale={locale}
              policy={policy}
              selected={selected}
              onSelect={select}
              result={chart.result}
            />
            <BaziDepth locale={locale} result={chart.result} />
            <Dayun
              offsetSeconds={chart.birth.offsetSeconds}
              locale={locale}
              result={chart.result}
              date={chart.birth.data.date}
              minute={chart.birth.data.minute}
            />
          </>
        )}
        <p className="pc-caption">{p.scope}</p>
      </div>
    </dialog>
  );
}
