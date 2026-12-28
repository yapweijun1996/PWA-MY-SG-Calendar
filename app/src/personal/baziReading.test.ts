// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Locale } from '../data/repository';
import { BaziReading } from './BaziReading';
import { readingLabels } from './readingLabels';
import { baziLabels } from './baziLabels';
import { dayunLabels } from './dayunLabels';
import { stemRelation, type BaziResult, type Pillar } from './protocol';
import { baziInsight, baziReadingText } from './baziInsight';
import { branches, dayCycle, stems } from '../domain/day-cycle';

const day = { stem: 0, branch: 4, element: 0, tenGod: null, period: null };
const peer = { ...day, tenGod: 0 };
const unknown: Pillar = { unavailable: 'time' };
function read(pillars: Pillar[], locale: Locale = 'zh-Hans') {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(
    createElement(BaziReading, { locale, result: { pillars, hourBasis: null } }),
  );
  return host;
}

test.each(['en', 'zh-Hans', 'ms', 'ta'] as const)(
  'all ten visible relationships retain their exact evidence in %s',
  (locale) => {
    const evidence = new Set<string>();
    const labels = baziLabels(locale);
    const { polarity } = dayunLabels(locale);
    // Relative to Jia Wood, the ten stems in order traverse all ten relationships.
    for (let stem = 0; stem < 10; stem++) {
      const other = { stem, branch: stem, element: Math.floor(stem / 2), tenGod: stem, period: null };
      const host = read([other, { unavailable: 'boundary' }, day, unknown], locale);
      expect(host.querySelectorAll('[data-pillar-index]')).toHaveLength(1);
      expect(host.querySelector('[data-reading=main]')?.textContent).toContain(labels.gods[stem]);
      expect(host.querySelector('[data-reading=example],[data-reading=check]')).toBeNull();
      expect(host.querySelectorAll('.bz-reading-gap')).toHaveLength(2);
      const row = host.querySelector('[data-pillar-index="0"]')!;
      expect(row.textContent).toContain(labels.gods[stem]);
      expect(row.textContent).toContain(polarity[stem % 2]);
      expect(row.querySelector('p')!.textContent).not.toContain('“');
      evidence.add(row.textContent!);
      expect(host.textContent).not.toMatch(/undefined|NaN|null/);
    }
    expect(evidence.size).toBe(10);
  },
);

test('known day and unknown time preserve verified rows, with no extra weight for a repeated stem', () => {
  const host = read([peer, { ...peer, branch: 2 }, day, unknown]);
  expect(host.querySelector('[data-pillar-index="0"]')?.textContent).toContain('与日主同属木');
  expect(host.querySelector('[data-pillar-index="1"]')?.textContent).toContain('与年柱同干');
  expect(host.textContent).not.toContain('掌勺');
  expect(host.querySelector('.bz-reading-gap')?.textContent).toContain('时辰未知');
});

test('an unresolved day preserves stable pairs only and contradictions never get a scene', () => {
  for (const missing of [unknown, { unavailable: 'boundary' } as const, { ...day, tenGod: 1 }]) {
    const host = read([{ ...day }, { unavailable: 'boundary' }, missing, unknown]);
    expect(host.textContent).toContain('年柱 甲辰');
    expect(host.querySelector('[data-pillar-index],.bz-reading-scene')).toBeNull();
    expect(host.textContent).not.toContain('比肩');
  }
  const host = read([{ ...peer, tenGod: 5 }, { unavailable: 'boundary' }, day, unknown]);
  expect(host.textContent).toContain('无法核对');
  expect(host.textContent).not.toMatch(/正财|日主未定/);
  expect(host.querySelector('.bz-reading-scene')).toBeNull();
});

function chart(source: string): BaziResult {
  const pairs = source.split(' ');
  const basis = stems.indexOf(pairs[2]![0]!);
  const pillars: Pillar[] = pairs.map((pair, index) => {
    const stem = stems.indexOf(pair[0]!);
    return {
      stem,
      branch: branches.indexOf(pair[1]!),
      element: Math.floor(stem / 2),
      tenGod: index === 2 ? null : stemRelation(basis, stem),
      period: null,
    };
  });
  if (pillars.length === 3) pillars.push(unknown);
  return { pillars, hourBasis: pairs.length === 4 ? basis : null };
}

const supplied = chart('乙亥 丙戌 己丑');
const otherDay = chart('乙亥 丙戌 己卯');
const outputHour = chart('乙亥 丙戌 己丑 辛未');
const moneyHour = chart('乙亥 丙戌 己丑 壬申');

test('the three supplied pillars support a two-way authority and seal reading without declaring a pattern', () => {
  expect(dayCycle('1995-10-25')?.name).toBe('己丑');
  const facts = baziInsight(supplied)!;
  expect(facts.visible).toMatchObject([
    { index: 0, stem: 1, god: 6 },
    { index: 1, stem: 2, god: 9 },
  ]);
  expect(facts.monthMain).toMatchObject({ branch: 10, stem: 4, god: 1 });
  expect(facts.dayMain).toMatchObject({ branch: 1, stem: 5, god: 0 });
  expect(facts.roots).toEqual([1, 2]);
  expect(facts.links).toEqual(['punish']);
  expect(facts.missingBranch).toBe(7);
  expect(facts.complete).toBe(false);
  expect(facts.tendency).toBeNull();
  const page = read(supplied.pillars);
  const copy = baziReadingText(supplied, 'zh-Hans')!;
  expect(copy.context).toBe(copy.branchReading + copy.resourceReading);
  for (const part of [copy.lead, copy.basis, copy.branchReading, copy.resourceReading, copy.limit]) {
    if (part) expect(page.textContent).toContain(part);
  }
  expect(page.querySelector('.bz-reading-context')?.textContent).toBe(copy.branchReading);
  expect(page.querySelector('.bz-resources')?.textContent).toBe(copy.resourceReading);
  expect(copy.lead).toContain('乙木（七杀）克己土，同时又生丙火（正印）');
  expect(copy.basis).toContain('月干丙火在戌中有丁火作根');
  expect(copy.context).toContain('未见「未」');
  expect(copy.context).toContain('亥藏壬、丑藏癸');
  expect(copy.limit).toContain('暂不定格局和强弱');
  expect(page.querySelector('[data-pillar-index="0"]')?.textContent).toContain('亥藏甲');
  expect(page.querySelector('.bz-reading-gap')?.textContent).toContain('时辰未知');
  expect(page.querySelector('.bz-identity .bz-unconfirmed')?.textContent).toBe('未定');
  expect(page.querySelector('.bz-reading-scene strong')?.textContent).toBe(copy.title);
  expect(copy.lead).toContain('月支戌的本气与己土同属土，日支丑里也藏有土');
  expect(page.textContent).not.toMatch(/杀印相生格|必定|晚饭|厨房|试着|[？“”]/);
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'same named roles, different roots, branches and hours change the actual interpretation in %s',
  (locale) => {
    expect(dayCycle('1995-10-15')?.name).toBe('己卯');
    expect(baziInsight(otherDay)?.roots).toEqual([1]);
    expect(baziInsight(otherDay)?.links).toContain('combine');
    expect(baziInsight(otherDay)?.visible).toEqual(baziInsight(supplied)?.visible);
    const cases = [supplied, otherDay, outputHour, moneyHour];
    const words = cases.map((c) => baziReadingText(c, locale)!);
    const withoutNames = (s: string) => s.replace(/[甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥]/g, '');
    expect(new Set(words.map((t) => withoutNames(t.lead))).size).toBe(4);
    expect(new Set(words.map((t) => withoutNames(t.context))).size).toBe(4);
    for (const text of words) {
      const all = Object.values(text).join(' ');
      expect(all).not.toMatch(/undefined|null|NaN|[?？“”]|dinner|dapur|மாலை உணவு|掌勺/);
      if (locale !== 'zh-Hans') expect(withoutNames(all)).not.toMatch(/[\u4e00-\u9fff]/u);
    }
  },
);

test('a change in the month command alone changes the reading even when every visible stem and day branch stays fixed', () => {
  expect(dayCycle('1964-02-15')?.name).toBe('甲午');
  expect(dayCycle('1964-12-11')?.name).toBe('甲午');
  const spring = chart('甲辰 丙寅 甲午');
  const winter = chart('甲辰 丙子 甲午');
  expect(baziInsight(spring)?.visible.map((r) => r.god)).toEqual(
    baziInsight(winter)?.visible.map((r) => r.god),
  );
  expect(baziReadingText(spring, 'zh-Hans')?.branchReading).toContain('寅中甲木生午中丁火');
  expect(baziReadingText(spring, 'zh-Hans')?.branchReading).toContain(
    '比肩侧重各自作主，伤官侧重指出做法中的问题',
  );
  expect(baziReadingText(winter, 'zh-Hans')?.context).toContain('月支子与日支午相冲');
});

test('an actual output hour completes Xing, a resource hour creates a competing path instead', () => {
  const first = baziReadingText(outputHour, 'zh-Hans')!;
  expect(first.context).toContain('三刑齐支');
  expect(first.lead).toContain('辛金（食神）又能制约乙木（七杀）');
  const second = baziReadingText(moneyHour, 'zh-Hans')!;
  expect(second.lead).toContain('壬水（正财）却一面生乙木（七杀），一面克丙火（正印）');
  expect(second.context).toContain('未见「未」');
  expect(baziInsight(moneyHour)?.complete).toBe(true);
});

test('a contradictory hour basis and an unverified month supply neither roots nor interactions', () => {
  const wrongHour = { ...outputHour, hourBasis: 1 };
  expect(baziInsight(wrongHour)).toEqual(baziInsight(supplied));
  const wrongMonth = { ...supplied, pillars: [supplied.pillars[0]!, peer, ...supplied.pillars.slice(2)] };
  const facts = baziInsight(wrongMonth)!;
  expect(facts.monthMain).toBeNull();
  expect(facts.links).toEqual([]);
  expect(facts.roots).toEqual([2]);
  expect(facts.hidden.some((p) => p.index === 1)).toBe(false);
  expect(baziReadingText(wrongMonth, 'zh-Hans')?.lead).not.toContain('正印');
  expect(baziReadingText({ ...supplied, pillars: [peer, peer, unknown, unknown] }, 'zh-Hans')).toBeNull();
});

const reviewedWork = chart('甲辰 丙寅 甲辰 庚午');
const reviewedPair = chart('庚午 辛巳 庚辰 辛巳');

test('reviewed mobile charts connect verified positions to different explanations', () => {
  const work = baziReadingText(reviewedWork, 'zh-Hans')!;
  expect(work.lead).toContain('月干丙火（食神）克时干庚金（七杀）');
  expect(work.lead).toContain('实际演示');
  expect(work.lead).not.toContain('张力在做法');
  const pair = baziReadingText(reviewedPair, 'zh-Hans')!;
  expect(pair.lead).toContain('年干庚金（比肩），月干、时干辛金（劫财）');
  expect(pair.lead).toContain('比肩侧重各自作主，劫财侧重共同投入和分配');
  expect(pair.branchReading).toContain('巳中丙火生辰中戊土');
  expect(pair.branchReading).toContain('七杀侧重眼前的压力，偏印侧重独立思考');
  expect(pair.branchReading).toContain('先把话说完');
  expect(work.branchReading).not.toContain('先把话说完');
  expect(pair.branchReading).not.toContain('月支本气生日支本气');
  expect(baziReadingText({ ...reviewedWork, hourBasis: 2 }, 'zh-Hans')!.lead).not.toContain('时干');
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'positions, family distinctions and directional stems remain visible in %s',
  (locale) => {
    const labels = baziLabels(locale);
    const pair = baziReadingText(reviewedPair, locale)!;
    const work = baziReadingText(reviewedWork, locale)!;
    for (const role of [0, 1]) expect(pair.lead).toContain(labels.gods[role]);
    for (const role of [2, 6]) expect(work.lead).toContain(labels.gods[role]);
    for (const role of [6, 8]) expect(pair.branchReading).toContain(labels.gods[role]);
    for (const glyph of ['巳', '丙', '辰', '戊']) expect(pair.branchReading).toContain(glyph);
    const same = chart('庚午 庚辰 庚辰');
    const repeated = baziReadingText(same, locale)!;
    expect(repeated.lead).toContain(labels.gods[0]);
    expect(repeated.lead).not.toContain(labels.gods[1]);
    const variants = [
      reviewedPair,
      reviewedWork,
      same,
      chart('甲辰 丁卯 甲辰 辛未'),
      chart('甲辰 丙寅 甲辰 辛未'),
    ];
    for (const sample of variants) {
      const result = baziReadingText(sample, locale)!;
      expect(result.context).toBe(
        [result.branchReading, result.resourceReading].filter(Boolean).join(locale === 'zh-Hans' ? '' : ' '),
      );
      const markup = renderToStaticMarkup(createElement(BaziReading, { result: sample, locale }));
      const host = document.createElement('div');
      host.innerHTML = markup;
      for (const part of [result.lead, result.branchReading, result.resourceReading])
        if (part) expect(host.textContent).toContain(part);
      expect(host.textContent).not.toMatch(/undefined|NaN|null/);
      if (locale !== 'zh-Hans')
        expect(
          (result.lead + result.branchReading).replace(/[甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥]/g, ''),
        ).not.toMatch(/[\u4e00-\u9fff]/u);
    }
  },
);

test('direction follows the actual principal stems, including repeated branches and an unavailable month', () => {
  for (const [source, path] of [
    ['甲辰 戊辰 甲辰', '月支、日支都是辰，本气同为戊土'],
    ['甲辰 丙寅 甲子', '子中癸水生寅中甲木'],
    ['甲辰 己巳 甲子', '子中癸水克巳中丙火'],
    ['甲辰 丁卯 甲辰', '卯中乙木克辰中戊土'],
    ['庚午 辛巳 庚辰', '巳中丙火生辰中戊土'],
  ] as const) {
    expect(baziReadingText(chart(source), 'zh-Hans')?.branchReading).toContain(path);
  }
  const unavailable = {
    ...reviewedPair,
    pillars: [reviewedPair.pillars[0]!, unknown, reviewedPair.pillars[2]!, unknown],
  };
  expect(baziReadingText(unavailable, 'zh-Hans')?.branchReading).toBe('');
});

test('each visible family keeps the polarity distinction and ties it to an actual constraint', () => {
  // Synthetic two-stem combinations isolate each of the five families.
  for (const [index, source, theme] of [
    [0, '甲辰 乙亥 甲辰', '共同的预算'],
    [2, '丙寅 丁酉 甲辰', '修正旧做法'],
    [4, '戊辰 己巳 甲辰', '长期项目'],
    [6, '庚午 辛巳 甲辰', '长期为这件事负责'],
    [8, '壬申 癸酉 甲辰', '前人的经验'],
  ] as const) {
    const lead = baziReadingText(chart(source), 'zh-Hans')!.lead;
    const gods = baziLabels('zh-Hans').gods;
    expect(lead).toContain(gods[index] + '侧重');
    expect(lead).toContain(gods[index + 1] + '侧重');
    expect(lead).toContain(theme);
  }
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'the summary precedes the chart and separates recorded observations from traditional readings in %s',
  (locale) => {
    const rl = readingLabels(locale);
    const expected = ['main', 'evidence', 'meaning', 'example', 'check'] as const;
    const page = read(supplied.pillars, locale);
    expect(page.querySelector('h3')?.nextElementSibling?.getAttribute('data-reading')).toBe('main');
    expect(
      Array.from(page.querySelectorAll('[data-reading]'), (node) => node.getAttribute('data-reading')),
    ).toEqual(expected);
    const row = (id: (typeof expected)[number]) => page.querySelector('[data-reading="' + id + '"]')!;
    for (const key of expected) expect(row(key).querySelector('.bz-cue')?.textContent).toBe(rl[key]);
    expect(row('evidence').textContent).toContain('乙亥');
    expect(row('evidence').textContent).toContain('丙戌');
    expect(row('evidence').textContent).toContain('己丑');
    expect(row('evidence').querySelectorAll('.bz-unconfirmed')).toHaveLength(1);
    expect(page.querySelector('button,input,select')).toBeNull();
    const live = document.createElement('div');
    live.innerHTML = renderToStaticMarkup(
      createElement(BaziReading, { locale, result: supplied, interactive: true }),
    );
    for (const key of expected)
      expect(live.querySelector('[data-reading="' + key + '"]')?.textContent).toBe(row(key).textContent);
    const cases = [supplied, otherDay, outputHour, moneyHour, reviewedWork, reviewedPair].map((c) =>
      baziReadingText(c, locale)!,
    );
    for (const key of ['main', 'example', 'check'] as const) {
      expect(row(key).textContent).toContain(cases[0]![key]);
      expect(row('evidence').textContent).not.toContain(cases[0]![key]);
      expect(new Set(cases.map((c) => c[key])).size).toBe(cases.length);
    }
  },
);

test('the supplied reading names both the practical distinction and evidence that could rule it out', () => {
  const result = baziReadingText(supplied, 'zh-Hans')!;
  expect(result.main).toContain('自己决定');
  expect(result.work).toContain('七杀可借指外部要求');
  expect(result.work).toContain('正印借指知识和方法');
  expect(result.example).toContain('假如交付日提前');
  expect(result.check).toContain('权限就未必是问题');
  expect(result.basis).toContain('这就是本气');
  const wrongHour = { ...outputHour, hourBasis: 1 };
  expect(baziReadingText(wrongHour, 'zh-Hans')).toEqual(result);
  for (const rows of [
    [unknown, unknown, day, unknown],
    [peer, peer, unknown, unknown],
  ]) {
    const page = read(rows);
    expect(page.querySelector('[data-reading=example],[data-reading=check]')).toBeNull();
    expect(page.textContent).not.toContain('改期');
  }
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'one distinct visible role retains its evidence but cannot supply an interaction in %s',
  (locale) => {
    const repeated = chart('甲辰 甲寅 甲辰');
    const contradictory = { ...repeated, pillars: [{ ...peer, tenGod: 5 }, ...repeated.pillars.slice(1)] };
    for (const [result, count] of [
      [repeated, 2],
      [contradictory, 1],
    ] as const) {
      const page = read(result.pillars, locale);
      const copy = baziReadingText(result, locale)!;
      expect(page.querySelectorAll('[data-pillar-index]')).toHaveLength(count);
      expect(copy.main).toContain(baziLabels(locale).gods[0]);
      expect(copy.work).toContain(baziLabels(locale).gods[0]);
      expect(copy.basis).toContain('寅');
      expect(copy.example).toBe('');
      expect(copy.check).toBe('');
      expect(page.querySelector('[data-reading=example],[data-reading=check]')).toBeNull();
    }
  },
);

test.each([
  ['zh-Hans', '代班', '场地', '破损', '混装'],
  ['en', 'shift', 'venue', 'damage', 'mixed'],
  ['ms', 'syif', 'lokasi', 'rosak', 'campuran'],
  ['ta', 'அடுத்த வார', 'செலவை', 'சேதமான', 'பல வகை'],
] as const)(
  'duty, spending and the two output roles give separate readings in %s',
  (locale, shift, venue, damage, mixed) => {
    // Synthetic pairs isolate the two authority roles from wealth plus authority.
    const duties = chart('庚午 辛巳 甲辰');
    const spending = chart('戊辰 辛巳 甲辰');
    expect(baziInsight(duties)!.visible.map((p) => p.god)).toEqual([6, 7]);
    expect(baziInsight(spending)!.visible.map((p) => p.god)).toEqual([4, 7]);
    const ongoing = baziReadingText(duties, locale)!;
    const reversed = baziReadingText(chart('辛巳 庚午 甲辰'), locale)!;
    const budget = baziReadingText(spending, locale)!;
    expect(ongoing.example).toContain(shift);
    expect(ongoing.example).not.toContain(venue);
    expect(budget.example).toContain(venue);

    // Singapore civil time, 1995-10-25 at 11:30 (Geng Wu) and 13:30 (Xin Wei).
    const geng = chart('乙亥 丙戌 己丑 庚午');
    expect(baziInsight(geng)!.visible[2]).toMatchObject({ index: 3, stem: 6, god: 3 });
    expect(baziInsight(outputHour)!.visible[2]).toMatchObject({ index: 3, stem: 7, god: 2 });
    expect(baziInsight(geng)!.missingBranch).toBe(7);
    expect(baziInsight(outputHour)!.missingBranch).toBeUndefined();
    const omitted = baziReadingText(supplied, locale)!;
    const revise = baziReadingText(geng, locale)!;
    const practice = baziReadingText(outputHour, locale)!;
    const noXing = chart('乙亥 丙戌 己卯 辛未');
    const practiceWithoutXing = baziReadingText(noXing, locale)!;
    expect(baziInsight(noXing)!.group).toBeUndefined();
    expect(practiceWithoutXing.branchReading).not.toBe(practice.branchReading);
    expect(baziReadingText({ ...geng, hourBasis: 1 }, locale)).toEqual(omitted);
    expect(revise.work).toContain(baziLabels(locale).gods[3]);
    expect(practice.work).toContain(baziLabels(locale).gods[2]);
    const independent = baziReadingText(chart('乙亥 丁亥 己丑 辛未'), locale)!;
    const gods = baziLabels(locale).gods;
    expect(independent.work).toContain(gods[8]);
    expect(independent.work).not.toContain(gods[9]);
    expect(practice.work).toContain(gods[9]);
    expect(practice.work).not.toContain(gods[8]);
    expect(revise.example).toContain(damage);
    expect(practice.example).toContain(mixed);
    for (const key of ['main', 'example', 'check'] as const) {
      expect(ongoing[key]).toBe(reversed[key]);
      expect(ongoing[key]).not.toBe(budget[key]);
      expect(new Set([omitted[key], revise[key], practice[key]]).size).toBe(3);
      expect(practice[key]).toBe(practiceWithoutXing[key]);
      for (const reading of [ongoing, budget, revise, practice]) {
        expect(reading[key].trim()).not.toBe('');
        expect(reading[key]).not.toMatch(/三刑|undefined|null|NaN|[?？“”]/);
      }
    }
  },
);

test('hour-specific examples include a counter-check, while the duty comparison needs no budget', () => {
  const revise = baziReadingText(chart('乙亥 丙戌 己丑 庚午'), 'zh-Hans')!;
  expect(revise.work).toContain('时干庚金（伤官）又能制约乙木（七杀）');
  expect(revise.check).toContain('未必是标准的问题');
  const practice = baziReadingText(outputHour, 'zh-Hans')!;
  expect(practice.work).toContain('时干辛金（食神）又能制约乙木（七杀）');
  expect(practice.check).toContain('同款那箱又快又准');
  const duty = baziReadingText(chart('庚午 辛巳 甲辰'), 'zh-Hans')!;
  expect(duty.example).toContain('下周');
  expect(duty.check).toContain('长期职责');
  expect(duty.main + duty.work + duty.example + duty.check).not.toMatch(/场地|超支|费用|预算/);
  expect(baziReadingText(chart('戊辰 辛巳 甲辰'), 'zh-Hans')!.check).toContain('超支');
});
