// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import type { Locale } from '../data/repository';
import { Dayun } from './Dayun';
import { baziDepthReport } from './baziDepthRules';
import { seasonSummary } from './baziStrengthLabels';
import { compareDecades, decadeEvidence, natalEvidence, seasonalState } from './baziStrengthRules';
import { cycleBasis, decades } from './dayunCycles';
import type { BaziResult } from './protocol';

const date = '2024-02-10';
function chart(): BaziResult {
  return {
    pillars: [
      { stem: 0, branch: 4, element: 0, tenGod: 0, period: [2460344.852171, 2460710.090604] },
      { stem: 2, branch: 2, element: 1, tenGod: 2, period: [2460344.852171, 2460374.599145] },
      { stem: 0, branch: 4, element: 0, tenGod: null, period: null },
      { stem: 0, branch: 0, element: 0, tenGod: 0, period: null },
    ],
    hourBasis: 0,
  };
}

test('all five seasonal relationships for each principal month element in Wood through Water order', () => {
  const expected = [
    ['wang', 'xiang', 'si', 'qiu', 'xiu'],
    ['xiu', 'wang', 'xiang', 'si', 'qiu'],
    ['qiu', 'xiu', 'wang', 'xiang', 'si'],
    ['si', 'qiu', 'xiu', 'wang', 'xiang'],
    ['xiang', 'si', 'qiu', 'xiu', 'wang'],
  ];
  for (const [command, states] of expected.entries()) {
    expect(states.map((_, element) => seasonalState(command, element))).toEqual(states);
  }
  const commands = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  for (const [branch, command] of commands.entries()) {
    const c = chart();
    c.pillars[1] = { stem: branch % 2, branch, element: 0, tenGod: branch % 2, period: null };
    expect(natalEvidence(c)?.command).toBe(command);
    expect(seasonSummary(c, 'zh-Hans')!.note.includes('整月按土')).toBe(command === 2);
  }
});

test('seasonal labels remain distinct from visible stems, roots and conditional candidates', () => {
  const c = chart();
  const natal = natalEvidence(c)!;
  expect(natal).toMatchObject({ master: 0, command: 0, stronger: true, use: 1, favour: 2 });
  expect(natal.rows[0]).toMatchObject({ exposed: [0, 0, 0], roots: [0, 1, 2] });
  expect(natal.rows[2]).toMatchObject({ exposed: [], roots: [0, 1, 2], state: 'si' });
  expect(natal.rows[3]).toMatchObject({ exposed: [], roots: [], state: 'qiu' });
  for (const lang of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
    const summary = seasonSummary(c, lang)!;
    expect(summary.rows).toHaveLength(5);
    const report = baziDepthReport(c, lang);
    expect(report).toContain(summary.title);
    expect(report).toContain(summary.version);
    expect(report.join(' ')).not.toContain('undefined');
  }
  c.pillars[1] = { stem: 0, branch: 2, element: 0, tenGod: 0, period: null };
  const oneSided = natalEvidence(c)!;
  expect(oneSided).toMatchObject({ stronger: false, weaker: false, use: null, favour: null });
  expect(decadeEvidence(oneSided, { stem: 3, branch: 3 }).stem.match).toBeNull();
  c.pillars[1] = { stem: 0, branch: 2, element: 0, tenGod: 2, period: null };
  expect(natalEvidence(c)).toBeNull();
  c.pillars[1] = { unavailable: 'boundary' };
  expect(seasonSummary(c, 'zh-Hans')).toBeNull();
});

test('Z1 compares each stem and principal qi separately without adding weight to repeated elements', () => {
  const c = chart();
  const natal = natalEvidence(c)!;
  const basis = cycleBasis(c, date, 30);
  if (typeof basis === 'string') throw new Error(basis);
  const forward = decades(basis, 'forward');
  const pair = compareDecades(natal, forward[0]!, forward[1]!);
  expect(pair.selected).toMatchObject({
    stem: { stem: 3, element: 1, god: 3, match: 'use' },
    branch: '卯',
    principal: { stem: 1, element: 0, god: 1, match: null },
  });
  expect(pair.other).toMatchObject({
    stem: { stem: 4, god: 4, match: 'favour' },
    branch: '辰',
    principal: { stem: 4, god: 4, match: 'favour' },
  });
  expect(pair).toMatchObject({ additions: [1, 0], shared: [], removals: [2] });
  const reverse = decades(basis, 'reverse');
  const second = compareDecades(natal, reverse[1]!, reverse[0]!);
  expect(second).toMatchObject({ additions: [4], shared: [0], removals: [2] });
  expect(second.selected.principal).toMatchObject({ stem: 9, god: 9 });
  expect(natalEvidence(c)).toEqual(natal);
});

test('comparison needs opt-in, supports all steps and language changes, and forgets choices on direction or chart change', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const c = chart();
  const render = (locale: Locale, result = c) =>
    act(async () => root.render(createElement(Dayun, { result, locale, date, minute: 30 })));
  const click = (selector: string) =>
    act(async () => host.querySelector<HTMLButtonElement>(selector)!.click());
  try {
    await render('zh-Hans');
    expect(host.querySelector('.bs-toggle')).toBeNull();
    await click('.dy-directions button:first-child');
    expect(host.querySelector('.bs-comparison')).toBeNull();
    await click('.bs-toggle');
    expect(host.querySelectorAll('.bs-steps button')).toHaveLength(8);
    expect(host.querySelector('.bs-diff')?.textContent).toContain('丁卯 / 戊辰');
    for (let i = 1; i <= 8; i++) {
      await click('.bs-steps li:nth-child(' + i + ') button');
      expect(host.querySelectorAll('.bs-steps button[aria-pressed=true]')).toHaveLength(1);
      expect(host.querySelectorAll('.bs-comparison option')).toHaveLength(7);
    }
    expect(host.querySelector('.bs-diff')?.textContent).toContain('甲戌 / 癸酉');
    const picker = host.querySelector<HTMLSelectElement>('.bs-comparison select')!;
    await act(async () => {
      picker.value = '0';
      picker.dispatchEvent(new Event('change', { bubbles: true }));
    });
    for (const locale of ['en', 'ms', 'ta'] as const) {
      await render(locale);
      expect(host.querySelector('.bs-diff')?.textContent).toContain('甲戌 / 丁卯');
      expect(host.textContent).not.toContain('undefined');
    }
    await click('.dy-directions button:last-child');
    expect(host.querySelector('.bs-comparison')).toBeNull();
    await click('.bs-toggle');
    expect(host.querySelector('.bs-diff')?.textContent).toContain('乙丑 / 甲子');
    const partial = chart();
    partial.pillars[3] = { unavailable: 'boundary' };
    await render('zh-Hans', partial);
    expect(host.querySelector('.bs-comparison')).toBeNull();
    await click('.dy-directions button:first-child');
    expect(host.querySelectorAll('.dy-track li')).toHaveLength(8);
    expect(host.querySelector('.bs-toggle')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
