import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { validateChinesePack } from '../domain/chinese-calendar';
import { validateHolidayPack } from '../domain/holidays';
import {
  loadPack,
  loadPreferences,
  saveHolidays,
  savePack,
  savePreferences,
  updatePreferences,
  type Preferences,
} from './repository';
import { useCalendar, type CalendarState } from './use-calendar';

const bytes = readFileSync(resolve(process.cwd(), 'app/public/data/chinese-2026-2036.json'));
const holidaysBytes = readFileSync(
  resolve(process.cwd(), 'app/public/data/holidays-2026-2027.json'),
);
const manifest = JSON.parse(
  readFileSync(resolve(process.cwd(), 'app/public/data/manifest.json'), 'utf8'),
) as { packs: { file: string; kind?: string; version: string; sha256: string }[] };
const pack = validateChinesePack(JSON.parse(bytes.toString()));
const holidays = validateHolidayPack(JSON.parse(holidaysBytes.toString()));
const base: Preferences = {
  locale: 'en',
  weekStart: 1,
  selectedDate: '2026-02-17',
  region: 'SG',
};

// Holds a finished preference read back from the hook until the test releases it.
const reads = vi.hoisted(() => ({ hold: null as Promise<void> | null }));
vi.mock('./repository', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./repository')>();
  return {
    ...actual,
    loadPreferences: async () => {
      const hold = reads.hold;
      const stored = await actual.loadPreferences();
      await hold;
      return stored;
    },
  };
});

class FakeBroadcastChannel {
  static all = new Map<string, Set<FakeBroadcastChannel>>();
  readonly name: string;
  listeners = new Set<(event: { data: unknown }) => void>();
  constructor(name: string) {
    this.name = name;
    const peers = FakeBroadcastChannel.all.get(name) ?? new Set();
    peers.add(this);
    FakeBroadcastChannel.all.set(name, peers);
  }
  addEventListener(type: string, listener: (event: { data: unknown }) => void) {
    if (type === 'message') this.listeners.add(listener);
  }
  removeEventListener(type: string, listener: (event: { data: unknown }) => void) {
    if (type === 'message') this.listeners.delete(listener);
  }
  postMessage(data: unknown) {
    for (const peer of FakeBroadcastChannel.all.get(this.name) ?? []) {
      if (peer === this) continue;
      for (const listener of peer.listeners) queueMicrotask(() => listener({ data }));
    }
  }
  close() {
    FakeBroadcastChannel.all.get(this.name)?.delete(this);
  }
}

function Harness({ assign }: { assign: (data: CalendarState) => void }) {
  const data = useCalendar();
  useEffect(() => {
    assign(data);
  }, [assign, data]);
  return null;
}

async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 1));
  });
}

async function until(check: () => boolean) {
  for (let i = 0; i < 300; i++) {
    if (check()) return;
    await settle();
  }
  throw new Error('Timed out waiting for hook state');
}

async function mountHarness(
  initial: Preferences,
  mounted = (data: CalendarState) => data.ready && data.loaded,
) {
  await savePreferences(initial);
  let latest: CalendarState | null = null;
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<Harness assign={(data) => (latest = data)} />);
  });
  await until(() => latest !== null && mounted(latest));
  return {
    get data() {
      if (!latest) throw new Error('Hook not mounted');
      return latest;
    },
    async unmount() {
      await act(async () => root.unmount());
      container.remove();
    },
  } satisfies { data: CalendarState; unmount: () => Promise<void> };
}

function sha256(value: string | Uint8Array) {
  return createHash('sha256').update(value).digest('hex');
}

function jsonResponse(value: string) {
  return new Response(value, { status: 200 });
}

beforeEach(() => {
  reads.hold = null;
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('indexedDB', new IDBFactory());
  vi.stubGlobal('BroadcastChannel', FakeBroadcastChannel);
  vi.stubGlobal('crypto', {
    subtle: {
      digest: async (_algorithm: string, data: ArrayBuffer) => {
        const hash = createHash('sha256')
          .update(Buffer.from(new Uint8Array(data)))
          .digest();
        return Uint8Array.from(hash).buffer;
      },
    },
  });
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
});

afterEach(() => {
  document.body.innerHTML = '';
  FakeBroadcastChannel.all.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('two tabs merge changed fields and synchronize state over BroadcastChannel', async () => {
  await savePack({ ...pack, version: 'lunar-2026-2036-aaaaaaaaaaaa' });
  await saveHolidays(holidays);
  const tabA = await mountHarness(base);
  const tabB = await mountHarness(base);
  try {
    await act(async () => {
      tabA.data.setPreferences((current) => ({ ...current, selectedDate: '2026-02-18' }));
      tabB.data.setPreferences((current) => ({ ...current, region: 'MY-01' }));
      tabB.data.setPreferences((current) => ({ ...current, locale: 'zh-Hans' }));
    });
    await act(async () => {
      await Promise.all([tabA.data.flushPreferences(), tabB.data.flushPreferences()]);
    });
    await until(
      () =>
        tabA.data.preferences.selectedDate === '2026-02-18' &&
        tabA.data.preferences.region === 'MY-01' &&
        tabA.data.preferences.locale === 'zh-Hans' &&
        tabB.data.preferences.selectedDate === '2026-02-18' &&
        tabB.data.preferences.region === 'MY-01' &&
        tabB.data.preferences.locale === 'zh-Hans',
    );
    expect(await loadPreferences()).toEqual({
      ...base,
      selectedDate: '2026-02-18',
      region: 'MY-01',
      locale: 'zh-Hans',
    });
  } finally {
    await tabA.unmount();
    await tabB.unmount();
  }
});

test('manual refresh aborts an in-flight startup check without regressing the saved pack', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
  const oldPack = { ...pack, version: 'lunar-2026-2036-aaaaaaaaaaaa' };
  const newPack = { ...pack, version: 'lunar-2026-2036-cccccccccccc' };
  const newBytes = JSON.stringify(newPack);
  const realHoliday = manifest.packs.find((entry) => entry.kind === 'holidays');
  if (!realHoliday) throw new Error('Missing holiday manifest entry');
  const oldManifest = JSON.stringify({
    schemaVersion: 1,
    packs: [
      {
        file: 'chinese-2026-2036-bbbbbbbbbbbb.json',
        kind: 'chinese-calendar',
        version: 'lunar-2026-2036-bbbbbbbbbbbb',
        sha256: '0'.repeat(64),
      },
      realHoliday,
    ],
  });
  const newManifest = JSON.stringify({
    schemaVersion: 1,
    packs: [
      {
        file: 'chinese-2026-2036-cccccccccccc.json',
        kind: 'chinese-calendar',
        version: newPack.version,
        sha256: sha256(newBytes),
      },
      { ...realHoliday, sha256: sha256(holidaysBytes) },
    ],
  });
  let manifests = 0;
  let backgroundPackStarted = false;
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const signal = init?.signal;
    if (url.endsWith('/data/manifest.json')) {
      manifests += 1;
      return Promise.resolve(jsonResponse(manifests === 1 ? oldManifest : newManifest));
    }
    if (url.endsWith('/data/chinese-2026-2036-bbbbbbbbbbbb.json')) {
      backgroundPackStarted = true;
      return new Promise<Response>((_resolve, reject) => {
        const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
        if (signal?.aborted) onAbort();
        else signal?.addEventListener('abort', onAbort, { once: true });
      });
    }
    if (url.endsWith('/data/chinese-2026-2036-cccccccccccc.json'))
      return Promise.resolve(jsonResponse(newBytes));
    if (url.endsWith(`/data/${realHoliday.file}`))
      return Promise.resolve(new Response(holidaysBytes));
    return Promise.reject(new Error(`Unexpected fetch: ${url}`));
  });
  vi.stubGlobal('fetch', fetchMock);
  await savePack(oldPack);
  await saveHolidays(holidays);
  const tab = await mountHarness(base);
  try {
    await until(() => backgroundPackStarted);
    await act(async () => {
      await tab.data.refresh();
    });
    await settle();
    expect((await loadPack())?.version).toBe('lunar-2026-2036-cccccccccccc');
    expect(tab.data.pack?.version).toBe('lunar-2026-2036-cccccccccccc');
  } finally {
    await tab.unmount();
  }
});

// Online with no stored packs, so the hook stays busy downloading until it is unmounted.
function stallDownloads() {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
  vi.stubGlobal(
    'fetch',
    vi.fn(
      (_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          );
        }),
    ),
  );
}

function failPreferenceReads() {
  const get = IDBObjectStore.prototype.get;
  return vi.spyOn(IDBObjectStore.prototype, 'get').mockImplementation(function (
    this: IDBObjectStore,
    ...args: Parameters<typeof get>
  ) {
    if (args[0] === 'preferences') throw new Error('Read failed');
    return get.apply(this, args);
  });
}

test('a change made while the first packs are downloading is persisted', async () => {
  stallDownloads();
  const tab = await mountHarness(base, (data) => data.loaded && data.busy);
  await act(async () => {
    tab.data.setPreferences((current) => ({ ...current, locale: 'zh-Hans' }));
  });
  expect(tab.data.ready).toBe(false);
  await act(async () => {
    await tab.data.flushPreferences();
  });
  await tab.unmount();
  expect(await loadPreferences()).toEqual({ ...base, locale: 'zh-Hans' });
});

test('a failed preference load never overwrites the stored preferences', async () => {
  const stored: Preferences = { ...base, locale: 'ms', region: 'MY-01' };
  const failing = failPreferenceReads();
  const tab = await mountHarness(stored);
  try {
    expect(tab.data.persistent).toBe(false);
    // Still unreadable: nothing may be written, and the change is reported as not persisted.
    await act(async () => {
      tab.data.setPreferences((current) => ({ ...current, dark: true }));
    });
    await act(async () => {
      await expect(tab.data.flushPreferences()).rejects.toThrow('not persisted');
    });
    failing.mockRestore();
    expect(await loadPreferences()).toEqual(stored);
    // Readable again: the unsaved edits are merged into what was stored.
    await act(async () => {
      tab.data.setPreferences((current) => ({ ...current, weekStart: 0 }));
    });
    await act(async () => {
      await tab.data.flushPreferences();
    });
    expect(await loadPreferences()).toEqual({ ...stored, dark: true, weekStart: 0 });
    expect(tab.data.preferences).toEqual({ ...stored, dark: true, weekStart: 0 });
  } finally {
    failing.mockRestore();
    await tab.unmount();
  }
});

test('a later successful save includes fields from an earlier failed save', async () => {
  const tab = await mountHarness(base);
  const change = async (patch: Partial<Preferences>) => {
    await act(async () => {
      tab.data.setPreferences((current) => ({ ...current, ...patch }));
    });
  };
  const flush = async () => {
    await act(async () => {
      await tab.data.flushPreferences();
    });
  };
  try {
    await change({ locale: 'zh-Hans' });
    await flush();
    const put = IDBObjectStore.prototype.put;
    const failing = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
      this: IDBObjectStore,
      ...args: Parameters<typeof put>
    ) {
      const result = put.apply(this, args);
      this.transaction.abort();
      return result;
    });
    await change({ locale: 'ms' });
    await expect(flush()).rejects.toThrow('not persisted');
    failing.mockRestore();
    await change({ region: 'MY-01' });
    await flush();
    expect(await loadPreferences()).toEqual({ ...base, locale: 'ms', region: 'MY-01' });
  } finally {
    await tab.unmount();
  }
});

test('a change made during a remote sync does not block later remote changes', async () => {
  const tab = await mountHarness(base);
  const peer = new FakeBroadcastChannel('my-sg-calendar-preferences');
  const remote = async (region: string) => {
    await updatePreferences({ ...base, region }, { region });
    await act(async () => {
      peer.postMessage({ type: 'preferences-changed' });
    });
    await settle();
  };
  try {
    let release = () => {};
    reads.hold = new Promise<void>((resolve) => (release = resolve));
    await remote('MY-01');
    await act(async () => {
      tab.data.setPreferences((current) => ({ ...current, dark: true }));
    });
    reads.hold = null;
    await act(async () => {
      release();
      await tab.data.flushPreferences();
    });
    expect(tab.data.preferences).toEqual({ ...base, region: 'MY-01', dark: true });
    await remote('MY-02');
    await until(() => tab.data.preferences.region === 'MY-02');
    expect(await loadPreferences()).toEqual({ ...base, region: 'MY-02', dark: true });
  } finally {
    await tab.unmount();
  }
});
