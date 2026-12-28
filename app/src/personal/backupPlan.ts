import {
  historyLimit,
  profileLimit,
  maxEnvelope,
  unlockVault,
  saveVault,
  type Profile,
  type Snapshot,
  type Vault,
} from './vault';

export class BackupFull extends Error {}
function identity({ nickname, record: { city, data } }: Profile) {
  return JSON.stringify([nickname, city, data.date, data.minute, data.region, data.longitude]);
}
function reportKey({ kind, locale, savedAt, text }: Snapshot) {
  return JSON.stringify([kind, locale, savedAt, text]);
}

// Keep repeated local entries intact. An imported copy may add a flag but never
// clear one the user has already chosen on this device.
export function combineVaults(local: Vault | null, incoming: Vault) {
  if (!local?.revision)
    return {
      profiles: incoming.profiles,
      reports: incoming.reports,
      addedProfiles: incoming.profiles.length,
      addedReports: incoming.reports.length,
      marked: 0,
    };
  const profiles = local.profiles.slice();
  const positions = new Map(profiles.map((item, i) => [identity(item), i]));
  let marked = 0;
  for (const item of incoming.profiles) {
    const id = identity(item),
      index = positions.get(id);
    if (index === undefined) {
      positions.set(id, profiles.length);
      profiles.push(item);
    } else {
      const current = profiles[index]!;
      if ((item.favorite && !current.favorite) || (item.partner && !current.partner)) {
        profiles[index] = {
          ...current,
          ...(item.favorite ? { favorite: true } : {}),
          ...(item.partner ? { partner: true } : {}),
        };
        marked++;
      }
    }
  }
  const reports = local.reports.slice();
  const seen = new Set(reports.map(reportKey));
  for (const item of incoming.reports) {
    const key = reportKey(item);
    if (!seen.has(key)) {
      seen.add(key);
      reports.push(item);
    }
  }
  if (profiles.length > profileLimit || reports.length > historyLimit) throw new BackupFull();
  reports.sort((a, b) => b.savedAt - a.savedAt);
  const addedProfiles = profiles.length - local.profiles.length,
    addedReports = reports.length - local.reports.length;
  return { profiles, reports, marked, addedProfiles, addedReports };
}

export async function previewBackup(file: Blob, phrase: string, local: Vault | null) {
  if (!file.size || file.size > maxEnvelope) throw Error('size');
  const source = await unlockVault(await file.text(), phrase);
  if (!source.profiles.length && !source.reports.length) throw Error('empty');
  const plan = combineVaults(local, source);
  // On a fresh origin retain the original passphrase. Existing vaults keep
  // their own key and compare-and-swap revision, including across tabs.
  const destination = local?.revision ? local : { ...source, revision: null };
  return {
    ...plan,
    commit: async (signal: AbortSignal) => {
      const restored = await saveVault(destination, plan.profiles, signal, plan.reports);
      if (!restored) throw Error('empty');
      return restored;
    },
  };
}
