// @vitest-environment node
import { expect, test } from 'vitest';
import { adviceNow, composeSelf } from './compose';
import { composeFront, sayYear } from './direct';
import { direct } from './direct.zh';
import { signWord } from './own.zh';
import { judgeYear, judgeDecade, lifeRun } from './luck';
import { built } from './nodeEngine.fixture';
import { focus, now, nobody, people, w } from './people.fixture';
import { sayLeft } from './own';
import { told } from './scenes.zh';
import { readSelf } from './reading';
import { typeCard } from './self.zh';
import { forSituation } from './situation.zh';
import { circle } from './circle.fixture';
import type { Person } from './circle';

test.skipIf(!built)('all work choices explain the actual work style', async () => {
  const seen = new Set();
  for (const c of await people(60)) {
    const style = readSelf(c).workStyle;
    if (seen.has(style)) continue;
    seen.add(style);
    for (const job of [null, 0, 1, 2, 3, 4, 5]) {
      const q = composeFront(c, w, direct, now, focus, { job, love: null }).asks.find(
        (x) => x.id === 'boss',
      )!;
      expect(q.why).toContain(
        { steady: '按规矩的比较多', free: '自己想办法的比较多', both: '两边差不多' }[style],
      );
    }
  }
  expect(seen.size).toBe(3);
});
test('flat sides have their own subject in period and work reasons', () => {
  for (const [god, words] of direct.things.entries()) {
    expect(direct.why.brings(god, 'flat', god, 'flat')).toContain(words[2]);
    expect(direct.why.work(god, 'flat', '')).toContain(words[2]);
  }
});
test('a recurring theme makes no ranking claim', () => {
  expect(direct.peak.join('')).not.toMatch(/关键一年|最明显/);
});
test('a story is announced as an example, and goes as a whole when it does not fit the reader', () => {
  const p = circle.person({ age: 30, pillars: [1, 2, 3, 4] }) as Person;
  const text = '他说：“几点出发？”多半没人回答。你先去公司等。';
  const row = { ...p, core: { ...p.core, text, scene: true } };
  expect(forSituation(row, nobody)!.core.lines).toEqual(['比如，' + text]);
  expect(forSituation(row, { job: 5, love: null })!.core).toMatchObject({ title: p.core.title, lines: [] });
});
test('who fits and who does not are two separate lines', () => {
  const p = circle.person({ age: 30, pillars: [1, 2, 3, 4] }) as Person;
  const match = {
    title: '跟你最合的，是慢的人',
    text: '你等他。会吵的，是急的人。他催你。',
    why: '',
    scene: true,
  };
  const pair = { title: '你容易遇到急的人，出门常常吵', text: '他先走。', why: '', scene: true };
  const said = forSituation({ ...p, match, pair }, nobody)!;
  expect(said.match.lines).toEqual(['比如，你等他。', '跟你合不来的，是急的人。比如，他催你。']);
  expect(said.pair).toMatchObject({
    title: '出门常常吵',
    lines: ['比如，他先走。', '你容易遇到的，是急的人。'],
  });
});
test('the chart type is told in whole sentences, never as a bare noun beside a strength', () => {
  for (let god = 0; god < 10; god++)
    for (const level of ['strong', 'weak', 'even', 'follow'] as const)
      for (const older of [false, true]) {
        const card = typeCard(god, level, older, 1 + (god % 3));
        expect(card.title).toMatch(/^你(靠.+出头|这一生，靠.+走过来)$/);
        expect(card.line + card.text).toMatch(/。.+。$/);
        expect(card.title + card.line + card.text).not.toMatch(/偏弱|偏强|平衡|命格/);
      }
});
test.skipIf(!built)('money explains the deciding side for each named year', async () => {
  let count = 0;
  for (const c of await people(15)) {
    const q = composeFront(c, w, direct, now, focus, nobody).asks.find((x) => x.id === 'rich')!;
    for (const [, word] of q.text.matchAll(/(\d{4})年/g)) {
      const money = judgeYear(c, Number(word)).money;
      expect(q.why).toContain(word + '年');
      expect(q.why).toContain('「' + signWord(money.side.god, money.sign) + '」');
      count++;
    }
  }
  expect(count).toBeGreaterThan(10);
});
test.skipIf(!built)('no anonymous counteryears or redundant home explanation', async () => {
  for (const c of await people(120)) {
    const f = composeFront(c, w, direct, now, focus, nobody);
    expect([f.now?.text, f.turn?.text].join('')).not.toMatch(/有\d+年还是/);
    expect(composeSelf(c, w, now, nobody).home.text.join('')).not.toContain('讲的是你长大的那个家');
  }
});
test.skipIf(!built)('life dates use the boundaries of the named periods', async () => {
  const tones = new Set();
  for (const c of await people(160)) {
    const f = composeFront(c, w, direct, now, focus, nobody);
    const r = lifeRun(c)!;
    if (['level', 'easy', 'hard'].includes(r.shape)) continue;
    const heavy = r.hardestTone === 'heavy';
    tones.add(heavy);
    expect(f.life!.text).toContain(heavy ? '最难熬的，是' : '比较没那么顺的十年，是');
    expect(f.life!.why).toContain(`${r.best.age}岁开始的那十年，最帮得到你`);
    for (const d of [r.best, r.hardest])
      for (const date of [d.start, d.end])
        expect(f.life!.text).toContain(date.getUTCFullYear() + '年' + (date.getUTCMonth() + 1) + '月');
  }
  expect(tones.size).toBe(2);
});
test.skipIf(!built)('money and love distinguish readers without changing the verdict', async () => {
  const c = (await people(1))[0]!;
  for (let year = focus; year < focus + 60; year++) {
    const y = judgeYear(c, year);
    for (const love of [0, 1, null]) {
      const cards = [0, 1, 2, 4, 5].map((job) => sayYear(c, y, w, direct, { job, love }).areas);
      for (const i of [1, 2]) {
        for (const group of [
          [0, 1, 4],
          [2, 3, 4],
        ]) {
          const same = group.map((k) => cards[k]![i]!);
          // Without a known relationship, and in a mixed or quiet year, the text explains the title and not the job.
          const plain = i === 2 && (love === null || y.love.kind === 'some' || y.love.kind === 'quiet');
          expect(new Set(same.map((a) => a.text)).size).toBe(plain ? 1 : 3);
        }
      }
    }
  }
});
test.skipIf(!built)('single advice has no arbitrary meeting count', async () => {
  for (const c of await people(20)) expect(adviceNow(c, w, now, 0, 0).love?.text).not.toContain('见过三次');
});

test.skipIf(!built)(
  'exceptions inside the list of ten years are announced, and never with "but" twice',
  async () => {
    const c = (await people(1))[0]!;
    const d = c.decades.find((x) => judgeDecade(c, x).tone !== 'mixed')!;
    const tone = judgeDecade(c, d).tone === 'heavy' ? 'smooth' : 'heavy';
    const years = [1, 2, 3, 5]
      .map((i) => d.start.getUTCFullYear() + i)
      .map((year) => ({ ...judgeYear(c, year), tone }) as ReturnType<typeof judgeYear>);
    const said = sayLeft(c, d, years, direct);
    expect(said).toMatch(tone === 'heavy' ? /^不过也有累的年份/ : /^不过也有顺的年份/);
    expect(sayLeft(c, d, years, direct, direct.but)).toBe(said.slice(2));
  },
);

test.skipIf(!built)(
  'named years never escape the current or following period, even at the last turn',
  async () => {
    let named = 0;
    for (const c of await people(30)) {
      for (const date of [now, new Date(c.decades.at(-1)!.end.getUTCFullYear() - 2, 11, 31)]) {
        const f = composeFront(c, w, direct, date, date.getFullYear() + 1, nobody);
        for (const part of [f.now, f.turn]) {
          if (!part) continue;
          for (const y of part.text.match(/\d{4}/g) ?? []) {
            expect(judgeYear(c, Number(y)).decade).toBe(part.decade);
            named++;
          }
        }
      }
    }
    expect(named).toBeGreaterThan(0);
  },
);

test.skipIf(!built)('a year is told once: by its overview or by the area that owns the story', async () => {
  const seen = { owned: 0, empty: 0, turn: 0 };
  for (const c of await people(300)) {
    for (let year = focus; year < focus + 10; year++) {
      const y = judgeYear(c, year);
      const said = sayYear(c, y, w, direct, nobody);
      if (said.brief.length < said.text.length) seen.owned++;
      if (!said.brief) {
        seen.empty++;
        expect([y.stem, y.branch].some((side) => told[side.god]![side.sign])).toBe(true);
      }
      // Each part of the year stays on the page: in the overview, or as the half that an area speaks about.
      for (const half of ['上半年', '下半年'] as const)
        if (said.text.includes(half + '：'))
          expect(said.brief.includes(half + '：') || said.areas.some((a) => a.half === half)).toBe(true);
      expect(said.brief).not.toMatch(/半年：(?:[上下]半年：|$)/);
      // The card of the next period names its subject. The month and the verdicts stay with the year.
      if (y.starts) {
        seen.turn++;
        expect(said.brief).toContain('这一年会换运');
        expect(said.brief).not.toContain('主题');
      }
    }
  }
  expect(Math.min(...Object.values(seen))).toBeGreaterThan(20);
});
test.skipIf(!built)('a text never starts by saying its title again', async () => {
  for (const c of await people(120)) {
    const { life } = composeFront(c, w, direct, now, focus, nobody);
    if (!life) continue;
    expect(life.text).not.toMatch(/^最好的一段/);
    // Advice for the best period is for a reader who still has it.
    if (/已经走过了/.test(life.text)) expect(life.text).not.toContain('放手去做');
  }
});
