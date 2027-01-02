// @vitest-environment node
import { describe, expect, test, vi } from 'vitest';
import definitions from './ai-tools.json';
import { AiError, converse, recent, type Message, type Send } from './aiService';
import { circleFor } from './circle';
import { matters, momentAt } from './ask';
import { addCard, runAiTool, type AiPage } from './aiTools';
import { ask, type Question } from './cards';
import { cardOf, composeSelf, wordsFor } from './compose';
import { composeFront, directPage } from './direct';
import { buildChart, usualPolicy, type Birth } from './facts';
import { callTool } from './tools';
import { built, nodeEngine } from './nodeEngine.fixture';

/** A reader who has not said anything about work or love. */
const unsaid = { job: null, love: null };
const now = new Date('2026-12-28T04:00:00Z');
const signal = new AbortController().signal;
const mei: Birth = {
  name: 'Mei-Secret',
  sex: 'female',
  city: 'MY-14',
  date: '1992-04-17',
  minute: 870,
  solar: true,
  policy: usualPolicy,
};
async function pageOf(person: Birth, lang = 'en') {
  const engine = await nodeEngine();
  const kept: Question[] = [];
  const page: AiPage = {
    w: wordsFor(lang),
    chart: await buildChart(person, engine, signal),
    now,
    saved: {
      person,
      partners: [
        {
          id: 'x',
          kind: 3,
          birth: { ...mei, name: 'Ali-Secret', city: 'SG', date: '1994-08-12', minute: 560 },
        },
      ],
      look: null,
      job: 1,
      love: null,
      fit: {},
      cards: [],
    },
    keep: (q) => void kept.push(q),
    chartOf: (p) => buildChart(p.birth, engine, signal),
    moment: () => momentAt(person.city, now, engine, signal),
  };
  const run = async (name: string, args: object = {}) => {
    const { output, shown } = await runAiTool(name, JSON.stringify(args), page);
    return { result: JSON.parse(output) as Record<string, unknown>, output, shown };
  };
  return { page, kept, run };
}

describe.skipIf(!built)('tools of the built-in AI', () => {
  test('no tool gives away a name, birth date, birth time or place', async () => {
    for (const lang of ['zh-Hans', 'en', 'ms']) {
      const { run } = await pageOf(mei, lang);
      const all = await Promise.all([
        run('read_chart'),
        run('read_person'),
        ...(lang === 'zh-Hans' ? [run('read_answers')] : []),
        run('advice_now'),
        run('read_years', { from: 2026, to: 2037 }),
        run('make_card', { card: 'months', year: 2027 }),
        run('read_pair'),
        run('read_pair', { number: 1 }),
      ]);
      expect(all.map((x) => x.result.error)).toEqual(all.map(() => undefined));
      for (const { output } of all) {
        expect(output).not.toMatch(
          /Secret|1992|1994|14:30|09:20|MY-14|Kuala Lumpur|吉隆坡|civilTime|solarTime/,
        );
        expect(output.length).toBeLessThan(40_000);
      }
    }
  });

  test('the comparison note follows the saved relationship in every language', async () => {
    for (const lang of ['zh-Hans', 'en', 'ms']) {
      const { page, run } = await pageOf(mei, lang);
      for (const [kind] of page.w.pairKinds.entries()) {
        page.saved.partners[0]!.kind = kind;
        const { result } = await run('read_pair', { number: 1 });
        expect(result.note).toBe(kind === 0 ? page.w.pairNote : page.w.otherPairNote);
        if (kind) expect(result.note).not.toBe(page.w.pairNote);
      }
    }
  });
  test('the AI finds the person whom the reader names, and never guesses', async () => {
    const { page, run } = await pageOf(mei, 'zh-Hans');
    const [ali] = page.saved.partners;
    const add = (id: string, name: string, date: string) =>
      page.saved.partners.push({ id, kind: 3, birth: { ...ali!.birth, name, date } });
    add('y', 'Zhiwei-Secret', '1989-12-03');
    add('z', 'Zhiwei Tan-Secret', '1991-09-26');
    const by = async (args: object) => (await run('read_pair', args)).output;
    expect(await by({ name: 'ali-secret ' })).toBe(await by({ number: 1 }));
    expect(await by({ name: 'Zhiwei-Secret' })).toBe(await by({ number: 2 }));
    expect(await by({ name: 'Zhiwei Tan' })).toBe(await by({ number: 3 }));
    expect(await by({ name: 'Ali' })).not.toBe(await by({ number: 2 }));
    for (const name of ['Zhiwei', 'Nobody', ' ']) {
      const output = await by({ name });
      expect(JSON.parse(output)).toHaveProperty('error');
      expect(output).not.toMatch(/Secret|Tan|Ali/);
    }
  });

  test('two people: the AI gets the verdict of the page, and nobody under 18 is read as a partner', async () => {
    const { page, run } = await pageOf(mei, 'zh-Hans');
    const { result, output } = await run('read_pair', { number: 1 });
    // Zi Wei needs the lunar birth date, which never reaches the AI.
    expect(output).not.toMatch(/lunar|palaces|Secret/);
    // Only a build with the rules has a verdict. See circle.ts.
    if (circleFor(page.w))
      expect(result.verdict).toMatchObject({
        kind: 'friend',
        turn: expect.anything(),
      });
    else expect(result).not.toHaveProperty('verdict');
    for (const kind of [0, 3]) {
      page.saved.partners[0]!.kind = kind;
      page.saved.partners[0]!.birth.date = '2010-08-12';
      const young = (await run('read_pair', { number: 1 })).result as { relation: string; verdict?: object };
      expect(young.relation).toBe('朋友');
      if (young.verdict) expect(young.verdict).toMatchObject({ kind: 'friend', turn: null });
    }
  });

  test('every part in the list can be read and says what the page says', async () => {
    const { page, run } = await pageOf(mei);
    const shown = composeSelf(page.chart, page.w, now, unsaid).all;
    // Star signs and the sides of the home have no English wording.
    const chinese = ['sky', 'house'];
    for (const part of chinese)
      expect((await run('read_person', { part })).result.error).toMatch(/no such part/);
    const parts = definitions
      .find((d) => d.name === 'read_person')!
      .parameters.properties.part!.enum.filter((p) => !chinese.includes(p));
    expect(shown.map((p) => p.id)).toEqual(expect.arrayContaining(parts.map((p) => `me-${p}`)));
    for (const part of parts) {
      const { result, shown: at } = await run('read_person', { part });
      expect(result).toEqual(JSON.parse(JSON.stringify(shown.find((p) => p.id === `me-${part}`))));
      expect(at).toEqual({ part: `me-${part}` });
    }
  });

  test.skipIf(!circleFor(wordsFor('zh-Hans')))(
    'a question about now: the page and agents agree, and a child gets three topics',
    async () => {
      const { run } = await pageOf(mei, 'zh-Hans');
      const birth = { date: '1992-04-17', time: '14:30', sex: 'female', place: 'MY-14' };
      const use = { engine: await nodeEngine(), now, signal };
      const titles = new Set();
      for (const topic of matters) {
        const { result, shown, output } = await run('ask_now', { topic });
        expect(shown).toEqual({ topic });
        expect(output).not.toMatch(/Secret|1992|吉隆坡|MY-14/);
        const agent = await callTool('bazi_ask_now', { birth, topic, lang: 'zh-Hans' }, use);
        expect(agent).toMatchObject(result);
        // 12:00 in Kuala Lumpur, 28 December 2026: the Sun is about 75 minutes behind the clock.
        expect(agent).toMatchObject({ civilTime: '12:00', solarTime: '10:45' });
        titles.add(result.title);
      }
      expect(titles.size).toBe(matters.length);
      expect((await run('ask_now', { topic: 'health' })).result).toHaveProperty('error');
      const child = await pageOf({ ...mei, date: '2014-06-15' }, 'zh-Hans');
      expect((await child.run('ask_now', { topic: 'exam' })).result).toHaveProperty('title');
      for (const topic of ['exam', 'trip', 'lost'])
        expect((await child.run('ask_now', { topic })).output).not.toContain('你');
      for (const topic of ['love', 'money', 'job', 'fight'])
        expect((await child.run('ask_now', { topic })).result, topic).toHaveProperty('error');
      expect((await (await pageOf(mei, 'en')).run('ask_now', { topic: 'exam' })).result).toHaveProperty(
        'error',
      );
    },
  );

  test.skipIf(!circleFor(wordsFor('zh-Hans')))(
    'choosing a day: people by relation only, checked questions, and the page and agents agree',
    async () => {
      const { page, run } = await pageOf(mei, 'zh-Hans');
      const [ali] = page.saved.partners;
      const partner = { ...ali!, id: 'p', kind: 0, birth: { ...ali!.birth, name: 'Bo-Secret' } };
      const kid = {
        ...ali!,
        id: 'k',
        kind: 1,
        birth: { ...ali!.birth, name: 'Kid-Secret', date: '2019-06-15' },
      };
      page.saved.partners.push(partner, kid);
      const ask = { event: 'marry', within_days: 180, date: '2027-02-14' };
      const { output, shown, result } = await run('pick_days', ask);
      expect(output).not.toMatch(/Secret|1992|1994|2019/);
      expect(output.length).toBeLessThan(12_000);
      expect(shown).toEqual({
        days: { event: 'marry', span: 180, weekend: false, date: '2027-02-14', people: ['', 'p'] },
      });
      const birth = { date: '1992-04-17', time: '14:30', sex: 'female', place: 'MY-14' };
      const other = { date: '1994-08-12', time: '09:20', sex: 'female', place: 'SG' };
      const agent = await callTool(
        'bazi_pick_days',
        { ...ask, birth, others: [{ birth: other, relation: 'partner' }], lang: 'zh-Hans' },
        { engine: await nodeEngine(), now, signal },
      );
      expect(agent).toMatchObject(result);
      // A second saved partner does not stop a wedding that names nobody.
      page.saved.partners.push({ ...partner, id: 'q', birth: { ...partner.birth, name: 'Cy-Secret' } });
      expect((await run('pick_days', ask)).shown).toEqual(shown);
      page.saved.partners.pop();
      // Everybody the reader names takes part; children only in what a child can do.
      expect(
        (await run('pick_days', { event: 'travel', people: ['Kid-Secret', 'ali-secret'] })).result,
      ).toHaveProperty('best');
      for (const wrong of [
        { event: 'funeral' },
        { event: 'marry', people: ['Kid-Secret'] },
        { event: 'open', people: ['Kid-Secret'] },
        { event: 'marry', people: ['Nobody'] },
        { event: 'move', date: '2026-12-01' },
        { event: 'move', date: '2027-02-30' },
        { event: 'move', within_days: 45 },
      ]) {
        const refused = await run('pick_days', wrong);
        expect(refused.result, JSON.stringify(wrong)).toHaveProperty('error');
        expect(refused.output).not.toMatch(/Secret/);
      }
      expect(
        (await pageOf(mei, 'en').then((p) => p.run('pick_days', { event: 'move' }))).result,
      ).toHaveProperty('error');
    },
  );

  test.skipIf(!circleFor(wordsFor('zh-Hans')))(
    'star signs: page and tools say the same, without degrees',
    async () => {
      const { page, run } = await pageOf(mei, 'zh-Hans');
      const shown = composeSelf(page.chart, page.w, now, unsaid);
      const { result } = await run('read_person', { part: 'sky' });
      expect(result).toEqual(JSON.parse(JSON.stringify(shown.sky)));
      expect(shown.all).toContain(shown.sky);
      const chart = await run('read_chart');
      expect(Object.keys(chart.result.westernSigns as object)).toEqual(['sun', 'moon', 'rising']);
      const pair = await run('read_pair', { number: 1 });
      for (const output of [chart.output, pair.output, JSON.stringify(result)])
        expect(output).not.toMatch(/\d\s*[°度]|longitude|latitude/);
      // One page, one answer: no second opinion beside the verdict of two people.
      expect(pair.result.verdict).not.toHaveProperty('sky');
      expect(pair.result.verdict).not.toHaveProperty('two');
    },
  );

  test('the AI reads the same answers as the first page', async () => {
    const { page, run } = await pageOf(mei, 'zh-Hans');
    const f = composeFront(page.chart, page.w, directPage(page.w, page.chart, now)!, now, 2027, page.saved);
    const { result } = await run('read_answers');
    expect((result.questions as { answer: string }[]).map((x) => x.answer)).toEqual(f.asks.map((a) => a.a));
    expect(result.comingYear).toMatchObject({ text: f.year.text });
    // Without the direct page there is a reason, so the model reads the other parts.
    expect((await (await pageOf(mei, 'en')).run('read_answers')).result.error).toMatch(/read_person/);
  });

  test('cards are saved in a clean form', async () => {
    const { kept, run } = await pageOf(mei);
    await run('make_card', { card: 'compare_years', years: [2029, 2027, 2029] });
    await run('make_card', { card: 'find_years', topic: 'work' });
    await run('make_card', { card: 'energy' });
    expect(kept).toEqual([
      { tool: 'years', years: [2027, 2029] },
      { tool: 'topic', topic: 'work', from: 2027 },
      { tool: 'shares' },
    ]);
    const cards = kept.reduce(addCard, [] as Question[]);
    expect(addCard(cards, { tool: 'shares' })).toBe(cards);
  });

  test('one answer keeps one card, but the AI still gets the facts of a second', async () => {
    const { page, kept } = await pageOf(mei, 'zh-Hans');
    const args = JSON.stringify({ card: 'compare_years', years: [2027, 2034] });
    const { output, shown } = await runAiTool('make_card', args, { ...page, full: true });
    expect(JSON.parse(output)).toMatchObject({ saved: false, title: expect.stringContaining('2027') });
    expect([shown, kept]).toEqual([undefined, []]);
  });

  test('a card about one year is about that year, not about "these years"', async () => {
    const { run, page } = await pageOf(mei);
    const { result } = await run('make_card', { card: 'compare_years', years: [2027] });
    const year = cardOf(page.chart, 2027, page.w, page.now, unsaid);
    expect(result).toMatchObject({ title: year.title, why: year.why });
    expect(ask({ tool: 'years', years: [2027] }, wordsFor('zh-Hans'))).toBe('2027年怎么样？');
    expect(ask({ tool: 'years', years: [2027, 2028, 2029] }, wordsFor('zh-Hans'))).toBe(
      '比较2027年、2028年和2029年',
    );
  });

  test('a reader of 15 gets work advice and no love', async () => {
    const { kept, run } = await pageOf({ ...mei, date: '2011-05-23' });
    expect((await run('read_chart')).result).toMatchObject({ readerIsChild: false, readerIsUnder18: true });
    expect((await run('advice_now', { situation: 'studying' })).result.error).toBeUndefined();
    for (const [name, args] of [
      ['make_card', { card: 'find_years', topic: 'love' }],
      ['advice_now', { relationship: 'single' }],
      ['read_person', { part: 'love' }],
    ] as const)
      expect((await run(name, args)).result.error, name).toBeTruthy();
    expect(kept).toEqual([]);
  });

  test('a child gets no love, partner or work advice', async () => {
    const { kept, run } = await pageOf({ ...mei, date: '2020-05-23' });
    expect((await run('read_chart')).result.readerIsChild).toBe(true);
    for (const [name, args] of [
      ['make_card', { card: 'find_years', topic: 'love' }],
      ['advice_now', {}],
      ['read_person', { part: 'love' }],
    ] as const)
      expect((await run(name, args)).result.error, name).toBeTruthy();
    expect(kept).toEqual([]);
  });

  test('wrong arguments come back as a reason, never as a crash', async () => {
    const { page, run } = await pageOf(mei);
    for (const [name, args] of [
      ['make_card', { card: 'lottery' }],
      ['make_card', { card: 'compare_years', years: [] }],
      ['make_card', { card: 'months', year: '2027' }],
      ['read_years', { from: 2026, to: 2060 }],
      ['read_pair', { number: 9 }],
      ['read_person', { part: 'constructor' }],
      ['delete_all', {}],
    ] as const)
      expect((await run(name, args)).result.error, name).toBeTruthy();
    for (const json of ['{', '[]', 'null'])
      expect(JSON.parse((await runAiTool('read_chart', json, page)).output)).toHaveProperty('error');
  });
});

describe('a typed question', () => {
  const call = (id: string, name = 'read_chart') => ({
    id,
    type: 'function' as const,
    function: { name, arguments: '{}' },
  });
  test('runs the tools in order and returns the answer', async () => {
    const sent: Message[][] = [];
    const replies = [
      { content: null, tool_calls: [call('a'), call('b', 'make_card')] },
      { content: 'Done', tool_calls: [] },
    ];
    const send = vi.fn((_: string, body: object) => {
      sent.push([...(body as { messages: Message[] }).messages]);
      return Promise.resolve(replies.shift());
    }) as unknown as Send;
    const used: string[] = [];
    const run = (name: string) => Promise.resolve(String(used.push(name)));
    expect(await converse([{ role: 'user', content: 'Hi' }], 'en', send, run, signal)).toBe('Done');
    expect(used).toEqual(['read_chart', 'make_card']);
    expect(sent[1]!.map((m) => m.role)).toEqual(['user', 'assistant', 'tool', 'tool']);
    expect(sent[1]!.slice(2)).toEqual([
      { role: 'tool', tool_call_id: 'a', content: '1' },
      { role: 'tool', tool_call_id: 'b', content: '2' },
    ]);
  });
  test('gives up when the model never answers', async () => {
    const send = (() => Promise.resolve({ content: null, tool_calls: [call('a')] })) as unknown as Send;
    await expect(
      converse([{ role: 'user', content: 'Hi' }], 'en', send, () => Promise.resolve('1'), signal),
    ).rejects.toBeInstanceOf(AiError);
  });
  test('sends only the last turns, starting with the reader', () => {
    const turns = Array.from({ length: 31 }, (_, i) => ({
      role: i % 2 ? ('assistant' as const) : ('user' as const),
      text: `${i}`,
    }));
    const kept = recent(turns);
    expect(kept.length).toBeLessThanOrEqual(20);
    expect(kept[0]!.role).toBe('user');
    expect(kept.at(-1)).toEqual({ role: 'user', content: '30' });
    expect(recent([{ role: 'assistant', text: 'Hello' }])).toEqual([]);
  });
});
