// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import { stems, branches } from './common';
import type { Pillar } from './protocol';
import type { PrivateBazi } from './privateAdapter';
import { PairTopics } from './PairTopics';
import { topicModel, topicIds } from './pairTopicsRules';

function chart(code: string): PrivateBazi {
  const pillars = code.split(' ').map((pair): Pillar => {
    if (pair === '?') return { unavailable: 'time' };
    const stem = stems.indexOf(pair[0]!);
    return {
      stem,
      branch: branches.indexOf(pair[1]!),
      element: Math.floor(stem / 2),
      tenGod: null,
      period: null,
    };
  });
  return { pillars, hourBasis: null, solarMinute: null, solarDayShift: 0, correction: null };
}

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'all eight topic variants remain open questions in %s',
  (locale) => {
    const { love, family, money, communication } = topicModel(
      [chart('? ? ? ?'), chart('? ? ? ?')],
      locale,
    ).labels;
    const prompts = [
      love.celebrate,
      love.change,
      family.host,
      family.visits,
      money.joint,
      money.gift,
      communication.listen,
      communication.pause,
    ];
    expect(new Set(prompts.map((pair) => pair[1])).size).toBe(8);
    for (const pair of prompts) {
      expect(pair[1]).toMatch(/[?？]$/u);
      expect(pair.join(' ')).not.toMatch(
        /纪念日|婚礼|加班|风扇|买东西|吃饭|礼物|anniversary|wedding|dinner|kipas|ulang tahun|makan bersama|திருமண|விசிறி|ஆண்டுநாள்/iu,
      );
    }
  },
);

test('love uses only the day branch, the family example uses only the month pair', () => {
  const a = chart('庚午 甲子 甲子 己卯');
  const b = chart('壬子 庚午 己酉 丁丑');
  const { items, labels } = topicModel([a, b], 'zh-Hans');
  expect(items.love.basis).toContain(labels.noMatch);
  expect(items.love.basis).not.toMatch(/五合|六冲/);
  expect(items.love.partial).toBe(false);
  expect(items.family.basis).toContain('月柱 甲子');
  expect(items.family.basis).toContain('六冲');
  expect(items.family.dialog).toEqual(labels.family.visits);
  const mixed = topicModel([chart('甲子 甲子 丁巳 ?'), chart('壬子 己酉 庚申 ?')], 'zh-Hans');
  expect(mixed.items.love.basis).toContain('地支六合 / 相刑线索');
  expect(mixed.items.love.dialog).toEqual(labels.love.change);
  expect(mixed.items.family.basis).toContain('天干五合');
  expect(mixed.items.family.dialog).toEqual(labels.family.host);
});

test('money checks only the known visible stems against each person’s own day master', () => {
  const a = chart('甲子 乙丑 庚辰 ?');
  const b = chart('庚午 辛巳 庚辰 己丑');
  const { items, labels } = topicModel([a, b], 'zh-Hans');
  expect(items.money.basis).toContain('男方 · 年柱 甲 偏财 / 月柱 乙 正财');
  expect(items.money.basis).toContain('时柱 未定');
  expect(items.money.basis).toContain('女方 · ' + labels.noWealth);
  expect(items.money.dialog).toEqual(labels.money.joint);
  expect(items.money.partial).toBe(true);
  expect(items.love.partial).toBe(false);
  expect(items.communication.dialog).toEqual(labels.communication.listen);
  const swap = topicModel([b, a], 'zh-Hans');
  expect(swap.items.money.basis).toContain('女方 · 年柱 甲 偏财 / 月柱 乙 正财');
  expect(swap.items.money.dialog).toEqual(items.money.dialog);
  expect(topicModel([b, b], 'zh-Hans').items.money.dialog).toEqual(labels.money.gift);
});

test('a missing day, a missing month, invalid slots and no stems are distinct from no matching link', () => {
  const { items, labels } = topicModel([chart('甲子 甲午 ? ?'), chart('? ? 庚辰 ?')], 'zh-Hans');
  for (const id of topicIds) expect(items[id].partial).toBe(true);
  expect(items.money.basis).toContain('男方 · 日主未定');
  expect(items.money.basis).toContain(labels.noneChecked);
  expect(items.money.basis).not.toContain(labels.noWealth);
  expect(items.family.basis).not.toContain(labels.noMatch);
  expect(items.love.basis).toContain('日支 未定');
  expect(items.communication.basis).toContain('女方 · 日主 庚');
  const invalid = topicModel([chart('甲子 甲午 甲丑 ?'), chart('甲子 甲午 庚辰 ?')], 'zh-Hans');
  expect(invalid.items.communication.partial).toBe(true);
  expect(invalid.items.family.partial).toBe(false);
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'four keyboard controls and a compact, static report share the same localized evidence in %s',
  (locale) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const host = document.createElement('div'),
      root = createRoot(host);
    const charts: [PrivateBazi, PrivateBazi] = [chart('庚午 辛巳 庚辰 己卯'), chart('壬子 丁未 乙酉 丁丑')];
    charts[1].correction = -71.7789;
    try {
      act(() => root.render(createElement(PairTopics, { charts, locale })));
      const { items, labels } = topicModel(charts, locale);
      const choices = host.querySelectorAll<HTMLButtonElement>('.pair-topics button[data-topic]');
      expect(choices).toHaveLength(4);
      expect(choices[0]!.getAttribute('aria-pressed')).toBe('true');
      const detail = host.querySelector('.pair-topic-detail')!;
      expect(detail.getAttribute('role')).toBe('status');
      expect(items.communication.dialog).toEqual(labels.communication.pause);
      for (const [index, id] of topicIds.entries()) {
        const button = choices[index]!;
        expect(button.getAttribute('aria-controls')).toBe(detail.id);
        expect(button.dataset.topic).toBe(id);
        act(() => button.click());
        expect(button.getAttribute('aria-pressed')).toBe('true');
        expect(host.querySelectorAll('button[aria-pressed="true"]')).toHaveLength(1);
        for (const text of [...items[id].dialog, items[id].basis, labels[id].note, labels[id].follow])
          expect(detail.textContent).toContain(text);
        expect(detail.textContent).not.toMatch(/undefined|null|NaN|-71.7789/);
      }
      act(() => root.render(createElement(PairTopics, { charts, locale, print: true })));
      expect(host.querySelector('button,input,[role="status"]')).toBeNull();
      const printed = host.querySelectorAll('.pair-topics.is-print .pair-topic-item');
      expect(printed).toHaveLength(4);
      for (const [index, id] of topicIds.entries()) {
        const text = printed[index]!.textContent!;
        for (const expected of [labels[id].name, items[id].basis, ...items[id].dialog])
          expect(text).toContain(expected);
        expect(text).not.toContain(labels[id].follow);
        expect(text).not.toMatch(/undefined|null|NaN|-71.7789/);
        if (locale === 'zh-Hans') expect(text.length).toBeLessThan(100);
      }
    } finally {
      act(() => root.unmount());
      vi.unstubAllGlobals();
    }
  },
);
