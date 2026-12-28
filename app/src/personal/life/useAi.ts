// The conversation with the AI, typed or spoken. It lives above the panel, which is drawn in two places, and is kept in memory only.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AiError, converse, readAccess, recent, sender, type Access, type Failure } from './aiService';
import { runAiTool, type AiPage, type Shown } from './aiTools';
import { startCall, type Call, type End, type Phase } from './call';
import type { Question } from './cards';

export type Turn = { key: number } & (
  { role: 'user' | 'assistant'; text: string } | { role: 'card'; card: Question }
);
export type Trouble = Exclude<End, 'done'> | Failure;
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
  const [live, setLive] = useState<{ phase: Phase; seconds: number } | null>(null);
  const call = useRef<Call | null>(null);
  const chat = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    setAccess(await readAccess(AbortSignal.timeout(15_000)));
  }, []);
  const closed = access !== null && access.access !== 'open';
  useEffect(() => {
    // After signing in on another page, or when the network is back.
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

  const add = (turn: { role: 'user' | 'assistant'; text: string } | { role: 'card'; card: Question }) =>
    setTurns((list) => [...list, { ...turn, key: ++count }]);
  async function run(name: string, args: string) {
    const page = latest.current.page();
    if (!page) return JSON.stringify({ error: 'The chart is closed.' });
    const { output, shown } = await runAiTool(name, args, page);
    if (shown) {
      if (shown.card) add({ role: 'card', card: shown.card });
      latest.current.point(shown, !!call.current);
    }
    return output;
  }
  function fail(why: Trouble) {
    setTrouble(why);
    if (why === 'SIGNED_OUT' || why === 'NO_CREDIT') void refresh();
  }

  async function ask(text: string) {
    const page = latest.current.page();
    if (!page || busy || live || access?.access !== 'open') return;
    const abort = new AbortController();
    chat.current = abort;
    const before = turns;
    const said = before.filter((t) => t.role !== 'card');
    setBusy(true);
    setTrouble(null);
    setDraft('');
    add({ role: 'user', text });
    try {
      const reply = await converse(
        recent([...said, { role: 'user', text }]),
        page.w.lang.slice(0, 2),
        sender(access.csrf),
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
    // Reading aloud and a call would talk over each other.
    globalThis.speechSynthesis?.cancel();
    call.current = startCall({
      language: page.w.lang.slice(0, 2),
      hello: page.w.ai.hello,
      send: sender(access.csrf),
      run,
      phase: (phase, seconds) => setLive({ phase, seconds }),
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
        if (why !== 'done') fail(why);
      },
    });
  }
  const hangUp = () => call.current?.stop();
  /** Another chart, or cleared data: nothing said before belongs to it. */
  function reset() {
    hangUp();
    chat.current?.abort();
    setTurns([]);
    setDraft('');
    setBusy(false);
    setTrouble(null);
  }
  return { access, turns, draft, setDraft, busy, trouble, live, ask, phone, hangUp, reset };
}
export type Ai = ReturnType<typeof useAi>;
