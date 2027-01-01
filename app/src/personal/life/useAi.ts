// The conversation with the AI, typed or spoken. It lives above the panel, which is drawn in two places, and is kept in memory only.
import { isChild } from './stage';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AiError,
  converse,
  readAccess,
  recent,
  sender,
  type Access,
  type Failure,
  type Send,
} from './aiService';
import { runAiTool, type AiPage, type Shown } from './aiTools';
import { startCall, type Call, type End, type Phase } from './call';
import { allowed, answer, readyLabel, type Question } from './cards';

type Said = { role: 'user' | 'assistant'; text: string };
export type Turn = { key: number } & (Said | { role: 'card'; card: Question; here?: boolean });
export type Trouble = Exclude<End, 'done'> | Failure | 'VOICE_CREDIT';
type Options = {
  page: () => AiPage | null;
  /** The page may move to what the AI made or talks about. */
  point: (shown: Shown, calling: boolean) => void;
};
let count = 0;

export function useAi(options: Options) {
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });
  const [access, setAccess] = useState<Access | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const [live, setLive] = useState<{
    phase: Phase;
    seconds: number;
    left: number | null;
    muted: boolean;
  } | null>(null);
  const call = useRef<Call | null>(null);
  const chat = useRef<AbortController | null>(null);

  const token = useRef('');
  /** The typed question that is being answered has its card. */
  const made = useRef(false);

  const refresh = useCallback(async () => {
    const found = await readAccess(AbortSignal.timeout(15_000));
    token.current = found.access === 'open' ? found.csrf : '';
    setAccess(found);
    return found;
  }, []);
  const spent = (left: number) =>
    setAccess((a) => (a?.access === 'open' && a.left !== undefined ? { ...a, left, credit: left > 0 } : a));
  /** Sends as whoever pays now. When that changed since the page opened, it asks once more. */
  const send: Send = async (action, body, signal) => {
    try {
      return await sender(token.current, spent)(action, body, signal);
    } catch (e) {
      if (!(e instanceof AiError && e.code === 'RELOAD') || !/^(chat|tell|live-start)$/.test(action)) throw e;
      if ((await refresh()).access !== 'open') throw e;
      signal?.throwIfAborted();
      return sender(token.current, spent)(action, body, signal);
    }
  };
  const closed = access !== null && access.access !== 'open';
  useEffect(() => {
    // When the network or the service is back.
    const again = () => document.visibilityState === 'visible' && void refresh();
    if (access === null) again();
    if (access !== null && !closed) return;
    addEventListener('online', again);
    document.addEventListener('visibilitychange', again);
    return () => {
      removeEventListener('online', again);
      document.removeEventListener('visibilitychange', again);
    };
  }, [access, closed, refresh]);
  useEffect(
    () => () => {
      call.current?.stop();
      chat.current?.abort();
    },
    [],
  );

  const add = (
    turn: { role: 'user' | 'assistant'; text: string } | { role: 'card'; card: Question; here?: boolean },
  ) => setTurns((list) => [...list, { ...turn, key: ++count }]);
  async function run(name: string, args: string) {
    const page = latest.current.page();
    if (!page) return JSON.stringify({ error: 'The chart is closed.' });
    const { output, shown } = await runAiTool(name, args, {
      ...page,
      full: made.current && !call.current,
    });
    if (shown) {
      if (shown.card) {
        made.current = true;
        add({ role: 'card', card: shown.card });
      }
      latest.current.point(shown, !!call.current);
    }
    return output;
  }
  function fail(why: Trouble) {
    setTrouble(why);
    if (why === 'NO_CREDIT') void refresh();
  }

  async function ask(text: string) {
    const page = latest.current.page();
    if (!page || busy || live || access?.access !== 'open') return;
    const abort = new AbortController();
    chat.current = abort;
    const before = turns;
    // A ready question was answered here, so the AI hears what its card said.
    const said = before.flatMap((t): Said[] => {
      if (t.role !== 'card') return [t];
      if (!t.here) return [];
      if (!allowed(t.card, page.chart, page.now)) return [];
      const { title, say } = answer(t.card, page.chart, page.w, page.now, page.saved);
      return [{ role: 'assistant', text: `${title} ${say}` }];
    });
    made.current = false;
    setBusy(true);
    setTrouble(null);
    setDraft('');
    add({ role: 'user', text });
    try {
      const reply = await converse(
        recent([...said, { role: 'user', text }]),
        page.w.lang.slice(0, 2),
        send,
        run,
        abort.signal,
      );
      add({ role: 'assistant', text: reply });
    } catch (e) {
      if (abort.signal.aborted) return;
      // The question goes back into the box, so it can be sent again.
      setTurns((list) => list.filter((t) => t.role === 'card' || before.includes(t)));
      setDraft(text);
      fail(e instanceof AiError ? e.code : 'OTHER');
    } finally {
      if (!abort.signal.aborted) setBusy(false);
    }
  }
  function phone() {
    const page = latest.current.page();
    if (!page || busy || call.current || access?.access !== 'open') return;
    setTrouble(null);
    const free = access.left !== undefined;
    // Reading aloud and a call would talk over each other.
    globalThis.speechSynthesis?.cancel();
    call.current = startCall({
      language: page.w.lang.slice(0, 2),
      hello: isChild(page.chart, page.now) ? page.w.ai.parentHello : page.w.ai.hello,
      free,
      send,
      run,
      phase: (phase, seconds, left) => {
        setLive((live) => ({ phase, seconds, left, muted: live?.muted ?? false }));
      },
      said: (role, words, fresh) =>
        setTurns((list) => {
          const at = fresh ? -1 : list.findLastIndex((t) => t.role === role);
          if (at < 0) return [...list, { key: ++count, role, text: words.trimStart() }];
          return list.map((t, i) => (i === at && t.role !== 'card' ? { ...t, text: t.text + words } : t));
        }),
      ended: (why) => {
        call.current = null;
        setLive(null);
        setTurns((list) => list.filter((t) => t.role === 'card' || t.text.trim()));
        // A call needs a whole minute of points; typing still works with fewer.
        if (why === 'NO_CREDIT' && free) setTrouble('VOICE_CREDIT');
        else if (why !== 'done') fail(why);
      },
    });
  }
  const hangUp = () => call.current?.stop();
  const mute = (muted: boolean) => {
    call.current?.mute(muted);
    setLive((live) => live && { ...live, muted });
  };
  /** A ready question, answered on this device without the AI. */
  function local(card: Question) {
    const { w, chart, now } = latest.current.page()!;
    setTrouble(null);
    add({ role: 'user', text: readyLabel(card, chart, w, now) });
    add({ role: 'card', card, here: true });
  }
  /** Another chart, or cleared data: nothing said before belongs to it. */
  function reset() {
    hangUp();
    chat.current?.abort();
    setTurns([]);
    setDraft('');
    setBusy(false);
    setTrouble(null);
  }
  return {
    access,
    send,
    turns,
    draft,
    setDraft,
    busy,
    trouble,
    live,
    ask,
    local,
    phone,
    mute,
    hangUp,
    reset,
  };
}
export type Ai = ReturnType<typeof useAi>;
