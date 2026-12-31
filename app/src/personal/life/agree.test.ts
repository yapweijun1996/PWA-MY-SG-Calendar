// @vitest-environment node
// Every page about one person must agree with the others, for each situation. Readers found each of these faults on
// printed pages, so each check failed before its cause was repaired.
import { expect, test, vi } from 'vitest';
import { composeSelf, monthYear } from './compose';
import { composeFront, directDecade, directPage, pageAnswers, yearOf, yearRuns } from './direct';
import { direct } from './direct.zh';
import { judgeDecade, judgeYear, lifeRun, lastDirect, loveYears } from './luck';
import { addDays } from '../../domain/civil-date';
import { buildChart } from './facts';
import { built, nodeEngine } from './nodeEngine.fixture';
import { focus, nobody, now, people, w } from './people.fixture';
import { situation } from './situation.zh';

vi.mock('./circle.none', () => import('./circle.fixture'));
vi.setConfig({ testTimeout: 180_000 });

test.skipIf(!built)('one verdict for each period and each year, on every part of the page', async () => {
  const seen = { harder: 0, leak: 0, charm: 0, against: 0, best: 0, hardest: 0, until: 0, rare: 0 };
  for (const c of await people(1000)) {
    const f = composeFront(c, w, directPage(w, c, now)!, now, focus, nobody);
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
      // Two or more hard years after "better than now" are named, or the list of years would deny it.
      if (/好走|顺很多/.test(text)) {
        const from = decade.start.getUTCFullYear() + 1;
        const hard = f.ten[0]!.years.filter((y) => y.year >= from && y.sign === 'bad').length;
        if (hard > 1 && !/比较好走/.test(text)) {
          seen.against++;
          expect(text, born).toMatch(/不过.*还是累/);
        }
      }
      for (const [, year, word] of text.matchAll(/(\d{4})年(最顺|比较好走|要慢一点|最累)/g)) {
        expect(Number(year), born).toBeGreaterThanOrEqual(focus);
        // The change comes before the middle of the year, or the year belongs to the period before.
        expect(Date.UTC(Number(year), 8), `${born} ${text}`).toBeGreaterThan(decade.start.getTime());
        const { tone } = judgeYear(c, Number(year));
        if (word === '最顺') expect(tone, born).toBe('smooth');
        else if (word === '最累') expect(tone, born).toBe('heavy');
        else expect(tone, born).toBe('mixed');
      }
    }
    // The list of years never leaves out a year whose own title names the subject.
    for (const y of f.ten[0]!.years) {
      const { title, areas } = yearOf(c, y.year, w, d, nobody);
      if (/漏财/.test(title) && !/财神|越来越稳/.test(title)) {
        seen.leak++;
        expect(signs[2]!.get(y.year), `${born} ${y.year} ${title}`).toBe('bad');
      }
      if (judgeYear(c, y.year).love.kind === 'some') {
        seen.charm++;
        expect(areas[2]!.verdict + areas[2]!.text, born).not.toMatch(/没有心动|没有新面孔|心动少/);
      }
    }
    // One period has one title and one text, wherever it is told. A period that is over has only its name.
    for (const t of composeSelf(c, w, now, nobody).time?.turns ?? []) {
      const x = c.decades.find((y) => t.when.startsWith(monthYear(w, y.start)));
      if (!x || !c.hourKnown || !directDecade(w, c, x, now)) continue;
      const first = t.now ? f.now : f.turn?.decade === x ? f.turn : null;
      if (first) expect(t.title, born).toBe(first.title);
      if (t.now) expect(f.now!.text.startsWith(t.text), born).toBe(true);
      if (!t.now && !first) expect(t.text, born).toBe('');
    }
    // "Harder" needs a burden and "easier" needs help, or the sentence would not follow from its subjects.
    if (f.turn) {
      const j = judgeDecade(c, f.turn.decade);
      const signs = [j.stem.sign, j.branch.sign];
      if (j.tone === 'mixed' && f.turn.text.includes('比现在吃力')) {
        seen.harder++;
        expect(signs, `${born} ${f.turn.text}`).toContain('bad');
      }
      if (j.tone === 'mixed' && /换运.*比现在好走/.test(f.turn.text)) expect(signs, born).toContain('good');
    }
    // "Right now" is not said of a best period that has no good year left.
    if (/最旺的十年[^。]*，就是现在。|比较好走的十年[^。]*，就是现在。/.test(f.life?.text ?? '')) {
      const end = lifeRun(c)!.best.end.getUTCFullYear();
      expect(
        f.ten[0]!.years.some((y) => y.year < end && judgeYear(c, y.year).tone === 'smooth'),
        born,
      ).toBe(true);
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
    const gain = /(\d{4})年(?:钱|最多)/.exec(ask('rich').text);
    if (gain) expect(signs[2]!.get(Number(gain[1])), born).toBe('good');
    const loss = /(\d{4})年(?:漏财|会漏财)/.exec(ask('rich').text);
    if (loss) expect(signs[2]!.get(Number(loss[1])), born).toBe('bad');
    // A chart with few ways to money: a year that brings it is called the exception.
    if (/平时难有外快|门路不多/.test(ask('rich').a)) {
      expect(ask('rich').text, born).not.toMatch(/顺，靠(外快|稳定的收入)/);
      if (ask('rich').text.includes('平时少有')) seen.rare++;
    }
    // What suits the reader, and the fields named beside it.
    const work = composeSelf(c, w, now, nobody).work;
    if (/当老板/.test(ask('boss').a) && !/^打工/.test(ask('boss').a))
      expect(work.text.join(''), born).not.toMatch(/打工比当老板划算|职位越高/);
  }
  // A check that nobody reaches proves nothing.
  for (const [name, count] of Object.entries(seen)) expect(count, name).toBeGreaterThan(50);
});

test.skipIf(!built)(
  'a year of quarrels is never called nothing special, and ten years are never called one year',
  async () => {
    const seen = { mixed: 0, none: 0, hard: 0, good: 0, differs: 0, reason: 0, leaves: 0, keeps: 0 };
    const charts = await people(1000);
    // A full decade with no marked relationship year is rare. Include more births
    // on the same day pillar as a known quiet example, one cycle apart.
    const engine = await nodeEngine();
    const signal = new AbortController().signal;
    for (let i = 0; i < 1800 && charts.length < 1060; i++) {
      const date = addDays('1986-10-22', -60 * Math.floor(i / 12));
      const c = await buildChart(
        { name: '', city: 'SG', date, sex: 'female', minute: 120 * (i % 12), solar: false, policy: 1 },
        engine,
        signal,
      ).catch((e: Error) => {
        expect(e.message).toBe('boundary');
        return null;
      });
      if (
        c &&
        Array.from({ length: 10 }, (_, j) => judgeYear(c, focus + j)).every((y) =>
          ['some', 'meet', 'quiet'].includes(y.love.kind),
        )
      )
        charts.push(c);
    }
    for (const c of charts) {
      const born = c.pillars.map((p) => w.pair(p.stem, p.branch)).join(' ');
      const d = directPage(w, c, now)!;
      for (const love of [null, 0, 1]) {
        const who = { job: null, love };
        const f = composeFront(c, w, d, now, focus, who);
        const run = f.ten[3]!;
        const answer = f.asks.find((a) => a.id === 'love')!;
        const page = pageAnswers(c, w, now, who)!;
        const kinds = run.years.map((y) => ({ ...y, kind: judgeYear(c, y.year).love.kind }));
        const mixed = kinds.filter((y) => y.kind === 'strain').map((y) => y.year);
        const named = `${love === 1 ? '又爱又吵' : '容易心动却难定下来'}的是${yearRuns(mixed, w)}`;
        const at = `${born} ${love} ${answer.a} ${run.text}`;
        if (mixed.length) {
          seen.mixed++;
          expect(run.text, at).toContain(named);
          if (love === 1) expect(answer.a, at).toContain(named);
        }
        if (love !== 1) {
          const { all } = loveYears(c, focus, lastDirect(focus));
          const none = all.length === 0;
          for (const year of all) {
            expect(answer.a.split(w.yearName(year)), at).toHaveLength(2);
            expect(answer.text, at).not.toContain(w.yearName(year));
          }
          expect(answer.a + answer.text, at).not.toMatch(/[，。！？：、；]{2}/);
          expect(answer.a.includes(d.ask.loveNone), at).toBe(none);
          expect(answer.text.includes(d.ask.loveNoneNote), at).toBe(none);
          const hard = kinds.filter((y) => y.kind === 'clash').map((y) => y.year);
          if (hard.length) expect(answer.a, at).toContain(`别开始新恋情的是${yearRuns(hard, w)}`);
          if (mixed.length) expect(answer.a, at).toContain(`容易心动却难定下来的是${yearRuns(mixed, w)}`);
          for (const year of hard) expect(answer.why, at).toContain(`${year}年：${d.why.loveClash}。`);
          for (const year of mixed)
            expect(answer.why, at).toMatch(new RegExp(`${year}年：[^。]+可是那时的运又冲它`));
        }
        const marked = kinds.some((y) => y.sign !== 'flat') || mixed.length > 0;
        for (const y of kinds) if (y.kind === 'strain') expect(y.tag, at).toBe(d.ui.mixedTag);
        // The reason names each year of quarrels, and never a happy sign for one that breaks up.
        if (love === 1)
          for (const y of [...answer.a.matchAll(/最容易吵的先看([^；。]*)/g)].flatMap((m) =>
            m[1]!.match(/\d{4}/g)!,
          )) {
            seen.reason++;
            expect(answer.why, at).toContain(`${y}年：${d.why.loveClash}`);
          }
        // What leaves with the old period is not in the title of the new one.
        const leaves = /压着你的「(.*?)」会轻/.exec(f.turn?.text ?? '');
        if (leaves) {
          seen.leaves++;
          const to = judgeDecade(c, f.turn!.decade);
          for (const s of [to.stem, to.branch])
            if (s.sign === 'bad') expect(leaves[1]!.split('」和「'), at).not.toContain(d.things[s.god]![1]);
        }
        if (/只是「.*」还没走。|好在「.*」还在帮你/.test(f.turn?.text ?? '')) seen.keeps++;
        if (marked) expect(run.text, at).not.toContain(d.ui.runPair[2]);
        if (love === 1) {
          // The answer and the list agree whether there is anything to name.
          expect(answer.a === d.ask.pairNone, at).toBe(!marked);
          seen[marked ? (kinds.some((y) => y.sign === 'bad') ? 'hard' : 'good') : 'none']++;
        }
        // The clash of a period is a reason for a year of quarrels only.
        for (const y of kinds)
          expect(yearOf(c, y.year, w, d, who).why.includes('可是那时的运又冲它'), at).toBe(
            y.kind === 'strain',
          );
        if (f.turn) {
          const { start, end } = f.turn.decade;
          expect(page.nextTurn!.when, at).toBe(`下一个十年，${monthYear(w, start)}到${monthYear(w, end)}`);
          const first = f.ten[0]!.years.find((y) => y.year === start.getUTCFullYear());
          if (first && first.tag !== f.turn.tag) seen.differs++;
        }
        if (f.now) expect(page.now!.when, at).toContain('这个十年');
      }
    }
    // A subject that stays against the verdict is rare, but it exists.
    const { keeps, ...often } = seen;
    expect(keeps).toBeGreaterThan(0);
    for (const [name, count] of Object.entries(often)) expect(count, name).toBeGreaterThan(50);
  },
);

test('the lines about work, money and love leave the year itself to its headline', () => {
  const { work, mixed, moves } = situation;
  const strings = (x: unknown): string[] =>
    typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : [];
  const said = (x: unknown, bad: RegExp) => strings(x).filter((t) => bad.test(t));
  // Whether people help, praise or gather belongs to the headline, which can say the opposite.
  const people = /有人帮|没有人(会|帮|替)|有人撑|有人夸|人缘好|聚会多|应酬(多|变少)/;
  expect(said([work, mixed, moves, direct.money, direct.mixedMoney], people)).toEqual([]);
  // A purchase belongs to the line about money.
  expect(said([direct.love, direct.loveBy, direct.quietLove], /买房|贷款|大件|投资/)).toEqual([]);
});
