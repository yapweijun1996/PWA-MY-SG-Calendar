// @vitest-environment jsdom
import { webcrypto } from 'node:crypto';
import { IDBFactory } from 'fake-indexeddb';
import { act, createElement, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { History } from './History';
import { ProfileVault } from './ProfileVault';
import { profileLimit, readVault, saveVault, unlockVault } from './vault';
import * as storage from './vault';
import { pairVaultLabels } from './pairVaultLabels';

const defaults: ComponentProps<typeof ProfileVault> = {
  locale: 'en',
  record: { city: 'SG', data: { date: '2024-02-10', minute: null, region: 'SG', longitude: null } },
  onLoad: vi.fn(),
};
const phrase = 'synthetic entry for tests';
const signal = new AbortController().signal;
let host: HTMLElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal('crypto', webcrypto);
  vi.stubGlobal('indexedDB', new IDBFactory());
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
async function render(overrides: Partial<typeof defaults> = {}) {
  const base = overrides.onLoadPair ? { locale: defaults.locale, record: null } : defaults;
  await act(async () => root.render(createElement(ProfileVault, { ...base, ...overrides })));
}
async function wait(selector: string) {
  await vi.waitFor(
    async () => {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 10));
      });
      expect(host.querySelector(selector)).toBeTruthy();
    },
    { interval: 1, timeout: 3000 },
  );
}
async function click(selector: string) {
  await act(async () => host.querySelector<HTMLElement>(selector)!.click());
}
function fill(selector: string, value: string) {
  host.querySelector<HTMLInputElement>(selector)!.value = value;
}
async function open() {
  await click('.pc-vault-toggle');
  await wait('#vault-passphrase');
  fill('#vault-passphrase', phrase);
}

test('setup, explicit save, lock, review, cancellation and confirmed deletion', async () => {
  await render();
  await open();
  fill('#vault-confirm', phrase + ' typo');
  await click('.pc-vault-unlock');
  expect(host.querySelector('[role=alert]')).toBeTruthy();
  fill('#vault-confirm', phrase);
  await click('.pc-vault-unlock');
  await wait('#vault-nickname');
  expect(await readVault(signal)).toBeNull();
  fill('#vault-nickname', 'Synthetic nickname');
  await click('.pc-vault-save');
  await wait('.pc-vault-load');
  expect(host.textContent).toContain('Synthetic nickname');
  await click('.pc-vault-lock');
  expect(host.textContent).not.toContain('Synthetic nickname');
  await render({ record: null, canLoad: false });
  await open();
  expect(host.querySelector('#vault-confirm')).toBeNull();
  await click('.pc-vault-unlock');
  await wait('.pc-vault-delete');
  expect(host.querySelector('.pc-vault-save,.pc-vault-load')).toBeNull();
  await render({ record: null, canLoad: true });
  await click('.pc-vault-load');
  expect(defaults.onLoad).toHaveBeenCalledWith(defaults.record);
  expect(host.textContent).not.toContain('Synthetic nickname');
  await open();
  await click('.pc-vault-unlock');
  await wait('.pc-vault-delete');
  await click('.pc-vault-delete');
  await click('.pc-vault-cancel');
  expect(await readVault(signal)).not.toBeNull();
  await click('.pc-vault-delete');
  await click('.pc-vault-confirm');
  await wait('[role=status]');
  expect(await readVault(signal)).toBeNull();
});

test('pagehide closes the panel and no passphrase persists in the form', async () => {
  await render();
  await open();
  await act(async () => {
    window.dispatchEvent(new Event('pagehide'));
  });
  expect(host.querySelector('input')).toBeNull();
  await click('.pc-vault-toggle');
  await wait('#vault-passphrase');
  expect(host.querySelector<HTMLInputElement>('#vault-passphrase')!.value).toBe('');
  expect(await readVault(signal)).toBeNull();
});

test.each(['en', 'zh-Hans', 'ms', 'ta'] as const)(
  'empty %s panel needs reviewed details before setup',
  async (locale) => {
    await render({ locale, record: null });
    expect(await indexedDB.databases()).toHaveLength(0);
    await click('.pc-vault-toggle');
    await wait('.pc-vault-panel p + p');
    expect(host.querySelector('[lang]')?.getAttribute('lang')).toBe(locale);
    expect(host.querySelector('input,[role=alert]')).toBeNull();
    expect(host.textContent).not.toMatch(/undefined|null/);
  },
);

test('independent profile tags survive relock and the pair picker can only filter and load', async () => {
  await render();
  await open();
  fill('#vault-confirm', phrase);
  await click('.pc-vault-unlock');
  await wait('#vault-nickname');
  await click('.pc-vault-save');
  await wait('.pc-vault-favorite');
  await click('.pc-vault-favorite');
  await wait('.pc-vault-favorite[aria-pressed="true"]');
  await click('.pc-vault-partner');
  await wait('.pc-vault-partner[aria-pressed="true"]');
  await act(async () => {
    document.dispatchEvent(new Event('chart-home'));
  });
  expect(host.querySelector('.pc-vault-panel')).toBeNull();
  await render({ record: null, loadOnly: true });
  await open();
  await click('.pc-vault-unlock');
  await wait('.pc-vault-filter');
  const filter = host.querySelector<HTMLSelectElement>('.pc-vault-filter')!;
  for (const value of ['favorite', 'partner']) {
    await act(async () => {
      filter.value = value;
      filter.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelectorAll('.pc-vault-load')).toHaveLength(1);
  }
  expect(host.querySelector('.pc-vault-favorite,.pc-vault-partner,.pc-vault-delete')).toBeNull();
});

test.each(['personal', 'pair'] as const)(
  'only an explicit save captures selected %s text and reopening shows the original',
  async (kind) => {
    const pair = kind === 'pair';
    const first = 'Original <b>plain text</b>';
    const container = createElement(
      'div',
      { className: pair ? 'pair-report' : 'pc-report-content' },
      createElement(
        'article',
        { className: pair ? 'pair-sheet' : 'pc-report-sheet' },
        createElement('p', null, first),
        createElement(
          'section',
          { className: 'pb-page', style: { display: 'none' } },
          'Another selected chapter',
        ),
        createElement('button', null, 'Skip this control'),
        createElement('span', { 'aria-hidden': true }, 'Skip this icon'),
      ),
      createElement('p', null, 'Outside the sheet'),
      createElement(History, { kind, locale: 'en' }),
    );
    await act(async () => root.render(container));
    await click('.pc-history-toggle');
    await wait('#history-passphrase');
    fill('#history-passphrase', phrase);
    fill('#history-confirm', phrase);
    await click('.pc-history-unlock');
    await wait('.pc-history-consent');
    expect(host.querySelector<HTMLButtonElement>('.pc-history-save')!.disabled).toBe(true);
    await click('.pc-history-consent');
    expect(await readVault(signal)).toBeNull();
    await click('.pc-history-save');
    await wait('.pc-history-open');
    expect(host.querySelector<HTMLInputElement>('.pc-history-consent')!.checked).toBe(false);
    expect(await readVault(signal)).not.toContain(first);
    await act(async () => {
      document.dispatchEvent(new Event('chart-home'));
    });
    expect(host.querySelector('.pc-history-open')).toBeNull();
    await render({ record: null });
    await open();
    await click('.pc-vault-unlock');
    await wait('.pc-history-open');
    await click('.pc-history-open');
    const copy = host.querySelector('.pc-history-text')!;
    expect(copy.textContent).toBe(first + '\nAnother selected chapter');
    expect(copy.querySelector('b')).toBeNull();
    await click('.pc-history-delete');
    await click('.pc-history-cancel');
    expect(await readVault(signal)).not.toBeNull();
    await click('.pc-history-delete');
    await click('.pc-history-confirm');
    await wait('[role=status]');
    expect(await readVault(signal)).toBeNull();
  },
);

const one = defaults.record!;
const two = {
  city: 'MY-12',
  data: { date: '1988-05-01', minute: 640, region: 'EAST', longitude: null },
} as const;
const pair = { record: null, pairRecords: [one, two] as const, onLoadPair: vi.fn() };
async function pairOpen(secret = phrase) {
  await click('.pc-pair-vault-toggle');
  await wait('#pair-vault-passphrase');
  fill('#pair-vault-passphrase', secret);
  if (host.querySelector('#pair-vault-confirm')) fill('#pair-vault-confirm', secret);
  await click('.pc-pair-vault-unlock');
}
const choices = () => [...host.querySelectorAll<HTMLSelectElement>('.pc-pair-vault-select')];
test('one unlock, explicit encrypted pair save, swap and one-tap load with no saved role or pairing', async () => {
  const load = vi.fn();
  await render({ ...pair, onLoadPair: load });
  expect(host.querySelector('.pc-vault-toggle')).toBeNull();
  await pairOpen();
  await wait('.pc-pair-vault-save');
  expect(await readVault(signal)).toBeNull();
  expect(host.querySelectorAll('.pc-pair-vault-name')).toHaveLength(2);
  fill('.pc-pair-vault-name', 'Fixture A');
  await render({ ...pair, onLoadPair: load, canLoad: false });
  expect(host.querySelector<HTMLButtonElement>('.pc-pair-vault-save')!.disabled).toBe(true);
  await click('.pc-pair-vault-save');
  expect(await readVault(signal)).toBeNull();
  await render({ ...pair, onLoadPair: load });
  await click('.pc-pair-vault-save');
  await wait('.pc-pair-vault-load');
  expect(
    host.querySelector('.pc-pair-vault-save,.pc-vault-delete,.pc-vault-load,.pc-vault-filter,.pc-backup'),
  ).toBeNull();
  const raw = await readVault(signal);
  for (const text of [phrase, 'Fixture A', one.data.date, two.data.date]) expect(raw).not.toContain(text);
  expect((await unlockVault(raw, phrase)).profiles).toEqual([
    { nickname: 'Fixture A', record: one },
    { nickname: '', record: two },
  ]);
  await click('.pc-pair-vault-lock');
  expect(host.textContent).not.toContain('Fixture A');
  await render({ ...pair, pairRecords: null, onLoadPair: load });
  await pairOpen(phrase + ' typo');
  await wait('[role=alert]');
  expect(host.querySelector('.pc-pair-vault-load,.pc-pair-vault-save')).toBeNull();
  expect(host.textContent).not.toContain('Fixture A');
  fill('#pair-vault-passphrase', phrase);
  await click('.pc-pair-vault-unlock');
  await wait('.pc-pair-vault-load');
  expect(choices().map((s) => s.value)).toEqual(['0', '1']);
  expect(host.querySelector('.pc-pair-vault-slot span')!.textContent).toContain('Fixture A');
  await click('.pc-pair-vault-swap');
  expect(choices().map((s) => s.value)).toEqual(['1', '0']);
  expect(load).not.toHaveBeenCalled();
  await click('.pc-pair-vault-load');
  expect(load).toHaveBeenCalledExactlyOnceWith([two, one]);
  expect(host.querySelector('.pc-vault-panel')).toBeNull();
  expect(await readVault(signal)).toBe(raw);
});

test('batch save appends only missing records and preserves all names, flags and encrypted snapshots', async () => {
  const prior = { record: one, nickname: 'Existing profile', favorite: true, partner: true };
  const reports = [{ kind: 'pair', locale: 'ta', text: 'Saved report', savedAt: 47 }] as const;
  await saveVault(await unlockVault(null, phrase), [prior], signal, [...reports]);
  await render(pair);
  await pairOpen();
  await wait('.pc-pair-vault-save');
  expect(host.querySelectorAll('.pc-pair-vault-name')).toHaveLength(1);
  expect(host.textContent).not.toContain('Saved report');
  vi.spyOn(storage, 'saveVault').mockRejectedValueOnce(new DOMException('quota', 'QuotaExceededError'));
  const raw = await readVault(signal);
  await click('.pc-pair-vault-save');
  await wait('[role=alert]');
  expect(host.textContent).toContain(pairVaultLabels('en').failed);
  expect(await readVault(signal)).toBe(raw);
  await click('.pc-pair-vault-save');
  await wait('.pc-pair-vault-load');
  const after = await unlockVault(await readVault(signal), phrase);
  expect(after.profiles).toEqual([prior, { record: two, nickname: '' }]);
  expect(after.reports).toEqual(reports);
  expect(host.querySelector('.pc-pair-vault-save')).toBeNull();
  await act(async () => {
    document.dispatchEvent(new Event('chart-home'));
  });
  expect(host.querySelector('.pc-vault-panel')).toBeNull();
});

test('only one copy of an identical input is proposed and a stale panel cannot replace newer records', async () => {
  await render({ ...pair, pairRecords: [one, one] });
  await pairOpen();
  await wait('.pc-pair-vault-save');
  expect(host.querySelectorAll('.pc-pair-vault-name')).toHaveLength(1);
  expect(host.textContent).toContain(pairVaultLabels('en').duplicate);
  await click('.pc-pair-vault-save');
  await wait('[role=status]');
  const saved = await unlockVault(await readVault(signal), phrase);
  expect(saved.profiles).toEqual([{ record: one, nickname: '' }]);
  await render({ ...pair, pairRecords: null });
  expect(host.textContent).toContain(pairVaultLabels('en').single);
  expect(host.querySelector('.pc-pair-vault-load')).toBeNull();
  await render(pair);
  const other = await saveVault(saved, [{ record: two, nickname: 'Another panel' }], signal);
  await click('.pc-pair-vault-save');
  await wait('[role=alert]');
  expect(host.querySelector('.pc-pair-vault-load,.pc-pair-vault-save')).toBeNull();
  expect(await readVault(signal)).toBe(other!.revision);
});

test('a full batch never partially saves and more than two profiles require distinct explicit assignments', async () => {
  const profiles = Array.from({ length: profileLimit - 1 }, (_, i) => ({
    record: { ...one, data: { ...one.data, minute: i } },
    nickname: 'Entry ' + i,
  }));
  const vault = await saveVault(await unlockVault(null, phrase), profiles, signal);
  const load = vi.fn();
  await render({ ...pair, canLoad: false, onLoadPair: load });
  await click('.pc-pair-vault-toggle');
  expect(host.querySelector('.pc-vault-panel')).toBeNull();
  await render({ ...pair, canLoad: true, onLoadPair: load });
  await pairOpen();
  await wait('[role=alert]');
  expect(host.textContent).toContain(pairVaultLabels('en').capacity);
  expect(host.querySelector('.pc-pair-vault-save')).toBeNull();
  const [a, b] = choices();
  expect(choices().map((s) => s.value)).toEqual(['-1', '-1']);
  const apply = host.querySelector<HTMLButtonElement>('.pc-pair-vault-load')!;
  expect(apply.disabled).toBe(true);
  const select = async (element: HTMLSelectElement, n: number) =>
    act(async () => {
      element.value = String(n);
      element.dispatchEvent(new Event('change', { bubbles: true }));
    });
  await select(a!, 2);
  expect(b!.querySelector<HTMLOptionElement>('option[value="2"]')!.disabled).toBe(true);
  expect(apply.disabled).toBe(true);
  await select(b!, 0);
  await render({ ...pair, canLoad: false, onLoadPair: load });
  expect(choices().every((s) => s.disabled)).toBe(true);
  expect(apply.disabled).toBe(true);
  await click('.pc-pair-vault-load');
  await click('.pc-pair-vault-swap');
  expect(load).not.toHaveBeenCalled();
  expect(await readVault(signal)).toBe(vault!.revision);
  await render({ ...pair, canLoad: true, onLoadPair: load });
  expect(choices().map((s) => s.value)).toEqual(['2', '0']);
  await click('.pc-pair-vault-load');
  expect(load).toHaveBeenCalledExactlyOnceWith([profiles[2]!.record, profiles[0]!.record]);
  expect(await readVault(signal)).toBe(vault!.revision);
});

test.each(['en', 'zh-Hans', 'ms', 'ta'] as const)(
  'no reviewed pair means no creation or sample save in %s',
  async (locale) => {
    await render({ ...pair, locale, pairRecords: null });
    expect(host.textContent).toContain(pairVaultLabels(locale).title);
    await click('.pc-pair-vault-toggle');
    await wait('.pc-vault-panel p + p');
    expect(host.querySelector('input,.pc-pair-vault-save,.pc-pair-vault-unlock')).toBeNull();
    expect(host.textContent).not.toMatch(/null|undefined/);
    expect(await readVault(signal)).toBeNull();
  },
);
