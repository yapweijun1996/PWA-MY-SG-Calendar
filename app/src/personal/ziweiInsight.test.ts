import { expect, test } from 'vitest';
import { ziweiFacts, ziweiInsight } from './ziweiInsight';
import type { Chart } from './ziweiLayers';
import { ziweiLabels } from './ziweiLabels';
import { starReadings } from './ziweiInsightStars';

// Synthetic star ring rotations. No assertion that each rotation belongs to
// the fixture date. Test interpretation of placements independently of Rust.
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

test('the same natal palace changes practical meaning with single stars and co-located pairs', () => {
  const career = (n: number) => ziweiInsight(ring(n), 'zh-Hans', 8)!.summary;
  expect(career(7)).toContain('太阳重公开承担');
  expect(career(7)).toContain('人手和进度');
  expect(career(5)).toContain('天机重应变');
  expect(career(5)).toContain('哪些成果仍要照常交付');
  expect(career(4)).toContain('紫微重统筹');
  expect(career(0)).toContain('破例照顾一方');
  expect(career(8)).toContain('眼前够用和往后有余');
  expect(career(8)).toContain('交付之后的维护');
  const sameLead = (i: number) => ziweiInsight(ring(i), 'zh-Hans', 0)!.summary;
  expect(sameLead(0)).toContain('紫微定方向，天府管储备');
  expect(sameLead(0)).not.toContain('紫微重统筹');
});

test('opposition provides context without moving stars, and both trines use the correct native seats', () => {
  const life = ziweiInsight(ring(), 'zh-Hans', 0)!;
  expect(life.facts.selected.stars).toEqual([]);
  expect(life.facts.opposite).toMatchObject({ id: 6, stars: [1, 7] });
  expect(life.facts.trines.map((x) => x.id)).toEqual([8, 4]);
  expect(life.summary).toContain('对宫迁移宫的天机、太阴只作参照');
  expect(life.axis).toContain('没说出口的需要');
  expect(life.summary).toContain('到陌生地方');
  expect(ziweiInsight(ring(9), 'zh-Hans', 0)?.summary).toContain('新伙伴');
  expect(life.trines[0]).toContain('官禄宫 · 太阳');
  expect(life.trines[1]).toContain('财帛宫 · 巨门');
  expect(life.context).toContain('命身同宫');
  expect(life.changes).toHaveLength(1);
  expect(life.changes[0]).toContain('官禄宫 · 太阳化忌');
  const travel = ziweiInsight(ring(), 'zh-Hans', 6)!;
  expect(travel.summary).toContain('天机筹划');
  expect(travel.axis).toContain('对宫没有主星');
  expect(travel.context).toContain('身宫在对宫');
  const altered = ziweiInsight({ ...ring(), body: 6 }, 'zh-Hans', 0)!;
  expect(altered.context).toContain('落实本宫的安排也要看官禄宫这一环');
  expect(altered.summary).toEqual(life.summary);
});

test('a changed opposite alters the contrast while keeping the selected stars unchanged', () => {
  const chart = ring();
  const before = ziweiInsight(chart, 'zh-Hans', 8)!;
  // Exchange the two occupied single-star seats for a controlled comparison.
  [chart.stars[11], chart.stars[9]] = [chart.stars[9]!, chart.stars[11]!];
  const after = ziweiInsight(chart, 'zh-Hans', 8)!;
  expect(before.summary).toBe(after.summary);
  expect(before.axis).toContain('还得有余力');
  expect(after.axis).toContain('取得授权');
});

test('multiple transformations are distinct, missing month targets stay unresolved', () => {
  const chart = ring();
  expect(ziweiFacts(chart, 9)?.selected.changes).toEqual([
    { star: 13, change: 1 },
    { star: 3, change: 2 },
  ]);
  const leap = { ...chart, lunar: { ...chart.lunar, year: 1988, leap: true } };
  const out = ziweiInsight(leap, 'zh-Hans', 0)!;
  expect(out.facts.unresolved).toEqual([2]);
  expect(out.changes.join('')).toContain('闰月');
  expect(out.changes.join('')).not.toContain('右弼化科');
});

test('unavailable, malformed and unsupported evidence withholds the reading', () => {
  expect(ziweiInsight({ unavailable: 'time' }, 'en', 0)).toBeNull();
  expect(ziweiFacts(ring(), 12)).toBeNull();
  const incomplete = ring();
  incomplete.stars.pop();
  expect(ziweiInsight(incomplete, 'en', 0)).toBeNull();
  const duplicate = ring();
  duplicate.palaces[9]!.branch = 2;
  expect(ziweiFacts(duplicate, 0)).toBeNull();
  expect(ziweiInsight({ ...ring(), hourBranch: -1 }, 'en', 1)).toBeNull();
  expect(ziweiInsight({ ...ring(), stars: Array(14).fill(2) }, 'en', 0)).toBeNull();
});

test.each(['en', 'zh-Hans', 'ms', 'ta'] as const)(
  'all star rotations have supported meanings in %s',
  (locale) => {
    const keys = new Set<string>();
    const prompts = new Set<string>();
    const patterns = starReadings(locale);
    const labels = ziweiLabels(locale);
    for (let offset = 0; offset < 12; offset++)
      for (let id = 0; id < 12; id++) {
        const reading = ziweiInsight(ring(offset), locale, id)!;
        expect(reading).not.toBeNull();
        const { facts, summary, axis, context, trines, changes, limit } = reading;
        const key = facts.selected.stars.join('-');
        keys.add(key);
        const { example, examplePalace } = reading;
        const source = key || facts.opposite.stars.join('-');
        if (source) {
          expect(examplePalace).toBe(key ? id : facts.opposite.id);
          expect(example).toMatch(/[?？]$/u);
          const prompt = patterns[source]!.question;
          expect(example).not.toMatch(/undefined|NaN|null/u);
          expect(example!.endsWith(prompt)).toBe(true);
          prompts.add(prompt);
        } else {
          expect(example).toBeNull();
          expect(examplePalace).toBeNull();
        }
        for (const i of facts.selected.stars) expect(summary).toContain(labels.stars[i]);
        for (const i of facts.opposite.stars) expect(axis).toContain(labels.stars[i]);
        expect(trines).toHaveLength(2);
        const all = [summary, axis, context, ...trines, ...changes, limit].join(' ');
        expect(all).not.toMatch(/undefined|NaN|null|[“”]/);
        if (locale === 'ta') expect(summary).toMatch(/[\u0b80-\u0bff]/);
      }
    expect(keys.size).toBe(39);
    expect(prompts.size).toBe(38);
    expect(Object.keys(patterns).length).toBe(38);
  },
);
