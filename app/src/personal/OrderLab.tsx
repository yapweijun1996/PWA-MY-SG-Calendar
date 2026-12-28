import { useEffect, useId, useRef, useState, type ReactElement } from 'react';
import { Icon } from '../Icons';
import type { Locale } from '../data/repository';
import { labels } from './labels';
import { pairLabels } from './pairLabels';
import { needsLabels } from './pairNeedsLabels';
import type { Needs } from './PairNeeds';
import type { Chapter } from './PairBook';
import { orderLabels } from './orderLabels';
import { codeFile, readCodeFile } from './orderCodeFile';
import {
  money,
  newCode,
  validCode,
  orderRequest,
  type Action,
  type Currency,
  type Receipt,
  type Week,
} from './orderClient';
import './orderLab.css';

type Copy = ReturnType<typeof orderLabels>;

function saveText(name: string, content: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
  link.download = name + '.txt';
  try {
    link.click();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
}

function Workbook({ weeks, locale, needs }: { weeks: Week[]; locale: Locale; needs: Needs | null }) {
  const l = orderLabels(locale);
  const people = pairLabels(locale).people,
    lines = needsLabels(locale);
  return (
    <div className="ol-paper" lang={locale}>
      <h3>{l.title}</h3>
      {needs && (
        <div className="ol-voices">
          {needs.map(
            (n, i) =>
              n && (
                <p key={i}>
                  <b>{people[i]}</b> · {lines.voices[n]}
                </p>
              ),
          )}
        </div>
      )}
      {weeks.map(({ title, intro, steps, say, reflection }, i) => (
        <section key={i}>
          <h4>
            {'0' + (i + 1)} · {title}
          </h4>
          <p>{intro}</p>
          <ol>
            {steps.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
          <p className="ol-say">“{say}”</p>
          <strong>{reflection}</strong>
        </section>
      ))}
    </div>
  );
}

function Details({ r, l, locale }: { r: Receipt; l: Copy; locale: Locale }) {
  const when = (time: number) =>
    new Date(time).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });
  return (
    <div className="ol-details">
      <strong role="status" data-order-state={r.state}>
        {money(r.currency)}
      </strong>
      <small>{r.reference}</small>
      {r.state === 'pending' && (
        <p>
          {l.limit} · {when(r.paymentUntil)}
        </p>
      )}
      {r.state === 'paid' && (
        <p>{r.available && r.accessUntil ? l.until + ' ' + when(r.accessUntil) : l.ended}</p>
      )}
      {r.refundable && r.refundUntil && (
        <p>
          {l.refundUntil} {when(r.refundUntil)}
        </p>
      )}
      {r.paid !== null && (
        <button
          type="button"
          data-order="receipt"
          className="pc-text"
          onClick={() =>
            saveText(
              'test-receipt',
              [
                l.test,
                l.title,
                r.reference,
                l.states[r.state],
                money(r.currency),
                when(r.paid!),
                ...(r.refunded !== null ? [l.states.refunded + ' · ' + when(r.refunded)] : []),
              ].join('\n'),
            )
          }
        >
          {l.receipt}
        </button>
      )}
    </div>
  );
}

type Props = { locale: Locale; needs: Needs; children: (extra?: Chapter) => ReactElement };
type Issue = keyof Copy['issues'];

export default function OrderLab({ locale, needs, children }: Props) {
  const l = orderLabels(locale),
    base = labels(locale);
  const [expanded, expand] = useState(false);
  const [currency, choose] = useState<Currency>('MYR');
  const [agreed, agree] = useState(false);
  const [restoring, restore] = useState(false);
  const [code, store] = useState('');
  const [typed, setTyped] = useState('');
  const [fileStatus, setFileStatus] = useState<'invalidFile' | 'loaded' | null>(null);
  const revision = useRef(0);
  function type(text: string) {
    revision.current++;
    setTyped(text);
    setFileStatus(null);
  }
  async function loadFile(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    type('');
    const generation = revision.current;
    const value = await readCodeFile(file).catch(() => '');
    // Ignore a late read after leaving the panel, hiding the page or typing a different code.
    if (revision.current !== generation || !input.isConnected || document.hidden) return;
    setTyped(value);
    setFileStatus(value ? 'loaded' : 'invalidFile');
  }
  const [visible, reveal] = useState(false);
  const [backed, backup] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [weeks, setWeeks] = useState<Week[] | null>(null);
  const [voices, include] = useState(false);
  const [issue, warn] = useState<Issue | null>(null);
  const [refund, confirm] = useState(false);
  const [busy, work] = useState(false);
  const request = useRef<AbortController | null>(null);
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const mask = () => {
      reveal(false);
      confirm(false);
      type('');
    };
    const hide = () => {
      if (document.hidden) mask();
    };
    document.addEventListener('visibilitychange', hide);
    document.addEventListener('chart-home', mask);
    window.addEventListener('pagehide', mask);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      document.removeEventListener('chart-home', mask);
      window.removeEventListener('pagehide', mask);
      request.current?.abort();
      request.current = null;
    };
  }, []);
  function focus() {
    requestAnimationFrame(() => {
      const h = heading.current;
      h?.focus({ preventScroll: true });
      h?.scrollIntoView({ block: 'start' });
    });
  }
  function remove() {
    setWeeks(null);
    include(false);
  }
  function reset() {
    remove();
    warn(null);
    store('');
    type('');
    restore(false);
    reveal(false);
    setReceipt(null);
    agree(false);
    backup(false);
    confirm(false);
    focus();
  }
  async function submit(action: Action, secret = code) {
    if (request.current || !validCode(secret)) return;
    const controller = new AbortController();
    request.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    work(true);
    warn(null);
    confirm(false);
    reveal(false);
    if (!code) {
      store(secret);
      type('');
    }
    try {
      const result = await orderRequest(secret, action, controller.signal);
      if (controller.signal.aborted) throw Error('uncertain');
      if (receipt && receipt.reference !== result.receipt.reference) throw Error('uncertain');
      if (result.weeks) {
        const ack = await orderRequest(secret, { type: 'received' }, controller.signal);
        if (controller.signal.aborted) throw Error('uncertain');
        if (!ack.receipt.available || ack.receipt.reference !== result.receipt.reference)
          throw Error('uncertain');
        setWeeks(result.weeks);
        setReceipt(ack.receipt);
      } else {
        setReceipt(result.receipt);
        if (!result.receipt.available) remove();
      }
    } catch (e) {
      if (request.current !== controller) return;
      const message = e instanceof Error ? e.message : '';
      warn(
        message === 'paused' || message === 'missing' || message === 'unavailable' ? message : 'uncertain',
      );
      // A lost reply can mean a successful refund. Never display an outdated paid receipt.
      setReceipt(null);
      remove();
    } finally {
      window.clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        work(false);
        focus();
      }
    }
  }
  const recover = typed.trim().toLowerCase();
  const attached = weeks && receipt?.available;
  const extra: Chapter | undefined = attached
    ? {
        id: voices ? 'workbook-voices' : 'workbook',
        title: l.title,
        body: <Workbook locale={locale} weeks={weeks} needs={voices ? needs : null} />,
      }
    : undefined;
  return (
    <>
      <section className="ol-panel pc-panel" aria-label={l.title}>
        <div className="ol-banner">
          <small>{l.test}</small>
          <h3>{l.title}</h3>
          <p>{l.free}</p>
          <button
            className="pc-text"
            type="button"
            data-order="open"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => {
              expand(!expanded);
              reveal(false);
              confirm(false);
              type('');
            }}
          >
            {expanded ? l.close : l.open}
            <Icon name="down" />
          </button>
        </div>
        <div id={id} hidden={!expanded}>
          <div className="ol-body" aria-busy={busy}>
            <h4 tabIndex={-1} ref={heading}>
              {!code ? (restoring ? l.restore : l.once) : receipt ? l.states[receipt.state] : l.code}
            </h4>
            {!code ? (
              <div className="ol-offer">
                <button
                  className="pc-text"
                  data-order="mode"
                  type="button"
                  onClick={() => {
                    type('');
                    agree(false);
                    restore(!restoring);
                    focus();
                  }}
                >
                  {restoring ? base.cancel : l.restore}
                </button>
                {!restoring ? (
                  <>
                    <p>{l.pitch}</p>
                    <p className="ol-sample">{l.sample}</p>
                    <div role="group" className="pc-switch" aria-label={l.currency}>
                      {(['MYR', 'SGD'] as const).map((c) => (
                        <button
                          type="button"
                          key={c}
                          aria-pressed={c === currency}
                          onClick={() => {
                            if (currency !== c) {
                              choose(c);
                              agree(false);
                            }
                          }}
                        >
                          {money(c)}
                        </button>
                      ))}
                    </div>
                    <p>{l.terms}</p>
                    <p>{l.privacy}</p>
                    <p>{l.policy}</p>
                    <label>
                      <input type="checkbox" checked={agreed} onChange={(e) => agree(e.target.checked)} />
                      {l.agree}
                    </label>
                    <button
                      type="button"
                      data-order="start"
                      disabled={busy || !agreed}
                      className="pc-go"
                      onClick={() => void submit({ type: 'start', currency }, newCode())}
                    >
                      {l.start + ' · ' + money(currency)}
                    </button>
                  </>
                ) : (
                  <>
                    <p>{l.protect}</p>
                    <p>{l.local}</p>
                    <label className="pc-text ol-picker">
                      {l.load}
                      <input
                        type="file"
                        accept=".txt,text/plain"
                        data-order="file"
                        onChange={(e) => void loadFile(e.currentTarget)}
                      />
                    </label>
                    {fileStatus && <p role={fileStatus === 'loaded' ? 'status' : 'alert'}>{l[fileStatus]}</p>}
                    <div className="ol-recover">
                      <label>
                        {l.code}
                        <input
                          data-order="code"
                          type="password"
                          value={typed}
                          autoComplete="off"
                          maxLength={40}
                          spellCheck={false}
                          placeholder={l.code}
                          onChange={(e) => type(e.target.value)}
                        />
                      </label>
                      <button
                        type="button"
                        data-order="recover"
                        disabled={busy || !validCode(recover)}
                        className="pc-text"
                        onClick={() => void submit({ type: 'status' }, recover)}
                      >
                        {l.retrieve}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                {receipt && <Details r={receipt} l={l} locale={locale} />}
                {(receipt?.state === 'pending' ||
                  receipt?.available ||
                  (!receipt && issue === 'uncertain')) && (
                  <div className="ol-secret">
                    <p>{l.protect}</p>
                    {visible && <code>{code}</code>}
                    <div className="ol-actions">
                      <button
                        type="button"
                        data-order="show"
                        disabled={busy}
                        className="pc-text"
                        onClick={() => reveal(!visible)}
                      >
                        {visible ? l.hide : l.show}
                      </button>
                      <button
                        type="button"
                        data-order="save"
                        disabled={busy}
                        className="pc-text"
                        onClick={() => saveText('private-test-code', codeFile(locale, code))}
                      >
                        {l.save}
                      </button>
                    </div>
                  </div>
                )}
                {issue && <p role="alert">{l.issues[issue]}</p>}
                {!issue && receipt?.state === 'pending' && (
                  <>
                    <label>
                      <input
                        type="checkbox"
                        data-order="backed"
                        checked={backed}
                        onChange={(e) => backup(e.target.checked)}
                      />
                      {l.backed}
                    </label>
                    <button
                      type="button"
                      data-order="pay"
                      disabled={busy || !backed}
                      className="pc-go"
                      onClick={() => void submit({ type: 'simulate', outcome: 'paid' })}
                    >
                      {l.pay}
                    </button>
                    <div className="ol-actions">
                      <button
                        type="button"
                        data-order="lost"
                        disabled={busy || !backed}
                        className="pc-text"
                        onClick={() => void submit({ type: 'simulate', outcome: 'lost' })}
                      >
                        {l.lost}
                      </button>
                      <button
                        type="button"
                        data-order="decline"
                        disabled={busy}
                        className="pc-text"
                        onClick={() => void submit({ type: 'simulate', outcome: 'declined' })}
                      >
                        {l.decline}
                      </button>
                      <button
                        type="button"
                        data-order="cancel"
                        disabled={busy}
                        className="pc-text"
                        onClick={() => void submit({ type: 'simulate', outcome: 'cancelled' })}
                      >
                        {l.cancel}
                      </button>
                    </div>
                  </>
                )}
                {!issue && receipt?.available && !weeks && (
                  <button
                    type="button"
                    data-order="claim"
                    disabled={busy}
                    className="pc-go"
                    onClick={() => void submit({ type: 'claim', locale })}
                  >
                    {l.claim}
                  </button>
                )}
                {attached && (
                  <>
                    <p role="status">{l.attached}</p>
                    {needs.some(Boolean) && (
                      <label>
                        <input
                          data-order="voices"
                          type="checkbox"
                          checked={voices}
                          onChange={(e) => include(e.target.checked)}
                        />
                        {l.attachNeeds}
                      </label>
                    )}
                    <button
                      type="button"
                      data-order="remove"
                      disabled={busy}
                      className="pc-text"
                      onClick={remove}
                    >
                      {l.remove}
                    </button>
                  </>
                )}
                {receipt?.issue && <p role="status">{l.reported}</p>}
                <div className="ol-actions">
                  <button
                    type="button"
                    data-order="status"
                    disabled={busy}
                    className={issue ? 'pc-go' : 'pc-text'}
                    onClick={() => void submit({ type: 'status' })}
                  >
                    {l.retry}
                  </button>
                  {!issue && receipt?.paid && !receipt.issue && (
                    <>
                      <button
                        type="button"
                        data-order="download"
                        disabled={busy}
                        className="pc-text"
                        onClick={() => void submit({ type: 'issue', kind: 'download' })}
                      >
                        {l.problem}
                      </button>
                      <button
                        type="button"
                        data-order="billing"
                        disabled={busy}
                        className="pc-text"
                        onClick={() => void submit({ type: 'issue', kind: 'billing' })}
                      >
                        {l.billing}
                      </button>
                    </>
                  )}
                  {!issue &&
                    receipt?.refundable &&
                    (refund ? (
                      <>
                        <button
                          type="button"
                          data-order="confirm"
                          disabled={busy}
                          className="pc-go"
                          onClick={() => void submit({ type: 'refund' })}
                        >
                          {l.confirm}
                        </button>
                        <button
                          type="button"
                          data-order="back"
                          disabled={busy}
                          className="pc-text"
                          onClick={() => confirm(false)}
                        >
                          {base.cancel}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        data-order="refund"
                        disabled={busy}
                        className="pc-text"
                        onClick={() => confirm(true)}
                      >
                        {l.refund}
                      </button>
                    ))}
                  <button
                    type="button"
                    data-order="reset"
                    disabled={busy}
                    className="pc-text"
                    onClick={reset}
                  >
                    {l.reset}
                  </button>
                </div>
                {busy && <p role="status">{base.busy}</p>}
              </>
            )}
          </div>
        </div>
      </section>
      {children(extra)}
    </>
  );
}
