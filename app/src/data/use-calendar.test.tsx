import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { validateChinesePack } from '../domain/chinese-calendar';
import { validateHolidayPack } from '../domain/holidays';
import {
  loadPack,
  loadPreferences,
  saveHolidays,
  savePack,
  savePreferences,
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

async function mountHarness(initial: Preferences) {
  await savePreferences(initial);
  let latest: CalendarState | null = null;
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<Harness assign={(data) => (latest = data)} />);
  });
  await until(() => Boolean(latest?.ready && latest.loaded));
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
