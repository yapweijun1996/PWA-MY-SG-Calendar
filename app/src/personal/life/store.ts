// One record in this browser: birth details, the other people, cards and answers.
// Its own database, because the platform shares this origin. This record is never sent; see aiTools.ts for what the AI gets.
import { isBirth } from './birth';
import { isQuestion, type Question } from './cards';
import type { Birth } from './facts';

export const looks = ['paper', 'clean', 'night'] as const;
export type Look = (typeof looks)[number];
export type Partner = { id: string; kind: number; birth: Birth };
export type Saved = {
  person: Birth;
  partners: Partner[];
  look: Look | null;
  job: number | null;
  love: number | null;
  /** Answers to "does it fit?", by part. 0 fits, 1 not really, 2 not sure. */
  fit: Record<string, number>;
  cards: Question[];
  /** The reader has read what the AI receives and wants to use it. */
  ai: boolean;
};
const name = 'my-sg-calendar-bazi';

function open<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((done, fail) => {
    if (!globalThis.indexedDB) return fail(new Error('Storage unavailable'));
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('state');
    request.onerror = () => fail(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('state', mode);
      const reply = work(tx.objectStore('state'));
      tx.oncomplete = () => (db.close(), done(reply.result));
      tx.onerror = tx.onabort = () => (db.close(), fail(tx.error));
    };
  });
}
const within = (n: unknown, count: number) =>
  Number.isInteger(n) && (n as number) >= 0 && (n as number) < count ? (n as number) : null;

export async function load(): Promise<Saved | null> {
  const raw = (await open('readonly', (s) => s.get('me'))) as Partial<Saved> | undefined;
  if (!raw || !isBirth(raw.person)) return null;
  const list = <T>(x: unknown, ok: (v: unknown) => v is T) => (Array.isArray(x) ? x.filter(ok) : []);
  const partner = (p: unknown): p is Partner =>
    !!p &&
    typeof p === 'object' &&
    typeof (p as Partner).id === 'string' &&
    within((p as Partner).kind, 5) !== null &&
    isBirth((p as Partner).birth);
  const fit = Object.entries(raw.fit ?? {}).filter(([, v]) => within(v, 3) !== null);
  return {
    person: raw.person,
    partners: list(raw.partners, partner),
    look: looks.find((l) => l === raw.look) ?? null,
    job: within(raw.job, 6),
    love: within(raw.love, 2),
    fit: Object.fromEntries(fit),
    cards: list(raw.cards, isQuestion),
    ai: raw.ai === true,
  };
}
export const save = (data: Saved) => open('readwrite', (s) => s.put(data, 'me'));
export const clearAll = () => open('readwrite', (s) => s.clear());
