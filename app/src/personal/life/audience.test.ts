// @vitest-environment node
import { appendFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { LifeContext, type Life } from './bits';
import { circleFor, personOf } from './circle';
import { answer, readyFor } from './cards';
import { cardOf, composeSelf, decadeCard, wordsFor } from './compose';
import { ageIn, buildChart } from './facts';
import { judgeYear, judgeDecade, speakers } from './luck';
import { readSelf, isKey, readYear, upcomingKeys } from './reading';
import { solarYear } from './solarYear';
import { schoolTime, youngQuestions } from './direct';
import { scenes } from './scenes.zh';
import { stageOf } from './stage';
import { direct } from './direct.zh';
import { built, nodeEngine } from './nodeEngine.fixture';
import { focus, now, w, people } from './people.fixture';
import { personWords } from './self.zh';
import { SelfPage } from './SelfPage';
import { Timeline } from './Timeline';
import { Chat } from './Talk';
import type { Ai } from './useAi';

const noop = () => {};
const pupils =
  /同事|上司|客户|加薪|跳槽|赚钱|投资|担保|老板|换跑道|桃花|升职|进修|创业|带孩子(?=\n)|找工作|退休|上班|工作和压力|收入|开销|生意|职位|合伙|寿命|为钱|谈感情/g;
const office =
  /上面的人|日报|上司|加薪|跳槽|升职|期限|换跑道|老板|同事|业绩|客户|职位|换工作|接难的项目|背锅|开价就|替你介绍生意|上班族|拿下订单/g;

async function sample(
  engine: Awaited<ReturnType<typeof nodeEngine>>,
  age: number,
  job: number | null,
  i: number,
  minute = (i * 73 + 605) % 1440,
  female = i % 2 === 1,
): Promise<Life> {
  const date = new Date(Date.UTC(2026 - age, 0, 1 + i)).toISOString().slice(0, 10);
  const person = {
    name: '',
    date,
    minute,
    city: 'MY-14',
    sex: female ? ('female' as const) : ('male' as const),
    solar: true,
    policy: 1 as const,
  };
  const build = () => buildChart(person, engine, new AbortController().signal);
  const chart = await build().catch((e: Error) => {
    if (e.message !== 'boundary' && e.message !== 'clock-change') throw e;
    person.minute = (person.minute + 360) % 1440;
    return build();
  });
  return {
    chart,
    w,
    now,
    saved: { person, job, love: null, look: null, partners: [], cards: [], fit: {} },
    glow: '',
    show: noop,
    update: noop,
  };
}
function render(value: Life, year = focus) {
  const tab = (child: React.ReactNode) => renderToStaticMarkup(h(LifeContext, { value }, child));
  const front = tab(h(Timeline, { year, ask: noop, setYear: noop, story: noop, deeper: noop }));
  const deep = tab(h(SelfPage, { full: noop }));
  return { front, deep };
}
const print = (html: string) =>
  html
    .replace(/<[^>]+>/g, '\n')
    .replace(/\n+/g, '\n')
    .trim();
const privateYouth = !!circleFor(w)?.young;
const readers = [
  [6, null],
  [11, null],
  [15, null],
  [17, null],
  [70, 5],
  [20, 4],
  [39, 2],
] as const;
test.skipIf(!built)(
  'scan both Chinese tabs, folded questions, suggested answers and every selectable year',
  async () => {
    const engine = await nodeEngine();
    const failures: Record<string, number> = {};
    for (const [age, job] of readers) {
      const minor = age < 18;
      if (minor && !privateYouth) continue;
      const hits: Record<string, number> = {};
      let repeats = 0,
        years = 0;
      for (let i = 0; i < 300; i++) {
        const value = await sample(engine, age, job, i);
        const { chart: c, saved } = value;
        const { front, deep } = render(value);
        const html = front + deep;
        const page = print(html);
        const more: string[] = [];
        const later: string[] = [];
        const check = (s: string) => {
          for (const word of s.match(minor ? pupils : office) ?? []) hits[word] = (hits[word] ?? 0) + 1;
        };
        const seen = new Set<string>();
        // A sentence belongs to the two tabs as seen together, including closed details.
        const self = composeSelf(c, w, now, saved);
        let unique = html;
        // Only the linked answer and its own heading may share a verdict. Keep all body text.
        for (const part of self.young ?? []) {
          const heading = part.id === 'me-core' ? 'h2' : 'h3';
          const title = '<' + heading + '>' + part.title + '</' + heading + '>';
          const card = deep.split('id="' + part.id + '"')[1]?.split('</article>')[0];
          const q = front.split('id="q-' + part.id.slice(3) + '"')[1]?.split('</article>')[0];
          if (
            !card?.includes(title) ||
            !(q?.includes('<h3>' + part.title + '</h3>') || q?.includes('<b>' + part.title + '</b>'))
          )
            throw new Error('Missing linked verdict ' + part.id);
          unique = unique.replace(
            'id="' + part.id + '"' + card,
            'id="' + part.id + '"' + card.replace(title, ''),
          );
        }
        const prose = print(
          unique.replace(/<button\b[^>]*>.*?<\/button>|<p class="foot[^"]*">.*?<\/p>/gs, ''),
        );
        for (const sentence of prose.split(/[。？！\n]/).map((s) => s.trim())) {
          if (sentence.length < 12) continue;
          if (seen.has(sentence)) {
            repeats++;
            if (repeats < 3) process.stderr.write('duplicate ' + age + ' ' + sentence + '\n');
          }
          seen.add(sentence);
        }
        check(page);
        for (const q of readyFor(c, w, now, focus)) {
          const a = answer(q, c, w, now, saved);
          more.push(
            a.title,
            a.say,
            ...(a.years ?? []).map((x) => x.title),
            ...(a.months ?? []).map((x) => x.tag),
            ...(a.shares ?? []).map((x) => x.name),
          );
        }
        if (!minor && self.match) {
          for (const part of [self.core, self.match, self.money, self.love!]) {
            if (!part.title.trim() || !part.text.join('').trim())
              throw new Error('Empty ' + part.id + ' ' + age + '/' + i);
            for (const line of [part.title, ...part.text]) {
              for (const [open, close] of [
                ['“', '”'],
                ['「', '」'],
              ] as const)
                if (line.split(open).length !== line.split(close).length)
                  throw new Error('Broken quote ' + part.id + ' ' + age + '/' + i);
            }
          }
        }
        more.push(...self.health.text);
        const periods = [];
        for (const d of c.decades) {
          const p = decadeCard(c, d, w, now, saved);
          if (minor && d.age < 18) {
            periods.push(p);
            const j = judgeDecade(c, d);
            if (!p.why.includes('「' + direct.tones[j.tone] + '」')) throw new Error('Wrong decade verdict');
          }
          (minor && d.age >= 18 ? later : more).push(p.when, p.title, p.text, p.tip ?? '');
        }
        let previous;
        const end = c.decades.at(-1)!.end.getUTCFullYear();
        for (let year = c.born.year; year <= end; year++) {
          const p = cardOf(c, year, w, now, saved);
          if (minor && year - c.born.year < 18) {
            const j = judgeYear(c, year);
            const theme = speakers(j)[0].theme;
            if (
              p.tag !== direct.tones[j.tone] ||
              !p.why.includes(['同伴', '表达', '分配', '规矩', '学习'][theme]!)
            )
              throw new Error('Wrong year verdict');
            if ([...periods, previous].some((x) => x && (x.title === p.title || x.text === p.text)))
              throw new Error('Year echoes another card');
            previous = p;
          }
          (minor && year - c.born.year >= 18 ? later : more).push(
            p.when,
            p.tag,
            p.title,
            p.text,
            p.tip,
            ...(p.areas ?? []).flatMap((a) => [a.name, a.verdict, a.text]),
          );
          years++;
        }
        check(more.join('\n'));
        if (process.env.LIFE_PRINT) {
          const text = [age, i, page, ...more, ...later].join('\n') + '\n';
          if (process.env.LIFE_PRINT === '1') process.stdout.write(text);
          else appendFileSync(process.env.LIFE_PRINT, text);
        }
      }
      process.stderr.write(JSON.stringify({ age, years, hits, repeats }) + '\n');
      failures[age] = Object.values(hits).reduce((a, b) => a + b, 0) + repeats;
    }
    expect(
      Object.values(failures).every((x) => x === 0),
      JSON.stringify(failures),
    ).toBe(true);
  },
  360000,
);

test.skipIf(!built)('career and youth navigation match visible answers', async () => {
  const engine = await nodeEngine();
  for (const age of [29, 65, 76])
    for (const job of [null, 0, 1, 2, 4, 5]) {
      const v = await sample(engine, age, job, 10);
      const { deep, front } = render(v);
      const show = job !== 5 && (age < 65 || job === 0 || job === 1);
      expect(deep.includes('id="me-work"')).toBe(show);
      expect(deep.includes(w.ui.jumps[4]! + '</button>')).toBe(show);
      if (!show) expect(front).not.toContain('id="q-trade"');
    }
  if (!privateYouth) return;
  for (const age of [8, 15, 17]) {
    const v = await sample(engine, age, null, 10);
    const { front, deep } = render(v);
    if (process.env.LIFE_SAMPLE) process.stderr.write(age + '\n' + print(front) + '\n');
    expect(deep).not.toMatch(/id="me-(now|time)"/);
    expect([...front.matchAll(/id="q-([^"]+)/g)].map((x) => x[1])).toEqual([
      'core',
      'study',
      'talent',
      'home',
      'raise',
      'trade',
    ]);
    expect(front).toContain(age === 8 ? '怎样引导？' : '跟朋友怎样相处？');
    expect(front).toContain('看一生每个十年');
    expect(front).not.toMatch(/哪几年钱|往前冲|适合进修/);
  }
});

// Compare the two rendered tabs, including folded answers. Keep verdicts and prose,
// excluding controls, prompts, footnotes and the static health disclaimer.
test.skipIf(!built || !process.env.LIFE_OVERLAP)(
  'whole-page sentence overlap by age',
  async () => {
    const engine = await nodeEngine();
    let seed = 20261231;
    const draw = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    const pageLines = (value: Life) => {
      const { front, deep } = render(value);
      const self = composeSelf(value.chart, w, now, value.saved);
      const notes = [
        w.luckTitle,
        w.luckNote,
        w.ui.healthWarn,
        personWords.care,
        personWords.type,
        direct.ui.tenSub,
        direct.ui.pick,
        w.ui.dot,
        w.ui.nowSub,
        w.ui.consider,
        w.ui.helpFields + '：',
        direct.ui.past,
        ...(self.sky?.text ?? []),
        ...(self.pupil ? self.type.text : []),
      ];
      const html = notes
        .reduce((page, note) => page.replaceAll(note, ''), front + deep)
        .replace(
          /<button\b[^>]*>.*?<\/button>|<p class="(?:foot|when|small soft(?! gap)|soft)[^"]*">.*?<\/p>|<h2 class="head">.*?<\/h2>/gs,
          '',
        )
        .replace(/<summary>.*?<b>/gs, '<b>')
        .replace(/<div class="recall">.*?<\/div>/gs, '');
      return new Set(
        print(html)
          .split(/[。？！\n]/)
          .map((x) => x.trim())
          .filter((x) => x.length >= 8),
      );
    };
    const share = (a: Set<string>, b: Set<string>, min = 12) => {
      const keep = (s: string) => s.length >= min;
      const union = [...new Set([...a, ...b])].filter(keep);
      expect(union.length).toBeGreaterThan(0);
      return union.filter((x) => a.has(x) && b.has(x)).length / union.length;
    };
    const frequency = new Map<string, number>();
    const pairs = 200;
    const bands = [
      [0, 12],
      [13, 17],
      [18, 29],
      [30, 49],
      [50, 64],
      [65, 89],
    ] as const;
    // Previous release, same fixture stream and optional provider, in percent.
    const randomBefore = [
      [4.815, 4.253],
      [4.527, 3.752],
      [7.051, 6.307],
      [6.853, 6.097],
      [6.624, 5.633],
      [5.335, 4.43],
    ];
    const sameBefore = [12.204, 12.325, 10.698, 9.893, 9.435, 8.712, 8.082];
    const situationBefore = [
      [10.406, 10.053, 9.446, 9.695, 9.143, 10.704, 8.942, 8.387, 10.043, 9.536, 10.927, 11.582],
      [9.307, 8.301, 10.426, 9.998, 7.623, 10.987, 9.152, 9.881, 8.993, 10.367, 8.581, 9.597],
      [7.348, 9.017, 10.332, 8.15, 8.373, 8.073, 9.264, 9.332, 8.781, 9.592, 9.022, 7.245],
      [7.717, 7.547, 7.766, 8.469, 8.744, 9.66, 9.711, 7.061, 7.521, 7.461, 7.371, 7.829],
    ];
    for (const [index, [low, high]] of bands.entries()) {
      let total = 0,
        long = 0;
      for (let pair = 0; pair < pairs; pair++) {
        const job = low < 18 ? null : draw(6);
        const love = low < 18 ? null : draw(2);
        const pages = [];
        const dates = new Set<number>();
        for (let k = 0; k < 2; k++) {
          const range = (high - low + 1) * 365;
          let offset = draw(range);
          while (dates.has(offset)) offset = draw(range);
          dates.add(offset);
          const value = await sample(
            engine,
            low + Math.floor(offset / 365),
            job,
            offset % 365,
            draw(1440),
            draw(2) === 1,
          );
          value.saved.love = love;
          const sentences = pageLines(value);
          for (const line of sentences) frequency.set(line, (frequency.get(line) ?? 0) + 1);
          pages.push(sentences);
        }
        const [a, b] = pages as [Set<string>, Set<string>];
        total += share(a, b, 8);
        long += share(a, b);
      }
      for (const [i, average] of [total, long].entries()) {
        const before = randomBefore[index]![i]!;
        const after = ((100 * average) / pairs).toFixed(3);
        process.stderr.write(
          `random ${low}-${high} ${i ? 12 : 8}+ ${privateYouth ? before.toFixed(3) + '% -> ' : ''}${after}%\n`,
        );
        if (privateYouth) expect.soft(Number(after)).toBeLessThanOrEqual(before);
      }
    }
    // Match the provider profile without its scene suffix, or the public month type. Both see 2027.
    for (const [index, [low, high]] of ([[6, 8], [9, 12], ...bands.slice(1)] as const).entries()) {
      if (low < 18 && !privateYouth) continue;
      const pending = new Map<string, Life>();
      const scores: number[] = [];
      let matching = 0;
      for (let i = 0; i < 3000 && scores.length < pairs; i++) {
        const value = await sample(
          engine,
          low + draw(high - low + 1),
          null,
          draw(365),
          draw(1440),
          draw(2) === 1,
        );
        const chart = value.chart;
        const profile =
          low < 18
            ? (
                circleFor(w)!.young!({ ...chart, age: ageIn(chart, now) }) as { ids: { core: string } } | null
              )?.ids.core.split(':')[0]
            : (personOf(chart, w, now)?.ids.core.split('-')[0] ?? String(readSelf(chart).type.god));
        if (!profile) throw new Error('Missing profile');
        const first = pending.get(profile);
        if (!first) {
          pending.set(profile, value);
          continue;
        }
        if (first.saved.person.date === value.saved.person.date) continue;
        pending.delete(profile);
        if (low < 18) {
          const short = (v: Life) =>
            youngQuestions(v.chart, w, now)!
              .filter(({ id }) => ['core', 'study', 'talent', 'trade'].includes(id))
              .map(({ a }) => a);
          const a = short(first),
            b = short(value);
          expect(a).toHaveLength(4);
          expect(b).toHaveLength(4);
          if (a.every((title, i) => title === b[i])) matching++;
        }
        const slot = scores.length;
        const pages = [first, value].map((v) => {
          if (low >= 18) {
            v.saved.job = slot % 6;
            v.saved.love = Math.floor(slot / 6) % 2;
          }
          return pageLines(v);
        });
        scores.push(share(pages[0]!, pages[1]!));
      }
      expect(scores).toHaveLength(pairs);
      if (low < 18) {
        process.stderr.write(
          `four titles ${low}-${high} ${matching}/${pairs} ${((100 * matching) / pairs).toFixed(1)}%\n`,
        );
        expect.soft(matching).toBe(0);
      }
      const pct = (scores.reduce((a, b) => a + b, 0) * 100) / pairs;
      if (low >= 18) {
        const choices = Array.from({ length: 12 }, (_, i) => {
          const bucket = scores.filter((_, j) => j % 12 === i);
          expect(bucket.length).toBeGreaterThanOrEqual(16);
          const value = (100 * bucket.reduce((a, b) => a + b, 0)) / bucket.length;
          const before = situationBefore[index - 3]![i]!;
          if (privateYouth) {
            expect.soft(value).toBeLessThan(15);
            expect.soft(Number(value.toFixed(3))).toBeLessThanOrEqual(before);
          }
          return (privateYouth ? before.toFixed(3) + '->' : '') + value.toFixed(3);
        });
        process.stderr.write(
          `same ${low}-${high} by job (single then partnered) % ` + choices.join('/') + '\n',
        );
      }
      process.stderr.write(
        `same ${low}-${high} 12+ ${privateYouth ? sameBefore[index]!.toFixed(3) + '% -> ' : ''}${pct.toFixed(3)}%\n`,
      );
      if (privateYouth) {
        expect.soft(pct).toBeLessThan(15);
        expect.soft(Number(pct.toFixed(3))).toBeLessThanOrEqual(sameBefore[index]!);
      }
    }
    process.stderr.write(JSON.stringify([...frequency].sort((a, b) => b[1] - a[1]).slice(0, 10)) + '\n');
  },
  180_000,
);

test.skipIf(!built)('children are spoken about throughout the reading', async () => {
  const engine = await nodeEngine();
  for (const age of [0, 6, 12]) {
    const v = await sample(engine, age, null, 10);
    const { front, deep } = render(v);
    const parts = composeSelf(v.chart, w, now, v.saved).all;
    for (const q of readyFor(v.chart, w, now, focus))
      expect(JSON.stringify(answer(q, v.chart, w, now, v.saved))).not.toContain('你');
    expect(print(front + deep) + JSON.stringify(parts)).not.toContain('你');
  }
});

test.skipIf(!built)(
  'upcoming highlights start at the first dot and use that year’s own verdict',
  async () => {
    const engine = await nodeEngine();
    const present = solarYear(now);
    let earlier = 0;
    for (let i = 0; i < 40; i++) {
      const value = await sample(engine, 6, null, i);
      const { chart, saved } = value;
      const years = Array.from({ length: 11 }, (_, j) => readYear(chart, present + j + 1));
      const dotted = years.filter(isKey);
      expect(upcomingKeys(chart, present, present + 11)).toEqual(dotted);
      const first = dotted[0]!;
      if (years.some((y) => y.weight > first.weight)) earlier++;
      const card = cardOf(chart, first.year, w, now, saved);
      expect(render(value, present).front).toContain(
        '<small>' + w.ui.nextKey(card.when) + '</small><b>' + card.title + '</b>',
      );
      expect(render(value, first.year).front).toContain(card.text);
    }
    expect(earlier).toBeGreaterThan(0);
  },
);

test.skipIf(!built || !privateYouth)(
  'year and decade scenes receive their own age while the voice stays current',
  async () => {
    const { chart } = await sample(await nodeEngine(), 15, null, 12);
    const reader = vi.spyOn(circleFor(w)!, 'youngTime');
    try {
      for (const age of [0, 5, 6, 15, 17]) {
        schoolTime(chart, w, now, chart.born.year + age);
        expect(reader).toHaveBeenLastCalledWith(expect.objectContaining({ age, teen: true, scope: 'year' }));
      }
      const birthday = new Date(chart.born.year + 3, chart.born.month - 1, chart.born.day);
      const before = new Date(birthday.getTime() - 86400000);
      for (const day of [before, birthday]) {
        schoolTime(chart, w, day, birthday.getFullYear());
        expect(reader).toHaveBeenLastCalledWith(
          expect.objectContaining({ age: day === before ? 2 : 3, teen: false, scope: 'year' }),
        );
      }
      const first = chart.decades[0]!;
      schoolTime(chart, w, now, first);
      expect(reader).toHaveBeenLastCalledWith(
        expect.objectContaining({ age: first.age, teen: true, scope: 'decade' }),
      );
    } finally {
      reader.mockRestore();
    }
  },
);

test.skipIf(!built)('one year and verdict have four bodies per situation and stage', async () => {
  const engine = await nodeEngine();
  // Hold the judged year constant so changes to the subject cannot masquerade as new prose.
  const y = judgeYear((await sample(engine, 36, 0, 16)).chart, focus);
  const four = (lines: string[]) => {
    expect(new Set(lines).size).toBe(4);
    expect(lines.join('')).not.toMatch(/[，。！？：、；]{2}|[@#&]|undefined|意外|生病|事故|去世/);
  };
  for (const age of [22, 36, 58, 71]) {
    const { chart } = await sample(engine, age, 0, 6);
    for (const job of [null, 0, 1, 2, 3, 4, 5]) {
      const variants = (love: number | null) =>
        [0, 1, 2, 3].map((me) => scenes({ ...chart, me }, { job, love, stage: stageOf(chart, now) }));
      const group = variants(0);
      for (const god of Array.from({ length: 10 }, (_, i) => i)) {
        four(group.map((x) => x.tip(god)));
        for (const sign of ['good', 'bad', 'flat'] as const) {
          const side = { ...y.stem, god, theme: Math.floor(god / 2), sign };
          four(group.map((x) => x.year(side)));
          four(group.map((x) => x.year(side, true)));
          four(group.map((x) => x.period(side)));
          four(group.map((x) => x.cash({ ...y.money, side, sign })));
          for (const moves of [false, true]) four(group.map((x) => x.job({ ...y.work, side, sign, moves })));
        }
      }
      for (let god = 0; god < 10; god++)
        for (const kind of ['both', 'meet', 'settle', 'quiet', 'some', 'strain', 'clash'] as const) {
          for (const love of [null, 0, 1]) {
            const lines = variants(love).map((x) =>
              x.love({ ...y, stem: { ...y.stem, god }, love: { ...y.love, kind } }),
            );
            four(lines);
            if (love) expect(lines.join('')).not.toMatch(/示好|认识你|新恋情|单身|交换联络/);
          }
        }
    }
  }
});

test.skipIf(!built)('the chat example and greeting match the audience at both age boundaries', async () => {
  const engine = await nodeEngine();
  const ai = { turns: [], live: null, draft: '', access: null, trouble: null } as unknown as Ai;
  for (const age of [6, 11, 12, 13, 17, 18]) {
    const value = await sample(engine, age, null, 10);
    value.saved.person.name = '我';
    for (const lang of ['zh-Hans', 'en', 'ms']) {
      const w = wordsFor(lang);
      const chat = renderToStaticMarkup(
        h(LifeContext, { value: { ...value, w } }, h(Chat, { ai, ask: noop, pickYear: noop })),
      );
      const hint =
        age < 13
          ? w.ai.childHint
          : age < 18
            ? w.ai.teenHint
            : lang === 'zh-Hans'
              ? direct.ui.hint
              : w.ai.hint;
      expect(chat).toContain('placeholder="' + hint + '"');
      if (age < 13) expect(chat).toContain(w.ai.parentGreet);
      if (age < 18) expect(chat).not.toContain(w.ai.hint);
    }
  }
});

test.skipIf(!built)(
  'the border warning and early childhood note precede the first card only when needed',
  async () => {
    const engine = await nodeEngine();
    for (const age of [0, 1, 2, 3, 18]) {
      const value = await sample(engine, age, null, 10);
      for (const lang of ['zh-Hans', 'en', 'ms']) {
        const w = wordsFor(lang);
        const edge = age < 13 ? w.ui.childEdge : w.ui.solarEdge;
        const { front, deep } = render({ ...value, w, chart: { ...value.chart, solarEdge: true } });
        expect(front.startsWith('<p class="tip">' + edge + '</p>')).toBe(true);
        expect(front.split(edge)).toHaveLength(2);
        expect(render({ ...value, w, chart: { ...value.chart, solarEdge: false } }).front).not.toContain(
          edge,
        );
        for (const page of [front, deep]) {
          expect(page.split(w.ui.baby)).toHaveLength(age < 3 ? 2 : 1);
          if (age < 3) expect(page.indexOf(w.ui.baby)).toBeLessThan(page.indexOf('<article'));
        }
      }
    }
  },
);

test.skipIf(!built)(
  'calendar decades cover each year once, including January and the years on either side',
  async () => {
    const value = await sample(await nodeEngine(), 11, null, 10);
    let january = 0;
    for (const chart of await people(45)) {
      const d = chart.decades[0]!;
      if (d.start.getUTCMonth() !== 0) continue;
      january++;
      const from = chart.decades[2]!.start.getUTCFullYear();
      const end = chart.decades.at(-1)!.end.getUTCFullYear();
      for (const year of [chart.born.year, from - 1, from, from + 9, end]) {
        const { front } = render({ ...value, chart, w: wordsFor('en') }, year);
        const begin =
          chart.decades
            .find((x) => x.start.getUTCFullYear() <= year && year < x.end.getUTCFullYear())
            ?.start.getUTCFullYear() ?? (year >= end ? end : chart.born.year);
        const strip = front.split('class="life"')[1]!.split('</div>')[0]!;
        expect(strip).toMatch(
          new RegExp('aria-pressed="true"><span>[^<]+</span><b>[^<]+</b><span>' + begin + '</span>'),
        );
        const buttons = front.split('class="years"')[1]!.split('</div>')[0]!;
        const years = [...buttons.matchAll(/<\/span>(\d{4})<\/button>/g)].map((m) => Number(m[1]));
        const length = begin < d.start.getUTCFullYear() ? d.start.getUTCFullYear() - begin : 10;
        expect(years).toEqual(Array.from({ length }, (_, i) => begin + i));
        for (const y of years)
          expect(buttons).toContain(
            '<span>' + (isKey(readYear(chart, y)) ? '●' : '') + '</span>' + y + '</button>',
          );
      }
    }
    expect(january).toBeGreaterThan(0);
    if (privateYouth) {
      const last = value.chart.born.year + 17;
      expect(render(value, last).front).toMatch(new RegExp('</span>' + last + '</button>'));
    }
  },
);
