import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { stems, branches } from './common';
import { PairOverview } from './PairOverview';
import { examples, type Responses } from './PairDynamics';
import type { Needs } from './PairNeeds';
import { overview, type OverviewInput } from './pairOverviewRules';
import { pairInsight } from './pairInsight';
import { overviewLabels } from './pairOverviewLabels';
import { needOptions } from './pairNeedsLabels';
import { needsPlan } from './pairNeedsPlans';
import { rainPlans } from './pairDynamicsScenes';
import { dynamicsLabels } from './pairDynamicsLabels';
import type { PrivateBazi } from './privateAdapter';
import type { Pillar } from './protocol';

function chart(day: string): PrivateBazi {
  const pillars = ['甲子', '乙丑', day, '?'].map((code): Pillar => {
    if (code === '?') return { unavailable: 'time' };
    const stem = stems.indexOf(code[0]!);
    return {
      stem,
      branch: branches.indexOf(code[1]!),
      element: Math.floor(stem / 2),
      tenGod: null,
      period: null,
    };
  });
  return { pillars, hourBasis: null, solarMinute: null, solarDayShift: 0, correction: null };
}
function pair(responses: Responses = [null, null], needs: Needs = [null, null]): OverviewInput {
  return { locale: 'zh-Hans', charts: [chart('庚辰'), chart('乙酉')], responses, needs };
}

test('only entered responses populate the overview and exercise', () => {
  const sample = overview(pair());
  expect(sample.key).toBe('empty');
  expect(sample.sides.map((s) => s.source)).toEqual(['unknown', 'unknown']);
  expect(sample.sides.every((s) => !s.invitation)).toBe(true);
  expect(sample.sides[0]?.origin).toContain('未作答');
  expect(sample.evidence).toContain('庚辰 × 乙酉 · 天干五合、地支六合');
  const picked = overview(pair(['time', 'ideas']));
  expect(sample.sides.map((s) => s.action)).toEqual([null, null]);
  const actions = dynamicsLabels('zh-Hans').names;
  expect(picked.sides.map((s) => s.action)).toEqual([actions.time, actions.ideas]);
  expect(picked.sides.map((s) => s.source)).toEqual(['picked', 'picked']);
  expect(picked.key).toBe('rain');
  expect(picked.week).toContain(rainPlans['ideas-time']!['zh-Hans'][2]);
  expect(sample.week).toBeNull();
});

test('missing day data and unanswered questions remain distinct from explicit responses', () => {
  const source = pair([null, 'ideas'], ['help', null]);
  source.charts = [chart('?'), chart('?')];
  const missing = overview(source);
  expect(missing.sides[0]).toMatchObject({
    action: null,
    source: 'unknown',
    invitation: null,
    support: '搭把手',
  });
  expect(missing.sides[1]?.source).toBe('picked');
  expect(missing.sides[1]?.invitation?.question).toBe(missing.l.reply.help);
  expect(missing.sides[1]?.support).toBe('未作答');
  expect(missing.evidence).toContain('日柱未定');
  expect(missing.dayPrompt).toBeNull();
  expect(missing.key).toBe('partial');
  const neutral = overview({ ...source, charts: [chart('甲子'), chart('丙寅')] });
  expect(neutral.evidence).toContain('未见');
  expect(neutral.dayPrompt).toContain('食神');
  const mixed = overview({ ...source, charts: [chart('甲子'), chart('己未')] });
  expect(mixed.evidence).toContain('天干五合、地支六害');
  expect(mixed.dayPrompt).toContain('正财');
  expect(mixed.dayPrompt).not.toBe(neutral.dayPrompt);
});

test('the summary follows the two independent exercises and respects a reset', () => {
  expect(overview(pair(['ideas', 'ideas'], ['time', 'time'])).key).toBe('both');
  expect(overview(pair(['ideas', 'ideas'], ['time', 'space'])).key).toBe('sameAction');
  expect(overview(pair(['listen', 'ideas'], ['time', 'time'])).key).toBe('sameNeed');
  expect(overview(pair(['listen', 'ideas'], ['time', 'space'])).key).toBe('different');
  const needsOnly = overview(pair([null, null], ['time', 'space']));
  expect(needsOnly.key).toBe('needs');
  expect(needsOnly.sides[0]?.invitation).toEqual({
    start: needsOnly.l.sampleLine,
    question: needsOnly.l.reply.space,
  });
  expect(needsOnly.week).toBeTruthy();
  expect(needsOnly.week).toBe(needsPlan('zh-Hans', ['time', 'space']));
  expect(overview(pair()).week).toBeNull();
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'unanswered overview in %s stays independent of any relationship or prior contact',
  (locale) => {
    const data = overview({ ...pair(), locale });
    expect(data.week).toBeNull();
    expect(data.intro?.example).toMatch(/[?？]$/);
    expect(data.sides.every((side) => !side.action && !side.invitation)).toBe(true);
    const copy = JSON.stringify({ labels: data.l, lead: data.lead, intro: data.intro });
    expect(copy).not.toMatch(
      /婚|约会|出门|搬家|吃饭|接送|家务|上次|临时改约|partner|dating|marriage|wedding|dinner|temu janji|perkahwinan|\bpasangan\b|திருமண|கணவ|மனைவ|விருந்து/iu,
    );
  },
);

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'requests cross sides and all prompts print without controls in %s',
  (locale) => {
    const labels = overviewLabels(locale);
    for (const action of examples)
      for (const need of needOptions) {
        const source = { ...pair([action, 'care'], ['clarity', need]), locale };
        const data = overview(source);
        expect(data.sides[0]?.invitation).toEqual({
          start: labels.before[action],
          question: labels.reply[need],
        });
        expect(data.sides[1]?.invitation).toEqual({
          start: labels.before.care,
          question: labels.reply.clarity,
        });
        expect(data.week).toBe(needsPlan(locale, source.needs));
        const reversed = overview({
          ...pair(['care', action], [need, 'clarity']),
          locale,
          charts: [source.charts[1], source.charts[0]],
        });
        expect(reversed.sides[1]?.invitation).toEqual(data.sides[0]?.invitation);
        expect(reversed.week).toBe(data.week);
      }
    for (const values of [
      pair(),
      pair(['ideas', 'express'], ['listen', 'space']),
      pair([null, 'care'], ['time', null]),
    ]) {
      const input = { ...values, locale };
      const screen = renderToStaticMarkup(createElement(PairOverview, input));
      const print = renderToStaticMarkup(createElement(PairOverview, { ...input, print: true }));
      expect(print).toBe(screen.replace('pc-panel', 'is-print'));
      expect(print).toContain(labels.title);
      expect(print).toContain(labels.limit);
      expect(print).not.toMatch(/undefined|NaN|<button|<input|<select|<script|<a |%/);
    }
  },
);

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'the entire day cell is kept beside both perspectives and a missing day never supplies an answer in %s',
  (locale) => {
    const sample = { ...pair(), locale };
    const prompts = new Set<string>();
    for (const [a, b] of [
      ['庚辰', '乙酉', 'both'],
      ['甲子', '己酉', 'union'],
      ['甲子', '己未', 'mixed'],
      ['甲子', '庚午', 'clash'],
      ['甲子', '乙未', 'harm'],
      ['甲子', '乙卯', 'punish'],
      ['甲子', '丙寅', 'neutral'],
    ] as const) {
      const model = overview({ ...sample, charts: [chart(a), chart(b)] });
      const direct = pairInsight([chart(a), chart(b)], locale);
      expect(model.dayPrompt).toBe(direct.opening);
      expect(model.dayPrompt).not.toMatch(/[“”]/u);
      expect(model.evidence).toContain(a + ' × ' + b);
      const reverse = overview({ ...sample, charts: [chart(b), chart(a)] });
      expect(reverse.evidence).toContain(b + ' × ' + a);
      expect(reverse.dayPrompt).toBe(pairInsight([chart(b), chart(a)], locale).opening);
      prompts.add(model.evidence + ' · ' + model.dayPrompt!);
    }
    expect(prompts.size).toBe(7);
    const missing = overview({ ...sample, charts: [chart('庚辰'), chart('?')], responses: [null, 'ideas'] });
    expect(missing.dayPrompt).toBeNull();
    expect(missing.evidence).toContain(missing.sides[1]!.person);
    expect(missing.evidence).not.toContain(missing.sides[0]!.person + ' · ');
    expect(missing.sides[1]?.source).toBe('picked');
  },
);
