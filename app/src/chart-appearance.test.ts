// @vitest-environment jsdom
import { act, createElement, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  ChartLanguage,
  useChartAppearance,
  useChartLanguage,
  useChartPreference,
  type ChartAppearance,
} from './chart-language';
import * as data from './data/repository';

const iris: ChartAppearance = { palette: 'iris', dark: true, density: 'tight' };
const rose: ChartAppearance = { palette: 'rose', dark: false, density: 'roomy' };
const standard = { palette: 'amber', dark: false, density: 'roomy' };
let root: Root;
let host: HTMLDivElement;
let display: ReturnType<typeof useChartAppearance>;
let language: ReturnType<typeof useChartLanguage>;
let flush: () => Promise<void>;

function Reader({ dark }: { dark: boolean }) {
  const lang = useChartLanguage('zh-Hans');
  const theme = useChartAppearance(dark, lang.locale);
  useEffect(() => {
    display = theme;
    language = lang;
  });
  return 'reader';
}

function App({ dark, enabled }: { dark: boolean; enabled: boolean }) {
  const settings = useChartPreference(enabled);
  useEffect(() => {
    flush = settings.flush;
  });
  return settings.loaded
    ? createElement(ChartLanguage.Provider, { value: settings.value }, createElement(Reader, { dark }))
    : null;
}

async function open(dark = false, enabled = true) {
  await act(async () => root.render(createElement(App, { dark, enabled })));
  for (let n = 0; !host.textContent && n < 50; n++) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
  }
  expect(host.textContent).toBe('reader');
}

async function reload(dark = false) {
  await act(async () => root.unmount());
  root = createRoot(host);
  await open(dark);
}

async function setAppearance(choice: ChartAppearance | null) {
  await act(async () => {
    display.setAppearance(choice);
    await flush();
  });
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('indexedDB', new IDBFactory());
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('only explicit changes write bounded scalars, and reset deletes only the appearance key', async () => {
  const calendar = {
    locale: 'ta',
    dark: true,
    region: 'SG',
    weekStart: 1,
    selectedDate: '2026-02-17',
  } as const;
  await data.savePreferences(calendar);
  const writes = vi.spyOn(IDBObjectStore.prototype, 'put');
  const deletes = vi.spyOn(IDBObjectStore.prototype, 'delete');
  await open();
  expect(display.appearance).toEqual(standard);
  expect(writes).not.toHaveBeenCalled();
  expect(deletes).not.toHaveBeenCalled();
  await setAppearance({ ...iris, extra: 'unrelated' } as ChartAppearance);
  expect(display.appearance).toEqual(iris);
  await act(async () => {
    language.setLocale('ms');
    await flush();
  });
  await reload();
  expect(language.locale).toBe('ms');
  expect(display.appearance).toEqual(iris);
  await setAppearance(rose);
  await reload(true);
  expect(display.appearance).toEqual(rose);
  await setAppearance(null);
  expect(display.appearance).toEqual({ ...standard, dark: true });
  await reload();
  expect(display.appearance).toEqual(standard);
  expect(language.locale).toBe('ms');
  expect(writes.mock.calls).toEqual([
    ['iris:dark:tight', 'chart-appearance'],
    ['ms', 'chart-locale'],
    ['rose:light:roomy', 'chart-appearance'],
  ]);
  expect(deletes.mock.calls).toEqual([['chart-appearance']]);
  expect(await data.loadPreferences()).toEqual(calendar);
  expect((await indexedDB.databases()).map((db) => db.name)).toEqual(['my-sg-calendar']);
});

test('demo changes are local and never open the database', async () => {
  const db = vi.spyOn(indexedDB, 'open');
  await open(true, false);
  await setAppearance(rose);
  expect(display.appearance).toEqual(rose);
  await setAppearance(null);
  expect(display.appearance).toEqual({ ...standard, dark: true });
  expect(display.notice).toBeNull();
  expect(db).not.toHaveBeenCalled();
});

test('corrupt values and unsupported fields never become active or overwrite the stored language', async () => {
  await data.saveChartLocale('en');
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('my-sg-calendar');
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('state', 'readwrite');
      tx.objectStore('state').put('rose:dark:tight:extra', 'chart-appearance');
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => reject(tx.error);
    };
  });
  const writes = vi.spyOn(IDBObjectStore.prototype, 'put');
  await open();
  expect(display.appearance).toEqual(standard);
  expect(language.locale).toBe('en');
  for (const invalid of [{ palette: 'blue' }, { density: 'normal' }, { dark: 'true' }]) {
    const value = { ...iris, ...invalid } as ChartAppearance;
    await expect(data.saveChartAppearance(value)).rejects.toThrow('Invalid appearance');
    await setAppearance(value);
  }
  expect(display.appearance).toEqual(standard);
  expect(writes).not.toHaveBeenCalled();
  expect(await data.loadChartSettings()).toEqual({ locale: 'en', appearance: null });
});

test('unavailable storage leaves choices in memory and blocks an update that would discard them', async () => {
  vi.stubGlobal('indexedDB', undefined);
  await open();
  expect(display.appearance).toEqual(standard);
  await act(async () => {
    display.setAppearance(iris);
    await expect(flush()).rejects.toThrow('Reader settings not saved');
  });
  expect(display.appearance).toEqual(iris);
  expect(language.notice).toBeNull();
  const notices = new Set<string | null>();
  for (const locale of data.locales) {
    await act(async () => {
      language.setLocale(locale);
      await expect(flush()).rejects.toThrow();
    });
    expect(display.notice).toBeTruthy();
    notices.add(display.notice);
  }
  expect(notices.size).toBe(4);
  vi.stubGlobal('indexedDB', new IDBFactory());
  await act(async () => {
    display.setAppearance(rose);
    await expect(flush()).rejects.toThrow();
  });
  expect(display.notice).toBeNull();
  expect(language.notice).toBeTruthy();
  await act(async () => {
    language.setLocale('ta');
    await flush();
  });
  await reload();
  expect(display.appearance).toEqual(rose);
  expect(language.locale).toBe('ta');
});

function delayed() {
  let resolve!: () => void;
  let reject!: () => void;
  const promise = new Promise<void>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

test('an in-progress update waits for both choices, including a newer selection during the flush', async () => {
  await open();
  const locale = delayed();
  const older = delayed();
  const newer = delayed();
  vi.spyOn(data, 'saveChartLocale').mockReturnValueOnce(locale.promise);
  vi.spyOn(data, 'saveChartAppearance').mockReturnValueOnce(older.promise).mockReturnValueOnce(newer.promise);
  const finished = vi.fn();
  await act(async () => {
    language.setLocale('en');
    display.setAppearance(iris);
  });
  const update = flush().then(finished);
  await act(async () => {
    display.setAppearance(rose);
    older.reject();
  });
  expect(finished).not.toHaveBeenCalled();
  expect(display.notice).toBeNull();
  await act(async () => locale.resolve());
  expect(finished).not.toHaveBeenCalled();
  await act(async () => {
    newer.resolve();
    await update;
  });
  expect(finished).toHaveBeenCalledOnce();
  expect(display.appearance).toEqual(rose);
  expect(display.notice).toBeNull();
});

test('all twelve appearance combinations round-trip without setting a reader language', async () => {
  for (const palette of ['amber', 'iris', 'rose'] as const) {
    for (const density of ['roomy', 'tight'] as const) {
      for (const dark of [false, true]) {
        const appearance = { palette, density, dark };
        await data.saveChartAppearance(appearance);
        expect(await data.loadChartSettings()).toEqual({ locale: null, appearance });
      }
    }
  }
});

test('a completed appearance transaction cannot release an update before the language is safe', async () => {
  await open();
  const locale = delayed();
  vi.spyOn(data, 'saveChartLocale').mockReturnValueOnce(locale.promise);
  const finished = vi.fn();
  await act(async () => {
    language.setLocale('ms');
    display.setAppearance(rose);
  });
  const update = flush().then(finished);
  expect((await data.loadChartSettings()).appearance).toEqual(rose);
  expect(finished).not.toHaveBeenCalled();
  locale.resolve();
  await update;
  expect(finished).toHaveBeenCalledOnce();
});
