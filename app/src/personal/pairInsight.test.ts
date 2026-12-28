import { expect, test } from 'vitest';
import { dayCycle } from '../domain/day-cycle';
import { stems, branches } from './common';
import type { Couple } from './pairReadingRules';
import type { Pillar } from './protocol';
import { pairInsight } from './pairInsight';
import { pairDayGuide } from './pairDayGuide';
import { pairEveryday } from './pairEveryday';
import { selectionQuestion } from './pairSelectionScenes';
import { pairFirstLook } from './pairFirstLook';
import { pairFacts } from './pairInsightFacts';
import { pairReadingLines } from './PairReading';
import { reading } from './pairReadingRules';

const inventedContext =
  /约会|婚宴|婚姻|伴侣|改签|车票|接送|家务|周末|加班|放假|搬家|预算|上次|最近一次|订餐|wedding|marriage|partner|ticket|budget|weekend|last time|housework|cooking|moving|perkahwinan|suami|isteri|tiket|hujung minggu|bajet|berpindah|kerja rumah|திருமண|கணவ|மனைவ|விருந்து|வீட்டு வேலை|வார இறுதி|ஊர் மாற/iu;

function chart(code: string): Couple[0] {
  const pillars = code.split(' ').map((x): Pillar => {
    if (x === '?') return { unavailable: 'time' };
    const stem = stems.indexOf(x[0]!);
    return {
      stem,
      branch: branches.indexOf(x[1]!),
      element: Math.floor(stem / 2),
      tenGod: null,
      period: [2460234.88, 2460264.55],
    };
  });
  return { pillars, hourBasis: 11, solarMinute: 1234, solarDayShift: -1, correction: -74.12345 };
}

test('Singapore civil dates at 00:40 keep identical day stems distinct from day links', () => {
  // All three dates fall in the same solar month. The civil clock needs no date rollover.
  const february = (date: string) => chart('庚辰 戊寅 ' + dayCycle('2000-02-' + date)!.name + ' 壬子');
  const woman = february('15');
  const same = pairInsight([february('05'), woman], 'zh-Hans');
  expect(same.dayLine).toContain('癸巳 × 癸卯');
  expect(same.facts.comparison.summary).toBe('neutral');
  expect(same.title).not.toContain('不同视角');
  expect(same.exchange).toContain('互看都是比肩');
  expect(pairFirstLook(same.facts, 'zh-Hans')!.angles).toEqual(['各自拿主意', '各自拿主意']);
  const linked = reading([february('20'), woman], 'zh-Hans');
  expect(linked.insight.dayLine).toContain('戊申 × 癸卯');
  expect(linked.insight.facts.day?.links).toEqual(['stem']);
  expect(linked.interaction).toContain('土克水');
  expect(linked.interactionNote).toContain('互不抵消');
  expect(linked.palace).toContain(linked.l.noBranch);
  expect(pairFirstLook(linked.insight.facts, 'zh-Hans')!.finding).toContain('前一个字（戊与癸）');
});

test.each([
  ['zh-Hans', '前一个字', '后一个字', '互不抵消', '分歧'],
  ['en', 'first', 'second', 'Neither cancels', 'tension'],
  ['ms', 'pertama', 'kedua', 'tidak saling membatalkan', 'ketegangan'],
  ['ta', 'முதல்', 'இரண்டாம்', 'ஒன்று மற்றதை நீக்காது', 'முரண்'],
] as const)(
  'only observed pairs appear in the %s lead and control is explained separately',
  (locale, stem, branch, control, tension) => {
    for (const [left, right, pairs, controlled] of [
      ['戊申', '癸卯', '戊癸', true],
      ['甲子', '乙丑', '子丑', false],
      ['庚辰', '乙酉', '庚乙辰酉', true],
      ['戊辰', '乙酉', '辰酉', true],
      ['乙巳', '庚申', '乙庚巳申', true],
      ['乙巳', '壬申', '巳申', false],
    ] as const) {
      const r = reading([chart('? ? ' + left + ' ?'), chart('? ? ' + right + ' ?')], locale);
      const { facts } = r.insight;
      const look = pairFirstLook(facts, locale)!;
      const lower = look.finding.toLowerCase();
      for (const symbol of pairs) expect(look.finding).toContain(symbol);
      if (facts.day!.links.includes('stem')) expect(lower).toContain(stem.toLowerCase());
      if (facts.day!.links.includes('combine')) expect(lower).toContain(branch.toLowerCase());
      expect(lower.includes(tension)).toBe(facts.comparison.summary === 'mixed');
      expect(look.finding).not.toMatch(/有共同意愿|undefined/);
      if (locale === 'zh-Hans') {
        expect(look.finding).not.toMatch(/日干|日支/);
        expect(look.finding.length).toBeLessThanOrEqual(40);
      }
      const guide = pairDayGuide(facts, locale)!;
      expect(guide.meaning.includes(control)).toBe(controlled);
      expect(r.interactionNote).toBe(guide.meaning);
    }
  },
);

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'same days with opposite month evidence change the conclusion in %s',
  (locale) => {
    const a = chart('? 丙午 庚辰 ?'),
      b = chart('? 丙子 乙酉 ?'),
      c = chart('? 丁未 乙酉 ?');
    const clash = pairInsight([a, b], locale),
      bond = pairInsight([a, c], locale);
    expect(clash.facts.day?.links).toEqual(['stem', 'combine']);
    expect(clash.facts.first?.links).toEqual(['clash']);
    expect(bond.facts.first?.links).toEqual(['combine']);
    expect(clash.title).toBe(bond.title);
    const erase = (x: string) => x.replace(/[丙午子丁未]/gu, '');
    expect(erase(clash.opening)).not.toBe(erase(bond.opening));
    expect(erase(clash.context)).not.toBe(erase(bond.context));
    expect(clash.perspectives).toEqual(bond.perspectives);
    const report = pairReadingLines([a, b], locale).join(' ');
    for (const line of [...clash.perspectives, clash.context]) expect(report).toContain(line);
    expect(JSON.stringify(clash) + report).not.toMatch(/undefined|NaN|2460234|74\.12345|1234|[?？]|%/);
  },
);

test('swapping the charts exchanges the reference stars and preserves the opposing evidence', () => {
  const a = chart('庚午 辛巳 庚辰 己卯'),
    b = chart('壬子 丁未 乙酉 丁丑');
  const direct = pairInsight([a, b], 'zh-Hans'),
    reverse = pairInsight([b, a], 'zh-Hans');
  expect(direct.facts.sides.map((x) => [x?.palaceGod, x?.otherGod])).toEqual([
    [8, 5],
    [6, 7],
  ]);
  expect(direct.facts.sides).toEqual([...reverse.facts.sides].reverse());
  expect(direct.facts.first?.left).toEqual(reverse.facts.first?.right);
  expect(direct.facts.first?.right).toEqual(reverse.facts.first?.left);
  expect(direct.context).toMatch(/男方时柱己卯与女方日柱乙酉.*六冲.*男方年柱庚午与女方月柱丁未.*六合/);
  expect(reverse.context).toContain('男方日柱乙酉与女方时柱己卯');
  expect(direct.perspectives[0]).toContain('顾虑');
  expect(direct.perspectives[1]).toContain('守约');
});

test('a repeated cell is documented once and cannot displace contrary evidence', () => {
  const same = pairInsight([chart('甲子 甲子 甲子 甲子'), chart('乙丑 乙丑 乙丑 乙丑')], 'zh-Hans');
  expect(same.facts.repeated).toBe(true);
  expect(same.facts.second).toBeUndefined();
  expect(same.context).toContain('重复');
  const changed = pairFacts([chart('甲子 甲子 甲子 甲子'), chart('乙丑 乙丑 乙丑 丙午')]);
  expect(changed.first?.links).toEqual(['clash']);
  expect(changed.repeated).toBe(false);
  expect(changed.second).toBeUndefined();
});

test('a compound outside link retains all of its meanings without splitting the cell', () => {
  const both = pairInsight([chart('? 乙巳 甲子 ?'), chart('? 庚申 丙寅 ?')], 'zh-Hans');
  expect(both.facts.first?.links).toEqual(['stem', 'combine', 'punish']);
  expect(both.context).toContain('天干五合、地支六合、相刑线索');
  expect(both.facts.second).toBeUndefined();
});

test('an uncertain or invalid day withholds both reciprocal stars, preserving the other palace', () => {
  const bad = chart('? 丙午 甲丑 ?'),
    b = chart('? 丙子 乙酉 ?');
  for (const day of [bad.pillars[2]!, { unavailable: 'boundary' } as const]) {
    bad.pillars[2] = day;
    const view = pairInsight([bad, b], 'zh-Hans');
    expect(view.facts.day).toBeNull();
    expect(view.facts.sides[1]?.otherGod).toBeNull();
    expect(view.perspectives[1]).toContain('七杀');
    expect(view.opening).toContain('男方的日柱未定');
    expect(view.context).toContain('不能代替日柱');
    expect(view.opening + view.perspectives.join('')).not.toMatch(/正财|正官|六冲/);
  }
});

test('a day with no listed link still has directions, and a different unlinked month changes the emphasis', () => {
  const a = chart('? 丙寅 甲子 ?');
  const c = pairInsight([a, chart('? 丙寅 丙寅 ?')], 'zh-Hans');
  const d = pairInsight([a, chart('? 庚寅 丙寅 ?')], 'zh-Hans');
  expect(c.facts.day?.links).toEqual([]);
  expect(c.facts.first).toBeUndefined();
  expect(d.facts.first).toBeUndefined();
  expect(c.opening).toContain('食神');
  expect(d.context).toContain('七杀');
  expect(c.context).not.toBe(d.context);
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'first look in %s follows both day stems, labels missing separately and survives a swap',
  (locale) => {
    const a = chart('乙亥 丙戌 己丑 乙丑'),
      b = chart('戊寅 庚申 癸卯 壬子');
    const one = pairFirstLook(pairFacts([a, b]), locale)!,
      other = pairFirstLook(pairFacts([b, a]), locale)!;
    expect(one.title).toBe(other.title);
    expect(one.question).toBe(other.question);
    expect(one.example).toBe(other.example);
    expect(one.advice).toBe(other.advice);
    expect(one.angles).toEqual([...other.angles].reverse());
    expect(one.angles[0]).not.toBe(one.angles[1]);
    if (locale === 'zh-Hans') {
      expect(one.angles).toEqual(['灵活调配时间和资源', '遇事能否果断担责']);
      expect(one.finding).toContain('不能说明两个人不合');
      expect(one.question).toMatch(/灵活调整.*先问/);
      expect(one.advice).toMatch(/能调整.*确认/);
      expect(JSON.stringify(one)).not.toMatch(/七杀|偏财|未见以上关系/);
    }
    expect(pairFirstLook(pairFacts([a, chart('戊寅 庚申 ? ?')]), locale)).toBeNull();
    const topics = new Set<string>();
    const questions = new Set<string>();
    const actions = new Set<string>();
    const day = (x: string) => chart('? ? ' + x + (stems.indexOf(x) % 2 === 0 ? '子' : '丑') + ' ?');
    for (const x of Array.from(stems))
      for (const y of Array.from(stems)) {
        const first = pairFirstLook(pairFacts([day(x), day(y)]), locale)!;
        expect(first.title).toBeTruthy();
        expect(first.question).toMatch(/^[^?？]+[?？]$/);
        expect(first.example).toMatch(/^[^?？]+[?？]$/);
        expect(first.question).not.toBe(first.example);
        expect(first.advice).toMatch(/^[^?？]+[。.]$/);
        expect(JSON.stringify(first)).not.toMatch(inventedContext);
        expect(first.angles.filter(Boolean)).toHaveLength(2);
        topics.add(first.question);
        questions.add(first.example);
        actions.add(first.advice);
      }
    expect(topics.size).toBe(6);
    expect(questions.size).toBe(6);
    expect(actions.size).toBe(6);
  },
);

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'directional roles, evidence checks and missing cases in %s',
  (locale) => {
    const a = chart('乙亥 丙戌 己丑 乙丑'),
      b = chart('戊寅 庚申 癸卯 壬子');
    const one = pairFacts([a, b]),
      two = pairFacts([b, a]);
    const guide = pairDayGuide(one, locale);
    expect(guide?.calculation).toContain('己');
    expect(guide?.calculation).toContain('癸');
    if (locale === 'zh-Hans') expect(guide?.calculation).toBe('己土克癸水 · 阴阳相同');
    expect(pairDayGuide(two, locale)?.calculation).toBe(guide?.calculation);
    expect(pairEveryday(one, locale)).toBeTruthy();
    expect(pairEveryday(two, locale)).toBe(pairEveryday(one, locale));
    const unknown = pairFacts([a, chart('? ? ? ?')]);
    expect(pairDayGuide(unknown, locale)).toBeNull();
    expect(pairEveryday(unknown, locale)).toBeNull();
    const repeated = pairFacts([chart('甲子 甲子 甲子 甲子'), chart('乙丑 乙丑 乙丑 乙丑')]);
    expect(pairEveryday(repeated, locale)).toBeNull();
    const cases = new Set();
    for (const pos of [0, 1, 2, 3])
      for (const index of [0, 1, 2, 3]) {
        if (index === 2 && pos === 2) continue;
        const cell = one.first!;
        const actual = {
          ...one,
          first: { ...cell, left: { ...cell.left, index: pos }, right: { ...cell.right, index } },
        };
        const text = pairEveryday(actual, locale);
        expect(text).toBeTruthy();
        expect(text).toBe(selectionQuestion(pos, index, locale, true)?.check);
        expect(text).not.toMatch(inventedContext);
        cases.add(text);
      }
    expect(cases.size).toBe(9);
  },
);
