// @vitest-environment node
// Every page about one person must agree with the others, for each situation. Readers found each of these faults on
// printed pages, so each check failed before its cause was repaired.
import { expect, test, vi } from 'vitest';
import { composeSelf, monthYear } from './compose';
import { composeFront, directDecade, directPage, yearOf } from './direct';
import { judgeDecade, judgeYear, lifeRun } from './luck';
import { built } from './nodeEngine.fixture';
import { focus, nobody, now, people, w } from './people.fixture';

vi.mock('./circle.none', () => import('./circle.fixture'));
vi.setConfig({ testTimeout: 60_000 });

test.skipIf(!built)('one verdict for each period and each year, on every part of the page', async () => {
  const seen = { leak: 0, charm: 0, against: 0, best: 0, hardest: 0, until: 0, rare: 0 };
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
      if (/好走|顺很多|熬到头/.test(text)) {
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
    // A mixed period is never told by its burden alone.
    for (const t of composeSelf(c, w, now, nobody).time?.turns ?? []) {
      if (/不过|好处还在，麻烦也还在/.test(t.text)) continue;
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
    const gain = /(\d{4})年(?:钱|最多)/.exec(ask('rich').text);
    if (gain) expect(signs[2]!.get(Number(gain[1])), born).toBe('good');
    const loss = /(\d{4})年(?:漏财|会漏财)/.exec(ask('rich').text);
    if (loss) expect(signs[2]!.get(Number(loss[1])), born).toBe('bad');
    // A chart with few ways to money: a year that brings it is called the exception.
    if (/没有横财命|门路不多/.test(ask('rich').a)) {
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
