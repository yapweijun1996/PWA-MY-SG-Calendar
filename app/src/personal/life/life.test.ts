// @vitest-environment node
import { forSituation } from './situation.zh';
import { describe, expect, test, vi } from 'vitest';
import { capitals } from '../../domain/capitals';
import { natalEvidence } from '../baziStrengthRules';
import { aiBrief } from './brief';
import { isBirth } from './birth';
import { allowed, answer, isQuestion, suggestions } from './cards';
import {
  adviceNow,
  ageIn,
  cardOf,
  composePair,
  composeSelf,
  decadeCard,
  sayPart,
  wordsFor,
  type Words,
} from './compose';
import { personOf, pupilPage } from './circle';
import { composeFront, directPage } from './direct';
import { readSelf } from './reading';
import { birthData, buildChart, solarChart, type Birth, type Chart } from './facts';
import { built, nodeEngine } from './nodeEngine.fixture';
import { callTool, tools, ToolError } from './tools';

// Hundreds of charts are read here, which takes longer when the computer is busy.
vi.setConfig({ testTimeout: 180_000 });

/** A reader who has not said anything about work or love. */
const unsaid = { job: null, love: null };
const now = new Date(2026, 11, 28);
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
const agentBirth = { date: '1992-04-17', time: '14:30', sex: 'male', place: 'MY-14' };
const locales = ['zh-Hans', 'en', 'ms'];

describe.skipIf(!built)('readings from the real engine', () => {
  const chart = async (b: Birth): Promise<Chart> => buildChart(b, await nodeEngine(), signal);
  const signs = (c: Chart) => c.pillars.map((p) => wordsFor('zh-Hans').pair(p.stem, p.branch)).join(' ');

  // Checked against lunar-javascript 1.7.7 on 2026-12-28, with 3,996 random births: no pillar or decade differed.
  test.each([
    [{}, '壬申 甲辰 癸亥 己未'],
    [{ date: '1955-10-20', minute: 570, city: 'SG', solar: false }, '乙未 丙戌 甲寅 己巳'],
  ])('names the pillars of %o', async (patch, expected) => {
    expect(signs(await chart(person(patch)))).toBe(expected);
  });

  test('counts the decades forward or back by sex and year', async () => {
    const [man, woman] = [await chart(person()), await chart(person({ sex: 'female' }))];
    const first = (c: Chart) => wordsFor('zh-Hans').pair(c.decades[0]!.stem, c.decades[0]!.branch);
    expect([first(man), first(woman)]).toEqual(['乙巳', '癸卯']);
    expect(man.decades).toHaveLength(10);
  });

  test('a solar time beside a change of hour keeps the calculated side and says so', async () => {
    const engine = await nodeEngine();
    let edges = 0;
    for (let minute = 0; minute < 1440; minute++) {
      const birth = person({ minute });
      const c = await buildChart(birth, engine, signal);
      // The full chart page draws this result, so both pages name the same pillars.
      const full = await solarChart(birthData(birth), birth.policy, engine, signal);
      expect(full.solarEdge).toBe(c.solarEdge);
      expect(full.result.pillars.map((p) => ('branch' in p ? p.branch : null))).toEqual(
        c.pillars.map((p) => p.branch),
      );
      expect(c.pillars).toHaveLength(4);
      expect(c.pillars[3]!.branch).toBe(Math.floor((c.solar!.minute + 60) / 120) % 12);
      edges += Number(c.solarEdge);
    }
    expect(edges).toBeGreaterThan(30);
    expect(edges).toBeLessThan(80);
  });

  test('an unknown time gives three pillars and labelled decades', async () => {
    const c = await chart(person({ minute: null }));
    expect([c.pillars.length, c.hourKnown, c.solar, c.noon.decades]).toEqual([3, false, null, true]);
    expect(composeSelf(c, wordsFor('en'), now, unsaid).kids).toBeNull();
  });

  test('a child with a known time gets no love, partner, own children or situation', async () => {
    const use = { engine: await nodeEngine(), now, signal };
    const c = await chart(person({ date: '2020-05-23' }));
    const w = wordsFor('en');
    expect(c.hourKnown).toBe(true);
    const ids = composeSelf(c, w, now, unsaid).all.map((p) => p.id);
    expect(ids).not.toContain('me-love');
    expect(ids).not.toContain('me-kids');
    expect(composeSelf(await chart(person()), w, now, unsaid).all.map((p) => p.id)).toContain('me-kids');
    expect(suggestions(2026, true).map((q) => 'topic' in q && q.topic)).not.toContain('love');
    expect(composePair(await chart(person()), c, 'A', 0, w, now).relation).toBe(w.pairKinds[3]);
    const birth = { ...agentBirth, date: '2020-05-23' };
    await expect(callTool('bazi_advice_now', { birth, situation: 'employed' }, use)).rejects.toThrow(/13/);
    await expect(callTool('bazi_find_years', { birth, topic: 'love' }, use)).rejects.toThrow(/18/);
  });

  test('nobody under 18 is told about love, on any page, card, year ahead or tool', async () => {
    const day = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);
    const romance: Record<string, RegExp> = {
      'zh-Hans': /感情|恋爱|桃花|单身|伴侣|对象|婚|另一半|暧昧|谈情/,
      en: /romance|relationship|marri|with a partner|\blove\b(?!,)/i,
      ms: /cinta|kahwin|jodoh|hubungan rapat/i,
    };
    // Values only: a key such as "love" is no sentence.
    const sentences = (x: unknown): string =>
      typeof x === 'string'
        ? x
        : x && typeof x === 'object'
          ? Object.values(x).map(sentences).join(' | ')
          : '';
    const birth = person({ date: '2008-12-30' });
    const c = await chart(birth);
    const said = (w: Words, on: Date, minor: boolean) =>
      sentences([
        composeSelf(c, w, on, unsaid).all,
        Array.from({ length: 30 }, (_, i) => cardOf(c, 2020 + i, w, on, unsaid)),
        c.decades.map((d) => decadeCard(c, d, w, on)),
        suggestions(2026, minor).map((q) => answer(q, c, w, on, unsaid)),
        [0, 1, 2, 3, 4, 5].map((job) => adviceNow(c, w, on, job, 1)),
      ]);
    for (const lang of locales) {
      const w = wordsFor(lang);
      const last = said(w, day(2026, 12, 29), true);
      expect(
        last.match(new RegExp(`.{0,30}(${romance[lang]!.source}).{0,30}`, 'i'))?.[0],
        lang,
      ).toBeUndefined();
      expect(said(w, day(2026, 12, 30), false), lang).toMatch(romance[lang]!);
    }
    const love = { tool: 'topic', topic: 'love', from: 2027 } as const;
    expect(allowed(love, c, day(2026, 12, 29))).toBe(false);
    expect(allowed(love, c, day(2026, 12, 30))).toBe(true);
    const teen = { ...agentBirth, date: '2011-06-15' };
    const use = { engine: await nodeEngine(), now, signal };
    await expect(callTool('bazi_find_years', { birth: teen, topic: 'love' }, use)).rejects.toThrow(/18/);
    await expect(callTool('bazi_advice_now', { birth: teen, relationship: 'single' }, use)).rejects.toThrow(
      /18/,
    );
    await callTool('bazi_advice_now', { birth: teen, situation: 'studying' }, use);
  });

  test('helpful elements flag missing or conflicting month evidence', async () => {
    const engine = await nodeEngine();
    const w = wordsFor('en');
    let open = 0;
    const conflicts: number[] = [];
    for (let year = 1950; year < 2010; year++) {
      const c = await buildChart(person({ date: `${year}-08-20` }), engine, signal);
      const natal = natalEvidence(c.result);
      const { help } = composeSelf(c, w, now, unsaid);
      const agrees = !!natal && (natal.stronger ? c.level === 'strong' : natal.weaker && c.level === 'weak');
      expect(c.firm).toBe(agrees);
      expect(c.helpAgreed).toBe(agrees && natal?.use != null);
      expect(help.why.includes(w.helpOpen)).toBe(!agrees || natal?.use == null);
      if (!agrees && natal?.use != null) conflicts.push(year);
      if (agrees && natal?.use != null) expect((Math.floor(c.me / 2) + c.help[0]!) % 5).toBe(natal.use);
      else open++;
    }
    // No day or hour roots. The four scores are 46, 40, 36 and 46 despite month support.
    expect(conflicts).toEqual([1960, 1962, 1974, 1983]);
    expect(open).toBeGreaterThan(0);
    expect(open).toBeLessThan(60);
  });

  // Checks only the sentences that we wrote. Health keeps its careful wording.
  test('Chinese answers give a verdict and do not take it back', async () => {
    const engine = await nodeEngine();
    const w = wordsFor('zh-Hans');
    const soft = /可能|多半|传统上|比较容易|较容易|倾向|不代表|不一定|看情况|仅供参考|未必|大方向/;
    const all: Chart[] = [];
    for (let i = 0; i < 90; i++) {
      const date = `${1948 + ((i * 7) % 70)}-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + ((i * 5) % 28)).padStart(2, '0')}`;
      const minute = i % 6 ? (i * 97) % 1440 : null;
      all.push(await buildChart(person({ date, minute, sex: i % 2 ? 'male' : 'female' }), engine, signal));
    }
    for (const [i, c] of all.entries()) {
      const child = ageIn(c, now) < 18;
      const said = [
        composeSelf(c, w, now, unsaid).all.filter((p) => p.id !== 'me-health'),
        directPage(w, c, now) && composeFront(c, w, directPage(w, c, now)!, now, 2027, unsaid),
        c.decades.map((d) => decadeCard(c, d, w, now)),
        suggestions(2026, child).map((q) => answer(q, c, w, now, unsaid)),
        child ? null : adviceNow(c, w, now, i % w.situations.length, i % w.loves.length),
        composePair(c, all[(i + 1) % all.length]!, 'A', i % 6, w, now),
      ];
      // The stories of the personal reading, where a build has it, are checked with their own list of words.
      const own = forSituation(personOf(c, w, now), unsaid);
      const stories = own
        ? [own.core, own.pair, own.single, own.money, own.match].flatMap((x) => [x.title, ...x.lines])
        : [];
      const text = stories.reduce(
        (all, story) => all.replaceAll(JSON.stringify(story).slice(1, -1), ''),
        JSON.stringify(said),
      );
      expect(text.match(new RegExp(`.{0,20}(${soft.source}).{0,20}`))?.[0]).toBeUndefined();
    }
  });

  test('every sentence is complete in three languages for many different people', async () => {
    const engine = await nodeEngine();
    const cities = Object.keys(capitals);
    let seed = 11;
    const pick = (n: number) => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return Math.floor((seed / 2147483648) * n);
    };
    const two = (n: number) => String(n).padStart(2, '0');
    const people: Chart[] = [];
    while (people.length < 400) {
      const birth = person({
        sex: pick(2) ? 'male' : 'female',
        city: cities[pick(cities.length)]!,
        date: `${1905 + pick(121)}-${two(1 + pick(12))}-${two(1 + pick(28))}`,
        minute: pick(5) ? pick(1440) : null,
        policy: pick(3),
      });
      await buildChart(birth, engine, signal).then(
        (c) => people.push(c),
        (e: Error) => expect(e.message).toMatch(/^(boundary|clock-)/),
      );
    }
    const seen = new Set<string>();
    people.forEach((c, i) => {
      const w = wordsFor(locales[i % 3]!);
      const self = composeSelf(c, w, now, unsaid);
      const other = people[(i + 7) % people.length]!;
      const output = JSON.stringify([
        self,
        self.all.map((p) => sayPart(p, w)),
        adviceNow(c, w, now, i % 6, i % 2),
        composePair(c, other, 'A', i % 5, w, now),
        suggestions(2026, ageIn(c, now) < 18).map((q) => answer(q, c, w, now, unsaid)),
        Array.from({ length: 20 }, (_, y) => cardOf(c, 2016 + y, w, now, unsaid)),
        aiBrief(c, w, now, unsaid),
      ]);
      // With the personal reading, a period that is over has a title and no text. A year whose areas tell it all has no
      // text beside them.
      const filled = output
        .replace(/("title":"[^"]+","text":)""(,"why":"上一个十年)/g, '$1"-"$2')
        .replaceAll('"brief":""', '"brief":"-"');
      expect(filled).not.toMatch(/undefined|NaN|\[object|(?<!"love":)null,"why"|""(?!,"past")/);
      if (w.lang !== 'zh-Hans') expect(output.replace(/[甲-鿿]{1,4}/g, '')).not.toMatch(/[，。！？]/);
      if (w.lang === 'en') self.all.forEach((p) => seen.add(p.title));
    });
    // Different people must get different readings.
    expect(seen.size).toBeGreaterThan(80);
  });

  test('health never names a year, an age or an illness', async () => {
    const engine = await nodeEngine();
    for (const locale of locales) {
      const w = wordsFor(locale);
      for (let y = 1930; y < 2020; y += 3) {
        const c = await buildChart(person({ date: `${y}-06-15` }), engine, signal);
        const { health } = composeSelf(c, w, now, unsaid);
        expect(health.tip).toBe(w.healthNote);
        if (directPage(w, c, now)) expect(health.text.join('')).not.toMatch(/寿|病|活多久/);
        else if (pupilPage(c, w, now)) expect(health.text.join('')).not.toMatch(/寿|活多久/);
        else expect(health.text).toContain(w.lifespan);
        expect(health.text.join('')).not.toMatch(/\d/);
      }
    }
  });

  test('an agent gets exactly what the page shows', async () => {
    const use = { engine: await nodeEngine(), now, signal };
    const c = await chart(person());
    for (const lang of locales) {
      const w = wordsFor(lang);
      const call = (name: string, args: object = {}) =>
        callTool(name, { birth: agentBirth, lang, ...args }, use);
      const plain = (x: unknown) => JSON.parse(JSON.stringify(x)) as object;
      expect(await call('bazi_reading')).toMatchObject(plain({ parts: composeSelf(c, w, now, unsaid).all }));
      expect(await call('bazi_advice_now', { situation: 'business', relationship: 'single' })).toMatchObject(
        plain(adviceNow(c, w, now, 1, 0)),
      );
      expect(await call('bazi_months', { year: 2027 })).toMatchObject(
        plain(answer({ tool: 'months', year: 2027 }, c, w, now, unsaid)),
      );
      expect(await call('bazi_compare_years', { years: [2027, 2028] })).toMatchObject(
        plain(answer({ tool: 'years', years: [2027, 2028] }, c, w, now, unsaid)),
      );
      expect(await call('bazi_find_years', { topic: 'love' })).toMatchObject(
        plain(answer({ tool: 'topic', topic: 'love', from: 2027 }, c, w, now, unsaid)),
      );
      const other = { date: '1994-08-12', time: '09:20', sex: 'female', place: 'SG' };
      const b = await chart(person({ date: '1994-08-12', minute: 560, sex: 'female', city: 'SG' }));
      expect(await call('bazi_pair', { other, relation: 'partner' })).toMatchObject(
        plain(composePair(c, b, w.ui.other, 0, w, now)),
      );
      const drawn = await call('bazi_chart');
      expect(drawn).toMatchObject({
        clock: { used: 'apparent-solar', civilTime: '14:30' },
        notice: w.ui.foot,
      });
    }
  });

  test('an agent is told what is wrong instead of getting a wrong chart', async () => {
    const use = { engine: await nodeEngine(), now, signal };
    const wrong: [string, object, RegExp][] = [
      ['bazi_unknown', {}, /Unknown tool/],
      ['bazi_chart', {}, /birth must be an object/],
      ['bazi_chart', { birth: { ...agentBirth, date: '1992-02-30' } }, /birth\.date/],
      ['bazi_chart', { birth: { ...agentBirth, date: '2027-01-01' } }, /birth\.date/],
      ['bazi_chart', { birth: { ...agentBirth, time: '2pm' } }, /birth\.time/],
      ['bazi_chart', { birth: { ...agentBirth, place: 'London' } }, /place must be one of/],
      ['bazi_chart', { birth: { ...agentBirth, name: 'X' } }, /not a known field/],
      ['bazi_months', { birth: agentBirth, year: '2027' }, /year must be/],
      ['bazi_timeline', { birth: agentBirth, from: 2020, to: 2090 }, /0 to 29/],
      ['bazi_timeline', { birth: agentBirth, from: 1901, to: 1901 }, /before the year of birth/],
      ['bazi_chart', { birth: agentBirth, extra: 1 }, /not a known argument/],
      ['bazi_ask_now', { birth: agentBirth, topic: 'money', lang: 'en' }, /zh-Hans only/],
      ['bazi_pick_days', { birth: agentBirth, event: 'marry', lang: 'en' }, /zh-Hans only/],
    ];
    for (const [name, args, message] of wrong) {
      const failure = await callTool(name, args, use).catch((e: unknown) => e);
      expect(failure, name).toBeInstanceOf(ToolError);
      expect((failure as Error).message).toMatch(message);
    }
  });

  test('the text for another AI leaves out the birth date and time', async () => {
    const c = await chart(person());
    for (const locale of locales) {
      const text = aiBrief(c, wordsFor(locale), now, unsaid);
      expect(text).not.toMatch(/1992|14:30|MY-14|Kuala Lumpur|吉隆坡/);
      expect(text.length).toBeGreaterThan(1200);
    }
  });
});

test('all languages have the same shape', () => {
  const shape = (x: unknown): unknown =>
    Array.isArray(x)
      ? x.map(shape)
      : x && typeof x === 'object'
        ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)]))
        : typeof x;
  const [zh, en, ms] = locales.map((l) => shape(wordsFor(l)));
  expect(en).toEqual(zh);
  expect(ms).toEqual(zh);
  expect(wordsFor('ta')).toBe(wordsFor('en'));
});

test('tools describe themselves and saved records are checked', () => {
  expect(tools.map((t) => t.name)).toHaveLength(10);
  for (const t of tools) expect(t.inputSchema).toMatchObject({ type: 'object', additionalProperties: false });
  expect(isBirth(person())).toBe(true);
  expect(isBirth({ ...person(), city: 'constructor' })).toBe(false);
  expect(isBirth({ ...person(), date: '1992-13-01' })).toBe(false);
  expect(isQuestion({ tool: 'years', years: [] })).toBe(false);
  expect(suggestions(2026, false).every(isQuestion)).toBe(true);
});

// Checked by hand against 渊海子平 and 子平真诠: 建禄 and 月刃 belong to one birth month for each day stem.
describe.skipIf(!built)('a verdict that holds together', () => {
  const many = async (count: number) => {
    const engine = await nodeEngine();
    let n = 77;
    const roll = (k: number) => (n = (n * 48271) % 2147483647) % k;
    const two = (x: number) => String(x).padStart(2, '0');
    const births = Array.from({ length: count }, () =>
      person({
        sex: roll(2) ? 'male' : 'female',
        city: 'SG',
        date: `${1962 + roll(46)}-${two(1 + roll(12))}-${two(1 + roll(28))}`,
        minute: roll(1440),
      }),
    );
    const charts: Chart[] = [];
    // A birth beside a solar term has no chart.
    for (const b of births)
      await buildChart(b, engine, signal).then(
        (c) => charts.push(c),
        (e: Error) => expect(e.message).toBe('boundary'),
      );
    return charts;
  };

  test('the pattern is named after the right month', async () => {
    const w = wordsFor('zh-Hans');
    const months: Record<string, string> = {
      建禄格: '寅卯巳午巳午申酉亥子',
      月刃格: '卯 午 午 酉 子 ',
    };
    const seen = new Map<string, number>();
    for (const c of await many(600)) {
      const { type } = readSelf(c);
      const name = w.typeName(type.god, type.peer);
      seen.set(name, (seen.get(name) ?? 0) + 1);
      const month = w.branch(c.pillars[1]!.branch);
      if (months[name]) expect(months[name][c.me], `${name} ${month}`).toBe(month);
    }
    // 庚 in 巳 with another 庚 on top: 七杀, not 建禄.
    const metal = await chartOf('1990-05-15', 600);
    expect(readSelf(metal).type).toMatchObject({ god: 6, peer: null });
    expect(metal).toMatchObject({ level: 'strong', contested: true });
    expect(seen.size).toBeGreaterThan(9);
  });
  test('one reading never says two opposite things, and the three first cards are about this person', async () => {
    const w = wordsFor('zh-Hans');
    const seen = new Map<string, number>();
    let people = 0;
    for (const c of await many(500)) {
      const d = directPage(w, c, now);
      if (!d) continue;
      people++;
      const f = composeFront(c, w, d, now, 2027, unsaid);
      const self = composeSelf(c, w, now, unsaid);
      const about = [
        f.now?.title,
        ...f.asks.flatMap((a) => [a.a, a.text]),
        ...self.all.map((p) => sayPart(p, w)),
      ].join(' | ');
      const money = f.asks.find((a) => a.id === 'rich')!;
      // The old second sentence of the title now precedes the same short advice.
      const capacity = Object.values(d.ask.richTitle).find((line) => money.text.startsWith(line + '。'));
      const title = money.a + (capacity ?? '');
      if (/财神上门/.test(f.now?.title ?? '')) expect(title).not.toMatch(/门路不多/);
      if (c.level === 'strong') expect(about).not.toMatch(/底子薄/);
      if (c.level === 'weak') expect(about).not.toMatch(/骨子很硬/);
      const cards = ['rich', 'job'].map((id) => f.asks.find((a) => a.id === id)!.text);
      if (capacity) cards[0] = money.text.slice(capacity.length + 1);
      // The opening of the money card agrees with its title.
      if (/大钱也接得住/.test(title))
        expect(cards[0]).not.toMatch(/手一松|请了客|松掉|钱来得慢|没说出口|没开价|忘了问|钱却少|赚得却不多/);
      if (/门路/.test(title)) expect(cards[0]).not.toMatch(/钱你赚得到|满眼都是赚钱的机会/);
      // A reason is given for one year, never for a list of years.
      expect(cards.join('')).not.toMatch(/看[^，。]*年[^，。]*年，那时/);
      // Short enough to read at a glance, and no year is named twice.
      for (const t of f.turn ? [...cards, f.turn.text] : cards) {
        expect(t.length, t).toBeLessThanOrEqual(90);
        const years = t.match(/\d{4}年/g) ?? [];
        expect(new Set(years).size, t).toBe(years.length);
      }
      if (f.turn) cards.push(f.turn.text);
      expect(cards.join('')).not.toMatch(/undefined|。。|「」/);
      for (const line of new Set(cards.join('').split(/(?<=[。？！])/)))
        seen.set(line, (seen.get(line) ?? 0) + 1);
      // With the personal reading a period has one text everywhere. Without it, the deep page says what it does to this reader.
      const turns = self.time?.turns.map((t) => t.text) ?? [];
      if (!f.own) expect(turns).not.toContain(f.now?.text);
      expect(turns).not.toContain(f.turn?.text);
    }
    expect(people).toBeGreaterThan(400);
    const [line, count] = [...seen].sort((a, b) => b[1] - a[1])[0]!;
    expect(count / people, line).toBeLessThan(0.2);
  });

  const chartOf = async (date: string, minute: number) =>
    buildChart(person({ city: 'SG', date, minute, solar: false }), await nodeEngine(), signal);
});
