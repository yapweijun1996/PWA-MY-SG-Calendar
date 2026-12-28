import { expect, test } from 'vitest';
import { stems, branches } from './common';
import { baziInsight } from './baziInsight';
import { baziLabels } from './baziLabels';
import { baziLesson } from './baziLesson';
import { roleThemes } from './baziInsightWork';
import { stemRelation, type Pillar, type BaziResult } from './protocol';

function makeChart(source: string): BaziResult {
  const parts = source.split(' ');
  const master = stems.indexOf(parts[2]![0]!);
  const pillars: Pillar[] = parts.map((value, index) => {
    if (value === '?') return { unavailable: 'time' };
    const stem = stems.indexOf(value[0]!);
    return {
      stem,
      branch: branches.indexOf(value[1]!),
      element: Math.floor(stem / 2),
      tenGod: index === 2 ? null : stemRelation(master, stem),
      period: null,
    };
  });
  return { pillars, hourBasis: parts[3] === '?' ? null : master };
}

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'lessons use this chart’s day, month, relations and checkable quiz in %s',
  (locale) => {
    const l = baziLabels(locale);
    for (const source of ['乙亥 丙戌 己丑 ?', '庚午 辛巳 庚辰 辛巳', '? ? 甲午 ?']) {
      const chart = baziInsight(makeChart(source))!;
      const lesson = baziLesson(chart, locale);
      const quiz = lesson.quiz!;
      const dm = stems[chart.day.stem]!;
      const db = branches[chart.day.branch]!;
      expect(lesson.topics).toHaveLength(4);
      expect(lesson.topics[0]?.example).toContain(dm + db);
      expect(lesson.topics[1]?.example).toContain(stems[(chart.monthMain ?? chart.dayMain).stem]);
      const role = chart.visible[0] ?? chart.dayMain;
      expect(lesson.topics[2]?.example).toContain(l.gods[role.god]);
      expect(lesson.topics[2]?.example).toContain(roleThemes(locale)[role.god]);
      expect(quiz.question).toContain(dm + db);
      expect(quiz.choices[quiz.answer]).toBe(dm);
      expect(quiz.choices[1 - quiz.answer]).toBe(db);
      expect(quiz.why).toContain(dm);
      expect(quiz.why).toContain(db);
      const text = JSON.stringify(lesson);
      expect(text).not.toMatch(/undefined|NaN|null/);
      if (locale !== 'zh-Hans')
        expect(text.replace(/[甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥]/g, '')).not.toMatch(
          /[\u4e00-\u9fff]/u,
        );
    }
  },
);

test('the supplied three pillars teach an actual controlling role and a root without guessing an hour', () => {
  const lesson = baziLesson(baziInsight(makeChart('乙亥 丙戌 己丑 ?'))!, 'zh-Hans');
  expect(lesson.topics[1]?.example).toContain('月柱的地支是戌，本气是戊土');
  expect(lesson.topics[2]?.example).toContain('木克土，阴阳相同，所以叫七杀');
  expect(lesson.topics[3]?.example).toContain('月柱的戌里藏着戊');
  expect(JSON.stringify(lesson)).not.toMatch(/时柱|时干|必定|预测/);
});

test('unverified stems cannot enter the lesson as a root or a named role', () => {
  const dayOnly = makeChart('? ? 甲午 ?');
  const bad = makeChart('乙亥 丙寅 甲午 乙亥');
  bad.pillars[0] = { ...bad.pillars[0]!, tenGod: 7 } as Pillar;
  bad.pillars[1] = { ...bad.pillars[1]!, tenGod: 8 } as Pillar;
  bad.hourBasis = null;
  const actual = baziLesson(baziInsight(bad)!, 'zh-Hans');
  expect(actual).toEqual(baziLesson(baziInsight(dayOnly)!, 'zh-Hans'));
  expect(actual.topics[1]?.label).toBe('藏干');
  expect(actual.topics[2]?.example).toContain('日支午中藏的丁');
  expect(actual.topics[3]?.example).toContain('没找到属木的藏干');
});
