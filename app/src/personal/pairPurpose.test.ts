import { expect, test } from 'vitest';
import { pairPurpose, pairPurposes, type PairPurpose } from './pairPurpose';

test('five purpose IDs preserve their order and the open view stays uncommitted', () => {
  expect(pairPurposes).toEqual(['open', 'introduce', 'unattached', 'consider', 'together']);
  const model = pairPurpose('zh-Hans', 'open');
  expect(Object.values(model.options)).toEqual([
    '不设前提',
    '帮人牵线',
    '还没在一起',
    '考虑交往',
    '已在一起',
  ]);
  expect(model).toMatchObject({
    label: '查看目的',
    title: '两个人配不配？',
    answer: '光凭八字看不出两个人是否合适。',
    topic: '从哪看起',
    ask: '可以这样问',
    basis: '排盘依据',
    depth: '解读深度',
    simple: '简约',
    advanced: '高级',
  });
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'each purpose has its own invitation and limits in %s, with no invented history',
  (locale) => {
    const read = (choice: PairPurpose) => pairPurpose(locale, choice);
    const initial = read('open');
    expect(initial).toMatchObject({ question: null, advice: null });
    expect(Object.keys(initial.options)).toEqual(pairPurposes);
    expect(new Set(Object.values(initial.options)).size).toBe(5);
    const models = pairPurposes.map(read);
    for (const model of models) {
      expect(model.options).toEqual(initial.options);
      expect(model.answer).toMatch(/八字|BaZi|பா ஸி/u);
      expect(model.title).toMatch(/[?？]$/u);
      for (const field of ['label', 'topic', 'ask', 'basis', 'depth', 'simple', 'advanced'] as const) {
        expect(model[field].trim()).not.toBe('');
        expect(model[field]).toBe(initial[field]);
      }
      expect([model.title, model.answer, model.question, model.advice].join(' ')).not.toMatch(
        /婚宴|预算|上次|同居|晚饭|wedding|budget|last time|dinner|majlis|bajet|makan malam|திருமண|செலவு|இரவு உணவு/iu,
      );
    }
    for (const model of models.slice(1)) {
      expect(model.question).toMatch(/[?？]$/u);
      expect(model.advice).toMatch(/[。.]$/u);
      expect(model.question).not.toMatch(/八字|BaZi|பா ஸி/u);
    }
    for (const field of ['title', 'answer', 'question', 'advice'] as const)
      expect(new Set(models.map((model) => model[field])).size).toBe(5);
    expect(read('introduce').advice).toMatch(/同意|both to say yes|persetujuan|சம்மதித்த/u);
    expect(read('unattached').advice).toMatch(/不追问|space|ruang|வற்புறுத்த வேண்டாம்/u);
    expect(read('consider').advice).toMatch(
      /两人都愿意|both want|kedua-duanya mahu|இருவருக்கும் விருப்பமிருந்தால்/u,
    );
    expect(read('together').advice).toMatch(/愿不愿意|Ask before|persetujuan|சம்மதம்/u);
    expect(read('open')).toEqual(initial);
  },
);
