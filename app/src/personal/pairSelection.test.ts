import { expect, test } from 'vitest';
import { locales, type Locale } from '../data/repository';
import { branches, stems } from './common';
import { pairLabels } from './pairLabels';
import { comparePillars } from './pairRules';
import { pairSelection, selectionPositions } from './pairSelection';
import type { Pillar } from './protocol';

function pillar(code: string): Pillar {
  const stem = stems.indexOf(code[0]!);
  return {
    stem,
    branch: branches.indexOf(code[1]!),
    element: Math.floor(stem / 2),
    tenGod: null,
    period: null,
  };
}

function select(first: string, second: string, row: number, col: number, locale: Locale = 'zh-Hans') {
  const a = pillar(first),
    b = pillar(second);
  return pairSelection(a, b, row, col, comparePillars(a, b), locale);
}

test('a single Chou–Wei contact distinguishes priorities from constraints without counting twice', () => {
  const reading = select('乙丑', '己未', 2, 2);
  expect(reading.takeaway).toBe('可以先了解彼此希望用什么节奏来往。');
  expect(reading.reason).toMatch(/先后次序.*标准/);
  expect(reading.reason).toMatch(
    /乙木克己土.*丑与未.*地支六冲、相刑线索.*正好相对.*丑戌未.*未见戌.*不能说三刑齐全/,
  );
  expect(reading.example).toBe('多久联系一次，彼此都觉得自在？');
  expect(reading.check).toMatch(/还不知道.*若都愿意来往.*频率不同.*若频率相近.*不必/);
  expect(reading.scope).toMatch(/不能重复计数.*不能代替任何一方表态/);
  expect(reading.reason).not.toMatch(/天干五合|地支六合/);
});

test('the same branch pair raises different open questions on different axes', () => {
  const hours = select('辛巳', '壬申', 3, 3);
  const months = select('辛巳', '壬申', 1, 1);
  expect(hours.reason).toMatch(/辛金生壬水.*地支六合、相刑线索.*寅巳申.*未见寅/);
  expect(hours.reason).toContain('合与牵制');
  expect(hours.takeaway).toContain('未来的方向');
  expect(months.takeaway).toContain('提前多久');
  expect(hours.example).toContain('时间范围');
  expect(hours.check).toMatch(/方向接近、时间不同.*若时间也接近.*没有依据/);
  expect(months.reason).toBe(hours.reason);
  expect(months.example).toContain('提前多久');
  expect(months.check).not.toBe(hours.check);
  expect(select('甲辰', '戊辰', 0, 3).reason).toContain('自刑');
  expect(select('甲子', '乙卯', 1, 3).reason).toContain('子卯相刑');
  expect(select('甲子', '乙卯', 1, 3).reason).not.toContain('三刑');
});

test('a known unrelated pair keeps element direction and does not imply incompatibility', () => {
  const item = select('乙丑', '癸卯', 3, 2);
  expect(item.positions).toEqual(['长远计划', '互动方式']);
  expect(item.reason).toMatch(/癸水生乙木.*并不在五合表中.*丑与卯.*没有构成/);
  expect(item.example).toContain('早些谈，还是熟悉一点再谈');
  expect(item.check).toMatch(/若都想以后再谈.*若一早一晚.*看不出未来目标是否一致/);
  expect(item.scope).toContain('不能说两个人不合');
  expect(select('癸卯', '乙丑', 2, 3).reason).toContain('癸水生乙木');
});

test.each(locales)('each %s cell follows its actual axes, with no gender-based attribution', (locale) => {
  const fields = selectionPositions(locale);
  expect(new Set(fields)).toHaveLength(4);
  const examples = new Set<string>();
  const headlines = new Set<string>();
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const direct = select('乙丑', '己未', i, j, locale),
        reverse = select('己未', '乙丑', j, i, locale);
      expect(direct.positions).toEqual([fields[i], fields[j]]);
      expect(reverse.positions).toEqual([fields[j], fields[i]]);
      expect(direct.example).toBe(reverse.example);
      expect(direct.check).toBe(reverse.check);
      expect(direct.takeaway).toBe(reverse.takeaway);
      expect(direct.example).toMatch(/^[^?？]+[?？]$/);
      expect(direct.check.split(/[。.]/).filter(Boolean).length).toBeGreaterThanOrEqual(2);
      headlines.add(direct.takeaway);
      examples.add(direct.example);
      for (const value of [direct.takeaway, direct.reason, direct.example, direct.check, direct.scope]) {
        expect(value.length).toBeGreaterThan(12);
        expect(value).not.toMatch(/undefined|NaN|%|分数|注定|必然/);
      }
    }
  expect(examples).toHaveLength(10);
  expect(headlines).toHaveLength(10);
});

test.each(locales)(
  'the %s prompts make no assumptions about life events or relationship status',
  (locale) => {
    const stories =
      /婚|恋爱|伴侣|夫妻|预算|家务|车票|票价|搬家|换城市|异地|下班|上班|接送|做饭|场地|聚餐|轮班|wedding|marriage|spouse|couple|dating|romance|partner|venue|budget|dinner|chores?|ticket|moving house|majlis|perkahwinan|suami|isteri|bajet|makan malam|kerja rumah|membeli|berpindah|menjemput|tiket|திருமண|கணவ|மனைவ|காதல|விருந்து|வீட்டுப் பண|செலவு|பயணச்சீட்டு|ஊர் மாற/iu;
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 4; col++) {
        for (const [a, b] of [
          ['庚辰', '乙酉'],
          ['乙丑', '己未'],
          ['辛巳', '壬申'],
          ['乙丑', '癸卯'],
          ['甲子', '乙未'],
        ] as const) {
          const reading = select(a, b, row, col, locale);
          expect(JSON.stringify(reading)).not.toMatch(stories);
          expect(reading.example).toMatch(/[?？]$/);
          expect(reading.check).not.toBe(reading.takeaway);
        }
      }
  },
);

test.each(locales)('the %s headline is one everyday sentence, with technical terms below it', (locale) => {
  const terms = Object.values(pairLabels(locale).links);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const bond = select('庚辰', '乙酉', i, j, locale);
      const tension = select('乙丑', '己未', i, j, locale);
      expect(bond.takeaway).not.toBe(tension.takeaway);
      for (const { takeaway } of [
        bond,
        tension,
        select('辛巳', '壬申', i, j, locale),
        select('乙丑', '癸卯', i, j, locale),
      ]) {
        expect(takeaway).toMatch(/^[^.。?!？！]+[.。]$/);
        expect(takeaway).not.toMatch(/[冲刑合害柱「」“”]|乙丑|己未|辛巳|壬申|天干|地支|五行|Xing/i);
        for (const term of terms) expect(takeaway.toLowerCase()).not.toContain(term.toLowerCase());
        if (locale === 'zh-Hans') expect(takeaway.length).toBeLessThanOrEqual(26);
      }
    }
});

test.each(locales)(
  'all %s rule labels survive mixed and compound links, without borrowing from another cell',
  (locale) => {
    const labels = pairLabels(locale).links;
    for (const [x, y] of [
      ['乙巳', '庚申'],
      ['甲寅', '己巳'],
      ['辛巳', '壬申'],
      ['庚辰', '乙酉'],
      ['乙丑', '己未'],
      ['甲子', '乙未'],
    ] as const) {
      const links = comparePillars(pillar(x), pillar(y))!;
      const reading = select(x, y, 2, 3, locale);
      for (const link of links) expect(reading.reason).toContain(labels[link]);
      expect(reading.reason).toContain(x[0]);
      expect(reading.reason).toContain(y[0]);
      expect(reading.reason).toContain(x[1]);
      expect(reading.reason).toContain(y[1]);
    }
  },
);

test.each(locales)('unknown, invalid or stale %s data never receives an illustrative reading', (locale) => {
  const day = pillar('癸卯'),
    hour = pillar('乙丑');
  const unknown = pairSelection({ unavailable: 'time' }, day, 3, 2, null, locale);
  expect(unknown.reason).toContain(pairLabels(locale).people[0]);
  if (locale === 'zh-Hans') expect(unknown.reason).toContain('时辰未知');
  for (const value of [
    unknown,
    pairSelection(hour, { unavailable: 'boundary' }, 3, 2, null, locale),
    pairSelection(pillar('乙子'), day, 1, 1, [], locale),
    pairSelection(hour, day, 3, 2, null, locale),
    pairSelection(hour, day, 3, 2, ['clash'], locale),
    pairSelection(hour, day, -1, 2, [], locale),
  ]) {
    expect(value.example).toBe('');
    expect(value.check).toBeTruthy();
    expect(value.scope).not.toBe(select('乙丑', '癸卯', 3, 2, locale).scope);
    expect(JSON.stringify(value)).not.toMatch(/undefined|NaN/);
  }
});
