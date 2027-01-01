// @vitest-environment node
import { beforeAll, describe, expect, test } from 'vitest';
import { buildChart, type Chart } from './facts';
import { built, nodeEngine } from './nodeEngine.fixture';
import { tellFacts, tellKey, TELL_VERSION } from './tell';

// The invented example used in luck.test.ts, at midnight in Singapore.
const now = new Date('2026-12-31T16:00:00Z');
const saved = {
  person: {
    name: 'Test-Secret',
    sex: 'male',
    city: 'MY-14',
    date: '1992-04-17',
    minute: 870,
    solar: true,
    policy: 1,
  },
  job: 0,
  love: 1,
} as const;

describe.skipIf(!built)('whole reading facts', () => {
  let chart: Chart;
  beforeAll(async () => {
    chart = await buildChart(saved.person, await nodeEngine(), new AbortController().signal);
  });

  test('only the selected facts cross the boundary', () => {
    const facts = tellFacts(chart, saved, now)!;
    expect(facts).toEqual({
      sex: 'male',
      age: 34,
      job: 'staff',
      love: 'partner',
      level: 'weak',
      first: 3,
      inner: 1,
      shares: [28, 25, 4, 36, 8],
      tie: null,
      decades: expect.any(Array),
      years: expect.any(Array),
    });
    expect(JSON.stringify(facts)).not.toMatch(
      /Secret|MY-14|1992-04-17|14:30|name|minute|city|date|pillar|stem|branch/i,
    );
    expect(facts.decades.map((d) => d.age)).toEqual([6, 16, 26, 36, 46, 56, 66, 76]);
    expect(facts.decades[2]).toEqual({
      age: 26,
      from: 2018,
      to: 2028,
      tone: 'heavy',
      sides: [
        [2, 'bad'],
        [3, 'bad'],
      ],
    });
    expect(facts.years[0]).toEqual({
      year: 2027,
      tone: 'heavy',
      score: expect.closeTo(-0.947),
      sides: [
        [2, 'bad'],
        [3, 'bad'],
      ],
    });
    for (const d of facts.decades)
      expect(Object.keys(d).sort()).toEqual(['age', 'from', 'sides', 'to', 'tone']);
    for (const y of facts.years) {
      expect(Object.keys(y).sort()).toEqual(['score', 'sides', 'tone', 'year']);
      expect(Number.isFinite(y.score)).toBe(true);
    }
    for (const item of [...facts.decades, ...facts.years]) {
      for (const pair of item.sides)
        expect(pair).toEqual([expect.any(Number), expect.stringMatching(/^(good|bad)$/)]);
    }
  });

  test('the five calendar years roll at Singapore New Year', () => {
    const years = (time: Date) => tellFacts(chart, saved, time)!.years.map((y) => y.year);
    expect(years(new Date(+now - 1))).toEqual([2026, 2027, 2028, 2029, 2030]);
    expect(years(now)).toEqual([2027, 2028, 2029, 2030, 2031]);
  });

  test('a clash takes precedence, then the first matching position', () => {
    const tie = (...branches: number[]) => {
      const pillars = branches.map((branch) => ({ stem: 0, branch }));
      return tellFacts({ ...chart, pillars }, saved, now)!.tie;
    };
    expect(tie(1, 6, 0, 6)).toEqual({ kind: 'clash', at: 1 });
    expect(tie(6, 6, 0, 1)).toEqual({ kind: 'clash', at: 0 });
    expect(tie(7, 1, 0, 1)).toEqual({ kind: 'bond', at: 1 });
    expect(tie(4, 3, 0, 1)).toEqual({ kind: 'bond', at: 3 });
  });

  test('no estimates for missing inputs or unsupported situations', () => {
    for (const patch of [{ job: null }, { love: null }, { job: 2 }, { job: 3 }])
      expect(tellFacts(chart, { ...saved, ...patch }, now)).toBeNull();
    for (const patch of [{ hourKnown: false }, { pillars: chart.pillars.slice(0, 3) }, { decades: [] }])
      expect(tellFacts({ ...chart, ...patch }, saved, now)).toBeNull();
    expect(tellFacts(chart, saved, new Date(2010, 3, 16))).toBeNull();
    expect(tellFacts(chart, saved, new Date(2010, 3, 17))?.age).toBe(18);
    expect(tellFacts(chart, saved, new Date(2103, 3, 17))).toBeNull();
  });

  test('the version and all changing facts identify the saved text', () => {
    const base = tellFacts(chart, saved, now)!;
    const key = tellKey(base);
    expect(TELL_VERSION).toBe('3');
    expect(JSON.parse(key)).toEqual([TELL_VERSION, base]);
    expect(tellKey(tellFacts(chart, saved, new Date(+now + 1))!)).toBe(key);
    for (const [job, name] of [
      [1, 'boss'],
      [4, 'study'],
      [5, 'retired'],
    ] as const) {
      const next = tellFacts(chart, { ...saved, job }, now)!;
      expect(next.job).toBe(name);
      expect(tellKey(next)).not.toBe(key);
    }
    expect(tellKey(tellFacts(chart, { ...saved, love: 0 }, now)!)).not.toBe(key);
    expect(tellKey({ ...base, inner: 4 })).not.toBe(key);
    expect(tellKey(tellFacts(chart, saved, new Date(+now - 1))!)).not.toBe(key);
  });
});
