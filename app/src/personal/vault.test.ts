import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { readVault, saveVault, unlockVault, VaultConflict, type Profile } from './vault';

const phrase = 'synthetic example only 42';
const profile: Profile = {
  nickname: 'Test only 测试',
  record: { city: 'SG', data: { date: '2024-02-10', minute: 30, longitude: 103.85, region: 'SG' } },
};
const second: Profile = {
  nickname: '',
  record: { city: 'MY-12', data: { date: '1988-02-15', minute: null, longitude: null, region: 'EAST' } },
};
const signal = new AbortController().signal;
beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory());
});
afterEach(() => {
  vi.unstubAllGlobals();
});

test('all fields and the nickname stay inside a single authenticated ciphertext', async () => {
  const empty = await unlockVault(null, phrase);
  expect(empty.key.extractable).toBe(false);
  expect(await readVault(signal)).toBeNull();
  const first = (await saveVault(empty, [profile], signal))!;
  const raw = await readVault(signal);
  expect(raw).toEqual(first.revision);
  for (const part of [phrase, profile.nickname, profile.record.data.date, 'longitude', 'minute'])
    expect(raw).not.toContain(part);
  const stored = JSON.parse(raw!);
  expect(Object.keys(stored).sort()).toEqual(['ciphertext', 'iv', 'salt', 'version']);
  expect(atob(stored.salt)).toHaveLength(16);
  expect(atob(stored.iv)).toHaveLength(12);
  const again = (await saveVault(first, [profile, second], signal))!;
  expect(JSON.parse(again.revision!).iv).not.toEqual(stored.iv);
  const loaded = await unlockVault(await readVault(signal), phrase);
  expect(loaded.profiles).toEqual([profile, second]);
  const remaining = (await saveVault(loaded, [second], signal))!;
  expect((await unlockVault(await readVault(signal), phrase)).profiles).toEqual([second]);
  expect(await saveVault(remaining, [], signal)).toBeNull();
  expect(await readVault(signal)).toBeNull();
});

test('wrong phrase, damaged envelope or unknown version cannot overwrite profiles', async () => {
  const vault = (await saveVault(await unlockVault(null, phrase), [profile], signal))!;
  await expect(unlockVault(vault.revision, phrase + ' typo')).rejects.toThrow();
  const damaged = JSON.parse(vault.revision!);
  damaged.ciphertext = btoa('altered data for a negative test');
  await expect(unlockVault(JSON.stringify(damaged), phrase)).rejects.toThrow();
  await expect(unlockVault(JSON.stringify({ ...damaged, version: 2 }), phrase)).rejects.toThrow();
  expect(await readVault(signal)).toBe(vault.revision);
});

test('stale tabs, invalid records and cancelled sessions cannot replace a newer write', async () => {
  const original = await unlockVault(null, phrase);
  const next = (await saveVault(original, [profile], signal))!;
  await expect(saveVault(original, [second], signal)).rejects.toBeInstanceOf(VaultConflict);
  const latest = (await saveVault(next, [second], signal))!;
  await expect(saveVault(next, [], signal)).rejects.toBeInstanceOf(VaultConflict);
  for (const record of [
    { ...profile.record, city: '__proto__' },
    { ...profile.record, city: 'MY-12' },
    { ...profile.record, data: { ...profile.record.data, date: '2024-02-31' } },
    { ...profile.record, data: { ...profile.record.data, longitude: 105 } },
    { ...profile.record, data: { ...profile.record.data, note: 'extra' } },
  ])
    await expect(saveVault(latest, [{ nickname: '', record }], signal)).rejects.toThrow('profiles');
  const session = new AbortController();
  const pending = saveVault(latest, [profile], session.signal);
  session.abort();
  await expect(pending).rejects.toThrow();
  expect(await readVault(signal)).toBe(latest.revision);
});

test('missing Web Crypto or browser storage fails without falling back to plaintext', async () => {
  await expect(unlockVault(null, 'weak')).rejects.toThrow('phrase');
  vi.stubGlobal('indexedDB', undefined);
  await expect(readVault(signal)).rejects.toThrow();
  vi.stubGlobal('crypto', undefined);
  await expect(readVault(signal)).rejects.toThrow('web-crypto');
});

test('old arrays, profile tags and large report snapshots coexist and delete independently', async () => {
  const legacy = (await saveVault(await unlockVault(null, phrase), [profile], signal))!;
  const upgraded = await unlockVault(legacy.revision, phrase);
  expect(upgraded.reports).toEqual([]);
  const tagged = { ...profile, favorite: true, partner: true };
  const report = {
    kind: 'pair',
    locale: 'zh-Hans',
    text: 'Report data only ' + '壬水'.repeat(45000),
    savedAt: 123456789,
  } as const;
  const current = (await saveVault(upgraded, [tagged], signal, [report]))!;
  expect(current.revision!.length).toBeGreaterThan(65536);
  expect(current.revision).not.toMatch(/Report data|favorite|partner|savedAt/);
  const restored = await unlockVault(await readVault(signal), phrase);
  expect(restored.profiles).toEqual([tagged]);
  expect(restored.reports).toEqual([report]);
  await expect(saveVault(upgraded, [], signal)).rejects.toBeInstanceOf(VaultConflict);
  const onlyHistory = (await saveVault(restored, [], signal))!;
  expect((await unlockVault(onlyHistory.revision, phrase)).reports).toEqual([report]);
  expect(await saveVault(onlyHistory, [], signal, [])).toBeNull();
  expect(await readVault(signal)).toBeNull();
});

test('invalid tags and invalid or oversized report data cannot overwrite a valid revision', async () => {
  const existing = (await saveVault(await unlockVault(null, phrase), [profile], signal))!;
  const snapshot = { locale: 'en', kind: 'personal', text: 'Chart', savedAt: 1234 } as const;
  for (const reports of [
    [{ ...snapshot, text: '' }],
    [{ ...snapshot, text: 'x'.repeat(131073) }],
    [{ ...snapshot, savedAt: NaN }],
    Array(11).fill(snapshot),
  ]) {
    await expect(saveVault(existing, [], signal, reports)).rejects.toThrow('reports');
  }
  const extra = { ...profile, notes: 'not a profile field' };
  await expect(saveVault(existing, [extra], signal)).rejects.toThrow('profiles');
  expect(await readVault(signal)).toBe(existing.revision);
});
