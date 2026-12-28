// Invented people. Pillars were produced by the private engine (civil clock, policy 0) on 2026-12-28.
import { stemRelation, type BaziResult, type Pillar } from '../protocol';

type Pair = readonly [stem: number, branch: number];
function chart(year: Pair, month: Pair, day: Pair, hour: Pair): BaziResult {
  const pillars = [year, month, day, hour].map(([stem, branch], index): Pillar => ({
    stem,
    branch,
    element: Math.floor(stem / 2),
    tenGod: index === 2 ? null : stemRelation(day[0], stem),
    period: null,
  }));
  return { pillars, hourBasis: day[0] };
}

export const demos: readonly { result: BaziResult }[] = [
  { result: chart([2, 8], [9, 5], [9, 3], [6, 8]) }, // 丙申 癸巳 癸卯 庚申
  { result: chart([8, 8], [0, 4], [9, 11], [5, 7]) }, // 壬申 甲辰 癸亥 己未
  { result: chart([1, 7], [2, 10], [0, 2], [5, 5]) }, // 乙未 丙戌 甲寅 己巳
];
