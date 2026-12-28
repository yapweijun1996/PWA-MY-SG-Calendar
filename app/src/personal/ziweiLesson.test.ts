import { expect, test } from 'vitest';
import { locales, type Locale } from '../data/repository';
import { ziweiInsight } from './ziweiInsight';
import { ziweiLesson } from './ziweiLesson';
import { ziweiLabels } from './ziweiLabels';
import type { Chart } from './ziweiLayers';

// Z1, the synthetic worked example in the Zi Wei projection checks.
const chart: Chart = {
  lunar: { year: 2024, month: 1, day: 1, leap: false },
  effectiveMonth: 1,
  hourBranch: 0,
  body: 2,
  bureau: 6,
  palaces: [2, 1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3].map((branch, id) => ({
    branch,
    stem: [2, 3, 2, 1, 0, 9, 8, 7, 6, 5, 4, 3][id]!,
  })),
  stars: [9, 8, 6, 5, 4, 1, 7, 8, 9, 10, 11, 0, 1, 5],
};
const lesson = (id: number, locale: Locale = 'zh-Hans') =>
  ziweiLesson(ziweiInsight(chart, locale, id)!, locale);

test('an empty Life palace keeps both Travel stars opposite', () => {
  const { topics, quiz } = lesson(0);
  expect(topics[0]?.example).toContain('命宫在寅');
  expect(topics[1]?.example).toBe('命宫 · 无主星');
  expect(topics[2]?.example).toBe('命宫 · 寅 ↔ 迁移宫 · 申 · 天机、太阴');
  expect(topics[3]?.example).toBe('+4 官禄宫 · 午 / +8 财帛宫 · 戌');
  expect(quiz!.choices[quiz!.answer]).toBe('迁移宫');
  expect(quiz!.why).toContain('命宫仍是空宫');
});
test('single and co-located stars use different exercises and never turn a count into a grade', () => {
  const single = lesson(8);
  expect(single.quiz!.question).toContain('太阳');
  expect(single.quiz!.choices[single.quiz!.answer]).toBe('官禄宫');
  const double = lesson(5);
  expect(double.topics[1]?.example).toContain('紫微、贪狼');
  expect(double.quiz!.question).toBe('疾厄宫的对宫是哪一宫？');
  expect(double.quiz!.choices[double.quiz!.answer]).toBe('父母宫');
  expect(double.quiz!.why).toContain('走四格到兄弟宫');
});
test.each(locales)('each of twelve lessons in %s has a verifiable placement or opposite', (locale) => {
  const z = ziweiLabels(locale);
  const answers = new Set();
  for (let i = 0; i < 12; i++) {
    const { topics, title, quiz } = lesson(i, locale);
    expect(title).toContain(z.palaces[i]!);
    expect(topics).toHaveLength(4);
    expect(topics.every((x) => x.explanation && x.example && x.label)).toBe(true);
    expect(new Set(quiz!.choices).size).toBe(2);
    const answer = quiz!.choices[quiz!.answer]!;
    const majors = chart.stars.filter((b) => b === chart.palaces[i]!.branch);
    const expected = majors.length === 1 ? i : (i + 6) % 12;
    expect(answer).toContain(z.palaces[expected]!);
    expect(quiz!.why).toContain(answer);
    answers.add(quiz!.answer);
    expect(JSON.stringify({ topics, quiz })).not.toMatch(/undefined|NaN|null/);
  }
  expect(answers.size).toBe(2);
});
