// Invented people. Pillars were produced by the private engine (policy 0) on 2026-12-28.
import type { BaziResult, Pillar } from '../protocol';
import { stemRelation } from '../protocol';
import type { StageId, Text } from './contract';

export type Demo = {
  id: string;
  stage: StageId;
  name: Text;
  birth: Text;
  input: { date: string; minute: number; region: 'SG' | 'MY' };
  result: BaziResult;
};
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

export const demos: readonly Demo[] = [
  {
    id: 'ann',
    stage: 'child',
    name: { 'zh-Hans': '小安', en: 'Ann', ms: 'Ann' },
    birth: {
      'zh-Hans': '吉隆坡 · 2016年5月21日 16:20',
      en: 'Kuala Lumpur · 21 May 2016, 4:20 pm',
      ms: 'Kuala Lumpur · 21 Mei 2016, 4:20 petang',
    },
    input: { date: '2016-05-21', minute: 980, region: 'MY' },
    result: chart([2, 8], [9, 5], [9, 3], [6, 8]), // 丙申 癸巳 癸卯 庚申
  },
  {
    id: 'jiaming',
    stage: 'adult',
    name: { 'zh-Hans': '家明', en: 'Jia Ming', ms: 'Jia Ming' },
    birth: {
      'zh-Hans': '吉隆坡 · 1992年4月17日 14:30',
      en: 'Kuala Lumpur · 17 April 1992, 2:30 pm',
      ms: 'Kuala Lumpur · 17 April 1992, 2:30 petang',
    },
    input: { date: '1992-04-17', minute: 870, region: 'MY' },
    result: chart([8, 8], [0, 4], [9, 11], [5, 7]), // 壬申 甲辰 癸亥 己未
  },
  {
    id: 'lim',
    stage: 'elder',
    name: { 'zh-Hans': '林奶奶', en: 'Grandma Lim', ms: 'Nenek Lim' },
    birth: {
      'zh-Hans': '新加坡 · 1955年10月20日 09:30',
      en: 'Singapore · 20 October 1955, 9:30 am',
      ms: 'Singapura · 20 Oktober 1955, 9:30 pagi',
    },
    input: { date: '1955-10-20', minute: 570, region: 'SG' },
    result: chart([1, 7], [2, 10], [0, 2], [5, 5]), // 乙未 丙戌 甲寅 己巳
  },
];
