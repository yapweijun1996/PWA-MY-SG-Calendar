import { useEffect, useRef, useState } from 'react';
import { Result } from './Asked';
import { Glyph, useLife } from './bits';
import { canCall } from './call';
import { sameQuestion, readyFor, readyLabel, type Question } from './cards';
import { cardOf, yearCard } from './compose';
import { pupilPage } from './circle';
import { adult, stageOf } from './stage';
import { directPage } from './direct';
import { focusYear } from './luck';
import { solarYear } from './solarYear';
import { upcomingKeys } from './reading';
import type { Ai, Trouble } from './useAi';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** The chat: typed questions, ready questions answered on this device, and calls. A side column on a computer, a full sheet on a phone. */
export function Chat({
  ai,
  ask,
  pickYear,
  close,
}: {
  ai: Ai;
  /** Answers a ready question on this device and keeps its card. */
  ask: (q: Question) => void;
  pickYear: (year: number) => void;
  close?: () => void;
}) {
  const { w, chart, saved, now } = useLife();
  const t = w.ai;
  const log = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const calling = ai.live !== null;
  useEffect(() => {
    const box = log.current!;
    if (!ai.turns.length) return;
    // A long answer starts at its question. A call and a short answer stay at the end.
    const asked = calling ? null : [...box.querySelectorAll<HTMLElement>('.user')].at(-1);
    const top =
      asked && asked.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 8;
    box.scrollTop = Math.min(top ?? Infinity, box.scrollHeight);
  }, [ai.turns, ai.busy, calling]);

  const state = ai.access;
  const open = state?.access === 'open' ? state : null;
  const calls = open?.voice && canCall();
  const next = upcomingKeys(chart, solarYear(now))[0];
  const focus = focusYear(now);
  const direct = directPage(w, chart, now);
  const stage = stageOf(chart, now);
  const first = direct && cardOf(chart, focus, w, now, saved);
  const turn =
    next && (!pupilPage(chart, w, now) || next.year - chart.born.year < adult)
      ? yearCard(chart, next, w, now, saved)
      : null;
  const ready = readyFor(chart, w, now, focusYear(now))
    .filter((q) => !saved.cards.some((c) => sameQuestion(c, q)))
    .slice(0, 3);
  const off = ai.busy || !open?.credit;
  const send = () => {
    const text = ai.draft.trim();
    if (text && !off) void ai.ask(text);
  };
  return (
    <section className="chat">
      <header>
        <h2>{w.ui.askTitle}</h2>
        {open?.left !== undefined && <small>{t.left(open.left)}</small>}
        {close && (
          <button className="ic" aria-label={w.ui.close} onClick={close}>
            <Glyph name="close" />
          </button>
        )}
      </header>
      <div className="log" role="log" aria-label={t.log} tabIndex={0} ref={log}>
        <p className="assistant">
          {stage === 'child'
            ? t.parentGreet
            : direct && first
              ? direct.ui.greet(saved.person.name, first.when, first.title)
              : t.greet(saved.person.name, turn && { when: turn.when, title: turn.title })}
        </p>
        {ai.turns.map((turn) =>
          turn.role === 'card' ? (
            <div key={turn.key} className="made">
              <Result q={turn.card} pickYear={pickYear} />
              <small>{t.made}</small>
            </div>
          ) : (
            <p key={turn.key} className={turn.role}>
              {turn.text}
            </p>
          ),
        )}
        {ai.busy && <p className="soft">{stage === 'child' ? t.parentThinking : t.thinking}</p>}
        {!ai.busy && !ai.live && ready.length > 0 && (
          <div className="chips">
            {ready.map((q) => (
              <button key={JSON.stringify(q)} onClick={() => ask(q)}>
                {readyLabel(q, chart, w, now)}
              </button>
            ))}
          </div>
        )}
        {calls && !ai.live && !ai.turns.length && (
          <button className="line talk" disabled={off} onClick={ai.phone}>
            <Glyph name="phone" />
            {t.call}
          </button>
        )}
      </div>
      <footer>
        <Sorry why={open && !open.credit ? 'NO_CREDIT' : ai.trouble} />
        {state && !open && <p className="small soft">{t.closed[state.access as keyof typeof t.closed]}</p>}
        {ai.live ? (
          <CallStrip ai={ai} />
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <textarea
              rows={1}
              maxLength={2000}
              aria-label={t.box}
              placeholder={
                stage === 'child' ? t.childHint : stage === 'teen' ? t.teenHint : (direct?.ui.hint ?? t.hint)
              }
              value={ai.draft}
              onChange={(e) => ai.setDraft(e.target.value)}
              onKeyDown={(e) => {
                // Enter sends on a computer; a phone keyboard keeps it for a new line. Input methods use it to pick words.
                if (
                  e.key !== 'Enter' ||
                  e.shiftKey ||
                  e.nativeEvent.isComposing ||
                  matchMedia('(pointer: coarse)').matches
                )
                  return;
                e.preventDefault();
                send();
              }}
            />
            {calls && !ai.draft.trim() ? (
              <button type="button" className="round" aria-label={t.call} disabled={off} onClick={ai.phone}>
                <Glyph name="phone" />
              </button>
            ) : (
              <button className="round" aria-label={t.send} disabled={off || !ai.draft.trim()}>
                <Glyph name="send" />
              </button>
            )}
          </form>
        )}
        <div className="small soft told">
          <p>{t.notice}</p>
          <button className="text" aria-expanded={more} onClick={() => setMore(!more)}>
            {more ? w.ui.whyHide : t.more}
          </button>
        </div>
        {more && <p className="small soft more">{t.privacy}</p>}
      </footer>
    </section>
  );
}

export function Sorry({ why }: { why: Trouble | null }) {
  const { w } = useLife();
  return (
    <p className="small bad" role="alert">
      {why && w.ai.trouble[why]}
    </p>
  );
}

/** The running call: what the AI is doing, the time left, mute and hang up. */
export function CallStrip({ ai, fixed = false }: { ai: Ai; fixed?: boolean }) {
  const { w, chart, now } = useLife();
  const t = w.ai;
  const { phase, seconds, left, muted } = ai.live!;
  return (
    <div className={`callbar${fixed ? ' fixed' : ''}`} role="region" aria-label={t.callName}>
      <span className={`dot ${phase}`} aria-hidden="true" />
      <span>
        <span role="status">
          {phase === 'thinking' && stageOf(chart, now) === 'child' ? t.parentThinking : t.phases[phase]}
        </span>
        <small className="soft">
          {clock(seconds)}
          {left !== null && ` · ${t.timeLeft(clock(left))}`}
        </small>
      </span>
      <button
        className="round quiet"
        aria-pressed={muted}
        aria-label={muted ? t.unmute : t.mute}
        onClick={() => ai.mute(!muted)}
      >
        <Glyph name={muted ? 'muted' : 'mic'} />
      </button>
      <button className="round end" aria-label={t.hangUp} onClick={ai.hangUp}>
        <Glyph name="hangup" />
      </button>
    </div>
  );
}
