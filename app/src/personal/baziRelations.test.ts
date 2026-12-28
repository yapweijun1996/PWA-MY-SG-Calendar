// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import { branches, stems } from '../domain/day-cycle';
import { BaziDepth } from './BaziDepth';
import { baziDepthReport, depthSections } from './baziDepthRules';
import { branchRelations, stemCombination, trines, type BranchRelation } from './baziRelationsRules';
import { relationSummary } from './baziRelationsSummary';
import type { BaziResult, Pillar } from './protocol';

function fixture(codes: string): BaziResult {
  const pillars = codes.split(' ').map((pair, i): Pillar => {
    if (pair === '?') return { unavailable: 'time' };
    const stem = stems.indexOf(pair[0]!);
    const branch = branches.indexOf(pair[1]!);
    // Synthetic day master Jia. All relationship IDs then equal their stem IDs.
    return { stem, branch, element: Math.floor(stem / 2), tenGod: i === 2 ? null : stem, period: null };
  });
  return { pillars, hourBasis: 0 };
}

const text = (codes: string) => baziDepthReport(fixture(codes), 'zh-Hans').join('\n');

test('the ten stems have five symmetric pairs, including the zero-valued Wood association', () => {
  const pairs = ['丁壬', '戊癸', '甲己', '乙庚', '丙辛'];
  for (const [i, a] of Array.from(stems).entries()) {
    for (const [j, b] of Array.from(stems).entries()) {
      const element = pairs.findIndex((pair) => pair === a + b || pair === b + a);
      expect(stemCombination(i, j)).toBe(element < 0 ? null : element);
    }
  }
  for (const v of [-1, 10, NaN, 0.5, Infinity]) expect(stemCombination(v, v - 5)).toBeNull();
});

test('all 144 ordered branch pairs preserve every simultaneous link including self Xing', () => {
  const cases: Record<BranchRelation, string[]> = {
    combine: ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'],
    clash: ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥'],
    punish: ['子卯', '寅巳', '巳申', '申寅', '丑戌', '戌未', '未丑', '辰辰', '午午', '酉酉', '亥亥'],
    harm: ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌'],
  };
  for (const [i, a] of Array.from(branches).entries()) {
    for (const [j, b] of Array.from(branches).entries()) {
      const expected = Object.keys(cases).filter((kind) =>
        cases[kind as BranchRelation].some((pair) => pair === a + b || pair === b + a),
      );
      expect(branchRelations(i, j)).toEqual(expected);
    }
  }
  for (const v of [-1, 12, NaN, 0.5, Infinity]) expect(branchRelations(v, 1)).toEqual([]);
});

test('three distinct members are required and every witness remains identifiable', () => {
  const expected = [
    ['申子辰', 4],
    ['亥卯未', 0],
    ['寅午戌', 1],
    ['巳酉丑', 3],
  ];
  expect(trines.map((group) => [group.branches.map((id) => branches[id]).join(''), group.element])).toEqual(
    expected,
  );
  for (const { branches: ids } of trines) {
    const group = ids.map((i) => branches[i]).join('');
    const parts = ids.map((i) => (i % 2 ? '乙' : '甲') + branches[i]);
    const full = relationSummary(fixture([...parts, parts[0]].join(' ')), 'zh-Hans');
    expect(full.sections[2]!.lines).toHaveLength(1);
    expect(full.sections[2]!.lines[0]).toContain(group + ' · 三合齐支');
    expect(full.sections[2]!.lines[0]).toContain('时柱');
    expect(full.monthTrine).toBe(true);
    const partial = relationSummary(fixture([parts[0], parts[1], parts[0], parts[1]].join(' ')), 'zh-Hans');
    expect(partial.sections[2]!.lines).toHaveLength(1);
    expect(partial.sections[2]!.lines[0]).toContain('三合未齐');
    expect(partial.monthTrine).toBe(false);
  }
  const joint = text('丁巳 壬申 甲寅 甲辰');
  expect(joint).toContain('丁壬 · 木 · 年柱 / 月柱');
  expect(joint).toContain('巳申 · 六合 · 三刑配对');
  expect(joint).toContain('申寅 · 六冲 · 三刑配对');
  expect(joint).toContain('寅巳申 · 三刑齐支');
  expect(text('乙丑 庚戌 甲寅 己未')).toContain('丑戌未 · 三刑齐支');
  expect(text('丁巳 壬申 甲子 甲辰')).not.toContain('三刑齐支');
});

test('month evidence retains the principal candidate, deduplicates its exposure and flags trine review', () => {
  const report = text('庚辰 庚申 甲子 丙午');
  expect(report).toContain('月藏透干 · 庚 · 年柱 / 月柱 · 七杀');
  expect(report).toContain('候选格局 · 七杀格');
  expect(report).toContain('月支参与三合');
  const competing = text('壬辰 庚申 甲子 丙午');
  expect(competing).toContain('多个藏干透出');
  expect(competing).not.toContain('候选格局');
  expect(text('庚辰 庚申 甲午 壬子')).toContain('月支参与三合');
  expect(text('庚辰 庚寅 甲子 壬申')).not.toContain('月支参与三合');
});

test('a missing hour never invents a match or releases the pattern, strength or balance', () => {
  const c = fixture('庚辰 庚申 甲辰 ?');
  for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
    const summary = relationSummary(c, locale);
    expect(summary.missing).toHaveLength(2);
    expect(summary.sections[1]!.lines).toHaveLength(1);
    expect(summary.sections[1]!.lines[0]).toContain('辰辰');
    expect(summary.monthTrine).toBe(false);
    expect(depthSections(c, locale)).toHaveLength(2);
    const report = baziDepthReport(c, locale).join(' ');
    expect(report).not.toContain('undefined');
    expect(report).not.toContain('BZ-QI-1');
    expect(report).toContain(summary.missing[0]);
  }
  expect(text('庚辰 庚申 甲辰 ?')).not.toContain('候选格局');
  expect(text('庚辰 庚申 甲辰 ?')).toContain('三合待核');
  expect(text('庚辰 庚申 甲子 ?')).toContain('申子辰 · 三合齐支');
  expect(relationSummary(fixture('? ? 甲辰 ?'), 'en').sections).toHaveLength(0);
});

test('partial comparisons follow consent and the report in all four locales', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const result = fixture('丁巳 壬申 甲寅 ?');
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
      await act(async () => root.render(createElement(BaziDepth, { result, locale })));
      if (locale === 'zh-Hans') {
        expect(host.querySelector('.br-layer')).toBeNull();
        await act(async () => host.querySelector('button')!.click());
      }
      expect(host.querySelector('.br-partial')).not.toBeNull();
      expect(host.querySelectorAll('.br-groups section')).toHaveLength(3);
      for (const line of baziDepthReport(result, locale).slice(1)) expect(host.textContent).toContain(line);
    }
    await act(async () =>
      root.render(createElement(BaziDepth, { result: fixture('庚辰 庚申 甲子 丙午'), locale: 'en' })),
    );
    expect(host.querySelector('.br-layer')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
