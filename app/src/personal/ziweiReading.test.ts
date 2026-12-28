// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { locales, type Locale } from '../data/repository';
import { readingLabels } from './readingLabels';
import { ZiweiReading } from './ZiweiReading';
import { everydayExample } from './ziweiEveryday';
import { ziweiInsight } from './ziweiInsight';
import type { Chart } from './ziweiLayers';

// Synthetic star ring, matching the Z1 projection. Rotations isolate how the
// reading responds to star placements without assigning a birth to a person.
function ring(offset = 7): Chart {
  return {
    lunar: { year: 2024, month: 1, day: 1, leap: false },
    effectiveMonth: 1,
    hourBranch: 0,
    body: 2,
    bureau: 6,
    palaces: [2, 1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3].map((branch, id) => ({
      branch,
      stem: [2, 3, 2, 1, 0, 9, 8, 7, 6, 5, 4, 3][id]!,
    })),
    stars: [
      ...[0, -1, -3, -4, -5, -8].map((d) => (14 + offset + d) % 12),
      ...[0, 1, 2, 3, 4, 5, 6, 10].map((d) => (14 - offset + d) % 12),
    ],
  };
}

function render(selected: number, locale: Locale, chart = ring(), interactive = false) {
  const fragment = document.createElement('div');
  fragment.innerHTML = renderToStaticMarkup(
    createElement(ZiweiReading, { locale, selected, chart, interactive }),
  );
  return fragment;
}

test.each(locales)(
  'the %s report and interactive reader distinguish placements, interpretation and illustration',
  (locale) => {
    const labels = readingLabels(locale);
    const read = ziweiInsight(ring(), locale, 8)!;
    const print = render(8, locale);
    const screen = render(8, locale, ring(), true);
    expect(screen.querySelectorAll('.pc-lesson')).toHaveLength(1);
    expect(print.querySelector('button')).toBeNull();
    expect(print.querySelector('.zw-reply')?.textContent).toBe(
      screen.querySelector('.zw-reply')?.textContent,
    );
    const blocks = Array.from(print.querySelectorAll<HTMLElement>('[data-zw-part]'));
    expect(blocks.map((node) => node.dataset.zwPart)).toEqual([
      'main',
      'evidence',
      'meaning',
      'example',
      'check',
    ]);
    expect(blocks.map((node) => node.querySelector('strong')?.textContent)).toEqual([
      labels.main,
      labels.evidence,
      labels.meaning,
      labels.example,
      labels.check,
    ]);
    expect(blocks[0]?.textContent).toContain(read.main);
    expect(blocks[1]?.textContent).toContain('庚午');
    expect(blocks[1]?.textContent).not.toContain(read.meaning);
    expect(blocks[2]?.textContent).toContain(read.meaning);
    expect(blocks[3]?.textContent).toContain(read.example);
    expect(blocks[3]?.dataset.palace).toBe('8');
    expect(read.summary.indexOf(read.main)).toBeLessThan(read.summary.indexOf(read.meaning));
  },
);

test.each(locales)('a different star emphasis in the same palace changes the %s example', (locale) => {
  const career = [7, 5, 0, 8].map((i) => ziweiInsight(ring(i), locale, 8)!);
  expect(new Set(career.map((item) => item.example)).size).toBe(4);
  expect(career.every((item) => item.example && item.examplePalace === 8)).toBe(true);
  if (locale === 'zh-Hans') {
    expect(career[0]?.example).toContain('调人手');
    expect(career[1]?.example).toContain('新系统');
    expect(career[2]?.example).toContain('稿件');
    expect(career[3]?.example).toContain('修错');
  }
});

test('an empty palace keeps the everyday example visibly attributed to its opposite', () => {
  const empty = render(0, 'zh-Hans');
  expect(empty.querySelector('[data-zw-part="main"]')?.textContent).toContain('只看对面的迁移宫');
  expect(empty.textContent).toContain('主星是解读这一格的传统符号');
  expect(empty.textContent).toContain('往两边各走四格');
  expect(empty.querySelector('[data-zw-part="evidence"]')?.textContent).toContain('命宫 丙寅 · 无主星');
  expect(empty.querySelector('.zw-across')?.textContent).toContain('迁移宫 壬申 · 天机 / 太阴');
  expect(empty.querySelector('[data-zw-part="example"] strong')?.textContent).toContain('对宫 迁移宫');
  expect(ziweiInsight(ring(), 'zh-Hans', 0)?.example).toBe(ziweiInsight(ring(), 'zh-Hans', 6)?.example);
  const chart = ring();
  // Move both Travel stars outside the four seats used in this comparison.
  chart.stars[1] = 4;
  chart.stars[7] = 3;
  const neither = render(0, 'zh-Hans', chart);
  expect(neither.textContent).toContain('对宫也缺少主星');
  expect(neither.querySelector('[data-zw-part="example"]')).toBeNull();
  expect(render(12, 'zh-Hans').textContent).toBe('');
});

test.each(locales)('one %s situation asks different questions for stars with the same emphasis', (locale) => {
  const siblings = [0, 3, 11].map((i) => ziweiInsight(ring(i), locale, 1)!);
  expect(siblings.map((r) => r.facts.selected.stars)).toEqual([[1], [3, 8], [0, 13]]);
  const scene = everydayExample(locale, 1, 'adapt')!;
  for (const item of siblings) expect(item.example!.startsWith(scene)).toBe(true);
  const examples = siblings.map((r) => r.example!);
  expect(new Set(examples).size).toBe(3);
  if (locale === 'zh-Hans') {
    for (const text of examples) expect(text).toContain('探望长辈');
    expect(examples[0]).toContain('条件一变');
    expect(examples[1]).toContain('每个月');
    expect(examples[2]).toContain('最初想办成');
  }
});

test.each(locales)('a vacant %s seat explains the opposite exactly once, before its example', (locale) => {
  const reading = ziweiInsight(ring(), locale, 0)!;
  const view = render(0, locale);
  const meaning = view.querySelector('[data-zw-part="meaning"]')!.textContent!;
  expect(meaning).toContain(reading.axisText);
  const all = view.textContent!;
  expect(all.split(reading.axisText)).toHaveLength(2);
  expect(all.indexOf(reading.axisText)).toBeLessThan(all.indexOf(reading.example!));
  expect(reading.example).toEqual(ziweiInsight(ring(), locale, 6)?.example);
});
