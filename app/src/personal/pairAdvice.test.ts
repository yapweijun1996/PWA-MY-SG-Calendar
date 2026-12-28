import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import type { Locale } from '../data/repository';
import { stems, branches } from './common';
import { PairAdvice } from './PairAdvice';
import { adviceBasis, pairFocus } from './pairAdviceRules';
import { adviceLabels } from './pairAdviceLabels';
import type { PrivateBazi } from './privateAdapter';
import type { Couple } from './pairReadingRules';
import type { Pillar } from './protocol';

function chart(day: string, hour = '丁丑'): PrivateBazi {
  const pillars = ['庚午', '辛巳', day, hour].map((pair): Pillar => {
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

const examples = [
  ['庚辰', '乙酉', 'union', ['stem', 'combine']],
  ['甲子', '己未', 'mixed', ['stem', 'harm']],
  ['乙巳', '庚申', 'mixed', ['stem', 'combine', 'punish']],
  ['甲寅', '己巳', 'mixed', ['stem', 'punish', 'harm']],
  ['辛巳', '壬申', 'mixed', ['combine', 'punish']],
  ['甲子', '戊午', 'clash', ['clash']],
  ['甲子', '乙未', 'harm', ['harm']],
  ['甲寅', '乙巳', 'harm', ['punish', 'harm']],
  ['乙丑', '丁未', 'clash', ['clash', 'punish']],
  ['甲子', '乙卯', 'punish', ['punish']],
  ['甲子', '丙寅', 'neutral', []],
] as const;

test.each(examples)('both orders of %s and %s retain all day evidence', (a, b, kind, links) => {
  for (const [left, right] of [
    [a, b],
    [b, a],
  ] as const) {
    const basis = adviceBasis([chart(left), chart(right)]);
    expect(basis).toEqual({ kind, links, partial: false, days: [left, right] });
  }
});

function render(charts: Couple, locale: Locale = 'zh-Hans', print = false) {
  return renderToStaticMarkup(createElement(PairAdvice, { charts, locale, print }));
}

test('a missing hour preserves the day comparison but an unknown day withholds the interpretation', () => {
  const partial = render([chart('庚辰', '?'), chart('乙酉')]);
  expect(partial).toContain('其他柱有缺项');
  expect(partial).toContain('庚辰 × 乙酉');
  expect(partial).toContain('天干五合、地支六合');
  for (const day of ['?', '甲丑']) {
    const unavailable = render([chart(day), chart('乙酉')]);
    expect(unavailable).toContain('至少一人的日柱未定');
    expect(unavailable).not.toMatch(/通用练习|[“”]/);
    expect(unavailable).not.toMatch(/pa-basis|乙酉|天干五合/);
  }
});

describe.each(['zh-Hans', 'en', 'ms', 'ta'] as const)('in %s', (locale) => {
  test('screen and print use the same short, read-only, localised text', () => {
    for (const [a, b, kind] of [...examples, ['?', '?', 'missing', []] as const]) {
      const charts: Couple = [chart(a), chart(b)];
      const markup = render(charts, locale);
      expect(markup).toContain('lang="' + locale + '"');
      expect(markup).toContain('data-kind="' + kind + '"');
      expect(markup).not.toMatch(/undefined|NaN|<button|<input|<a |tabindex|%|分数|命中注定/);
      expect(markup.indexOf('pa-action')).toBeLessThan(markup.indexOf('pa-reason'));
      expect(render(charts, locale, true)).toBe(markup.replace('pair-advice', 'pair-advice is-print'));
    }
    expect(
      new Set(
        [...examples.map((entry) => entry[2]), 'missing' as const].map(
          (kind) => adviceLabels(locale, kind).action,
        ),
      ).size,
    ).toBe(7);
  });
});

test('the cover keeps day evidence separate from the verified cross-pillar counterpoint', () => {
  const first = chart('庚辰', '己卯');
  const second = chart('乙酉', '丁丑');
  for (const item of [first, second]) item.pillars[0] = item.pillars[1] = { unavailable: 'context' };
  const direct = pairFocus([first, second], 'zh-Hans');
  const inverse = pairFocus([second, first], 'zh-Hans');
  expect(direct.basis?.links).toEqual(['stem', 'combine']);
  expect(direct.context).toContain('男方时柱己卯与女方日柱乙酉');
  expect(direct.context).toContain('地支六冲');
  expect(inverse.context).toContain('男方日柱乙酉与女方时柱己卯');
  expect(inverse.action).toBe(direct.action.split(' × ').reverse().join(' × '));
  first.pillars[3] = { unavailable: 'time' };
  const incomplete = pairFocus([first, second], 'zh-Hans');
  expect(incomplete.basis?.links).toEqual(direct.basis?.links);
  expect(incomplete.context).not.toMatch(/己卯|六冲/);
});
