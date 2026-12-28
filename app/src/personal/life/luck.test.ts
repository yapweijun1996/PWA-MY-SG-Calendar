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
import { wordsFor } from './compose';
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
    const tones = Object.fromEntries(yearsOf(c, 2026, 2035).map((y) => [y.year, y.tone]));
    // 2027 丁未: -0.75 and 己 0.6, 丁 0.3, 乙 0.1 = -0.65, so -0.7.
    expect(judgeYear(c, 2027).score).toBeCloseTo(-0.7);
    expect(tones).toMatchObject({
      2026: 'heavy',
      2027: 'heavy',
      2028: 'mixed',
      2029: 'mixed',
      2031: 'smooth',
    });
    const [, , now, next] = c.decades.map((d) => judgeDecade(c, d));
    expect([now!.tone, now!.backed, next!.tone, next!.backed]).toEqual(['heavy', false, 'mixed', true]);
    expect(judgeYear(c, 2030).work).toBe('move');
    expect(judgeYear(c, 2025).love.kind).toBe('clash');
  });

  test('relationship years use the partner star of each sex', async () => {
    const [man, woman] = [await chart(), await chart({ sex: 'female' })];
    const signs = (c: Chart, y: number) => judgeYear(c, y).love.signs;
    expect(signs(man, 2027)).toEqual(['star', 'arch', 'phoenix']);
    expect(signs(man, 2034)).toEqual(['join']);
    expect(signs(woman, 2028)).toEqual(['star']);
    expect(loveYears(man, 2026, 2037, 3).map((y) => y.year)).toEqual([2027, 2026, 2034]);
    expect(loveSigns(man, { stem: stems.indexOf('己'), branch: branches.indexOf('酉') }).signs).toEqual([
      'blossom',
    ]);
  });

  test('past questions come from adult years, each for another reason', async () => {
    const list = pastYears(await chart(), 2026);
    expect(list.map((y) => [y.year, y.ask])).toContainEqual([2025, 'clash']);
    expect(list.map((y) => y.ask)).toContain('join');
    expect(new Set(list.map((y) => y.ask)).size).toBe(list.length);
    expect(pastYears(await chart({ date: '2009-04-17' }), 2026)).toEqual([]);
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
        strongLove += Number(y.love.score >= 4);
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
    expect([f.now!.tag, f.now!.title]).toEqual(['累', '忙钱又留不住，责任重']);
    expect([f.year.tag, f.year.areas.map((a) => a.verdict)]).toEqual([
      '累',
      ['可以看，别急着跳', '进得多，出得更多', '讯号很强'],
    ]);
    expect(f.turn!.title).toBe('责任变重，但开始有人扶你');
    expect(f.past.map((p) => p.year)).toEqual([2018, 2022, 2025]);
    // The cards say the same years as the first screen.
    const card = answer({ tool: 'topic', topic: 'love', from: 2027 }, c, w);
    for (const y of card.years!) expect(f.asks[1]!.a).toContain(String(y.year));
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
      readings.add([f.now?.title, f.year.title, f.turn?.title, f.run].join('|'));
    }
    process.stderr.write(JSON.stringify({ people, readings: readings.size }) + '\n');
    expect(people).toBeGreaterThan(150);
    expect(readings.size / people).toBeGreaterThan(0.6);
  });
});
