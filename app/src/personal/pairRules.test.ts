import { pairSummary } from './pairSummary';
import { test, expect } from 'vitest';
import { stems, branches } from '../domain/day-cycle';
import { compareCharts, comparePillars, pairHighlights } from './pairRules';
import type { BaziResult, Pillar } from './protocol';

function pillar(code: string): Pillar {
  if (code === '?') return { unavailable: 'time' };
  const stem = stems.indexOf(code[0]!);
  return {
    stem,
    branch: branches.indexOf(code[1]!),
    element: Math.floor(stem / 2),
    period: null,
    tenGod: null,
  };
}
function chart(codes: string): BaziResult {
  return { pillars: codes.split(' ').map(pillar), hourBasis: null };
}

test('day comparisons retain simultaneous links and ignore unrelated clashes in other cells', () => {
  const a = chart('庚午 辛巳 庚辰 己卯'),
    b = chart('壬子 丁未 乙酉 丁丑');
  const pair = compareCharts(a, b);
  expect(pair.summary).toBe('union');
  expect(pair.grid[2]![2]).toEqual(['stem', 'combine']);
  expect(pair.grid[0]![0]).toEqual(['clash']);
  const reversed = compareCharts(b, a);
  expect(reversed.summary).toBe(pair.summary);
  expect(reversed.joined).toEqual(pair.joined);
  pair.grid.forEach((cells, i) => cells.forEach((links, j) => expect(links).toEqual(reversed.grid[j]![i])));
});

test('mixed, tension and neutral are distinct states and a zero element still counts', () => {
  const a = chart('? ? 甲子 ?');
  expect(compareCharts(a, chart('? ? 己未 ?')).summary).toBe('mixed');
  expect(compareCharts(a, chart('? ? 戊午 ?')).summary).toBe('tension');
  expect(compareCharts(a, chart('? ? 丙寅 ?')).summary).toBe('neutral');
  expect(comparePillars(pillar('丁亥'), pillar('壬寅'))).toEqual(['stem', 'combine']);
});

test('unknown hours do not suppress known days or fill in unresolved ones', () => {
  const a = chart('甲子 庚午 壬申 ?');
  const pair = compareCharts(a, a);
  expect(pair.partial).toBe(true);
  expect(pair.grid[3]).toEqual([null, null, null, null]);
  expect(pair.summary).toBe('neutral');
  expect(compareCharts(a, chart('丁亥 甲辰 ? ?')).summary).toBe('missing');
  expect(comparePillars(pillar('甲丑'), pillar('己未'))).toBeNull();
});

test('only a complete trio requiring both charts qualifies, regardless of duplicates', () => {
  const a = chart('甲子 庚午 壬申 ?'),
    b = chart('甲辰 甲辰 戊子 ?');
  expect(compareCharts(a, b).joined).toEqual([{ branches: [8, 0, 4], element: 4 }]);
  expect(compareCharts(a, a).joined).toHaveLength(0);
  expect(compareCharts(chart('甲子 庚午 壬申 甲辰'), b).joined).toHaveLength(0);
});

test('the plain-language report explains only the observed day links', () => {
  const explain = (one: string, two: string) =>
    pairSummary(compareCharts(chart('? ? ' + one + ' ?'), chart('? ? ' + two + ' ?')), one, two);
  expect(explain('庚辰', '乙酉').title).toContain('两处');
  expect(explain('甲子', '己酉').text).toContain('第一个字');
  expect(explain('甲子', '乙丑').text).toContain('第二个字');
  expect(explain('辛巳', '壬申').title).toContain('既有');
  expect(explain('甲子', '戊午').text).toContain('闹别扭');
  expect(explain('甲子', '丙寅').text).toContain('判断不了');
  expect(explain('?', '乙丑').text).not.toContain('乙丑');
  expect(explain('?', '乙丑').text).toContain('还没确定');
});

test('the reading indexes real cells, keeps mixed links, and never ranks unknowns', () => {
  const { grid } = compareCharts(chart('甲子 ? 庚辰 ?'), chart('甲午 ? 乙酉 ?'));
  const grouped = pairHighlights(grid);
  expect(grouped.bond[0]).toEqual({ i: 2, j: 2, links: ['stem', 'combine'] });
  expect(grouped.friction[0]).toEqual({ i: 0, j: 0, links: ['clash'] });
  const mixed = compareCharts(chart('? ? 甲子 ?'), chart('? ? 己未 ?'));
  const paths = pairHighlights(mixed.grid);
  expect(paths.bond).toEqual(paths.friction);
  expect(paths.bond).toHaveLength(1);
  expect(paths.bond[0]?.links).toEqual(['stem', 'harm']);
  expect(pairHighlights(compareCharts(chart('? ? ? ?'), chart('甲午 丙寅 乙酉 丁卯')).grid)).toEqual({
    bond: [],
    friction: [],
  });
});

test('all 3,600 ordered valid day pairs agree with a literal BZ-LINK-1 reference table', () => {
  // A fixture independent of the production sum, distance and group checks.
  const rules = [
    ['stem', '甲己 乙庚 丙辛 丁壬 戊癸'],
    ['combine', '子丑 寅亥 卯戌 辰酉 巳申 午未'],
    ['clash', '子午 丑未 寅申 卯酉 辰戌 巳亥'],
    ['punish', '子卯 寅巳 巳申 申寅 丑戌 戌未 未丑 辰辰 午午 酉酉 亥亥'],
    ['harm', '子未 丑午 寅巳 卯辰 申亥 酉戌'],
  ] as const;
  const days = Array.from({ length: 60 }, (_, i) => stems[i % 10]! + branches[i % 12]!);
  const totals: Record<string, number> = {};
  let triples = 0;
  const failures: string[] = [];
  for (const a of days)
    for (const b of days) {
      const expected = rules.flatMap(([key, table]) => {
        const index = key === 'stem' ? 0 : 1;
        const pair = a[index]! + b[index]!;
        return table.split(' ').some((code) => code === pair || code === b[index]! + a[index]!) ? [key] : [];
      });
      const comparison = compareCharts(chart('? ? ' + a + ' ?'), chart('? ? ' + b + ' ?'));
      if (comparison.grid[2]?.[2]?.join() !== expected.join()) failures.push(a + ' × ' + b);
      totals[comparison.summary] = (totals[comparison.summary] ?? 0) + 1;
      if (expected.length === 3) triples++;
    }
  expect(failures).toEqual([]);
  expect(totals).toEqual({ neutral: 2240, union: 460, tension: 760, mixed: 140 });
  expect(triples).toBe(20);
});

test('a mixed opening and a tension opening name each observed link without implying a result', () => {
  const explain = (one: string, two: string) =>
    pairSummary(compareCharts(chart('? ? ' + one + ' ?'), chart('? ? ' + two + ' ?')), one, two).text;
  const three = explain('乙巳', '庚申');
  expect(three).toContain('乙和庚相合（天干五合）');
  expect(three).toContain('巳和申相合（地支六合）');
  expect(three).toContain('巳和申有“相刑”的说法');
  expect(three).not.toMatch(/两条规则|六冲|六害/);
  const other = explain('甲寅', '己巳');
  expect(other).toMatch(/天干五合.*相刑.*六害/);
  expect(other).not.toContain('六合');
  expect(explain('甲寅', '戊申')).toMatch(/地支六冲.*相刑/);
  expect(explain('甲辰', '戊辰')).toContain('两个辰有“自刑”的说法');
});
