// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { PairFinance } from './PairFinance';
import { stems, branches } from './common';
import { financeDiscussion, financeScenes } from './pairFinanceRules';
import type { Couple } from './pairReadingRules';
import type { PrivateBazi } from './privateAdapter';
import type { Pillar } from './protocol';

function chart(codes: string): PrivateBazi {
  const pillars = codes.split(' ').map((code): Pillar => {
    if (code === '?') return { unavailable: 'time' };
    const stem = stems.indexOf(code[0]!);
    return {
      stem,
      branch: branches.indexOf(code[1]!),
      element: Math.floor(stem / 2),
      tenGod: null,
      period: null,
    };
  });
  return { pillars, hourBasis: null, solarMinute: null, solarDayShift: 0, correction: null };
}
const charts: Couple = [chart('甲子 乙丑 庚辰 丁未'), chart('庚午 辛未 乙酉 壬子')];

test('daily spending uses the natal day master, goals use day links and obligations use month links', () => {
  const data = financeDiscussion(charts, 'zh-Hans');
  expect(data.daily.evidence).toContain('男方 · 年柱 甲 偏财 / 月柱 乙 正财');
  expect(data.daily.question).toBe(data.l.daily.ask);
  expect(data.goal.evidence).toContain('庚辰 × 乙酉 · 天干五合、地支六合');
  expect(data.goal.question).toBe(data.l.goal.common);
  expect(data.family.evidence).toContain('月柱 乙丑');
  expect(data.family.evidence).toContain('地支六冲 / 相刑线索');
  expect(data.family.question).toBe(data.l.family.check);
  const swapped = financeDiscussion([charts[1], charts[0]], 'zh-Hans');
  expect(swapped.daily.evidence).toContain('女方 · 年柱 甲 偏财');
  for (const id of financeScenes) expect(swapped[id].question).toBe(data[id].question);
});

test('unavailable evidence is distinct from no matching link and unrelated gaps keep usable details', () => {
  const missing = financeDiscussion([chart('甲子 乙丑 庚辰 ?'), charts[1]], 'zh-Hans');
  expect(missing.daily.evidence).toContain('时柱 未定');
  expect(missing.daily.evidence).toContain('偏财');
  expect(missing.daily.question).toBe(missing.l.daily.partial);
  expect(missing.goal.question).toBe(missing.l.goal.common);
  expect(missing.family.question).toBe(missing.l.family.check);
  const gaps = financeDiscussion([chart('? ? ? ?'), charts[1]], 'zh-Hans');
  expect(gaps.daily.evidence).toContain('日主未定');
  expect(gaps.goal.question).toBe(gaps.l.goal.partial);
  expect(gaps.family.question).toBe(gaps.l.family.partial);
  expect(gaps.family.evidence).not.toContain('没查到');
  const noLink = financeDiscussion([chart('庚午 甲子 甲子 丁卯'), chart('庚午 丙寅 丙寅 壬申')], 'zh-Hans');
  expect(noLink.goal.question).toBe(noLink.l.goal.open);
  expect(noLink.family.question).toBe(noLink.l.family.ask);
  const mixed = financeDiscussion([chart('? ? 甲子 ?'), chart('? ? 己未 ?')], 'zh-Hans');
  expect(mixed.goal.question).toBe(mixed.l.goal.trade);
  expect(mixed.goal.evidence).toContain('天干五合、地支六害');
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'both example agreements appear for every scene in the static %s chapter',
  (locale) => {
    const data = financeDiscussion(charts, locale);
    const page = renderToStaticMarkup(createElement(PairFinance, { charts, locale, print: true }));
    expect(page.match(/class="pf-scene"/g)).toHaveLength(3);
    expect(page).toContain(data.l.intro);
    expect(page).not.toMatch(/<button|<select|<input|data-choice|aria-live|undefined|NaN|%/);
    const phrases = new Set<string>();
    for (const key of financeScenes) {
      expect(page).toContain(data[key].question);
      expect(page).toContain(data[key].evidence);
      for (const [, example] of data.l[key].options) {
        expect(page).toContain(example);
        phrases.add(example);
      }
    }
    expect(phrases.size).toBe(6);
  },
);

test('focused controls keep each preview independent and remount with no saved decisions', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  async function click(selector: string) {
    const el = host.querySelector<HTMLButtonElement>(selector)!;
    el.focus();
    await act(async () => el.click());
    expect(el.getAttribute('aria-pressed')).toBe('true');
    expect(document.activeElement).toBe(el);
    expect(document.getElementById(el.getAttribute('aria-controls')!)).toBeTruthy();
  }
  const agreement = () => host.querySelector('.pf-agreement')?.textContent;
  try {
    const zh = financeDiscussion(charts, 'zh-Hans');
    const mount = () =>
      act(async () => root.render(createElement(PairFinance, { charts, locale: 'zh-Hans' })));
    await mount();
    const liveRegion = host.querySelector('[aria-live="polite"]');
    expect(liveRegion).toBeTruthy();
    for (const key of financeScenes) {
      await click('.pf-switch [data-scene="' + key + '"]');
      expect(host.querySelector('[aria-live="polite"]')).toBe(liveRegion);
      expect(host.querySelector('.pf-scene')?.getAttribute('data-scene')).toBe(key);
      expect(agreement()).toContain(zh.l[key].options[0][1]);
      await click('.pf-options [data-choice="1"]');
      expect(agreement()).toContain(zh.l[key].options[1][1]);
    }
    await click('.pf-switch [data-scene="daily"]');
    expect(agreement()).toContain(zh.l.daily.options[1][1]);
    await act(async () => root.render(createElement(PairFinance, { charts, locale: 'ta' })));
    expect(agreement()).toContain(financeDiscussion(charts, 'ta').l.daily.options[1][1]);
    await act(async () => root.render(null));
    await mount();
    expect(agreement()).toContain(zh.l.daily.options[0][1]);
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
