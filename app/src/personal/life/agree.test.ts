// @vitest-environment node
// Every page about one person must agree with the others, for each situation. Readers found each of these faults on
// printed pages, so each check failed before its cause was repaired.
import { expect, test, vi } from 'vitest';
import { adviceNow, cardOf, composeSelf, monthYear, sayPart, wordsFor } from './compose';
import { answer, suggestions } from './cards';
import { composeFront, directDecade, directPage, pageAnswers } from './direct';
import { buildChart, type Birth, type Chart, type Reader } from './facts';
import { judgeDecade, judgeYear, lifeRun } from './luck';
import { built, nodeEngine } from './nodeEngine.fixture';

// The personal reading is not part of this repository. Its place is held by words that no check looks for.
vi.mock('./circle.none', () => {
  const said = () => ({ title: '私', text: '私。', why: '私。' });
  const parts = { core: said(), pair: said(), single: said(), money: said(), match: said() };
  const ids = { core: 'c', pair: 'p', single: 's', money: 'm', match: 'k' };
  return {
    circle: {
      sky: { person: () => null, say: () => ({}) },
      person: ({ age, pillars }: { age: number; pillars: unknown[] }) =>
        age < 18 || pillars.length < 4 ? null : { link: 'none', ...parts, ids },
    },
  };
});

vi.setConfig({ testTimeout: 60_000 });
const now = new Date(2026, 11, 31);
const focus = 2027;
const w = wordsFor('zh-Hans');
const nobody: Reader = { job: null, love: null };
const readers: Reader[] = [
  nobody,
  ...w.situations.flatMap((_, job) => w.loves.map((_, love): Reader => ({ job, love }))),
];

async function people(count: number) {
  const engine = await nodeEngine();
  let n = 20270101;
  const roll = (k: number) => (n = (n * 48271) % 2147483647) % k;
  const two = (x: number) => String(x).padStart(2, '0');
  const charts: Chart[] = [];
  while (charts.length < count) {
    const birth: Birth = {
      name: '',
      sex: roll(2) ? 'male' : 'female',
      city: roll(2) ? 'SG' : 'MY-14',
      date: `${1963 + roll(45)}-${two(1 + roll(12))}-${two(1 + roll(28))}`,
      minute: roll(6) ? roll(1440) : null,
      solar: true,
      policy: 1,
    };
    // A birth beside a solar term has no chart.
    const c = await buildChart(birth, engine, new AbortController().signal).catch(() => null);
    if (c && directPage(w, c, now)) charts.push(c);
  }
  return charts;
}
const front = (c: Chart, who: Reader) => composeFront(c, w, directPage(w, c, now)!, now, focus, who);
/** Everything that the pages, the cards and the AI may say to this reader. Reasons are left out. */
function everything(c: Chart, who: Reader) {
  const f = front(c, who);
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

test.skipIf(!built)('one verdict for each period and each year, on every part of the page', async () => {
  const seen = { best: 0, hardest: 0, until: 0, rare: 0 };
  for (const c of await people(1500)) {
    const f = front(c, nobody);
    const born = c.pillars.map((p) => w.pair(p.stem, p.branch)).join(' ');
    const run = lifeRun(c)!;
    const signs = f.ten.map((view) => new Map(view.years.map((y) => [y.year, y.sign])));
    // A period or year marked as hard never opens with good news, and the other way round.
    const opens = (title: string, tone: string, j: ReturnType<typeof judgeDecade>) => {
      const lead = [j.stem, j.branch].find((s) => title.startsWith(w.lang && titleOf(s)));
      if (!lead) return;
      const other = [j.stem, j.branch].some((s) => s.sign === (tone === 'smooth' ? 'good' : 'bad'));
      if (tone !== 'mixed' && other) expect(lead.sign, born).toBe(tone === 'smooth' ? 'good' : 'bad');
    };
    const d = directPage(w, c, now)!;
    const titleOf = (s: { god: number; sign: 'good' | 'bad' | 'flat' }) => d.gods[s.god]![s.sign][0];
    if (f.now) opens(f.now.title, f.now.tone, judgeDecade(c, f.now.decade));
    if (f.turn) opens(f.turn.title, f.turn.tone, judgeDecade(c, f.turn.decade));

    if (f.turn) {
      const { text, decade } = f.turn;
      expect(text, born).not.toMatch(/不会更难|好戏才开始/);
      // The next period against the shape of the whole life.
      if (decade === run.best) {
        seen.best++;
        expect(text, born).not.toMatch(/比现在吃力|比现在更累/);
      }
      if (decade === run.hardest) {
        seen.hardest++;
        expect(text, born).not.toMatch(/比现在好走|比现在轻/);
      }
      if (f.now?.decade === run.hardest) expect(text, born).not.toMatch(/比现在吃力|比现在更累/);
      for (const [, year, word] of text.matchAll(/(\d{4})年(最顺|比较好走|要慢一点|最累)/g)) {
        expect(Number(year), born).toBeGreaterThanOrEqual(focus);
        const { tone } = judgeYear(c, Number(year));
        if (word === '最顺') expect(tone, born).toBe('smooth');
        else if (word === '最累') expect(tone, born).toBe('heavy');
        else expect(tone, born).toBe('mixed');
      }
    }
    // A mixed period is never told by its burden alone.
    for (const t of composeSelf(c, w, now, nobody).time?.turns ?? []) {
      if (t.text.includes('不过')) continue;
      const x = c.decades.find((y) => t.when.startsWith(monthYear(w, y.start)));
      // A period of childhood has the calm wording.
      if (!x || !c.hourKnown || !directDecade(w, c, x, now)) continue;
      const j = judgeDecade(c, x);
      const sides = [j.stem, j.branch];
      const against = sides.some((s) => s.sign === 'good') && sides.some((s) => s.sign === 'bad');
      if (against && sides[0]!.theme !== sides[1]!.theme) expect.fail(`${born} ${t.when} ${t.text}`);
    }
    const ask = (id: string) => f.asks.find((a) => a.id === id)!;
    // "Not until" names the first good year of the list on the same page.
    const until = /(\d{4})年才/.exec(ask('job').text);
    if (until) {
      seen.until++;
      const first = f.ten[1]!.years.find((y) => y.sign === 'good')!.year;
      expect(Number(until[1]), born).toBe(first);
    }
    expect(ask('job').text, born).not.toMatch(/别冲动/);
    const gain = /(\d{4})年(?:钱|例外)/.exec(ask('rich').text);
    if (gain) expect(signs[2]!.get(Number(gain[1])), born).toBe('good');
    const loss = /(\d{4})年(?:漏财|会漏财)/.exec(ask('rich').text);
    if (loss) expect(signs[2]!.get(Number(loss[1])), born).toBe('bad');
    // A chart with few ways to money: a year that brings it is called the exception.
    if (/没有横财命|门路不多/.test(ask('rich').a)) {
      expect(ask('rich').text, born).not.toMatch(/顺，靠(外快|稳定的收入)/);
      if (ask('rich').text.includes('例外')) seen.rare++;
    }
    // What suits the reader, and the fields named beside it.
    const work = composeSelf(c, w, now, nobody).work;
    if (/当老板/.test(ask('boss').a) && !/^打工/.test(ask('boss').a))
      expect(work.text.join(''), born).not.toMatch(/打工比当老板划算|职位越高/);
  }
  // A check that nobody reaches proves nothing.
  for (const [name, count] of Object.entries(seen)) expect(count, name).toBeGreaterThan(50);
});

/** Words that belong to some situations only, with the situations that may read them. */
const jobs: [RegExp, (number | null)[]][] = [
  [/上司|跳槽|加薪|辞职|裸辞|正职|调动/, [0]],
  [/同事/, [0, 2]],
  [/履历|底薪/, [0, 3]],
  [/老客户|同行|营业额/, [1]],
];
const lovers: [RegExp, (number | null)[]][] = [
  [/单身|容易遇到人|先聊得开心|桃花年/, [0, null]],
  [/有对象|另一半|分手|两个人最合|越线/, [1, null]],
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
    /你会什么都|你容易(?!遇)|你习惯|你本来就|你平常|你从来|你不爱|你最会(?!做的)|你不会|你当老板|你不适合|闷坏|心一软|待久了你|懒得|太挑|你对孩子|你会为孩子|从小|自己硬拼/;
  for (const c of await people(400))
    if (c.hourKnown)
      for (const who of [nobody, { job: 0, love: 0 }, { job: 1, love: 1 }])
        expect(near(everything(c, who), habit)).toBeUndefined();
});
