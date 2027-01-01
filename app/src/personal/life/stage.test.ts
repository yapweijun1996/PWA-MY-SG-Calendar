// @vitest-environment node
import { createHash } from 'node:crypto';
import { expect, test } from 'vitest';
import { circleFor } from './circle';
import { adviceNow, cardOf, composeSelf, decadeCard, wordsFor } from './compose';
import { composeFront, directPage, pageAnswers, sayRun, views } from './direct';
import { direct } from './direct.zh';
import { buildChart } from './facts';
import { judgeDecade, yearsOf } from './luck';
import { built, nodeEngine } from './nodeEngine.fixture';
import { focus, nobody, now, w } from './people.fixture';
import { callTool, loves, readBirth, situations } from './tools';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LifeContext, type Life } from './bits';
import { Timeline } from './Timeline';
import { SelfPage } from './SelfPage';
import { runAiTool, type AiPage } from './aiTools';
import { firstTopics, stageOf } from './stage';
import { defaultEvent } from './days';

const ages = {
  child: [0, 6, 12],
  teen: [13, 15, 17],
  young: [18, 22, 23, 24, 27, 29],
  middle: [30, 36, 39, 40, 47, 49],
  later: [50, 58, 64],
  elder: [65, 71, 90, 106],
};
const choices = [null, ...situations.keys()].flatMap((job) =>
  [null, ...loves.keys()].map((love) => ({ job, love })),
);
async function samples() {
  const engine = await nodeEngine();
  return Promise.all(
    Object.entries(ages).flatMap(([stage, list]) =>
      list.map(async (age, i) => {
        const birth = {
          date: age === 27 ? '1999-11-02' : `${2026 - age}-0${i + 2}-17`,
          time: age === 27 ? '08:15' : i === 2 ? null : i % 2 ? '15:20' : '10:45',
          sex: i % 2 && age !== 27 ? 'male' : 'female',
          place: 'MY-14',
        };
        const chart = await buildChart(readBirth(birth, 'birth', now), engine, new AbortController().signal);
        return { chart, stage, age, birth, engine };
      }),
    ),
  );
}
const hash = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
// Include all ten verdicts even where the old UI stopped early.
test.skipIf(!built)(
  'keeps the verdicts and the English and Malay readings',
  async () => {
    const list = await samples();
    // Public Chinese fallback, including third-person narration and neutral reasons for flat years.
    if (!circleFor(w)) {
      const minors = list
        .filter(({ age }) => age < 18)
        .map(({ chart: c }) => [
          c.decades.map((d) => decadeCard(c, d, w, now)),
          choices.map((r) => [
            composeSelf(c, w, now, r).all,
            adviceNow(c, w, now, r.job, r.love),
            cardOf(c, focus, w, now, r),
          ]),
          Array.from({ length: 90 }, (_, i) => cardOf(c, focus + i, w, now, nobody)),
        ]);
      // Only the newborn switches to following. Its words changed once more on 2027-01-02: nine sentences, checked one by one.
      expect(list.filter(({ chart }) => chart.level === 'follow').map(({ age }) => age)).toEqual([0]);
      expect(hash(minors)).toBe('4aed21ef3c0b185ee3a5ce7c398643022a40bdea711e63878a4a489207d3939c');
    }
    const tags = list.map(({ chart: c }) => [
      c.decades.map((d) => judgeDecade(c, d).tone),
      ...[null, 0, 1].map((love) =>
        views.map((v) =>
          sayRun(yearsOf(c, focus, focus + 9), v, w, direct, { job: null, love }).years.map((y) => y.tag),
        ),
      ),
    ]);
    const languages = ['en', 'ms'].map((lang) => {
      const words = wordsFor(lang);
      return hash(
        list.map(({ chart: c }) => [
          pageAnswers(c, words, now, nobody),
          cardOf(c, focus, words, now, nobody),
          c.decades.map((d) => decadeCard(c, d, words, now)),
          choices.map((r) => [composeSelf(c, words, now, r).all, adviceNow(c, words, now, r.job, r.love)]),
        ]),
      );
    });
    expect([hash(tags), ...languages]).toEqual([
      'b54bd21ca0f344a7b3a33c1fbbb6ce3248e517cb688da112e06b0d547ba457ef',
      '4fd18497f3d4673d11799e346a0867f5a6f5e878169844975575eb32be1daf5e',
      'd4e5196feca87aa6ee75b93f4224f04ef5f23b99c9bf4717be0455080875c73f',
    ]);
  },
  180_000,
);

const noop = () => {};
function pages(value: Life) {
  const render = (child: React.ReactNode) => renderToStaticMarkup(h(LifeContext, { value }, child));
  const front = render(h(Timeline, { year: focus, ask: noop, setYear: noop, story: noop, deeper: noop }));
  const self = render(h(SelfPage, { full: noop }));
  // Read the prose, including folded answers, without navigation, repeated notices or form labels.
  const sentences = (html: string) =>
    html
      .replace(/<button\b[^>]*>.*?<\/button>|<p class="foot[^"]*">.*?<\/p>/gs, '')
      .replace(/<[^>]+>/g, '\n')
      .split(/[。？！\n]/)
      .map((x) => x.trim())
      .filter(Boolean);
  return { front, first: sentences(front), deep: sentences(self) };
}
test.skipIf(!built)(
  'birthdays, work and love choices on the two tabs and in both tools',
  async () => {
    const byStage = new Map<string, Set<string>[]>();
    const failures = new Set<string>();
    for (const { chart, age, birth, stage, engine } of await samples()) {
      expect(stageOf(chart, now)).toBe(stage);
      for (const who of choices) {
        const { job, love } = who;
        const saved = {
          ...who,
          look: null,
          partners: [],
          fit: {},
          cards: [],
          person: readBirth(birth, 'birth', now),
        };
        const value = { chart, w, now, saved, glow: '', update: noop, show: noop };
        const { front, first, deep } = pages(value);
        if (job === null && love === null) {
          const list = byStage.get(stage) ?? [];
          list.push(new Set(first));
          byStage.set(stage, list);
        }
        const d = directPage(w, chart, now);
        expect(!!d).toBe(age >= 18);
        const answers = pageAnswers(chart, w, now, who);
        if (!d) {
          expect(composeSelf(chart, w, now, who).love).toBeNull();
          expect(first.join('')).not.toMatch(/恋爱|结婚|伴侣/);
          continue;
        }
        const f = composeFront(chart, w, d, now, focus, who);
        const ids = f.asks.map((a) => a.id);
        const expected =
          age < 30
            ? [
                ...(job === 5 ? [] : ['trade']),
                ...(job === 4 ? ['study'] : []),
                'love',
                'rich',
                ...(job === 4 ? [] : ['job']),
                'boss',
                'mate',
                'people',
              ]
            : age < 50
              ? ['job', 'rich', 'love', 'boss', 'mate', 'people']
              : age < 65
                ? ['rich', 'love', 'job', 'boss', 'mate', 'people']
                : ['rich', 'love', ...(job === 0 || job === 1 ? ['job', 'boss'] : []), 'people', 'mate'];
        const promoted = firstTopics(age, who, expected);
        expect(promoted).toHaveLength(3);
        expect(ids).toEqual([...promoted, ...expected.filter((id) => !promoted.includes(id))]);
        expect([...front.matchAll(/id="q-([^"]+)"/g)].map((m) => m[1])).toEqual([
          ids[1],
          ids[2],
          ids[0],
          ...ids.slice(3),
        ]);
        expect(front.match(/<details/g)).toHaveLength(
          ids.length - 3 + Number(!!f.now) + Number(!!f.turn) + 2,
        );
        expect(front.match(/class="ten"/g)).toHaveLength(2);
        expect(front).toContain('<h2 class="big">' + f.asks[0]!.a + '</h2>');
        expect(front).not.toContain('class="chips" role="group" aria-label="' + w.ui.nowSub + '"');
        for (const run of f.ten) {
          expect(run.years).toHaveLength(10);
          expect(run.years.map((y) => y.tag)).toEqual(
            sayRun(yearsOf(chart, focus, focus + 9), run.view, w, d, who).years.map((y) => y.tag),
          );
        }
        if (f.own) {
          const parts = composeSelf(chart, w, now, who);
          expect(parts.time).toBeNull();
          expect(parts.guide).toBeNull();
          expect(parts.love?.text.join('')).not.toMatch(/20[2-3]\d年/);
          expect(adviceNow(chart, w, now, job, love).lead).toBeNull();
        }
        if (age === 27) expect(f.year.title).not.toBe(f.now?.title);
        const all = [...first, ...deep];
        const at = `${age}/${job}/${love}`;
        for (const sentence of all)
          if (sentence.length >= 12 && all.indexOf(sentence) !== all.lastIndexOf(sentence))
            failures.add('repeat ' + age + ' ' + sentence);
        const prose = [
          ...all,
          ...f.ten[0]!.years.flatMap((y) => {
            const c = cardOf(chart, y.year, w, now, who);
            return [c.title, c.text, ...c.areas!.flatMap((a) => [a.verdict, a.text])];
          }),
        ].join(' ');
        const forbid = (r: RegExp) => {
          for (const word of prose.match(r) ?? []) failures.add(age + ' ' + word);
        };
        forbid(/升职无望|疾病|意外事故|寿命|手术|出轨|外遇|正官|七杀|食神|比肩|偏印|伤官|日支|月支|大运/g);
        if (age >= 65) forbid(/上司|跳槽|升职|存第一笔|换工作|和父母|你们的孩子/g);
        if (job === 2 || job === 4 || job === 5 || (job === null && (age <= 22 || age >= 65)))
          forbid(
            /上司|跳槽|加薪|业绩|店铺经营|门店负责人|客户|客人|熟客|老板|生意|合伙|开店|创业|换工作|公司|职位|带孩子|孩子像|孩子怕|孩子贴心/g,
          );
        const questions = f.asks.map(({ q, a, text, why }) => ({ question: q, answer: a, text, why }));
        expect(answers?.questions, at).toEqual(questions);
        const ai = await runAiTool('read_answers', '{}', value as unknown as AiPage);
        expect(JSON.parse(ai.output).questions, at).toEqual(questions);
        const external = await callTool(
          'bazi_reading',
          {
            birth,
            lang: 'zh-Hans',
            ...(job !== null && { situation: situations[job] }),
            ...(love !== null && { relationship: loves[love] }),
          },
          { now, engine },
        );
        expect(external.answers, at).toEqual(answers);
        expect(external.parts, at).toEqual(composeSelf(chart, w, now, who).all);
      }
    }
    for (const [stage, list] of byStage) {
      const rates = list.flatMap((a, i) =>
        list
          .slice(i + 1)
          .map((b) =>
            ((100 * [...a].filter((x) => b.has(x)).length) / new Set([...a, ...b]).size).toFixed(1),
          ),
      );
      process.stderr.write(
        stage + ' shared sentences, pairwise intersection / union (%) ' + rates.join(', ') + '\n',
      );
    }
    expect([...failures]).toEqual([]);
  },
  180_000,
);

test('a wedding starts only for a single adult under 50 or an unknown status at 24–39', () => {
  for (const age of [12, 17, 18, 23, 24, 39, 40, 49, 50, 65, 90]) {
    expect(defaultEvent(age, null, 'travel')).toBe('travel');
    expect([null, 0, 1].map((love) => defaultEvent(age, love))).toEqual([
      age >= 24 && age <= 39 ? 'marry' : 'move',
      age >= 18 && age < 50 ? 'marry' : 'move',
      'move',
    ]);
  }
});

test('saved choices set the three priorities before wording defaults', () => {
  const work = ['job', 'rich', 'love'];
  const loveFirst = ['love', 'job', 'rich'];
  const family = ['rich', 'love', 'job'];
  const retired = ['rich', 'love', 'people'];
  const order = (age: number, job: number | null, love: number | null, available = [...work, 'people']) =>
    firstTopics(age, { job, love }, available);
  expect(order(32, 1, 0)).toEqual(['rich', 'job', 'love']);
  expect(order(32, 3, 0)).toEqual(work);
  expect(order(22, 4, null, ['love', 'study', 'rich', 'people'])).toEqual(['study', 'love', 'rich']);
  expect(order(32, 5, 1)).toEqual(retired);
  expect(order(32, 2, 1)).toEqual(['love', 'rich', 'job']);
  for (const status of [null, 0]) expect(order(32, 2, status)).toEqual(family);
  expect(order(49, 0, 0)).toEqual(loveFirst);
  expect(order(50, 0, 0)).toEqual(work);
  expect(order(25, 0, null)).toEqual(work);
  expect(order(25, 0, 1)).toEqual(work);
  expect(order(22, null, null)).toEqual(loveFirst);
  expect(order(29, null, null)).toEqual(loveFirst);
  expect(order(29, null, 1)).toEqual(work);
  expect(order(30, null, null)).toEqual(work);
  expect(order(49, null, 0)).toEqual(loveFirst);
  expect(order(50, null, 0)).toEqual(family);
  expect(order(64, null, 1)).toEqual(family);
  expect(order(65, null, 0)).toEqual(retired);
  expect(order(65, 3, 1, retired)).toEqual(retired);
});
