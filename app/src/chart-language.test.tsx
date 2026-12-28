// @vitest-environment jsdom
// @vitest-environment-options {"url":"http://127.0.0.1:4300/"}
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  loadChartLocale,
  loadPreferences,
  saveChartLocale,
  savePreferences,
  updatePreferences,
  type Locale,
} from './data/repository';
import { chartOpening, useChartLanguage, useChartPreference, ChartLanguage } from './chart-language';
import { calculate } from './personal/adapter';
// Let the test harness load the real lazy reader before measuring UI state.
import './personal/PrivateEntry';

vi.mock('./personal/adapter', () => ({
  calculate: vi.fn(async () => ({
    pillars: Array.from({ length: 4 }, () => ({ unavailable: 'context' })),
    hourBasis: null,
  })),
}));

let root: Root;
let host: HTMLDivElement;
const calendar = {
  locale: 'ms',
  weekStart: 0,
  region: 'MY-05',
  dark: true,
  selectedDate: '2026-10-01',
} as const;
const find = (selector: string) => document.querySelector<HTMLElement>(selector);
const language = () => document.querySelector<HTMLSelectElement>('.pc-locale select')!;
const click = (selector: string) => act(async () => find(selector)!.click());
async function choose(code: Locale) {
  await act(async () => {
    language().value = code;
    language().dispatchEvent(new Event('change', { bubbles: true }));
    if (globalThis.indexedDB) await loadChartLocale();
  });
}
async function open(hash: string) {
  history.replaceState(null, '', '/' + hash);
  const { App } = await import('./App');
  await act(async () => root.render(<App />));
  for (let i = 0; i < 100 && !language(); i++) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
  }
  expect(language()).toBeTruthy();
}
async function resetPage() {
  await act(async () => root.unmount());
  root = createRoot(host);
}
beforeEach(() => {
  vi.stubEnv('MODE', 'private-charts');
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('indexedDB', new IDBFactory());
  vi.stubGlobal('requestAnimationFrame', () => 0);
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(Error('Offline test')));
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true;
    },
    close(this: HTMLDialogElement) {
      this.open = false;
    },
  });
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  history.replaceState(null, '', '/');
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

test('default reader language, manual reopening and explicit choices stay separate from calendar preferences', async () => {
  await savePreferences(calendar);
  const writes = vi.spyOn(IDBObjectStore.prototype, 'put');
  await open('#home');
  expect(find('.pc-home')).toBeTruthy();
  expect(language().value).toBe('zh-Hans');
  expect(await loadChartLocale()).toBeNull();
  await click('.pc-end');
  await click('.pc-entry');
  expect(language().value).toBe('ms');
  expect(writes).not.toHaveBeenCalled();
  for (const code of ['ta', 'en', 'ms', 'zh-Hans'] as const) {
    await choose(code);
    expect(find('dialog.pc')?.lang).toBe(code);
    expect(document.documentElement.lang).toBe('ms');
    expect(chartOpening[code]).toBeTruthy();
    expect(await loadChartLocale()).toBe(code);
  }
  expect(writes.mock.calls).toEqual(['ta', 'en', 'ms', 'zh-Hans'].map((code) => [code, 'chart-locale']));
  await click('.pc-end');
  await click('.pc-entry');
  expect(language().value).toBe('zh-Hans');
  expect(await loadPreferences()).toEqual(calendar);
  expect((await indexedDB.databases()).map((db) => db.name)).toEqual(['my-sg-calendar']);
});

test('fresh deep links use the stored language and never store an active chart or trigger recalculation', async () => {
  await saveChartLocale('ta');
  expect(await loadPreferences()).toBeNull();
  for (const hash of ['#pair', '#home', '#charts']) {
    await open(hash);
    expect(language().value).toBe('ta');
    expect(find('dialog.pc')?.lang).toBe('ta');
    if (hash !== '#charts') await resetPage();
  }
  await click('.pc-switch button:last-child');
  await click('.pc-fields .pc-go');
  const result = find('.pc-result-head');
  expect(result).toBeTruthy();
  expect(calculate).toHaveBeenCalledOnce();
  await choose('en');
  expect(find('.pc-result-head')).toBe(result);
  expect(find('dialog.pc')?.lang).toBe('en');
  expect(calculate).toHaveBeenCalledOnce();
  await resetPage();
  await open('#home');
  expect(language().value).toBe('en');
  expect(find('.pc-result-head')).toBeNull();
  expect(await loadPreferences()).toBeNull();
  expect((await indexedDB.databases()).map((db) => db.name)).toEqual(['my-sg-calendar']);
});

test('invalid values cannot enter the reader and calendar writes do not replace its last choice', async () => {
  await savePreferences(calendar);
  await expect(saveChartLocale('not-a-locale' as Locale)).rejects.toThrow('Invalid language');
  await new Promise<void>((resolve, reject) => {
    const req = indexedDB.open('my-sg-calendar');
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction('state', 'readwrite');
      tx.objectStore('state').put({ locale: 'en' }, 'chart-locale');
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => reject(tx.error);
    };
  });
  expect(await loadChartLocale()).toBeNull();
  await open('#charts');
  expect(language().value).toBe('zh-Hans');
  await choose('ta');
  await updatePreferences({ ...calendar, locale: 'en' }, { locale: 'en' });
  expect(await loadChartLocale()).toBe('ta');
  expect(await loadPreferences()).toEqual({ ...calendar, locale: 'en' });
});

test('an unavailable database keeps explicit language choices in memory and gives a localized notice', async () => {
  vi.stubGlobal('indexedDB', undefined);
  await open('#charts');
  expect(language().value).toBe('zh-Hans');
  await choose('en');
  expect(find('dialog.pc > [role=status]')?.textContent).toContain('Language could not be saved');
  await click('.pc-end');
  await click('.pc-entry');
  expect(language().value).toBe('en');
  await choose('ms');
  expect(find('dialog.pc > [role=status]')?.textContent).toContain('Bahasa');
});

test('example-only language changes work with no preference reads or writes', async () => {
  const db = vi.spyOn(indexedDB, 'open');
  function Reader() {
    const { locale, setLocale } = useChartLanguage('zh-Hans');
    return <button onClick={() => setLocale('ta')}>{locale}</button>;
  }
  function Example() {
    const preference = useChartPreference(false);
    return (
      <ChartLanguage.Provider value={preference.value}>
        <Reader />
      </ChartLanguage.Provider>
    );
  }
  await act(async () => root.render(<Example />));
  await click('button');
  expect(host.textContent).toBe('ta');
  expect(db).not.toHaveBeenCalled();
});
