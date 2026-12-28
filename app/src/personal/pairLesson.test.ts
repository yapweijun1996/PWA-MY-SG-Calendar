// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import { locales, type Locale } from '../data/repository';
import { stems, branches } from './common';
import { pairLesson } from './pairLesson';
import { comparePillars } from './pairRules';
import type { Pillar } from './protocol';
import { ReadingGuide } from './ReadingGuide';

function pillar(glyph: string): Pillar {
  const stem = stems.indexOf(glyph[0]!);
  return {
    stem,
    branch: branches.indexOf(glyph[1]!),
    element: Math.floor(stem / 2),
    tenGod: null,
    period: null,
  };
}
function lesson(x: string, y: string, locale: Locale = 'zh-Hans', row = 3, col = 2) {
  const a = pillar(x),
    b = pillar(y);
  return pairLesson(a, b, row, col, comparePillars(a, b), locale);
}

test('the hour/day example distinguishes generating elements, named matches and missing results', () => {
  const { topics, quiz } = lesson('乙丑', '癸卯');
  expect(topics[0]?.example).toContain('男方 时柱 乙丑');
  expect(topics[0]?.example).toContain('女方 日柱 癸卯');
  expect(topics[1]?.example).toContain('癸水生乙木');
  expect(topics[1]?.example).toContain('与乙配对的是庚');
  expect(topics[2]?.example).toContain('和丑相合的是子');
  expect(quiz?.choices[quiz.answer]).toBe('卯');
  expect(lesson('癸卯', '乙丑', 'zh-Hans', 2, 3).topics[1]?.example).toContain('癸水生乙木');
  for (const locale of locales) {
    const unknown = pairLesson({ unavailable: 'time' }, pillar('癸卯'), 3, 2, null, locale);
    expect(unknown.quiz).toBeUndefined();
    expect(unknown.topics).toHaveLength(2);
    expect(unknown.topics[0]!.example).toContain('—');
  }
});

test.each(locales)(
  'all language versions use the current two characters and include each matching rule in %s',
  (locale) => {
    const paired = lesson('庚辰', '乙酉', locale, 2);
    const plain = lesson('乙丑', '癸卯', locale);
    const mixed = lesson('辛巳', '甲申', locale, 1, 3);
    const clash = lesson('甲子', '庚午', locale, 0, 0);
    const hurt = lesson('壬申', '乙亥', locale, 1, 2);
    for (const current of [paired, plain, mixed, clash, hurt]) {
      expect(current.topics).toHaveLength(3);
      expect(current.quiz).toBeDefined();
      expect(JSON.stringify(current)).not.toMatch(/undefined|NaN|面包店|看着锅/);
      for (const topic of current.topics) expect(topic.explanation.length).toBeGreaterThan(12);
    }
    expect(mixed.topics[2]!.example).toContain('巳 × 申');
    expect(mixed.topics[2]!.example).toContain(' / ');
    expect(paired.topics[2]!.example).toContain('辰 × 酉');
    expect(new Set([mixed, paired, plain, clash, hurt].map((m) => m.topics[2]!.example))).toHaveLength(5);
  },
);

test('same guide follows the selection, resets the quiz and gives feedback without changing the chart', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div');
  const root = createRoot(host);
  const render = async (x: string, y: string, col: number) =>
    act(async () =>
      root.render(
        createElement(ReadingGuide, {
          locale: 'zh-Hans',
          lesson: lesson(x, y, 'zh-Hans', 3, col),
          expanded: true,
        }),
      ),
    );
  const click = async (selector: string) =>
    act(async () => host.querySelector<HTMLButtonElement>(selector)!.click());
  try {
    await render('乙丑', '癸卯', 2);
    await click('[data-lesson="1"]');
    expect(host.textContent).toContain('癸水生乙木');
    await click('[data-lesson=quiz]');
    await click('.pc-lesson-answer button');
    expect(host.querySelector('[role=status]')?.textContent).toContain('再看一下');
    await click('.pc-lesson-answer button:last-child');
    expect(host.querySelector('[role=status]')?.textContent).toContain('答对了');
    await render('辛巳', '甲申', 3);
    expect(host.querySelector('[role=status]')?.textContent).toBe('');
    expect(host.textContent).toContain('辛巳');
    expect(host.textContent).not.toContain('癸卯');
    await click('[data-lesson="2"]');
    expect(host.textContent).toContain('相刑线索');
    expect(host.textContent).toContain('地支六合');
    await click('.pc-lesson-open');
    expect(host.querySelector('.pc-lesson-answer')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
