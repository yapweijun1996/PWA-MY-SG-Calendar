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
import { readerFor, unpaid, workReader } from './stage';
import { byJob, situation } from './situation.zh';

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
        const from = decade.start.getUTCFullYear();
        const hard = f.ten[0]!.years.filter((y) => y.year >= from && y.sign === 'bad').length;
        if (hard > 1 && !/比较好走/.test(text)) {
          seen.against++;
          expect(text, born).toMatch(/不过.*还是累/);
        }
      }
      for (const [, year, word] of text.matchAll(/(\d{4})年(最顺|比较好走|要慢一点|最累)/g)) {
        expect(Number(year), born).toBeGreaterThanOrEqual(focus);
        expect(Number(year), born).toBeGreaterThanOrEqual(decade.start.getUTCFullYear());
        expect(Number(year), born).toBeLessThan(decade.end.getUTCFullYear());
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
    if (/平时难有外快|门路不多/.test(ask('rich').text)) {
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
        const full = answer.a + '。' + answer.text;
        expect(answer.a).not.toMatch(/[。；]/);
        const at = `${born} ${love} ${full} ${run.text}`;
        if (mixed.length) {
          seen.mixed++;
          expect(run.text, at).toContain(named);
          if (love === 1) expect(full, at).toContain(named);
        }
        if (love !== 1) {
          const { all } = loveYears(c, focus, lastDirect(focus));
          const none = all.length === 0;
          for (const year of all) {
            expect(full.split(w.yearName(year)), at).toHaveLength(2);
          }
          expect(full, at).not.toMatch(/[，。！？：、；]{2}/);
          expect(full.startsWith(d.ask.loveNone), at).toBe(none);
          expect(answer.text.includes(d.ask.loveNoneNote), at).toBe(none);
          const hard = kinds.filter((y) => y.kind === 'clash').map((y) => y.year);
          if (hard.length) expect(full, at).toContain(`别开始新恋情的是${yearRuns(hard, w)}`);
          if (mixed.length) expect(full, at).toContain(`容易心动却难定下来的是${yearRuns(mixed, w)}`);
          for (const year of hard) expect(answer.why, at).toContain(`${year}年：${d.why.loveClash}。`);
          for (const year of mixed)
            expect(answer.why, at).toMatch(new RegExp(`${year}年：[^。]+可是那时的运又冲它`));
        }
        const marked = kinds.some((y) => y.sign !== 'flat') || mixed.length > 0;
        for (const y of kinds) if (y.kind === 'strain') expect(y.tag, at).toBe(d.ui.mixedTag);
        // The reason names each year of quarrels, and never a happy sign for one that breaks up.
        if (love === 1)
          for (const y of [...full.matchAll(/最容易吵的先看([^；。]*)/g)].flatMap((m) =>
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
          expect(full.startsWith(d.ask.pairNone), at).toBe(!marked);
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

// Check what the reader actually sees, including both ends and the interior of a named run.
test.skipIf(!built)('named years and money counts agree with the squares for all 21 situations', async () => {
  const seen = new Set<string>();
  for (const c of await people(1000)) {
    const luck = Array.from({ length: 10 }, (_, i) => judgeYear(c, focus + i));
    for (const job of [null, ...w.situations.keys()]) {
      for (const love of [null, ...w.loves.keys()]) {
        const picked = { job, love };
        const who = readerFor(c, now, picked);
        const f = composeFront(c, w, direct, now, focus, picked);
        const ask = (id: string) => f.asks.find((a) => a.id === id)!;
        const check = (view: 'love' | 'money' | 'work', year: number, tag: string, line: string) => {
          const square = f.ten.find((x) => x.view === view)!.years.find((x) => x.year === year);
          if (square?.tag !== tag)
            throw new Error(`${view} ${year} expected ${tag}, saw ${square?.tag}: ${line}`);
          seen.add(view + tag);
        };
        const rich = ask('rich');
        const good = f.ten[2]!.years.filter((y) => y.tag === '旺');
        const income = good.filter((y) => {
          const god = luck[y.year - focus]!.money.side.god;
          return unpaid(who) ? god === 4 : god !== 9;
        });
        const count = Number(rich.a.match(/(\d+)年(?:钱顺|能多赚一笔)/)?.[1] ?? 0);
        expect(count, rich.a).toBe(good.length);
        expect(Number(rich.a.match(/(\d+)年能多赚一笔/)?.[1] ?? 0), rich.a).toBe(income.length);
        if (good.length) expect(rich.a).not.toMatch(/没看出|花光/);
        if (good.length > income.length) seen.add(income.length ? 'both' : 'saving');
        for (const [, year, word] of rich.text.matchAll(/(\d{4})年([^，。]*)/g)) {
          expect(word).toMatch(/^(钱|最多|能收回|有机会多赚|漏财|会漏财)/);
          check('money', Number(year), word!.includes('漏财') ? '漏' : '旺', rich.text);
        }
        const relationship = ask('love');
        for (const sentence of (relationship.a + '。' + relationship.text).split(/[。；]/)) {
          const tag = /又爱又吵|容易心动却难定下来/.test(sentence)
            ? '磨'
            : /最容易吵/.test(sentence)
              ? '吵'
              : /别开始新恋情/.test(sentence)
                ? '忌'
                : /最合、/.test(sentence)
                  ? '合'
                  : '旺';
          for (const [, from, to] of sentence.matchAll(/(\d{4})(?:到(\d{4}))?/g))
            for (let year = Number(from); year <= Number(to ?? from); year++)
              check('love', year, tag, sentence);
        }
        const work = ask('job') ?? ask('study');
        seen.add(work.id);
        const wording = byJob(situation.job, workReader(who));
        const sign = f.ten[1]!.years[0]!.sign;
        expect(work.q).toBe(wording.q(focus));
        expect(work.a).toBe(sign === 'bad' && luck[0]!.work.moves ? wording.moves : wording[sign]);
        for (const [year] of work.text.matchAll(/\d{4}/g)) {
          const tag =
            Number(year) !== focus
              ? '好'
              : work.a === wording.flat
                ? '平'
                : work.a === wording.good
                  ? '好'
                  : '难';
          check('work', Number(year), tag, work.text);
        }
      }
    }
  }
  for (const key of [
    'both',
    'saving',
    'job',
    'study',
    'money旺',
    'money漏',
    'love合',
    'love吵',
    'love磨',
    'love旺',
    'love忌',
    'work好',
    'work难',
    'work平',
  ])
    expect(seen).toContain(key);
});
