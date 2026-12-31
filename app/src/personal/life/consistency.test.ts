// @vitest-environment node
import { expect, test } from 'vitest';
import { adviceNow, composeSelf } from './compose';
import { composeFront, sayYear } from './direct';
import { direct } from './direct.zh';
import { judgeYear, judgeDecade, lifeRun } from './luck';
import { built } from './nodeEngine.fixture';
import { focus, now, nobody, people, w } from './people.fixture';
import { sayLeft } from './own';
import { readSelf } from './reading';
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
      expect(q.why).toContain({ steady: '按规矩做事更', free: '自己想办法更', both: '两边差不多' }[style]);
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
test('filtering a story keeps a quoted question intact', () => {
  const p = circle.person({ age: 30, pillars: [1, 2, 3, 4] }) as Person;
  const text = '他说：“几点出发？”多半没人回答。';
  const kept = forSituation({ ...p, core: { ...p.core, text } }, nobody)!.core;
  expect(kept.text).toBe('他说：“几点出发？”');
});
test.skipIf(!built)('money explains the deciding side for each named year', async () => {
  let count = 0;
  for (const c of await people(15)) {
    const q = composeFront(c, w, direct, now, focus, nobody).asks.find((x) => x.id === 'rich')!;
    for (const [, word] of q.text.matchAll(/(\d{4})年/g)) {
      const money = judgeYear(c, Number(word)).money;
      expect(q.why).toContain(word + '年');
      expect(q.why).toContain(w.gods[money.side.god]);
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
  for (const c of await people(15)) {
    const f = composeFront(c, w, direct, now, focus, nobody);
    const r = lifeRun(c)!;
    if (['level', 'easy', 'hard'].includes(r.shape)) continue;
    for (const d of [r.best, r.hardest])
      for (const date of [d.start, d.end])
        expect(f.life!.text).toContain(date.getUTCFullYear() + '年' + (date.getUTCMonth() + 1) + '月');
  }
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
          expect(new Set(same.map((a) => a.text)).size).toBe(3);
        }
      }
    }
  }
});
test.skipIf(!built)('single advice has no arbitrary meeting count', async () => {
  for (const c of await people(20)) expect(adviceNow(c, w, now, 0, 0).love?.text).not.toContain('见过三次');
});

test.skipIf(!built)('all four exceptions are named, even when consecutive', async () => {
  const c = (await people(1))[0]!;
  const d = c.decades.find((x) => judgeDecade(c, x).tone !== 'mixed')!;
  const tone = judgeDecade(c, d).tone === 'heavy' ? 'smooth' : 'heavy';
  const years = [2028, 2029, 2030, 2032].map(
    (year) => ({ ...judgeYear(c, year), tone }) as ReturnType<typeof judgeYear>,
  );
  const said = sayLeft(c, d, undefined, years, direct);
  for (const { year } of years) expect(said).toContain(String(year));
});
