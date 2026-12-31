// @vitest-environment node
// Each reader sees only the words for their own work and relationship, on every page, in the cards and in what the AI reads.
import { expect, test, vi } from 'vitest';
import { answer, suggestions } from './cards';
import { adviceNow, cardOf, composeSelf, sayPart } from './compose';
import { composeFront, directPage, pageAnswers, sayYear } from './direct';
import { judgeYear } from './luck';
import type { Chart, Reader } from './facts';
import { built } from './nodeEngine.fixture';
import { focus, nobody, now, people, readers, w } from './people.fixture';

vi.mock('./circle.none', () => import('./circle.fixture'));
vi.setConfig({ testTimeout: 180_000 });

/** Everything that the pages, the cards and the AI may say to this reader. Reasons are left out. */
function everything(c: Chart, who: Reader) {
  const f = composeFront(c, w, directPage(w, c, now)!, now, focus, who);
  const values = (x: unknown): string =>
    typeof x === 'string'
      ? x
      : x && typeof x === 'object'
        ? Object.entries(x)
            .map(([k, v]) => (k === 'why' || k.startsWith('why') ? '' : values(v)))
            .join(' ')
        : '';
  return values([
    f.now,
    f.year,
    f.turn,
    f.life,
    f.ten,
    f.asks.map(({ q, a, text }) => [q, a, text]),
    pageAnswers(c, w, now, who),
    f.ten[0]!.years.map((y) => cardOf(c, y.year, w, now, who)),
    composeSelf(c, w, now, who).all.map((p) => sayPart(p, w)),
    // The ready question about love names the reader's own words back, so only its answer counts.
    suggestions(2026, false, focus).map((q) => answer(q, c, w, now, who)),
    adviceNow(c, w, now, who.job, who.love),
  ]);
}
const near = (text: string, bad: RegExp) => text.match(new RegExp(`.{0,24}(?:${bad.source}).{0,24}`))?.[0];

/** Words that belong to some situations only, with the situations that may read them. */
const jobs: [RegExp, (number | null)[]][] = [
  [/上司|跳槽|加薪|辞职|裸辞|正职|调动/, [0]],
  [/同事/, [0, 2]],
  [/履历|底薪/, [0, 3]],
  [/老客户|同行|营业额/, [1]],
];
const lovers: [RegExp, (number | null)[]][] = [
  [/单身|容易遇到人|先聊得开心|桃花年/, [0, null]],
  [/有对象|另一半|分手|两个人最合|别瞒着/, [1, null]],
];
test.skipIf(!built).each(readers.map((who) => ({ who })))(
  'only words for this reader: %o',
  async ({ who }) => {
    for (const c of await people(90)) {
      // Without a birth time there is no personal text, and the older sentences about both cases stay.
      if (!c.hourKnown) continue;
      const said = everything(c, who);
      for (const [words, who_] of jobs)
        if (!who_.includes(who.job)) expect(near(said, words)).toBeUndefined();
      for (const [words, who_] of lovers)
        if (!who_.includes(who.love)) expect(near(said, words)).toBeUndefined();
    }
  },
);

test.skipIf(!built)('the words above are really used, or the check would pass for ever', async () => {
  const list = await people(60);
  const made = new Map<string, string>();
  const all = (who: Reader) => {
    const key = JSON.stringify(who);
    if (!made.has(key)) made.set(key, list.map((c) => everything(c, who)).join(' '));
    return made.get(key)!;
  };
  const unused: string[] = [];
  for (const [tables, reader] of [
    [jobs, (n: number | null) => ({ job: n, love: null })],
    [lovers, (n: number | null) => ({ job: null, love: n })],
  ] as const)
    for (const [words, who] of tables)
      for (const word of words.source.split('|'))
        if (!who.some((n) => all(reader(n)).includes(word))) unused.push(word);
  expect(unused).toEqual([]);
});

test.skipIf(!built)('only the personal reading says what the reader is like', async () => {
  const habit =
    /你会什么都|你容易(?!遇)|你习惯|你本来就(?!有)|你平常|你从来|你不爱|你最会(?!做的)|你不会|你当老板|你不适合|闷坏|心一软|待久了你|懒得|太挑|你对孩子|你会为孩子|从小|自己硬拼/;
  for (const c of await people(400))
    if (c.hourKnown)
      for (const who of [nobody, { job: 0, love: 0 }, { job: 1, love: 1 }])
        expect(near(everything(c, who), habit)).toBeUndefined();
});

test.skipIf(!built)('a workplace example is framed for founders and job seekers only', async () => {
  const list = (await people(12)).filter((c) => c.hourKnown);
  for (const who of readers)
    for (const c of list) {
      const said = everything(c, who);
      expect(said.includes('拿上班来讲，')).toBe([1, 3].includes(who.job ?? 0));
      expect(said).not.toContain('以后上班，');
    }
});

test.skipIf(!built)('a past year of growing closer asks a couple about their relationship', async () => {
  for (const c of await people(20)) {
    const past = (love: Reader['love']) =>
      composeFront(c, w, directPage(w, c, now)!, now, focus, { job: null, love }).past;
    const join = past(null).find((p) => p.id.endsWith('-join'));
    if (!join) continue;
    expect(join.q).toBe('有没有和一个人确定关系？');
    expect(past(0)).toContainEqual(join);
    // Its own id, or the answer to the other question would count for this one.
    const pair = past(1).find((p) => p.year === join.year)!;
    expect(pair).toEqual({ ...join, id: `${join.id}Pair`, q: '你们的感情有没有更进一步？' });
    return;
  }
  throw new Error('No past year of growing closer');
});

test.skipIf(!built)('every love year and its extra advice respect the relationship choice', async () => {
  const kinds = new Set<string>();
  for (const c of await people(12)) {
    for (let year = focus; year < focus + 60; year++) {
      const y = judgeYear(c, year);
      kinds.add(y.love.kind);
      for (const job of [null, 0, 1, 2, 3, 4, 5]) {
        const area = (love: number) => {
          const a = sayYear(c, y, w, directPage(w, c, now)!, { job, love }).areas.find(
            (a) => a.id === 'love',
          )!;
          return a.verdict + a.text;
        };
        expect(area(1)).not.toMatch(
          /喜欢就答应|有好感再答应|朋友介绍|结识|慢慢认识|聊得投机|当场约|社团|新恋情|约你第二次|喜欢就开口/,
        );
        expect(area(0)).not.toMatch(/家里的事|另一半|有伴|分手|两家人|家里吃饭|柴米油盐|带回家撒/);
      }
    }
  }
  expect([...kinds].sort()).toEqual(['both', 'clash', 'meet', 'quiet', 'settle', 'some', 'strain']);
});
