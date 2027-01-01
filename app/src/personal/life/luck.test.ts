// @vitest-environment node
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LifeContext } from './bits';
import { Front } from './Front';
import { describe, expect, test, vi } from 'vitest';
import { stems, branches } from '../../domain/day-cycle';
import { buildChart, type Birth, type Chart } from './facts';
import {
  focusYear,
  judgeDecade,
  judgeYear,
  lifeRun,
  loveSigns,
  loveYears,
  pastYears,
  redPhoenix,
  themeValues,
  yearsOf,
} from './luck';
import { answer } from './cards';
import { readYear } from './reading';
import { adviceNow, cardOf, composeSelf, wordsFor } from './compose';
import { composeFront, directDecade, directFor, directPage, yearOf } from './direct';
import { liChun, solarYear } from './solarYear';
import { built, nodeEngine } from './nodeEngine.fixture';
import { jargon } from './people.fixture';

// Hundreds of charts are read here, which takes longer when the computer is busy.
vi.setConfig({ testTimeout: 180_000 });

/** A reader who has not said anything about work or love. */
const unsaid = { job: null, love: null };
const signal = new AbortController().signal;
const today = new Date(2026, 11, 28);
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
const fake = (patch: Partial<Chart>) =>
  ({
    level: 'weak',
    sure: true,
    help: [4, 0],
    roots: [0],
    side: 30,
    pillars: [],
    ...patch,
  }) as unknown as Chart;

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

test('the main hidden stem speaks for a branch, and never with an effect that the whole branch lacks', () => {
  // 戌 for 甲 is mainly wealth, which has no effect here. The duty inside it is too small to change that.
  const chart = fake({ me: 0, level: 'even', help: [3], shares: [20, 20, 20, 20, 20] });
  const j = judgeDecade(chart, { stem: 2, branch: branches.indexOf('戌') } as Chart['decades'][number]);
  expect([j.stem.sign, j.branch.theme, j.branch.sign]).toEqual(['flat', 2, 'flat']);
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

test.each([
  // Hong Kong Observatory almanacs, UTC+8: 2024-02-04 16:27, 2025-02-03 22:10, 2026-02-04 04:02.
  [Date.UTC(2024, 1, 4, 8, 27), 2024],
  [Date.UTC(2025, 1, 3, 14, 10), 2025],
  [Date.UTC(2026, 1, 3, 20, 2), 2026],
])('Li Chun is found within half an hour', (known, year) => {
  expect(Math.abs(liChun(year).getTime() - known)).toBeLessThan(30 * 60000);
  expect(solarYear(new Date(known + 3600000))).toBe(year);
  expect(solarYear(new Date(known - 3600000))).toBe(year - 1);
});

describe.skipIf(!built)('years and periods from the real engine', () => {
  const chart = async (patch: Partial<Birth> = {}) => buildChart(person(patch), await nodeEngine(), signal);

  test('the example, worked by hand', async () => {
    const c = await chart();
    // 28 + 8 + 8 for 亥 = 44. Even at single month weight, 27/70 × 100 + 8 stays below 47.
    expect([c.level, c.sure, c.shares]).toEqual(['weak', true, [28, 25, 4, 36, 8]]);
    expect(themeValues(c)).toEqual([0.5, 0, -1, -1, 1]);
    // 2027 丁未: 丁 -1, 未 = -0.6 - 0.3 + 0 = -0.9, so -0.95. The 丁未 period is -0.94. Seven parts to three.
    const y = judgeYear(c, 2027);
    expect(y.score).toBeCloseTo(-0.95 * 0.7 - 0.94 * 0.3);
    expect(y.twice).toBe(true);
    const tones = Object.fromEntries(yearsOf(c, 2026, 2036).map((x) => [x.year, x.tone]));
    expect(tones).toMatchObject({ 2027: 'heavy', 2028: 'mixed', 2031: 'smooth', 2036: 'heavy' });
    const [, , now, next] = c.decades.map((d) => judgeDecade(c, d));
    expect([now!.tone, next!.tone]).toEqual(['heavy', 'mixed']);
    // 2028 戊申 is also the pair of the period that starts in it.
    const turn = judgeYear(c, 2028);
    expect([turn.twice, turn.begins, turn.starts?.start.getUTCMonth()]).toEqual([false, true, 3]);
    // Two of twelve months in the old period: 戊 -1 and 申 0.65 give -0.175 alone, -0.94 and -0.01 for the periods.
    expect(turn.halves).toEqual(['heavy', 'mixed']);
    expect(turn.score).toBeCloseTo((-0.4045 * 2 + -0.1255 * 10) / 12, 2);
    // 子 completes 申子辰 (water, peers); 卯 completes 亥卯未 (wood, output).
    expect([2032, 2035, 2029].map((y) => judgeYear(c, y).completes)).toEqual([[0], [1], []]);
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
    // 2029 己酉 repeats the period that ends, not 戊申 that starts, and the key years agree.
    expect([judgeYear(c, 2029).twice, judgeYear(c, 2029).begins]).toEqual([true, false]);
    expect([readYear(c, 2029).lead?.kind, readYear(c, 2030).lead?.kind === 'decade']).toEqual([
      'decade',
      false,
    ]);
    // The running 己酉 clashes with the partner branch 卯, so 2027 joins it under strain and is not recommended.
    expect(judgeYear(c, 2027).love.kind).toBe('strain');
    expect(loveYears(c, 2027, 2036).settle).not.toContain(2027);
    // 2029 clashes with the partner pillar, so no page recommends it for love.
    expect(judgeYear(c, 2029).love.kind).toBe('clash');
    expect(loveYears(c, 2027, 2036).all).not.toContain(2029);
  });

  test.each([null, 0])('the love card includes mixed and difficult years for reader %s', async (love) => {
    const c = await chart({ sex: 'female', date: '1978-02-10', minute: 247 });
    const w = wordsFor('zh-Hans');
    const who = { job: null, love };
    const f = composeFront(c, w, directPage(w, c, today)!, today, 2027, who);
    const ask = f.asks.find((a) => a.id === 'love')!;
    const card = answer({ tool: 'topic', topic: 'love', from: 2027 }, c, w, today, who);
    const years = card.years!.map((y) => y.year);
    expect(years).toEqual([...loveYears(c, 2027, 2036).all, 2027, 2029].sort((a, b) => a - b));
    // The first screen leaves the advice about the first year to the year below it.
    expect(card.title + card.say).toContain(ask.a + '。' + ask.text);
    expect(card.why).toBe(ask.why);
    for (const y of card.years!) expect(y.tag).toBe(f.ten[3]!.years.find((x) => x.year === y.year)!.tag);
    expect(card.years!.find((y) => y.year === 2027)!.title).toContain('难定下来');
    expect(card.years!.find((y) => y.year === 2029)!.title).toContain('别开始');
    expect(ask.a + ask.text).not.toMatch(/吵|闹翻|分手/);
  });

  test('relationship years use the partner star of each sex, and keep meeting apart from settling', async () => {
    const [man, woman] = [await chart(), await chart({ sex: 'female' })];
    const signs = (c: Chart, y: number) => judgeYear(c, y).love.signs;
    expect(signs(man, 2027)).toEqual(['star', 'phoenix']);
    expect(signs(man, 2035)).toEqual(['trio']);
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
        for (const [{ side, sign }, subject] of [
          [y.work, 3],
          [y.money, 2],
        ] as const) {
          if (sign !== 'flat') expect(side.value > 0).toBe(sign === 'good');
          // The year title names the same subject, so the area never denies it.
          for (const x of [y.stem, y.branch])
            if (x.theme === subject && x.sign !== 'flat' && sign !== 'flat') expect(sign).toBe(x.sign);
        }
        strongLove += Number(y.love.kind === 'both' || y.love.kind === 'meet');
      }
    }
    const all = people * 20;
    process.stderr.write(JSON.stringify({ people, against, strongLove: strongLove / all, tones }) + '\n');
    expect(against).toBe(0);
    for (const n of Object.values(tones)) expect(n / all).toBeGreaterThan(0.15);
    expect(strongLove / all).toBeLessThan(0.2);
  });

  test('the first screen of the example starts with the focus year’s job question', async () => {
    const c = await chart();
    const w = wordsFor('zh-Hans');
    const now = new Date(2026, 11, 29);
    const f = composeFront(c, w, directFor(w, c, 2027)!, now, 2027, unsaid);
    expect([f.now!.tag, f.now!.title]).toEqual(['累', '漏财，被事情追着跑']);
    expect(f.year.tag).toBe('累');
    expect(f.year.areas.map((a) => a.verdict)).toEqual([
      '吃力，还不讨好',
      '看得到，拿不到',
      '单身：桃花很旺；有伴：人缘旺，界线要清楚',
    ]);
    expect(f.turn!.title).toBe('担子加重，但贵人到');
    expect(f.past.map((p) => p.year)).toEqual([2018, 2022, 2025]);
    // The job answer gives reasons about work only.
    const asked = (id: string) => f.asks.find((a) => a.id === id)!;
    expect(f.asks.map((a) => a.id)).toEqual(['job', 'rich', 'love', 'boss', 'mate', 'people']);
    expect(asked('job').why).not.toMatch(/感情|红鸾|配偶/);
    expect(asked('job').a).toBe('别急着动，动了更累。');
    expect(asked('rich').a).toBe('这十年有2年能多赚一笔');
    expect(asked('rich').text).toMatch(/^平时难有外快，靠本事吃饭。/);
    expect(f.life!.title).toBe('大器晚成');
    // A question about a relationship gives the link with the partner pillar as its reason.
    expect(f.past[1]!.why).toContain('所以你们谈得拢');
    expect(f.past[1]!.why).not.toMatch(/会有变动/);
    // Each view of the ten years follows its own verdicts.
    const signs = (view: number) => Object.fromEntries(f.ten[view]!.years.map((y) => [y.year, y.sign]));
    for (const y of yearsOf(c, 2027, 2036)) {
      expect(signs(1)[y.year]).toBe(y.work.sign);
      expect(signs(2)[y.year]).toBe(y.money.sign);
    }
    // The year card does not repeat the period card above it, and leaves settling down to the settling years.
    expect(f.year.title).toBe('又一次漏财的一年');
    expect(f.year.areas[2]!.text).not.toMatch(/婚/);
    // No two years of the ten say the same.
    const years = yearsOf(c, 2027, 2036).map((y) => cardOf(c, y.year, w, today, unsaid));
    expect(new Set(years.map((y) => y.title)).size).toBe(10);
    // The cards say the same years as the first screen.
    const card = answer({ tool: 'topic', topic: 'love', from: 2027 }, c, w, today, unsaid);
    expect(card.title + card.say).toContain(asked('love').a + '。' + asked('love').text);
    expect(card.years!.map((y) => y.year)).toEqual([2027, 2034, 2035]);
    const work = answer({ tool: 'topic', topic: 'work', from: 2027 }, c, w, today, unsaid);
    expect(work.title).toContain(f.ten[1]!.text);
  });

  test('equal years share the first place', async () => {
    const c = await chart();
    const w = wordsFor('zh-Hans');
    const ranked = answer({ tool: 'years', years: [2032, 2035] }, c, w, today, unsaid);
    expect([ranked.top, ranked.title]).toEqual([2032, '2032年最顺，2035年普通']);
    const even = answer({ tool: 'years', years: [2029, 2035] }, c, w, today, unsaid);
    expect([even.top, even.title]).toEqual([null, '2029年和2035年差不多，没有哪一年特别突出']);
    expect(answer({ tool: 'years', years: [2027, 2031] }, c, w, today, unsaid).top).toBe(2031);
  });

  test('a year good for work gets the opposite job answer', async () => {
    const c = await chart();
    const w = wordsFor('zh-Hans');
    expect(judgeYear(c, 2031).work.sign).toBe('good');
    const f = composeFront(c, w, directFor(w, c, 2031)!, new Date(2031, 5, 1), 2031, unsaid);
    expect(f.asks.find((a) => a.id === 'job')!.a).toBe('该动，而且要主动。');
  });

  test('a period that clashes with the partner pillar for part of a year also spoils that year', async () => {
    const c = await chart({ sex: 'female', date: '1993-07-23', minute: null });
    expect(judgeYear(c, 2028).halves).not.toBeNull();
    expect(loveYears(c, 2027, 2036).settle).not.toContain(2028);
    // The last period still counts in the year in which it ends.
    const old = await chart({ date: '1926-03-07' });
    expect(judgeYear(old, 2035).decade).toBe(old.decades.at(-1));
  });

  test('two main roots move the best period into middle age', async () => {
    const c = await chart({ date: '2005-04-05' });
    expect(lifeRun(c)).toMatchObject({ shape: 'middle', best: { age: 40 } });
  });

  test.each([
    ['2005-04-06', 30],
    ['2005-04-01', 18],
    ['2004-04-26', 13],
    ['2003-04-11', 12],
  ] as const)('an early best period leaves a young reader looking ahead: %s', async (date, age) => {
    const c = await chart({ date });
    const w = wordsFor('zh-Hans');
    const d = directPage(w, c, today)!;
    expect(lifeRun(c)).toMatchObject({ shape: 'early', best: { age } });
    const life = composeFront(c, w, d, today, 2027, unsaid).life!;
    expect(life.title + life.text).not.toMatch(/来得早|来得比多数人早|已经走过了/);
    const best = lifeRun(c)!.best;
    expect(life.text).toContain(
      `最旺的十年，是${best.start.getUTCFullYear()}年${best.start.getUTCMonth() + 1}月（${age}岁）到${best.end.getUTCFullYear()}年${best.end.getUTCMonth() + 1}月（${age + 10}岁）`,
    );
    expect(life.text).toContain('往后');
    const later = new Date(2046, 11, 28);
    expect(composeFront(c, w, d, later, 2047, unsaid).life!.title).toBe(d.life.title.early);
  });

  test('the folded next period shows its full date range above the title', async () => {
    const c = await chart();
    const w = wordsFor('zh-Hans');
    const d = directPage(w, c, today)!;
    const saved = { ...unsaid, person: person(), look: null, fit: {}, cards: [], partners: [] };
    const value = { w, chart: c, now: today, saved, glow: '', update: vi.fn(), show: vi.fn() };
    const front = createElement(Front, {
      deeper: vi.fn(),
      d,
      focus: 2027,
      year: 2027,
      setYear: vi.fn(),
      months: vi.fn(),
    });
    const html = renderToStaticMarkup(createElement(LifeContext, { value }, front));
    expect(html).toContain('<small>下一个十年，2028年4月到2038年4月</small><b>担子加重，但贵人到</b>');
  });

  test('a life of heavy periods is not called calm, and a rootless chart says that schools differ', async () => {
    const w = wordsFor('zh-Hans');
    const now = new Date(2026, 11, 29);
    const front = (c: Chart) => composeFront(c, w, directFor(w, c, 2027)!, now, 2027, unsaid);
    const hard = front(await chart({ date: '1963-10-16', minute: 765 }));
    expect(hard.life!.title).not.toBe('一路平稳');
    // A period marked as mixed is not called the hardest of a life on the same screen.
    const mild = front(await chart({ sex: 'female', date: '1987-06-30', minute: null }));
    expect(mild.turn!.tag).toBe('平');
    expect(mild.life!.text).not.toMatch(/最难熬/);
    // A synthetic chart with only heavy periods, and one with only smooth ones.
    const c = await chart();
    const run = (score: 'heavy' | 'smooth') =>
      lifeRun({ ...c, decades: c.decades.filter((x) => judgeDecade(c, x).tone === score) })?.shape;
    expect([run('heavy'), run('smooth')]).toEqual(['hard', 'easy']);
    // The best period of this chart starts at 68, and the heavy one before it is not called the best.
    const lateBest = await chart({ date: '1982-07-12', minute: 1033 });
    expect(lifeRun(lateBest)!.best.age).toBe(68);
    // One period, one wording on the first and on the second page.
    const near = await chart({ sex: 'female', date: '1963-01-01', minute: null });
    const next = front(near).turn!;
    expect(directDecade(w, near, next.decade, now)).not.toBeNull();
    const follow = front(await chart({ date: '1969-09-19', minute: 1115 }));
    // The years use the usual rule, so the answer does too.
    expect(follow.asks[0]!.a).toBe('这十年有5年能多赚一笔');
    expect(follow.asks[0]!.text).toMatch(/^论本事，赚得到大钱，守不住。/);
    const burden = front(await chart({ sex: 'female', date: '1997-03-07', minute: 754 }));
    expect(burden.asks.at(-1)!.text).toMatch(/要防的是熟人/);
    // Nobody to watch when nothing burdens the chart.
    const light = front(await chart({ sex: 'female', date: '1998-12-16', minute: 754 }));
    expect(light.asks.at(-1)!.text).not.toMatch(/要防/);
  });

  test('pages and tools agree on the period, the wedding years and the shape of a life', async () => {
    const w = wordsFor('zh-Hans');
    // Eighteen during the period that ends that year: both pages use the direct words.
    const young = await chart({ date: '2008-01-03' });
    const day = new Date(2026, 7, 29);
    const running = young.decades.find((x) => x.start <= day && day < x.end)!;
    expect(directDecade(w, young, running, day)).not.toBeNull();
    // Nobody is told to settle before 20.
    const teen = await chart({ date: '2008-07-17', minute: null });
    const { settle } = loveYears(teen, 2027, 2036);
    expect(settle.every((y) => y >= 2028)).toBe(true);
    const love = composeSelf(teen, w, new Date(2026, 11, 29), unsaid).all.find((x) => x.id === 'me-love')!;
    expect(love.text.join('')).toContain(w.list(settle.map((y) => w.yearName(y))));
    expect(lifeRun(await chart({ date: '1963-01-17', minute: null }))!.shape).toBe('late');
    // A late peak with a hard period after it does not promise "better and better".
    expect(lifeRun(await chart({ date: '1963-01-21', minute: null }))!.shape).toBe('peak');
    const c = await chart({ sex: 'female', date: '1975-07-10', minute: 1254 });
    const card = answer({ tool: 'years', years: [2032, 2035] }, c, w, today, unsaid);
    expect(card.title).toBe('2032年最顺，2035年最累');
    expect(card).toMatchObject({ top: 2032 });
    // The compare card names the better year although both have the same verdict.
    const mixed = answer({ tool: 'years', years: [2029, 2030] }, await chart(), w, today, unsaid);
    expect(mixed.title).toMatch(/2030年好一点，2029年差一点/);
    expect(mixed).toMatchObject({ top: 2030 });
  });

  test('ten years without romance do not repeat one text', async () => {
    const w = wordsFor('zh-Hans');
    const c = await chart();
    const d = directFor(w, c, 2027)!;
    const quiet = Array.from({ length: 10 }, (_, i) => 2027 + i)
      .filter((y) => judgeYear(c, y).love.kind === 'quiet')
      .map((y) => yearOf(c, y, w, d, unsaid).areas[2]!.text);
    expect(quiet.length).toBeGreaterThan(2);
    expect(new Set(quiet).size).toBe(quiet.length);
  });

  test('a middling year is not called the best one', async () => {
    const card = answer(
      { tool: 'years', years: [2027, 2034, 2035] },
      await chart(),
      wordsFor('zh-Hans'),
      today,
      unsaid,
    );
    expect(card.title).toBe('2035年好走一点，2027年最累');
  });

  test('two years are never both the best and the hardest', async () => {
    const c = await chart({ sex: 'female', date: '1982-01-25', minute: 144 });
    for (let a = 2027; a < 2040; a++) {
      const { title } = answer({ tool: 'years', years: [a, a + 7] }, c, wordsFor('zh-Hans'), today, unsaid);
      const [best, hard] = title.split(/(?:最顺|好走一点)，/);
      if (hard) expect(hard).not.toContain(best);
    }
  });

  test('a three-branch group that the chart already has gives nothing new', async () => {
    const c = await chart({ sex: 'female', date: '1970-01-25', minute: null });
    expect(c.pillars.map((p) => branches[p.branch]).join('')).toBe('酉丑巳');
    expect(judgeYear(c, 2029).completes).toEqual([]);
  });

  test('money and work weigh every hidden stem, not only the main one', async () => {
    // 辰 in 2036 helps this chart by its main stem only; the whole branch does not.
    const c = await chart({ date: '1995-08-28', minute: 791 });
    const y = judgeYear(c, 2036);
    expect([y.branch.sign, y.money.sign]).toEqual(['flat', 'flat']);
  });

  test('the page speaks to an adult by age today, not by the year it talks about', async () => {
    const w = wordsFor('zh-Hans');
    const now = new Date(2026, 11, 29);
    expect(directPage(w, await chart({ date: '2009-12-31', minute: 720 }), now)).toBeNull();
    expect(directPage(w, await chart(), now)).not.toBeNull();
  });

  test('an even chart keeps some help from its helpful element, and still names a best year', async () => {
    const c = await chart({ date: '1993-06-18', minute: 1081 });
    const w = wordsFor('zh-Hans');
    expect(themeValues(c)[c.help[0]!]).toBeGreaterThan(0);
    const { text } = composeFront(c, w, directFor(w, c, 2027)!, new Date(2026, 11, 29), 2027, unsaid).ten[0]!;
    expect(text).toMatch(/顺的是|硬要挑/);
  });

  test('pages and tools agree about one period and all ten years across retirement', async () => {
    const w = wordsFor('zh-Hans');
    const now = new Date(2026, 11, 29);
    const young = await chart({ date: '2002-05-21', minute: null });
    const front = composeFront(young, w, directFor(w, young, 2027)!, now, 2027, unsaid);
    const deep = composeSelf(young, w, now, unsaid).time!.turns.find((t) => t.now)!;
    // One verdict on both pages. The deep page then says what it means for this person, and does not repeat.
    expect(deep.title).toBe(front.now!.title);
    expect(deep.text).not.toBe(front.now!.text);
    expect(adviceNow(young, w, now, null, null).lead).toBe(front.now!.text);
    const older = await chart({ sex: 'female', date: '1963-08-12', minute: 97 });
    const ten = composeFront(older, w, directFor(w, older, 2027)!, now, 2027, unsaid).ten[0]!.years;
    expect(ten.at(-1)!.year).toBe(2036);
    for (const y of ten) expect(cardOf(older, y.year, w, today, unsaid).tag).toBe(y.tag);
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
      const f = composeFront(c, w, d, now, 2027, unsaid);
      const text = JSON.stringify(f);
      // The years for love are named in three places, and each speaks about the same ten years.
      const last = f.ten[3]!.years.at(-1)!.year;
      const love = composeSelf(c, w, now, unsaid).all.find((x) => x.id === 'me-love');
      const relationship = f.asks.find((x) => x.id === 'love')!;
      const named = relationship.a + relationship.text + (love ? love.text.join('') : '');
      for (const [y] of named.matchAll(/20\d\d/g)) expect(Number(y)).toBeLessThanOrEqual(last);
      // A reason is for everybody: it is never empty, and it has no terms of the trade.
      const reasons = [f, composeSelf(c, w, now, unsaid), adviceNow(c, w, now, 0, 0)].map((x) =>
        JSON.stringify(x),
      );
      expect(reasons.join('')).not.toMatch(/[⟦⟧]|看这里|"why":""/);
      for (const [, plain] of reasons.join('').matchAll(/"why":"(.*?)"/g)) expect(plain).not.toMatch(jargon);
      expect(text).not.toMatch(/undefined|NaN|\[object|。。|，。|，，|：。/);
      // Everyday words for a fault or a stubborn person are neither illness nor death.
      expect(text.replace(/毛病|死板|丑死了|讲得太死/g, '')).not.toMatch(
        /病|寿|死|血光|手术|一定会|必须|必定/,
      );
      readings.add([f.now?.title, f.year.title, f.turn?.title, f.ten[0]!.text].join('|'));
    }
    process.stderr.write(JSON.stringify({ people, readings: readings.size }) + '\n');
    expect(people).toBeGreaterThan(150);
    expect(readings.size / people).toBeGreaterThan(0.6);
  });
});
