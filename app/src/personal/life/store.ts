// One record in this browser: birth details, the other people, cards and answers.
// Its own database, because the platform shares this origin. Only aiTools.ts and tell.ts select facts for the AI.
import { isBirth } from './birth';
import { isQuestion, type Question } from './cards';
import type { Birth } from './facts';

export const looks = ['paper', 'clean', 'night'] as const;
export type Look = (typeof looks)[number];
/** What belongs to one person: answers and cards about their own chart. */
type Own = Pick<Saved, 'job' | 'love' | 'fit' | 'cards' | 'told'>;
export type Partner = { id: string; kind: number; birth: Birth } & Partial<Own>;
export type Saved = {
  person: Birth;
  partners: Partner[];
  look: Look | null;
  job: number | null;
  love: number | null;
  /** Answers to "does it fit?", by part. 0 fits, 1 not really, 2 not sure. */
  fit: Record<string, number>;
  cards: Question[];
  told?: { key: string; text: string } | null;
};
export const isToldText = (text: unknown): text is string =>
  typeof text === 'string' && text.length <= 2000 && !!text.trim();
const name = 'my-sg-calendar-bazi';
export const mostPeople = 12;

/** What the owner is to a person of each kind: a child of theirs has them as a parent. */
const back = [0, 2, 1, 3, 4, 5, 6, 7, 5];
/** The record as the chosen person sees it. Without an id it is the owner's own. */
export function viewOf(data: Saved, id: string): Saved {
  const p = data.partners.find((x) => x.id === id);
  if (!p) return data;
  return {
    look: data.look,
    person: p.birth,
    partners: [{ id: 'owner', kind: back[p.kind]!, birth: data.person }],
    job: p.job ?? null,
    love: p.love ?? null,
    fit: p.fit ?? {},
    cards: p.cards ?? [],
    told: p.told ?? null,
  };
}
/** Writes a change of that view to where it belongs. The list of people is never written from a view. */
export function patchView(data: Saved, id: string, patch: Partial<Saved>): Saved {
  if (!data.partners.some((x) => x.id === id)) return { ...data, ...patch };
  const { look, person, ...own } = patch;
  delete own.partners;
  return {
    ...data,
    ...(look !== undefined && { look }),
    partners: data.partners.map((p) =>
      p.id === id ? { ...p, ...own, ...(person && { birth: person }) } : p,
    ),
  };
}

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
    within((p as Partner).kind, back.length) !== null &&
    isBirth((p as Partner).birth);
  const own = (x: Partial<Own>): Own => ({
    job: within(x.job, 6),
    love: within(x.love, 2),
    fit: Object.fromEntries(Object.entries(x.fit ?? {}).filter(([, v]) => within(v, 3) !== null)),
    cards: list(x.cards, isQuestion),
    told:
      typeof x.told?.key === 'string' && isToldText(x.told.text)
        ? { key: x.told.key, text: x.told.text }
        : null,
  });
  return {
    person: raw.person,
    partners: list(raw.partners, partner).map((p) => ({ id: p.id, kind: p.kind, birth: p.birth, ...own(p) })),
    look: looks.find((l) => l === raw.look) ?? null,
    ...own(raw),
  };
}
export const save = (data: Saved) => open('readwrite', (s) => s.put(data, 'me'));
export const clearAll = () => open('readwrite', (s) => s.clear());
