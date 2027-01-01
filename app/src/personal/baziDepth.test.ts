// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import { agreesWithMonth } from './life/facts';
import { natalEvidence } from './baziStrengthRules';
import { BaziDepth } from './BaziDepth';
import { baziDepthReport, depthSections } from './baziDepthRules';
import type { BaziResult, Pillar } from './protocol';

function pillar(stem: number, branch: number, tenGod: number | null): Pillar {
  return { stem, branch, element: Math.floor(stem / 2), tenGod, period: null };
}

function sample(): BaziResult {
  return { pillars: [pillar(0, 4, 0), pillar(2, 2, 2), pillar(0, 4, null), pillar(0, 0, 0)], hourBasis: 0 };
}
const read = (r: BaziResult) => baziDepthReport(r, 'zh-Hans').join('\n');

test('all branches expose their principal stem and only their actual hidden stems', () => {
  const expected = [
    '癸',
    '己癸辛',
    '甲丙戊',
    '乙',
    '戊乙癸',
    '丙戊庚',
    '丁己',
    '己丁乙',
    '庚壬戊',
    '辛',
    '戊辛丁',
    '壬甲',
  ];
  for (const [i, stems] of expected.entries()) {
    const chart = sample();
    chart.pillars[0] = pillar(i % 2, i, i % 2);
    const row = depthSections(chart, 'zh-Hans')[0]!.lines[0]!;
    expect(
      row
        .split('　')[1]!
        .split(' / ')
        .map((s) => s[0])
        .join(''),
    ).toBe(stems);
  }
});

test('Z1 keeps peer cases open while showing the separate conditional balance lens', () => {
  const report = read(sample());
  expect(report).toContain('禄劫另审');
  expect(report).toContain('倾向偏旺');
  expect(report).toContain('用神候选 · 火');
  expect(report).toContain('喜神候选 · 土');
  expect(report).not.toContain('候选格局');
});

test('a single exposed principal versus competing stems and weak support', () => {
  const r: BaziResult = {
    pillars: [pillar(9, 9, 9), pillar(6, 8, 6), pillar(0, 6, null), pillar(2, 6, 2)],
    hourBasis: 0,
  };
  const report = read(r);
  expect(report).toContain('候选格局 · 七杀格');
  expect(report).toContain('倾向偏弱');
  expect(report).toContain('用神候选 · 水');
  expect(report).not.toContain('喜神候选');
  r.pillars[0] = pillar(8, 8, 8);
  expect(read(r)).toContain('多个藏干透出');
  r.pillars[1] = pillar(4, 8, 4);
  expect(read(r)).toContain('本气未透');
  r.pillars[0] = pillar(2, 6, 2);
  expect(read(r)).toContain('旺衰待审');
  expect(read(r)).not.toContain('用神候选');
});

test('missing or inconsistent fields suppress all derived sections in every language', () => {
  for (const missing of [
    { unavailable: 'time' },
    { unavailable: 'boundary' },
    { unavailable: 'context' },
    pillar(2, 2, null),
    pillar(1, 2, 1),
  ] as Pillar[]) {
    const chart = sample();
    chart.pillars[1] = missing;
    for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
      expect(depthSections(chart, locale)).toHaveLength(2);
      expect(baziDepthReport(chart, locale).join(' ')).not.toContain('undefined');
    }
  }
});

test('interpretation is opt-in, follows the same content as the report and resets on replacement', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const render = (result: BaziResult) =>
    act(async () => root.render(createElement(BaziDepth, { locale: 'zh-Hans', result })));
  const toggle = () => act(async () => host.querySelector('button')!.click());
  const result = sample();
  try {
    await render(result);
    expect(host.querySelector('.bd-result')).toBeNull();
    await toggle();
    for (const line of baziDepthReport(result, 'zh-Hans').slice(1)) expect(host.textContent).toContain(line);
    await toggle();
    expect(host.querySelector('.bd-result')).toBeNull();
    await toggle();
    await render(sample());
    expect(host.querySelector('.bd-result')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

test('life hides a conflicting month verdict and both element roles while retaining evidence', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const result = sample();
  try {
    for (const level of ['strong', 'weak', 'even', 'follow'] as const) {
      const showVerdict = agreesWithMonth(level, natalEvidence(result));
      await act(async () =>
        root.render(createElement(BaziDepth, { locale: 'zh-Hans', result, showVerdict })),
      );
      if (!host.querySelector('.bd-result')) await act(async () => host.querySelector('button')!.click());
      expect(host.querySelector('.bs-elements')).not.toBeNull();
      for (const text of ['倾向偏旺', '用神候选', '喜神候选'])
        expect(host.textContent!.includes(text)).toBe(level === 'strong');
    }
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
