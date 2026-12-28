import { useEffect, useRef } from 'react';
import { useLife } from './bits';
import { canCall } from './call';
import { answer, type Question } from './cards';
import type { Ai, Trouble } from './useAi';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Typed questions to the AI and the button that starts a call. */
export function Talk({ ai, open, phone }: { ai: Ai; open: (q: Question) => void; phone: () => void }) {
  const { w, chart, saved, update } = useLife();
  const t = w.ai;
  const log = useRef<HTMLDivElement>(null);
  const state = ai.access;
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [ai.turns, ai.busy]);
  if (!state) return null;
  if (state.access !== 'open')
    return (
      <section className="talk">
        <p className="small soft">{t.closed[state.access]}</p>
        {state.access === 'signed-out' && (
          <a className="line" href={`/login?next=${encodeURIComponent(location.pathname)}`}>
            {t.signIn}
          </a>
        )}
      </section>
    );
  const calls = state.voice && canCall();
  if (!saved.ai)
    return (
      <section className="talk">
        <p>{calls ? t.offer : t.offerText}</p>
        <p className="small soft">{t.privacy}</p>
        <button className="go" onClick={() => update({ ai: true })}>
          {t.agree}
        </button>
      </section>
    );
  const send = () => {
    const text = ai.draft.trim();
    if (text) void ai.ask(text);
  };
  const off = ai.busy || !!ai.live || !state.credit;
  return (
    <section className="talk">
      {(ai.turns.length > 0 || ai.busy) && (
        <div className="log" role="log" aria-label={t.log} tabIndex={0} ref={log}>
          {ai.turns.map((turn) =>
            turn.role === 'card' ? (
              <button key={turn.key} className="made" onClick={() => open(turn.card)}>
                <small>{t.made}</small>
                {answer(turn.card, chart, w).title}
              </button>
            ) : (
              <p key={turn.key} className={turn.role}>
                {turn.text}
              </p>
            ),
          )}
          {ai.busy && <p className="soft">{t.thinking}</p>}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <textarea
          rows={2}
          maxLength={2000}
          aria-label={t.box}
          placeholder={t.hint}
          value={ai.draft}
          disabled={!!ai.live}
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
            if (!off) send();
          }}
        />
        <button className="go" disabled={off || !ai.draft.trim()}>
          {t.send}
        </button>
      </form>
      {calls && !ai.live && (
        <button className="line" disabled={off} onClick={phone}>
          {t.call}
        </button>
      )}
      {!state.credit && <p className="small bad">{t.trouble.NO_CREDIT}</p>}
      <Sorry why={state.credit ? ai.trouble : null} />
      <p className="small soft">{t.privacyShort}</p>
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

/** Stays on screen for the whole call, on every page of the reading. */
export function CallBar({ ai }: { ai: Ai }) {
  const { w } = useLife();
  const { phase, seconds } = ai.live!;
  return (
    <div className="callbar" role="region" aria-label={w.ai.callName}>
      <span className={`dot ${phase}`} aria-hidden="true" />
      <span role="status">{w.ai.phases[phase]}</span>
      <span className="soft">{clock(seconds)}</span>
      <button className="go" onClick={ai.hangUp}>
        {w.ai.hangUp}
      </button>
    </div>
  );
}
