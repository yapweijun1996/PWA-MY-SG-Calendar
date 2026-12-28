// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { stems, branches } from './common';
import { PairHighlights } from './PairHighlights';
import { pairEvidence } from './PairResult';
import { compareCharts } from './pairRules';
import { PairReading, pairReadingLines } from './PairReading';
import { reading, type Couple } from './pairReadingRules';
import type { PrivateBazi } from './privateAdapter';
import type { Pillar } from './protocol';

function chart(code: string): PrivateBazi {
  const pillars = code.split(' ').map((pair): Pillar => {
    if (pair === '?') return { unavailable: 'time' };
    const stem = stems.indexOf(pair[0]!);
    const branch = branches.indexOf(pair[1]!);
    return { stem, branch, element: Math.floor(stem / 2), tenGod: null, period: null };
  });
  return { pillars, hourBasis: null, solarMinute: null, solarDayShift: 0, correction: null };
}
function portrait(r: ReturnType<typeof reading>, index: number) {
  const item = r.portraits[index]!;
  if (!item.day) throw new Error('Expected known day');
  return item;
}

const fixture = (): Couple => [chart('庚午 辛巳 庚辰 己卯'), chart('壬子 丁未 乙酉 丁丑')];

test('reciprocal day and palace readings use their own natal reference and preserve role direction on swap', () => {
  const [a, b] = fixture();
  const direct = reading([a, b], 'zh-Hans');
  const reverse = reading([b, a], 'zh-Hans');
  expect(direct.interaction).toBe('男方日主属金，女方日主属木。五行里讲“金克木”。');
  expect(reverse.interaction).toBe('男方日主属木，女方日主属金。五行里讲“金克木”。');
  expect(portrait(direct, 0).perspective).toContain('辰的本气戊为偏印');
  expect(portrait(direct, 1).perspective).toContain('酉的本气辛为七杀');
  expect(direct.palace).toContain('辰和酉，传统上叫“六合”');
  expect(direct.palace).not.toContain('五合');
  expect(direct.prompt).toContain('地支六冲');
  expect(portrait(reverse, 0).perspective).toBe(portrait(direct, 1).perspective.replace('女方', '男方'));
});

test('visible sets omit hidden stems, deduplicate repeats and withhold exclusive claims on partial data', () => {
  const charts: Couple = [chart('甲子 丙寅 甲辰 甲子'), chart('戊辰 丁卯 庚午 辛未')];
  const complete = reading(charts, 'zh-Hans');
  expect(complete.inventory).toEqual(['两人都有火。', '男方另有木。', '女方另有土、金。']);
  expect(complete.portraits[0]!.evidence).toBe('甲木、丙火、甲木、甲木');
  charts[0].pillars[3] = { unavailable: 'time' };
  const limited = reading(charts, 'zh-Hans');
  expect(limited.partial).toContain('男方的时柱');
  expect(limited.inventory).toEqual(['已知的明干里，两人都有火。']);
  expect(limited.palace).toBe(complete.palace);
  expect(pairReadingLines(charts, 'zh-Hans').join(' ')).not.toContain('另有');
});

test('all day element combinations preserve direction, reciprocal references and individual meaning', () => {
  const days = ['甲子', '丙寅', '戊辰', '庚午', '壬申'];
  const profiles = days.map((d) => chart('? ? ' + d + ' ?'));
  const expected = ['sameNote', 'generateNote', 'controlNote', 'controlNote', 'generateNote'] as const;
  const views = new Set<string>();
  for (const [i, a] of profiles.entries()) {
    for (const [j, b] of profiles.entries()) {
      const r = reading([a, b], 'en');
      const offset = (j + 5 - i) % 5;
      expect(r.interactionNote).toBe(r.l[expected[offset]!]);
      if (offset !== 0) expect(r.interaction?.startsWith(offset <= 2 ? 'Man' : 'Woman')).toBe(true);
      views.add(portrait(r, 0).perspective);
      expect(r.insight.facts.sides[0]?.otherGod).toBe(offset * 2);
    }
  }
  expect(views.size).toBe(25);
});

test('palace links never borrow a stem pairing or a link from a different cell', () => {
  const pair = (a: string, b: string) =>
    reading([chart('甲子 甲午 ' + a + ' ?'), chart('庚午 辛未 ' + b + ' ?')], 'zh-Hans');
  const onlyStem = pair('甲子', '己酉');
  expect(onlyStem.palace).toContain(onlyStem.l.noBranch);
  expect(onlyStem.insight.facts.day?.links).toEqual(['stem']);
  expect(pair('丁巳', '庚申').palace).toContain('“六合”和“三刑配对”');
  expect(pair('丁巳', '庚申').palace).toContain('合与刑并存');
  expect(pair('甲辰', '丙辰').palace).toContain('自刑');
  expect(pair('甲子', '乙卯').palace).toContain('相刑');
  expect(pair('甲子', '己未').palace).toContain('相害');
  expect(pair('甲子', '庚午').palace).toContain('相对');
});

test('unknown days and invalid pillars suppress the respective portrait and any palace or element comparison', () => {
  const charts: Couple = [chart('庚午 辛巳 ? ?'), chart('壬子 丁未 乙酉 丁丑')];
  const partial = reading(charts, 'zh-Hans');
  expect(partial.portraits[0]?.day).toBeNull();
  expect(partial.portraits[1]?.day).not.toBeNull();
  expect(partial.interaction).toBeNull();
  expect(partial.palace).toContain('未定');
  const bad = reading([chart('? ? 甲丑 ?'), charts[0]], 'en');
  expect(bad.portraits.map((x) => x.day)).toEqual([null, null]);
  expect(bad.insight.facts.day).toBeNull();
});

test('all four locales share compact report evidence with the inline view and never expose clock fields', () => {
  const charts = fixture();
  charts[0].correction = -71.7789;
  for (const i of [null, 3, 2] as const) {
    if (i !== null) charts[0].pillars[i] = { unavailable: 'boundary' };
    for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
      const report = pairReadingLines(charts, locale);
      const root = document.createElement('div');
      root.innerHTML = renderToStaticMarkup(createElement(PairReading, { charts, locale }));
      expect(root.querySelectorAll('.pr-portraits > section')).toHaveLength(2);
      expect(Boolean(root.querySelector('.pr-partial'))).toBe(i !== null);
      expect(root.querySelectorAll('button, input, details, summary')).toHaveLength(0);
      expect(report.length).toBeGreaterThanOrEqual(5);
      expect(report.length).toBeLessThanOrEqual(8);
      const model = reading(charts, locale);
      for (const text of [model.prompt, model.palace, model.l.scope, ...model.inventory]) {
        expect(report.join(' ')).toContain(text);
        expect(root.textContent).toContain(text);
      }
      expect(report.join(' ') + root.textContent).not.toMatch(/undefined|null|NaN|-71.7789/);
    }
  }
});

test('the Chinese report carries both actual natal readings and the counterexample without scripts', () => {
  const charts = fixture();
  const model = reading(charts, 'zh-Hans');
  const report = pairReadingLines(charts, 'zh-Hans');
  expect(report).toHaveLength(6);
  expect(report.join('').length).toBeLessThan(360);
  expect(report[0]).toMatch(/男方日主庚.*偏印.*正财/);
  expect(report[1]).toMatch(/女方日主乙.*七杀.*正官/);
  expect(report[2]).toBe('只看每柱开头的字（明干），男方有金、土，女方有水、火、木。');
  expect(report[3]).toContain('“六合”');
  expect(report[4]).toContain('地支六冲');
  expect(report[5]).toContain('PAIR-DAY-1');
  const root = document.createElement('div');
  root.innerHTML = renderToStaticMarkup(createElement(PairReading, { charts, locale: 'zh-Hans' }));
  expect(root.textContent).toContain('第一个字叫“日主”');
  expect(root.textContent).toContain('第二个字叫“日支”');
  for (const text of model.insight.perspectives) {
    expect(report.join('')).toContain(text);
    expect(root.textContent).toContain(text);
  }
  expect(root.textContent).not.toMatch(/对话示例|可以聊聊|灶台|床单|风扇|？/);
});

test('Chinese report distinguishes a missing hour, an unknown day and an unavailable comparison', () => {
  const charts = fixture();
  charts[0].pillars[3] = { unavailable: 'time' };
  const partial = pairReadingLines(charts, 'zh-Hans').join('');
  expect(partial).toContain('男方的时柱还未确定。');
  expect(partial).toContain('“六合”');
  expect(partial).toContain('已知的明干里');
  expect(partial).not.toContain('另有');
  charts[0].pillars[2] = { unavailable: 'boundary' };
  const unknown = pairReadingLines(charts, 'zh-Hans').join('');
  expect(unknown).toContain('男方的日柱还没确定');
  expect(unknown).toContain('女方日主乙木，夫妻宫酉');
  expect(unknown).not.toMatch(/偏印|辰和酉|男方日主|对方日干/);
  const neither = pairReadingLines([chart('? ? ? ?'), chart('? ? ? ?')], 'zh-Hans');
  expect(neither).toHaveLength(6);
  expect(neither.join('')).toContain('暂时无法比较五行');
  expect(neither.join('')).not.toContain('没看到相同的五行');
});

test('an empty side is unresolved, not evidence of disjoint elements or no matching links', () => {
  for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
    const empty = chart('? ? ? ?'),
      full = fixture()[0];
    const pairs: Couple[] = [
      [empty, full],
      [full, empty],
    ];
    for (const charts of pairs) {
      const model = reading(charts, locale);
      const expected =
        locale === 'zh-Hans' ? '资料不足，暂时无法比较五行。' : model.l.common + ' · ' + model.l.missing;
      expect(model.inventory).toEqual([expected]);
      expect(pairReadingLines(charts, locale).join(' ')).toContain(expected);
    }
  }
});

test('unavailable cells retain a reason and never produce a false no-link highlight', () => {
  const render = (charts: Couple) =>
    renderToStaticMarkup(
      createElement(PairHighlights, { locale: 'zh-Hans', charts, grid: compareCharts(...charts).grid }),
    );
  const knownDay = chart('? ? 甲子 ?');
  const unavailable = render([knownDay, chart('? ? ? ?')]);
  expect(unavailable).toContain('暂时无法判断');
  expect(unavailable).not.toContain('没找到');
  expect(render([knownDay, chart('? ? 丙寅 ?')])).toContain('没找到');
  const bad = chart('? ? 甲丑 ?').pillars[2]!;
  expect(pairEvidence(bad, knownDay.pillars[2]!, 2, 2, null, 'zh-Hans')).toEqual([
    '男方 · 缺少排盘依据，暂无法确定。',
  ]);
  const unresolved = pairEvidence(
    { unavailable: 'boundary' },
    { unavailable: 'time' },
    1,
    3,
    null,
    'zh-Hans',
  );
  expect(unresolved[0]).toContain('男方 · 接近交节');
  expect(unresolved[1]).toContain('女方 · 时辰未知');
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'two tension links remain distinct from a combination plus tension across exports in %s',
  (locale) => {
    for (const [a, b, links] of [
      ['甲寅', '戊申', ['clash', 'punish']],
      ['甲寅', '己巳', ['stem', 'punish', 'harm']],
      ['乙巳', '庚申', ['stem', 'combine', 'punish']],
      ['庚辰', '乙酉', ['stem', 'combine']],
      ['甲子', '己未', ['stem', 'harm']],
      ['甲子', '己酉', ['stem']],
      ['甲子', '?', undefined],
    ] as const) {
      const charts: Couple = [chart('? ? ' + a + ' ?'), chart('? ? ' + b + ' ?')];
      const model = reading(charts, locale);
      const lines = pairReadingLines(charts, locale);
      expect(model.insight.facts.day?.links).toEqual(links);
      expect(lines.at(-3)).toBe(model.palace);
      expect(lines.at(-2)).toContain(model.prompt);
      expect(lines.join('')).not.toMatch(/[?？]|undefined|NaN/);
    }
  },
);
