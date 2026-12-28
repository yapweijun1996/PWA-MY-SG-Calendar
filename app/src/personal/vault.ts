import type { Locale } from '../data/repository';
import { capitals } from '../domain/capitals';
import { birthRegion, isPrivateBirth, type RecordInput } from './privateInput';

export type Profile = { nickname: string; record: RecordInput; favorite?: boolean; partner?: boolean };
export type Snapshot = { kind: 'personal' | 'pair'; locale: Locale; savedAt: number; text: string };
export const historyLimit = 10;
export const textLimit = 131072;
// Leave room for JSON escaping, base64 and the original profile data.
export const maxEnvelope = 12 * 1024 * 1024;
export type Vault = {
  profiles: Profile[];
  reports: Snapshot[];
  key: CryptoKey;
  salt: string;
  revision: string | null;
};
export const profileLimit = 25;
export const minPhrase = 15;

const database = 'my-sg-calendar-chart-vault';
const store = 'encrypted';
const slot = 'profiles';
const context = new TextEncoder().encode('my-sg-calendar/chart-profiles/v1');
const iterations = 600_000;

export class VaultConflict extends Error {}

// Compare the entire original envelope inside the write transaction. Encryption
// happens beforehand so no transaction waits for Web Crypto or another tab.
async function transact(signal: AbortSignal, change?: { before: string | null; after: string | null }) {
  signal.throwIfAborted();
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(database, 1);
    let blocked = false;
    request.onupgradeneeded = () => request.result.createObjectStore(store);
    request.onblocked = () => {
      blocked = true;
      reject(new Error('blocked'));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      if (blocked) request.result.close();
      else resolve(request.result);
    };
  });
  try {
    signal.throwIfAborted();
    return await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(store, change ? 'readwrite' : 'readonly');
      const abort = () => {
        if (tx.error === null) {
          // An abort may race with an already committed transaction.
          try {
            tx.abort();
          } catch {
            /* Already finished. */
          }
        }
      };
      signal.addEventListener('abort', abort, { once: true });
      const target = tx.objectStore(store);
      const read = target.get(slot);
      let result: string | null = null;
      let conflict = false;
      tx.onabort = () => {
        signal.removeEventListener('abort', abort);
        reject(conflict ? new VaultConflict() : new Error('storage'));
      };
      tx.oncomplete = () => {
        signal.removeEventListener('abort', abort);
        resolve(result);
      };
      read.onsuccess = () => {
        const stored: unknown = read.result;
        if (
          stored !== undefined &&
          (typeof stored !== 'string' || !stored.length || stored.length > maxEnvelope)
        ) {
          tx.abort();
          return;
        }
        result = stored ?? null;
        if (!change) return;
        if (change.before !== result) {
          conflict = true;
          tx.abort();
        } else if (change.after === null) target.delete(slot);
        else target.put(change.after, slot);
      };
    });
  } finally {
    db.close();
  }
}

export async function readVault(signal: AbortSignal) {
  if (!globalThis.crypto?.subtle) throw new Error('web-crypto');
  return transact(signal);
}

function encode(bytes: Uint8Array) {
  // Reports can exceed the argument limit of String.fromCharCode.
  const chunks: string[] = [];
  for (let i = 0; i < bytes.length; i += 16384)
    chunks.push(String.fromCharCode(...bytes.subarray(i, i + 16384)));
  return btoa(chunks.join(''));
}

function decode(text: unknown, length?: number) {
  if (typeof text !== 'string') throw new Error('envelope');
  const bytes = Uint8Array.from(atob(text), (char) => char.charCodeAt(0));
  if ((length !== undefined && bytes.length !== length) || encode(bytes) !== text)
    throw new Error('envelope');
  return bytes;
}

function validProfile(profile: unknown): profile is Profile {
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) return false;
  if (
    Object.entries(profile).some(
      ([key, value]) =>
        key !== 'nickname' &&
        key !== 'record' &&
        !((key === 'favorite' || key === 'partner') && typeof value === 'boolean'),
    )
  )
    return false;
  const { nickname, record } = profile as Partial<Profile>;
  if (
    typeof nickname !== 'string' ||
    nickname.length > 40 ||
    /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(nickname)
  )
    return false;
  if (!record || typeof record !== 'object' || Object.keys(record).length !== 2) return false;
  const { city, data } = record;
  return (
    typeof city === 'string' &&
    Object.hasOwn(capitals, city) &&
    isPrivateBirth(data) &&
    data.region === birthRegion(city) &&
    (data.longitude === null || data.longitude === capitals[city]!.longitude)
  );
}
function checkProfiles(profiles: unknown): asserts profiles is Profile[] {
  if (!Array.isArray(profiles) || profiles.length > profileLimit || !profiles.every(validProfile))
    throw new Error('profiles');
}

function checkReports(reports: unknown): asserts reports is Snapshot[] {
  if (
    !Array.isArray(reports) ||
    reports.length > historyLimit ||
    !reports.every((r: unknown) => {
      if (!r || typeof r !== 'object' || Object.keys(r).length !== 4) return false;
      const { kind, locale, savedAt, text } = r as Partial<Snapshot>;
      return (
        (kind === 'personal' || kind === 'pair') &&
        (locale === 'zh-Hans' || locale === 'en' || locale === 'ms' || locale === 'ta') &&
        typeof savedAt === 'number' &&
        Number.isSafeInteger(savedAt) &&
        savedAt > 0 &&
        savedAt <= 8640000000000000 &&
        typeof text === 'string' &&
        text.length <= textLimit &&
        text.trim().length > 0
      );
    })
  )
    throw new Error('reports');
}

export async function unlockVault(revision: string | null, phrase: string): Promise<Vault> {
  if (Array.from(phrase.trim()).length < minPhrase || phrase.length > 256) throw new Error('phrase');
  if (revision !== null && revision.length > maxEnvelope) throw new Error('envelope');
  const envelope = revision === null ? null : JSON.parse(revision);
  if (revision !== null && (envelope?.version !== 1 || Object.keys(envelope).length !== 4))
    throw new Error('envelope');
  const salt = envelope ? decode(envelope.salt, 16) : crypto.getRandomValues(new Uint8Array(16));
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(phrase), 'PBKDF2', false, [
    'deriveKey',
  ]);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', iterations, salt },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
  let profiles: unknown = [];
  let reports: unknown = [];
  if (envelope) {
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: decode(envelope.iv, 12), additionalData: context, tagLength: 128 },
      key,
      decode(envelope.ciphertext),
    );
    const payload = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(plain));
    // The original encrypted payload is a profile array; do not migrate on read.
    if (Array.isArray(payload)) profiles = payload;
    else if (payload && typeof payload === 'object' && Object.keys(payload).length === 2) {
      profiles = payload.profiles;
      reports = payload.reports;
    } else throw new Error('profiles');
  }
  checkProfiles(profiles);
  checkReports(reports);
  return { profiles, reports, key, salt: encode(salt), revision };
}

export async function saveVault(
  vault: Vault,
  profiles: Profile[],
  signal: AbortSignal,
  reports: Snapshot[] = vault.reports,
): Promise<Vault | null> {
  signal.throwIfAborted();
  checkProfiles(profiles);
  checkReports(reports);
  if (profiles.length === 0 && reports.length === 0) {
    await transact(signal, { before: vault.revision, after: null });
    return null;
  }
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: context, tagLength: 128 },
    vault.key,
    new TextEncoder().encode(JSON.stringify(reports.length ? { profiles, reports } : profiles)),
  );
  const revision = JSON.stringify({
    version: 1,
    salt: vault.salt,
    iv: encode(iv),
    ciphertext: encode(new Uint8Array(ciphertext)),
  });
  if (revision.length > maxEnvelope) throw new Error('envelope');
  await transact(signal, { before: vault.revision, after: revision });
  return { ...vault, profiles, reports, revision };
}
