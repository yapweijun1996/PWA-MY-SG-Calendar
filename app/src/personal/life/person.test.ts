// @vitest-environment node
// The personal reading comes from a file outside this repository, so an invented one stands in for it here.
import { describe, expect, test, vi } from 'vitest';
import { runAiTool, type AiPage } from './aiTools';
import { callTool } from './tools';
import { aiBrief } from './brief';
import { adviceNow, composeSelf, wordsFor } from './compose';
import { composeFront, directPage, pageAnswers } from './direct';
import { buildChart, type Birth } from './facts';
import { built, nodeEngine } from './nodeEngine.fixture';
import { own } from './own.zh';
import { selfWords } from './self.zh';

vi.mock('./circle.none', () => {
  const said = (key: string) => ({
    title: `${key}结论`,
    text: `${key}故事。`,
    why: `${key}原因。⟦${key}术语。⟧`,
  });
  return {
    circle: {
      sky: { person: () => null, say: () => ({}) },
      young: ({ age, help }: { age: number; help: number[] }) =>
        age === 15 && help.length
          ? {
              core: said('少年'),
              study: said('学习'),
              talent: said('长处'),
              raise: said('陪伴'),
              home: said('家里'),
              trade: said('方向'),
            }
          : null,
      person: ({ age, pillars }: { age: number; pillars: unknown[] }) =>
        age < 18 || pillars.length < 4
          ? null
          : {
              link: 'combine',
              core: said('性格'),
              pair: said('有伴'),
              single: said('单身'),
              money: said('财富'),
              match: said('合盘'),
              ids: { core: 'c-1', pair: 'p-1', single: 's-1', money: 'm-1', match: 'k-1' },
            },
    },
  };
});

/** A reader who has not said anything about work or love. */
const unsaid = { job: null, love: null };
const now = new Date(2026, 11, 31);
const zh = wordsFor('zh-Hans');
const birth = (patch: Partial<Birth> = {}): Birth => ({
  name: '',
  sex: 'male',
  city: 'MY-14',
  date: '1992-04-17',
  minute: 870,
  solar: true,
  policy: 1,
  ...patch,
});
const old = ['me-face', 'me-pull', 'me-stress', 'me-blind'];

describe.skipIf(!built)('the personal reading', () => {
  const chart = async (patch?: Partial<Birth>) =>
    buildChart(birth(patch), await nodeEngine(), new AbortController().signal);

  test('the trade answer includes the examples and reason on the card', async () => {
    const c = await chart({ date: '2003-02-14' });
    const work = composeSelf(c, zh, now, unsaid).work;
    const q = pageAnswers(c, zh, now, unsaid)!.questions.find(
      (x) => x.question === directPage(zh, c, now)!.ask.trade,
    )!;
    for (const job of work.jobs) expect(q.text).toContain(job);
    expect(q.text).toContain(work.fields);
    expect(q.why).toBe(work.why);
  });

  test('replaces every older sentence about what the reader is like', async () => {
    const c = await chart();
    const self = composeSelf(c, zh, now, unsaid);
    const ids = self.all.map((p) => p.id);
    for (const id of old) expect(ids).not.toContain(id);
    expect([self.core.title, self.money.title, self.match!.title]).toEqual([
      '性格结论',
      '财富结论',
      '合盘结论',
    ]);
    expect(self.money.tip).toBeUndefined();
    const front = composeFront(c, zh, directPage(zh, c, now)!, now, 2027, unsaid);
    expect(front.temper.text).toBe('性格结论。性格故事。');
    expect(front.asks.find((a) => a.id === 'mate')).toMatchObject({
      a: '合盘结论',
      text: self.match!.text.join(''),
      why: self.match!.why,
      target: 'me-match',
    });
    expect(self.all.map((p) => p.id)).not.toContain('me-guide');
    expect(self.time).toBeNull();
    expect(self.work.text).toEqual([]);
    expect(adviceNow(c, zh, now, 0, 1).lead).toBeNull();
    const all = JSON.stringify([
      self.all,
      front,
      pageAnswers(c, zh, now, unsaid),
      adviceNow(c, zh, now, 0, 1),
    ]);
    const gone = [
      ...selfWords.nature.flat(),
      ...Object.values(selfWords.ground),
      ...selfWords.outer,
      ...selfWords.inner,
      ...Object.values(selfWords.money).flat(),
      ...Object.values(selfWords.keep),
      ...selfWords.need,
      ...Object.values(selfWords.close),
      ...selfWords.types.flat(),
      ...selfWords.work.map(([, text]) => text),
      ...own.money.flat(),
      ...own.moneyBig,
      ...own.work.flatMap(Object.values),
      ...own.meet.flatMap((x) => [x.few, x.many].flatMap(Object.values)),
    ];
    for (const sentence of gone) expect(all).not.toContain(sentence);
    expect(adviceNow(c, zh, now, null, 1).love!.text).toBe(selfWords.loveAdvice[1]!.combine);
    expect(adviceNow(c, zh, now, null, 0).love!.text).toBe(selfWords.loveAdvice[0]!.none);
  });

  test('speaks of a partner or of single life, as the reader says, also to the AI', async () => {
    const c = await chart();
    const love = (status: number | null) => composeSelf(c, zh, now, { job: null, love: status }).love!;
    expect(love(0)).toMatchObject({ title: '单身结论', mark: 's-1' });
    expect(love(1)).toMatchObject({ title: '有伴结论', mark: 'p-1' });
    expect(love(null).text.slice(0, 2)).toEqual([
      '有伴的话，有伴结论。有伴故事。',
      '单身的话，单身结论。单身故事。',
    ]);
    expect(JSON.stringify(love(0))).not.toContain('有伴');
    const page = { w: zh, chart: c, now, saved: { person: birth(), love: 0 } } as unknown as AiPage;
    const { output } = await runAiTool('read_person', '{"part":"love"}', page);
    expect(JSON.parse(output)).toMatchObject({ title: '单身结论' });
    expect(aiBrief(c, zh, now, { job: null, love: 1 })).toContain('有伴结论');
    expect(love(1).why).toMatch(/^有伴原因。\n懂八字的人看这里：/);
  });

  test('uses the optional youth reading on both pages and in both tools', async () => {
    const c = await chart({ date: '2011-01-01' });
    const self = composeSelf(c, zh, now, unsaid);
    const ids = self.all.map((p) => p.id);
    for (const id of [...old, 'me-work', 'me-money']) expect(ids).not.toContain(id);
    const titles = ['少年', '学习', '长处', '家里', '陪伴', '方向'].map((x) => x + '结论');
    expect(self.all.slice(0, 6).map((p) => p.title)).toEqual(titles);
    expect(new Set(ids).size).toBe(ids.length);
    const answers = pageAnswers(c, zh, now, unsaid);
    expect(answers?.questions.map((a) => a.answer)).toEqual(titles);
    expect(answers?.questions.map(({ text, why }) => [text, why])).toEqual(
      self.all.slice(0, 6).map((p) => [p.text.join(''), p.why]),
    );
    const page = { w: zh, chart: c, now, saved: unsaid } as unknown as AiPage;
    expect(JSON.parse((await runAiTool('read_answers', '{}', page)).output)).toEqual(answers);
    expect(
      (
        await callTool(
          'bazi_reading',
          { birth: { date: '2011-01-01', time: '14:30', sex: 'male', place: 'MY-14' }, lang: 'zh-Hans' },
          { now, engine: await nodeEngine() },
        )
      ).answers,
    ).toEqual(answers);
    expect(pageAnswers(c, wordsFor('en'), now, unsaid)).toBeNull();
  });

  test('leaves the page as it was for a minor, without a birth time and in other languages', async () => {
    const cases = [
      [await chart({ date: '2009-01-01' }), zh],
      [await chart({ minute: null }), zh],
      [await chart(), wordsFor('en')],
      [await chart(), wordsFor('ms')],
    ] as const;
    for (const [c, w] of cases) {
      const self = composeSelf(c, w, now, unsaid);
      expect(self.match).toBeNull();
      for (const id of old) expect(self.all.map((p) => p.id)).toContain(id);
      expect(JSON.stringify([self.all, pageAnswers(c, w, now, unsaid)])).not.toMatch(/结论|故事/);
    }
  });
});
