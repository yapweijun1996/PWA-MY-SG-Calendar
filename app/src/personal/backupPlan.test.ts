// @vitest-environment node
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { BackupFull, combineVaults, previewBackup } from './backupPlan';
import {
  readVault,
  saveVault,
  unlockVault,
  VaultConflict,
  profileLimit,
  historyLimit,
  maxEnvelope,
  type Profile,
  type Snapshot,
} from './vault';

const original = 'synthetic source vault only';
const target = 'synthetic destination vault only';
const signal = new AbortController().signal;
const profile: Profile = {
  nickname: 'Example',
  favorite: true,
  record: { city: 'SG', data: { date: '1988-02-15', minute: 90, longitude: null, region: 'SG' } },
};
const report: Snapshot = { kind: 'pair', savedAt: 1324, locale: 'zh-Hans', text: 'Example report' };
const resetStore = () => vi.stubGlobal('indexedDB', new IDBFactory());
beforeEach(() => {
  resetStore();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

async function file() {
  const source = (await saveVault(await unlockVault(null, original), [profile], signal, [report]))!;
  const backup = new Blob([source.revision!]);
  resetStore();
  return backup;
}
test('a preview never writes and a fresh copy opens with the original phrase', async () => {
  const backup = await file();
  const plan = await previewBackup(backup, original, null);
  expect(await readVault(signal)).toBeNull();
  expect(plan).toMatchObject({ addedProfiles: 1, addedReports: 1 });
  const restored = await plan.commit(signal);
  expect(restored.revision).not.toBe(await backup.text());
  expect(await unlockVault(await readVault(signal), original)).toMatchObject({
    profiles: [profile],
    reports: [report],
  });
});
test('an existing library keeps its own key, combines flags, and skips matching entries', async () => {
  const backup = await file();
  const local = (await saveVault(
    await unlockVault(null, target),
    [
      { ...profile, favorite: false, partner: true },
      { ...profile, nickname: 'Another' },
    ],
    signal,
    [report],
  ))!;
  const plan = await previewBackup(backup, original, local);
  expect(plan).toMatchObject({ addedProfiles: 0, addedReports: 0, marked: 1 });
  expect(local.profiles[0]?.favorite).toBe(false);
  const restored = await plan.commit(signal);
  expect((await unlockVault(restored.revision, target)).profiles[0]).toMatchObject({
    partner: true,
    favorite: true,
  });
  expect(combineVaults(restored, restored)).toMatchObject({ addedProfiles: 0, addedReports: 0, marked: 0 });
  expect(restored.profiles).toHaveLength(2);
  expect(restored.reports).toHaveLength(1);
  await expect(unlockVault(restored.revision, original)).rejects.toThrow();
});
test('invalid inputs and cancelled or stale previews leave storage untouched', async () => {
  const backup = await file();
  await expect(previewBackup(backup, target, null)).rejects.toThrow();
  for (const invalid of [new Blob(), new Blob(['{}']), new Blob([new Uint8Array(maxEnvelope + 1)])])
    await expect(previewBackup(invalid, original, null)).rejects.toThrow();
  const plan = await previewBackup(backup, original, null);
  await expect(plan.commit(AbortSignal.abort())).rejects.toThrow();
  expect(await readVault(signal)).toBeNull();
  const other = await saveVault(await unlockVault(null, target), [profile], signal);
  await expect(plan.commit(signal)).rejects.toBeInstanceOf(VaultConflict);
  expect(await readVault(signal)).toBe(other?.revision);
});
test('capacity checks reject the whole merge without dropping any record', async () => {
  const local = (await saveVault(await unlockVault(null, target), [profile], signal, [report]))!;
  const profiles = Array.from({ length: profileLimit }, (_, i) => ({ ...profile, nickname: String(i) }));
  const reports = Array.from({ length: historyLimit }, (_, i) => ({ ...report, savedAt: i + 1 }));
  expect(() => combineVaults(local, { ...local, profiles })).toThrow(BackupFull);
  expect(() => combineVaults(local, { ...local, reports })).toThrow(BackupFull);
  expect(await readVault(signal)).toBe(local.revision);
});
