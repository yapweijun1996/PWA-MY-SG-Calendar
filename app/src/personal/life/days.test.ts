// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { addDays } from '../../domain/civil-date';
import { newMoonOn } from '../../domain/sky-times';
import { loadEngine } from '../../wasm/engine';
import { decodeFacts } from '../../wasm/research';
import { circleFor, memberOf, type Member } from './circle';
import { wordsFor } from './compose';
import { dayFacts, events, loadPack, planDays, type DayAsk } from './days';
import type { Chart } from './facts';
import { judgeYear } from './luck';
import { built } from './nodeEngine.fixture';
import { people } from './people.fixture';

const pack = await loadPack();
const read = (path: string) => new URL(`../../../public/${path}`, import.meta.url);
const every = (from: string, to: string) => {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
};

test('new Moon days are the first days of the published lunar months, 2026 to 2036', () => {
  const { records } = JSON.parse(readFileSync(read('data/chinese-2026-2036.json'), 'utf8')) as {
    records: { date: string; month: number; day: number; leap?: boolean }[];
  };
  expect(records.length).toBeGreaterThan(4000);
  expect(records.filter((r) => newMoonOn(r.date) !== (r.day === 1)).map((r) => r.date)).toEqual([]);
  // The table of advice and the engine-free month need the dates that a reader can ask about.
  const near = records.filter((r) => r.date >= '2026-01-20' && r.date < '2032-01-01');
  const wrong = near.filter(
    (r) => dayFacts(pack, r.date).newYear !== (r.month === 1 && r.day < 3 ? r.day : 0),
  );
  expect(wrong.map((r) => r.date)).toEqual([]);
});

// The day page shows the table for the month that the engine names. A chosen day must read the same there.
const wasm = read('wasm/calendar_wasm.wasm');
test.skipIf(!existsSync(wasm))(
  'the solar month is the one of the engine on every day it covers',
  async () => {
    const engine = await loadEngine(readFileSync(wasm));
    const wrong = every('2026-01-01', '2028-12-31').filter((date) => {
      const query = {
        method: 'jie-date-v1',
        value: Math.round(Date.parse(`${date}T00:00:00Z`) / 86_400_000) + 2_440_588,
      } as const;
      const { month } = decodeFacts(query, engine.factFields(query))!;
      return month.status !== 'available' || month.value.branch !== dayFacts(pack, date).month;
    });
    expect(wrong).toEqual([]);
  },
);

const circle = circleFor(wordsFor('zh-Hans'));
const now = new Date('2026-12-29T04:00:00Z');
/** Invented people: only what this question reads. */
const person = (id: string, kin: number | null, age: number, year: number, day: number) => ({
  member: { id, name: `P${id}`, kin, age } as Member,
  chart: {
    pillars: [0, 0, 0].map((_, i) => ({ stem: 0, branch: [year, 0, day][i]! })),
    me: 0,
    help: [1, 2],
    level: 'weak',
    sure: true,
    roots: [0],
    side: 30,
    shares: [20, 20, 20, 20, 20],
    decades: [],
  },
});
test.skipIf(!circle || !built)(
  'a wedding day names the year that the timeline calls bad for love',
  async () => {
    const seen = { clash: 0, strain: 0, none: 0 };
    // The first weeks belong to the year before, because the year of the pillars starts in February.
    const yearOf = (date: string) => Number(date.slice(0, 4)) - (date.slice(5) < '02-04' ? 1 : 0);
    for (const chart of await people(150)) {
      const one = memberOf(chart, now, { id: '', name: '我', kin: null, taken: false });
      if (!circle!.days.events([one]).some((e) => e.id === 'marry')) continue;
      for (const date of ['2027-01-20', '2027-06-15', '2028-05-10']) {
        const ask: DayAsk = { event: 'marry', span: 30, weekend: false, date };
        const { asked } = planDays(circle!, pack, ask, [one], new Map([['', chart]]), now);
        const { kind } = judgeYear(chart, yearOf(date)).love;
        const note = asked!.lines.find((x) => /闹翻|又爱又吵/.test(x));
        if (kind === 'clash' || kind === 'strain') {
          seen[kind]++;
          const tail = kind === 'clash' ? '闹翻' : '又爱又吵';
          expect(note).toMatch(new RegExp(`${yearOf(date)}年.*我.*${tail}`));
        } else {
          seen.none++;
          expect(note).toBeUndefined();
        }
      }
    }
    for (const n of Object.values(seen)) expect(n).toBeGreaterThan(3);
  },
);

test.skipIf(!circle)(
  'no chosen day is forbidden, special or against anybody',
  async () => {
    let few = 0;
    for (let seed = 0; seed < 6; seed++) {
      const all = [
        person('0', null, 34, seed % 12, (seed * 5) % 12),
        person('1', 0, 33, (seed * 7 + 3) % 12, (seed * 11 + 1) % 12),
      ];
      const charts = new Map(all.map((p) => [p.member.id, p.chart as unknown as Chart]));
      for (const event of events)
        for (const span of [30, 365] as const)
          for (const weekend of [false, true]) {
            const ask: DayAsk = { event, span, weekend, date: '2027-02-14' };
            const r = planDays(
              circle!,
              pack,
              ask,
              all.map((p) => p.member),
              charts,
              now,
            );
            if (r.best.length < 3) few++;
            expect(r.asked!.date).toBe('2027-02-14');
            for (const c of r.best) {
              const f = dayFacts(pack, c.date);
              expect(f.says[event]).toBe('good');
              expect(f.special).toEqual([]);
              if (event !== 'travel') expect(f.newYear).toBe(0);
              for (const p of all) expect(Math.abs(p.chart.pillars[0]!.branch - f.branch)).not.toBe(6);
              if (weekend) expect([0, 6]).toContain(f.weekday);
              expect(c.date > '2026-12-29' && c.date <= addDays('2026-12-29', span)).toBe(true);
            }
            if (r.worst) expect(dayFacts(pack, r.worst.date).says[event]).toBe('avoid');
          }
    }
    // Mostly weekends within one month.
    expect(few).toBeGreaterThan(0);
  },
  180_000,
);
