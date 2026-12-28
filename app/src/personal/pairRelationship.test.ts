// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { examples } from './PairDynamics';
import { needOptions } from './pairNeedsLabels';
import { stems, branches } from './common';
import { PairRelationship } from './PairRelationship';
import { relationship, scenes } from './pairRelationshipRules';
import { relationshipLabels } from './pairRelationshipLabels';
import type { OverviewInput } from './pairOverviewRules';
import type { PrivateBazi } from './privateAdapter';
import type { Pillar } from './protocol';

function chart(day: string): PrivateBazi {
  const pillars = ['庚午', '辛巳', day, '?'].map((code): Pillar => {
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

function input(): OverviewInput {
  return {
    charts: [chart('庚辰'), chart('乙酉')],
    locale: 'zh-Hans',
    responses: [null, null],
    needs: [null, null],
  };
}

test('chart examples never fill a blank need or speak for someone whose day is unknown', () => {
  const { people, l, evidence } = relationship(input());
  expect(people[0]).toMatchObject({
    day: '日主庚金',
    source: 'missing',
    actionId: null,
    care: l.care.unknown,
  });
  expect(people[1]).toMatchObject({
    source: 'missing',
    actionId: null,
    gesture: null,
    care: l.care.unknown,
  });
  expect(evidence).toContain('庚辰 × 乙酉 · 天干五合、地支六合');
  const missing = relationship({
    ...input(),
    charts: [chart('?'), chart('甲丑')],
    responses: [null, 'express'],
    needs: ['time', null],
  });
  expect(missing.people[0]).toMatchObject({
    day: l.noDay,
    source: 'missing',
    action: null,
    gesture: null,
    care: l.care.time,
  });
  expect(missing.people[1]).toMatchObject({
    day: l.noDay,
    source: 'chosen',
    gesture: l.gestures.express,
    care: l.care.unknown,
  });
  expect(missing.evidence).toBeNull();
  expect(missing.repair).toBe(l.repair.missing);
});

test('mixed and neutral day links give distinct prompts in either order', () => {
  for (const [day, kind] of [
    ['己未', 'mixed'],
    ['丙寅', 'neutral'],
    ['戊午', 'clash'],
    ['乙卯', 'punish'],
    ['乙未', 'harm'],
  ] as const) {
    const a = chart('甲子'),
      b = chart(day);
    const left = relationship({ ...input(), charts: [a, b] });
    const right = relationship({ ...input(), charts: [b, a] });
    expect(left.repair).toBe(left.l.repair[kind]);
    expect(left.repair).toBe(right.repair);
    expect(left.people[0]?.gesture).toBe(right.people[1]?.gesture);
  }
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'giving examples and requested support stay independent in %s',
  (locale) => {
    const l = relationshipLabels(locale);
    for (const action of examples)
      for (const need of needOptions) {
        const { people } = relationship({
          ...input(),
          locale,
          responses: [action, null],
          needs: [need, null],
        });
        expect(people[0]).toMatchObject({
          source: 'chosen',
          gesture: l.gestures[action],
          pattern: l.habits[action],
          care: l.care[need],
          routine: l.routines[action],
        });
        expect(people[1]).toMatchObject({ source: 'missing', care: l.care.unknown });
      }
    const print = renderToStaticMarkup(createElement(PairRelationship, { ...input(), locale, print: true }));
    expect(print.match(/class="prel-scene"/g)).toHaveLength(3);
    expect(JSON.stringify(l)).not.toMatch(
      /婚后|约会|早餐|晚饭|同住|一起住|项目|雨天|married|your partner|breakfast|bedroom|rain exercise|berumah tangga|hujan|sarapan|திருமண|மழை|காலை உணவு/iu,
    );
    for (const scene of scenes) expect(print).toContain(l.headings[scene]);
    expect(print).not.toMatch(/undefined|NaN|<button|<select|<input|role="status"|%/);
  },
);

test('switching scenes keeps focus on the button and shows only the selected exercise', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    await act(async () => root.render(createElement(PairRelationship, input())));
    expect(host.querySelector('.prel-scene')?.getAttribute('data-scene')).toBe('care');
    for (const scene of ['change', 'repair', 'care'] as const) {
      const button = host.querySelector<HTMLButtonElement>('button[data-scene="' + scene + '"]')!;
      button.focus();
      await act(async () => button.click());
      expect(button.getAttribute('aria-pressed')).toBe('true');
      expect(document.activeElement).toBe(button);
      expect(host.querySelectorAll('.prel-scene')).toHaveLength(1);
      expect(document.getElementById(button.getAttribute('aria-controls')!)?.textContent).toContain(
        relationshipLabels('zh-Hans').headings[scene],
      );
    }
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
