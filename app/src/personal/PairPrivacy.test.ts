// @vitest-environment jsdom
import { act, createElement, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import type { RecordInput } from './privateInput';
import { PairPrivacy } from './PairPrivacy';
import { PairChart } from './PairChart';
import { blankPair } from './readingSession';
import { labels } from './labels';
import { pairLabels } from './pairLabels';
import { historyLabels } from './historyLabels';
import { vaultLabels } from './vaultLabels';
import { resolveBirth } from './birthCalendar';
import { calculatePrivate } from './privateAdapter';

vi.mock('./birthCalendar', () => ({
  resolveBirth: vi.fn(async (record: RecordInput) => ({ ...record, offsetSeconds: 28800, lunar: null })),
  offsetLabel: () => '+08:00',
}));
vi.mock('./privateAdapter', () => ({
  calculatePrivate: vi.fn(async () => ({ pillars: [], solarMinute: null })),
}));
vi.mock('./PairPanels', () => ({ PairPanels: () => null }));
vi.mock('./PairResult', () => ({ PairResult: () => 'Synthetic result' }));

test.each([
  ['zh-Hans', '邮箱', '云端', '主动保存'],
  ['en', 'email', 'cloud', 'choose to save'],
  ['ms', 'e-mel', 'awan', 'jika dipilih'],
  ['ta', 'மின்னஞ்சல்', 'மேக', 'தேர்ந்தால்'],
] as const)(
  'the %s disclosure uses real controls and identifies local and external copies',
  (locale, email, cloud, save) => {
    const host = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(createElement(PairPrivacy, { locale }));
    expect(host.querySelector('.pair-note')!.textContent!.trim()).toBe(pairLabels(locale).consent);
    const details = host.querySelector<HTMLDetailsElement>('details.pair-privacy')!;
    expect(details.open).toBe(false);
    expect(details.querySelector('summary')?.textContent).toBeTruthy();
    expect(details.querySelector('input,button,form,a')).toBeNull();
    const body = details.querySelector('.pair-privacy-body')!.textContent!;
    for (const term of [
      email,
      cloud,
      save,
      'PDF',
      pairLabels(locale).reset,
      labels(locale).end,
      labels(locale).bazi,
      vaultLabels(locale).title,
      historyLabels(locale).list,
      vaultLabels(locale).remove,
    ])
      expect(body).toContain(term);
    expect(body).not.toMatch(/undefined|null/);
  },
);

test('opening privacy never starts a calculation or blocks a comparison, and reset restores a closed note', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('requestAnimationFrame', () => 0);
  const host = document.createElement('div');
  const root = createRoot(host);
  const click = (selector: string) => act(async () => host.querySelector<HTMLElement>(selector)!.click());
  try {
    function Session() {
      const [input, setInput] = useState(blankPair);
      return createElement(PairChart, { locale: 'zh-Hans', current: null, input, setInput });
    }
    await act(async () => root.render(createElement(Session)));
    expect(host.querySelectorAll('.pair-member:enabled')).toHaveLength(2);
    await click('.pair-privacy > summary');
    expect(host.querySelector('.pair-privacy[open]')).not.toBeNull();
    expect(resolveBirth).not.toHaveBeenCalled();
    expect(calculatePrivate).not.toHaveBeenCalled();
    await click('.pair-sample');
    expect(resolveBirth).toHaveBeenCalledTimes(2);
    await click('.pair-privacy > summary');
    expect(host.querySelector('.pair-privacy[open]')).toBeNull();
    expect(host.querySelector('.pair-go:enabled')).not.toBeNull();
    await click('.pair-go');
    expect(calculatePrivate).toHaveBeenCalledTimes(2);
    expect(host.textContent).toContain('Synthetic result');
    expect(host.querySelector('.pair-note,.pair-privacy')).toBeNull();
    await click('.pair-clear');
    expect(host.querySelector<HTMLDetailsElement>('.pair-privacy')?.open).toBe(false);
    expect(host.querySelector('.pair-sample:enabled')).not.toBeNull();
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
