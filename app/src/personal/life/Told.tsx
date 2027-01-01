import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AiError, type Send } from './aiService';
import { Card, useLife } from './bits';
import { personOf } from './circle';
import { isToldText } from './store';
import { canTell, tellFacts, tellKey, type Facts } from './tell';

export function Told() {
  const { chart, saved, now, w, tell } = useLife();
  const { job, love } = saved;
  const enabled = !!tell && w.lang === 'zh-Hans';
  // Typing in the adjacent chat also renders this page.
  const facts = useMemo(
    () => (enabled ? tellFacts(chart, { job, love }, now, personOf(chart, w, now, { job, love })) : null),
    [enabled, chart, job, love, now, w],
  );
  if (!enabled || (!facts && !canTell(chart, now))) return null;
  const key = facts && tellKey(facts);
  const text = saved.told?.key === key ? saved.told.text : null;
  return (
    <Card id="tell">
      <h2>让 AI 讲给你听</h2>
      {text ? (
        text.split(/\r?\n/).map(
          (line, i) =>
            line.trim() && (
              <p className="lines" key={i}>
                {line}
              </p>
            ),
        )
      ) : !facts ? (
        <p className="soft">
          {job === null || love === null
            ? '先选工作和感情，AI 才能讲。'
            : '这个还只写给上班、做生意、读书和退休的人。'}
        </p>
      ) : (
        <Request key={tell.who + '/' + key} facts={facts} send={tell.send} credit={tell.credit} />
      )}
    </Card>
  );
}

function Request({ facts, send, credit }: { facts: Facts; send: Send; credit: boolean }) {
  const { w, update } = useLife();
  const request = useRef<AbortController | null>(null);
  const [busy, wait] = useState(false);
  const [error, fail] = useState('');
  useLayoutEffect(() => {
    const leave = () => {
      request.current?.abort();
      request.current = null;
      wait(false);
    };
    addEventListener('pagehide', leave);
    return () => {
      removeEventListener('pagehide', leave);
      request.current?.abort();
    };
  }, []);

  async function ask() {
    if (request.current || !credit) return;
    const abort = new AbortController();
    request.current = abort;
    wait(true);
    fail('');
    try {
      const { text } = await send<{ text: string }>('tell', { facts }, abort.signal);
      if (abort.signal.aborted) return;
      if (!isToldText(text)) throw new AiError('OTHER');
      update({ told: { key: tellKey(facts), text } });
    } catch (e) {
      if (abort.signal.aborted) return;
      const code = e instanceof AiError ? e.code : 'OTHER';
      fail(
        code === 'OTHER' || code === 'NOT_FOUND'
          ? w.ai.closed[navigator.onLine ? 'unavailable' : 'offline']
          : w.ai.trouble[code],
      );
      request.current = null;
      wait(false);
    }
  }

  return (
    <>
      <p className="small soft">年龄、性别、工作、感情状况和算出来的结果会交给 AI，出生日期和时间不会。</p>
      <button className="go gap" disabled={busy || !credit} onClick={() => void ask()}>
        <span role="status">{busy ? w.ai.thinking : '讲给我听'}</span>
      </button>
      <small className="soft">用 AI 点数，大约 1 到 2 点</small>
      {(error || !credit) && (
        <p className="small bad" role="alert">
          {credit ? error : w.ai.trouble.NO_CREDIT}
        </p>
      )}
    </>
  );
}
