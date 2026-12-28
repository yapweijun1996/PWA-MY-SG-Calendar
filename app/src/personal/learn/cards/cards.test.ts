import { expect, test } from 'vitest';
import {
  learnLocales,
  relationIds,
  stageIds,
  stateIds,
  termIds,
  themeIds,
  topicIds,
  type Card,
  type Text,
} from '../contract';
import { content } from './index';

// Keep ordinary words like "money" available for explaining the limits of a reading.
const forbidden = {
  'zh-Hans': [
    /病|疾患|死|去世|亡故|身亡|寿命|短命|长寿/u,
    /必定|必然|一定会|注定|将会|预言|预测|预示|预兆|财运|婚运|转运/u,
  ],
  en: [
    /\b(?:ill|illness\w*|sick\w*|disease\w*|death\w*|die[sd]?|dying|dead|lifespan|longevity)\b/iu,
    /\b(?:will|destined|predict\w*|forecast\w*|guarantee\w*|luck\w*|remed(?:y|ies))\b/iu,
  ],
  ms: [
    /\b(?:sakit|penyakit|kesakitan|mati|kematian|meninggal|maut|hayat|ajal)\b/iu,
    /\b(?:akan|pasti|ditakdirkan|ramal\w*|meramal\w*|diramal\w*|tuah|nasib)\b/iu,
  ],
};
const han = /\p{Script=Han}/u;

function checkKeys(record: object, keys: readonly string[]) {
  expect(Object.keys(record).sort()).toEqual([...keys].sort());
}

function checkText(text: Text) {
  checkKeys(text, learnLocales);
  expect(new Set(Object.values(text)).size).toBe(learnLocales.length);
  for (const locale of learnLocales) {
    const line = text[locale];
    expect(line.trim()).not.toBe('');
    expect(line).toBe(line.trim());
    for (const pattern of forbidden[locale]) expect(line).not.toMatch(pattern);
    if (locale === 'zh-Hans') {
      expect(line).toMatch(han);
      expect([...line].length, line).toBeLessThanOrEqual(45);
    } else {
      expect(line.replace(/\([^()]*\)/gu, '')).not.toMatch(han);
      expect(line.split(/\s+/u).length, line).toBeLessThanOrEqual(32);
    }
  }
}

function sentenceCount(line: string) {
  return line.match(/[.!?。！？]/gu)?.length ?? 0;
}

test('every entry has short trilingual text and every card has a source and awaits review', () => {
  const ids = new Set<string>();
  function checkCard(card: Card) {
    expect(card.id).toMatch(/^[a-z]+(?:\.[a-z]+)+$/u);
    expect(ids.has(card.id), card.id).toBe(false);
    ids.add(card.id);
    expect(Object.hasOwn(content.sources, card.source), card.id).toBe(true);
    expect(content.sources[card.source]!.title.trim()).not.toBe('');
    expect(card.review).toBe('pending');
    expect(['shared', 'school', 'project']).toContain(card.certainty);
    checkText(card.text);
    for (const line of Object.values(card.text)) {
      expect([1, 2], line).toContain(sentenceCount(line));
    }
  }

  expect(content.pillars).toHaveLength(4);
  for (const { name, meaning } of content.pillars) {
    checkText(name);
    checkCard(meaning);
  }
  expect(content.elements).toHaveLength(5);
  for (const { name, picture } of content.elements) {
    checkText(name);
    checkCard(picture);
  }
  expect(content.dayMasters).toHaveLength(10);
  for (const master of content.dayMasters) checkCard(master);

  checkKeys(content.terms, termIds);
  for (const { name, meaning } of Object.values(content.terms)) {
    checkText(name);
    checkText(meaning);
  }
  checkKeys(content.topics, topicIds);
  for (const { name, question, how } of Object.values(content.topics)) {
    checkText(name);
    checkText(question);
    checkCard(how);
    for (const line of Object.values(how.text)) expect(sentenceCount(line), line).toBe(1);
  }
  for (const collection of [content.meanings, content.reflections]) {
    checkKeys(collection, topicIds);
    for (const byStage of Object.values(collection)) {
      checkKeys(byStage, stageIds);
      for (const card of Object.values(byStage)) checkCard(card);
    }
  }
  checkKeys(content.states, themeIds);
  for (const byState of Object.values(content.states)) {
    checkKeys(byState, stateIds);
    for (const card of Object.values(byState)) checkCard(card);
  }
  checkKeys(content.relations, [...relationIds, 'none']);
  for (const relation of Object.values(content.relations)) checkCard(relation);
});

test('state cards distinguish chart shares from daily life and leave unknown birth times open', () => {
  for (const theme of themeIds) {
    const states = content.states[theme];
    for (const { text } of Object.values(states)) {
      expect(text['zh-Hans']).not.toMatch(/[%％]|孩子|儿童|成人|长者/u);
      expect(text.en).not.toMatch(/%|\b(?:child|adult|elder)\w*/iu);
      expect(text.ms).not.toMatch(/%|\b(?:anak|kanak|dewasa|warga emas)\b/iu);
    }
    expect(states.absent.text['zh-Hans']).toContain('不代表');
    expect(states.absent.text.en).toMatch(/doesn[’']t mean|does not mean/iu);
    expect(states.absent.text.ms).toContain('tidak bermakna');
    expect(states.open.text['zh-Hans']).toContain('出生时间');
    expect(states.open.text.en).toMatch(/time of birth|birth time/iu);
    expect(states.open.text.ms).toContain('waktu lahir');
  }
  const money = content.states.wealth.absent.text;
  expect(money['zh-Hans']).toContain('没有钱');
  expect(money.en).toContain('no money');
  expect(money.ms).toContain('tiada wang');
});

test('each quiz has three distinct choices, a valid answer and one sentence explaining it', () => {
  expect(content.quizzes.length).toBeGreaterThanOrEqual(6);
  const positions = new Set<number>();
  for (const { question, choices, answer, why } of content.quizzes) {
    checkText(question);
    checkText(why);
    expect(choices).toHaveLength(3);
    for (const choice of choices) checkText(choice);
    for (const locale of learnLocales) {
      expect(new Set(choices.map((choice) => choice[locale])).size).toBe(3);
      expect(sentenceCount(why[locale]), why[locale]).toBe(1);
    }
    expect([0, 1, 2]).toContain(answer);
    positions.add(answer);
  }
  expect(positions.size).toBe(3);
});
