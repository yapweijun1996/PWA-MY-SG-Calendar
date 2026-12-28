// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { stems, branches } from '../../domain/day-cycle';
import { buildChart, type Birth, type Chart } from './facts';
import {
  focusYear,
  judgeDecade,
  judgeYear,
  loveSigns,
  loveYears,
  pastYears,
  redPhoenix,
  themeValues,
  yearsOf,
} from './luck';
import { answer } from './cards';
import { adviceNow, cardOf, composeSelf, wordsFor } from './compose';
import { composeFront, directFor } from './direct';
import { built, nodeEngine } from './nodeEngine.fixture';

const signal = new AbortController().signal;
const person = (patch: Partial<Birth> = {}): Birth => ({
  name: '',
  sex: 'male',
  city: 'MY-14',
  date: '1992-04-17',
  minute: 870,
  solar: true,
  policy: 1,
  ...patch,
});
const fake = (patch: Partial<Chart>) => ({ level: 'weak', sure: true, help: [4, 0], ...patch }) as Chart;

describe('what helps a chart', () => {
  // Classic cases: 官杀重用印, 财重用比劫, 食伤重用印, and a strong chart full of peers.
  test.each([
    ['heavy duty wants resources', { shares: [15, 10, 20, 40, 15] }, 4, [2, 3]],
    ['heavy wealth wants peers', { shares: [15, 10, 45, 15, 15] }, 0, [1, 2]],
    ['heavy output wants resources', { shares: [15, 45, 10, 15, 15] }, 4, [1]],
    [
      'too many peers want output or duty',
      { level: 'strong' as const, help: [1, 2], shares: [50, 12, 12, 12, 14] },
      1,
      [0, 4],
    ],
  ])('%s', (_, patch, best, bad) => {
    const values = themeValues(fake(patch));
    expect(values[best]).toBe(1);
    expect(values.flatMap((v, t) => (v === -1 ? [t] : []))).toEqual(bad);
    values.forEach((v) => expect(Math.abs(v)).toBeLessThanOrEqual(1));
  });
});

test('a branch speaks through the hidden stem that decides it', () => {
  // 戌 for 甲 holds wealth, which has no effect here, and duty, which helps. The words must not credit wealth.
  const chart = fake({ me: 0, level: 'even', help: [3], shares: [20, 20, 20, 20, 20] });
  const j = judgeDecade(chart, { stem: 2, branch: branches.indexOf('戌') } as Chart['decades'][number]);
  expect([j.stem.sign, j.branch.theme, j.branch.sign]).toEqual(['flat', 3, 'good']);
});

test('red phoenix follows the birth year branch', () => {
  // 子 to 亥 give 卯寅丑子亥戌酉申未午巳辰.
  expect(Array.from(branches, (_, b) => branches[redPhoenix(b)]).join('')).toBe('卯寅丑子亥戌酉申未午巳辰');
});
test.each([
  [new Date(2026, 11, 29), 2027],
  [new Date(2027, 0, 20), 2027],
  [new Date(2027, 1, 10), 2027],
  [new Date(2027, 9, 1), 2027],
  [new Date(2027, 10, 20), 2028],
])('on %o the page starts with %i', (now, year) => expect(focusYear(now)).toBe(year));

describe.skipIf(!built)('years and periods from the real engine', () => {
  const chart = async (patch: Partial<Birth> = {}) => buildChart(person(patch), await nodeEngine(), signal);

  test('the example, worked by hand', async () => {
    const c = await chart();
    // Near the line between weak and even, so strength has half a vote. Duty weighs 36 percent.
    expect([c.level, c.sure, c.shares]).toEqual(['weak', false, [28, 25, 4, 36, 8]]);
    expect(themeValues(c)).toEqual([0.25, 0.25, -0.75, -0.75, 0.75]);
    // 2027 丁未: 丁 -0.75, 未 = 己 0.6, 丁 0.3, 乙 0.1 = -0.65, so -0.7. The 丁未 period is -0.69. Seven parts to three.
    const y = judgeYear(c, 2027);
    expect(y.score).toBeCloseTo(-0.7 * 0.7 - 0.69 * 0.3);
    expect(y.twice).toBe(true);
    const tones = Object.fromEntries(yearsOf(c, 2026, 2036).map((x) => [x.year, x.tone]));
    expect(tones).toMatchObject({ 2027: 'heavy', 2028: 'mixed', 2031: 'smooth', 2036: 'heavy' });
    const [, , now, next] = c.decades.map((d) => judgeDecade(c, d));
    expect([now!.tone, next!.tone]).toEqual(['heavy', 'mixed']);
    // 2028 戊申 is also the pair of the period that starts in it.
    expect([judgeYear(c, 2028).twice, judgeYear(c, 2028).starts?.start.getUTCMonth()]).toEqual([true, 3]);
    // 子 completes 申子辰 (water, peers); 卯 completes 亥卯未 (wood, output).
    expect([judgeYear(c, 2032).trine, judgeYear(c, 2035).trine, judgeYear(c, 2029).trine]).toEqual([
      0,
      1,
      null,
    ]);
    expect(judgeYear(c, 2030).work.moves).toBe(true);
    expect(judgeYear(c, 2025).love.kind).toBe('clash');
  });

  test('the running period changes the verdict of a year', async () => {
    // Same birth moment, so the same pillars, but the periods run the other way.
    const [man, woman] = [await chart(), await chart({ sex: 'female' })];
    expect(judgeYear(woman, 2027).score).toBeGreaterThan(judgeYear(man, 2027).score + 0.1);
  });

  test('a chart whose helpful element is also its heaviest still has smooth years', async () => {
    const c = await chart({ sex: 'female', date: '1999-02-12', minute: 516 });
    expect([c.level, Math.max(...c.shares)]).toEqual(['weak', c.shares[0]]);
    expect(yearsOf(c, 2027, 2036).some((y) => y.tone === 'smooth')).toBe(true);
  });

  test('a January change of period belongs to the solar year before', async () => {
    const c = await chart({ sex: 'female', date: '1978-02-10', minute: 247 });
    const d = c.decades.find((x) => x.start.getUTCFullYear() === 2030)!;
    expect(d.start.getUTCMonth()).toBe(0);
    expect([judgeYear(c, 2029).starts, judgeYear(c, 2030).starts]).toEqual([d, null]);
    // 2029 clashes with the partner pillar, so no page recommends it for love.
    expect(judgeYear(c, 2029).love.kind).toBe('clash');
    expect(loveYears(c, 2027, 2036).all).not.toContain(2029);
  });

  test('relationship years use the partner star of each sex, and keep meeting apart from settling', async () => {
    const [man, woman] = [await chart(), await chart({ sex: 'female' })];
    const signs = (c: Chart, y: number) => judgeYear(c, y).love.signs;
    expect(signs(man, 2027)).toEqual(['star', 'phoenix']);
    expect(signs(man, 2034)).toEqual(['join']);
    // 戊 is the officer of 癸 and also combines with it.
    expect(signs(woman, 2028)).toEqual(['bond']);
    expect(loveYears(man, 2027, 2036)).toEqual({
      meet: [2027],
      settle: [2034, 2035],
      all: [2027, 2034, 2035],
    });
    expect(loveSigns(man, { stem: stems.indexOf('己'), branch: branches.indexOf('酉') }).signs).toEqual([
      'blossom',
    ]);
  });

  test('past questions come from finished adult years, each for another reason', async () => {
    const list = pastYears(await chart(), new Date(2026, 11, 29));
    expect(list.map((y) => [y.year, y.ask])).toContainEqual([2025, 'clash']);
    expect(list.map((y) => y.ask)).toContain('join');
    expect(new Set(list.map((y) => y.ask)).size).toBe(list.length);
    expect(pastYears(await chart({ date: '2009-04-17' }), new Date(2026, 11, 29))).toEqual([]);
    // Before Li Chun the solar year 2026 still runs.
    for (const day of [3, 20])
      for (const y of pastYears(await chart({ date: '1967-12-28' }), new Date(2027, 0, day)))
        expect(y.year).toBeLessThan(2026);
  });

  test('many people get a spread of verdicts, and none contradicts the helpful elements', async () => {
    const engine = await nodeEngine();
    const tones = { smooth: 0, mixed: 0, heavy: 0 };
    let strongLove = 0;
    let people = 0;
    let against = 0;
    for (let i = 0; i < 600; i++) {
      const two = (n: number) => String(n).padStart(2, '0');
      const date = `${1955 + ((i * 7) % 50)}-${two(1 + ((i * 5) % 12))}-${two(1 + ((i * 11) % 28))}`;
      const c = await buildChart(
        person({ date, sex: i % 2 ? 'male' : 'female', minute: i % 6 ? (i * 97) % 1440 : null }),
        engine,
        signal,
      ).catch(() => null);
      if (!c) continue;
      people++;
      if (themeValues(c)[c.help[0]!]! < 0) against++;
      for (const y of yearsOf(c, 2020, 2039)) {
        tones[y.tone]++;
        // The words name one god, so it pulls the way the verdict goes.
        for (const { side, sign } of [y.work, y.money])
          if (sign !== 'flat') expect(side.value > 0).toBe(sign === 'good');
        strongLove += Number(y.love.kind === 'both' || y.love.kind === 'meet');
      }
    }
    const all = people * 20;
    process.stderr.write(JSON.stringify({ people, against, strongLove: strongLove / all, tones }) + '\n');
    expect(against).toBe(0);
    for (const n of Object.values(tones)) expect(n / all).toBeGreaterThan(0.15);
    expect(strongLove / all).toBeLessThan(0.2);
  });

  test('the first screen of the example leads with now, not with a far year', async () => {
    const c = await chart();
    const w = wordsFor('zh-Hans');
    const now = new Date(2026, 11, 29);
    const f = composeFront(c, w, directFor(w, c, 2027)!, now, 2027);
    expect([f.now!.tag, f.now!.title]).toEqual(['累', '开销多，压力大']);
    expect(f.year.tag).toBe('累');
    expect(f.year.areas.map((a) => a.verdict)).toEqual(['可以看，别急着跳', '看得到，拿不稳', '容易遇到人']);
    expect(f.turn!.title).toBe('责任重，但有人扶');
    expect(f.past.map((p) => p.year)).toEqual([2018, 2022, 2025]);
    // The job answer gives reasons about work only.
    expect(f.asks[0]!.why).not.toMatch(/感情|红鸾|配偶/);
    // The year card does not repeat the period card above it, and leaves settling down to the settling years.
    expect(f.year.title).toBe('最怕大笔开销的一年');
    expect(f.year.areas[2]!.text).not.toMatch(/婚/);
    // No two years of the ten say the same.
    const years = yearsOf(c, 2027, 2036).map((y) => cardOf(c, y.year, w));
    expect(new Set(years.map((y) => y.title)).size).toBe(10);
    // The cards say the same years as the first screen.
    const card = answer({ tool: 'topic', topic: 'love', from: 2027 }, c, w);
    expect([card.title, card.years!.map((y) => y.year)]).toEqual([f.asks[1]!.a, [2027, 2034, 2035]]);
    const work = answer({ tool: 'topic', topic: 'work', from: 2027 }, c, w);
    expect(work.title).toContain(f.ten[1]!.text);
  });

  test('equal years share the first place', async () => {
    const c = await chart();
    const w = wordsFor('zh-Hans');
    const even = answer({ tool: 'years', years: [2032, 2035] }, c, w);
    expect([even.top, even.title]).toEqual([null, '2032年和2035年差不多，没有哪一年特别突出']);
    expect(answer({ tool: 'years', years: [2027, 2031] }, c, w).top).toBe(2031);
  });

  test('pages and tools agree about one period and about the last years of this wording', async () => {
    const w = wordsFor('zh-Hans');
    const now = new Date(2026, 11, 29);
    const young = await chart({ date: '2002-05-21', minute: null });
    const front = composeFront(young, w, directFor(w, young, 2027)!, now, 2027);
    const deep = composeSelf(young, w, now).time!.turns.find((t) => t.now)!;
    expect([deep.title, deep.text]).toEqual([front.now!.title, front.now!.text]);
    expect(adviceNow(young, w, now, null, null).lead).toBe(front.now!.text);
    const older = await chart({ sex: 'female', date: '1963-08-12', minute: 97 });
    const ten = composeFront(older, w, directFor(w, older, 2027)!, now, 2027).ten[0]!.years;
    expect(ten.at(-1)!.year).toBe(2027);
    for (const y of ten) expect(cardOf(older, y.year, w).tag).toBe(y.tag);
  });

  test('many people: whole sentences, different readings, and nothing about illness, death or orders', async () => {
    const engine = await nodeEngine();
    const w = wordsFor('zh-Hans');
    const now = new Date(2026, 11, 29);
    const readings = new Set<string>();
    let people = 0;
    for (let i = 0; i < 240; i++) {
      const two = (n: number) => String(n).padStart(2, '0');
      const date = `${1963 + ((i * 7) % 45)}-${two(1 + ((i * 5) % 12))}-${two(1 + ((i * 11) % 28))}`;
      const c = await buildChart(
        person({ date, sex: i % 2 ? 'male' : 'female', minute: i % 6 ? (i * 97) % 1440 : null }),
        engine,
        signal,
      ).catch(() => null);
      const d = c && directFor(w, c, 2027);
      if (!c || !d) continue;
      people++;
      const f = composeFront(c, w, d, now, 2027);
      const text = JSON.stringify(f);
      expect(text).not.toMatch(/undefined|NaN|\[object|。。|，。|，，|：。/);
      expect(text).not.toMatch(/病|寿|死|血光|手术|一定会|必须|必定/);
      readings.add([f.now?.title, f.year.title, f.turn?.title, f.ten[0]!.text].join('|'));
    }
    process.stderr.write(JSON.stringify({ people, readings: readings.size }) + '\n');
    expect(people).toBeGreaterThan(150);
    expect(readings.size / people).toBeGreaterThan(0.6);
  });
});
