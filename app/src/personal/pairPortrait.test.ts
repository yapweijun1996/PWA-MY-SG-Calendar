import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { PairPortrait, portraitTitle } from './PairPortrait';
import { needOptions } from './pairNeedsLabels';
import { portrait } from './pairPortraitRules';
import type { OverviewInput } from './pairOverviewRules';
import type { PrivateBazi } from './privateAdapter';
import type { Pillar } from './protocol';
import { stems, branches } from './common';

const choices = ['ideas', 'express', 'care', 'time', 'listen'] as const;

function chart(day: string): PrivateBazi {
  const unknown: Pillar = { unavailable: 'time' };
  const stem = stems.indexOf(day[0]!);
  const pillar =
    day === '?'
      ? unknown
      : {
          stem,
          branch: branches.indexOf(day[1]!),
          element: Math.floor(stem / 2),
          tenGod: null,
          period: null,
        };
  return {
    pillars: [unknown, unknown, pillar, unknown],
    hourBasis: null,
    solarMinute: null,
    solarDayShift: 0,
    correction: null,
  };
}
const input: OverviewInput = {
  locale: 'zh-Hans',
  charts: [chart('庚辰'), chart('乙酉')],
  responses: [null, null],
  needs: [null, null],
};

test('no chart previews count as an answer, even when both day masters are known', () => {
  const model = portrait(input);
  for (const topic of model.topics)
    for (const side of topic.lines)
      expect(side).toMatchObject({ source: 'open', answer: '未作答', example: null });
  expect(model.evidence).toContain('庚辰 × 乙酉');
  expect(model.evidence).toContain('天干五合、地支六合');
  expect(model.question).toBe(model.l.readings.union);
  expect(model.repair).toBe(model.l.fix.open);
  const half = portrait({ ...input, needs: ['time', null], responses: [null, 'time'] });
  expect(half.topics[0]?.lines[0]?.example).toBe(half.l.requests.time);
  expect(half.topics[1]?.lines[1]?.example).toBe(half.l.tasks.time);
  expect(half.topics[0]?.lines[1]?.example).toBeNull();
  expect(half.topics[1]?.lines[0]?.example).toBeNull();
  expect(half.repair).toBe(half.l.fix.open);
});

test('choices drive the repair while day evidence changes the reading independently', () => {
  const complete: OverviewInput = { ...input, needs: ['space', 'help'], responses: ['ideas', 'time'] };
  const model = portrait(complete);
  expect(model.repair).toBe(model.l.fix.different);
  expect(model.topics[0]?.plan).toBe(model.l.affection.space);
  expect(portrait({ ...complete, responses: ['care', 'care'] }).repair).toBe(model.l.fix.reaction);
  expect(portrait({ ...complete, needs: ['help', 'help'] }).repair).toBe(model.l.fix.needs);
  expect(portrait({ ...complete, responses: ['care', 'care'], needs: ['help', 'help'] }).repair).toBe(
    model.l.fix.both,
  );
  for (const [day, kind] of [
    ['己未', 'mixed'],
    ['丙寅', 'neutral'],
    ['庚午', 'tension'],
  ] as const) {
    const changed = portrait({ ...complete, charts: [chart('甲子'), chart(day)] });
    expect(changed.topics).toEqual(model.topics);
    expect(changed.repair).toBe(model.repair);
    expect(changed.question).toBe(model.l.readings[kind]);
  }
  const missing = portrait({ ...complete, charts: [chart('?'), chart('乙酉')] });
  expect(missing.evidence).toContain('日柱未定');
  expect(missing.question).toBeNull();
  expect(missing.repair).toBe(model.repair);
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'all explicit answers appear on screen and on paper in %s',
  (locale) => {
    for (const need of needOptions)
      for (const response of choices) {
        const props: OverviewInput = {
          ...input,
          locale,
          needs: [need, 'clarity'],
          responses: ['express', response],
        };
        const { l } = portrait(props);
        const markup = renderToStaticMarkup(createElement(PairPortrait, { ...props, print: true }));
        expect(markup).toContain(portraitTitle(locale));
        expect(markup.match(/data-topic=/g)).toHaveLength(3);
        expect(markup.match(/data-source="picked"/g)).toHaveLength(4);
        expect(markup).toContain(l.requests[need]);
        expect(markup).toContain(l.tasks[response]);
        expect(markup).not.toMatch(/undefined|NaN|null|<input|<button|<select/);
        expect(markup.replace('is-print', 'pc-panel')).toEqual(
          renderToStaticMarkup(createElement(PairPortrait, props)),
        );
      }
  },
);

test('only validated visible and hidden stems can change a partner placement', () => {
  const verified = chart('庚辰');
  verified.pillars[0] = { stem: 1, branch: 3, element: 0, tenGod: 5, period: null };
  const withYear: OverviewInput = { ...input, charts: [verified, chart('乙酉')] };
  const baseline = portrait(input),
    changed = portrait(withYear);
  expect(changed.sides[0]?.placement).toContain('年柱也透出乙');
  expect(changed.sides[0]?.placement).toContain('年柱卯、日柱辰中藏有乙');
  expect(changed.sides[1]).toEqual(baseline.sides[1]);
  expect(changed.topics).toEqual(baseline.topics);
  verified.pillars[0] = { stem: 1, branch: 3, element: 0, tenGod: 4, period: null };
  expect(portrait(withYear).sides).toEqual(baseline.sides);
  verified.pillars[2] = { stem: 6, branch: 4, element: 3, tenGod: 0, period: null };
  const rejected = portrait(withYear);
  expect(rejected.sides[0]).toBeNull();
  expect(rejected.sides[1]?.partner).toBe('');
  expect(rejected.sides[1]?.own).toContain('「乙」');
  expect(rejected.question).toBeNull();
  expect(rejected.evidence).not.toContain('六合');
});

test('swapping the couple swaps the two readings and preserves the day relationship', () => {
  const model = portrait(input);
  const reversed = portrait({ ...input, charts: [input.charts[1], input.charts[0]] });
  expect(reversed.sides).toEqual([...model.sides].reverse());
  expect(reversed.question).toBe(model.question);
  const markup = renderToStaticMarkup(createElement(PairPortrait, input));
  expect(markup.match(/data-viewpoint=/g)).toHaveLength(2);
  expect(markup.match(/data-source="open"/g)).toHaveLength(4);
  expect(markup).not.toMatch(/晚饭|渡口|[“”]/);
});
