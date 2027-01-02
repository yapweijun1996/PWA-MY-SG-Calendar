import { useEffect, useMemo, useState } from 'react';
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
        <Request
          key={tell.who + '/' + key}
          id={tell.who + '/' + key}
          facts={facts}
          send={tell.send}
          credit={tell.credit}
        />
      )}
    </Card>
  );
}

/** Readings on their way, by person and facts. A paid one waits here while another tab, person or page is open. */
const going = new Map<string, Promise<string>>();

type Asked = { id: string; facts: Facts; send: Send; credit: boolean };
function Request({ id, facts, send, credit }: Asked) {
  const { w, update } = useLife();
  const [waiting, wait] = useState(() => going.get(id));
  const [error, fail] = useState('');
  useEffect(() => {
    if (!waiting) return;
    let here = true;
    waiting.then(
      (text) => {
        if (!here) return;
        going.delete(id);
        update({ told: { key: tellKey(facts), text } });
      },
      (e: unknown) => {
        if (!here) return;
        going.delete(id);
        const code = e instanceof AiError ? e.code : 'OTHER';
        fail(
          code === 'OTHER' || code === 'NOT_FOUND'
            ? w.ai.closed[navigator.onLine ? 'unavailable' : 'offline']
            : w.ai.trouble[code],
        );
        wait(undefined);
      },
    );
    return () => {
      here = false;
    };
  }, [waiting, id, facts, update, w]);

  function ask() {
    if (going.has(id) || !credit) return;
    const reading = send<{ text: string }>('tell', { facts }).then(({ text }) => {
      if (!isToldText(text)) throw new AiError('OTHER');
      return text;
    });
    // The card may be gone when it fails; the error is shown when the card is back.
    reading.catch(() => {});
    going.set(id, reading);
    fail('');
    wait(reading);
  }

  return (
    <>
      <p className="small soft">年龄、性别、工作、感情状况和算出来的结果会交给 AI，出生日期和时间不会。</p>
      <button className="go gap" disabled={!!waiting || !credit} onClick={ask}>
        <span role="status">{waiting ? w.ai.thinking : '讲给我听'}</span>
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
