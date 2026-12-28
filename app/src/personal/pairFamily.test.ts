import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { test, expect, vi } from 'vitest';
import { PairFamily, familyTitle } from './PairFamily';
import { emptySurvey, type Survey } from './PairSurvey';
import { familyCases, familyLabels } from './pairFamilyLabels';
import { surveyScenes } from './pairSurveyLabels';
import type { Couple } from './pairReadingRules';
import type { Pillar } from './protocol';
import type { Locale } from '../data/repository';

const missing: Pillar = { unavailable: 'context' };
function chart(day: Pillar) {
  return {
    pillars: [missing, missing, day, missing],
    hourBasis: null,
    solarMinute: null,
    solarDayShift: 0,
    correction: null,
  };
}
const charts: Couple = [
  chart({ stem: 6, branch: 4, element: 3, tenGod: null, period: null }),
  chart({ stem: 1, branch: 9, element: 0, tenGod: null, period: null }),
];
function shared(): Survey {
  return {
    stage: 'results',
    answers: [
      [0, 1, 0, 1, 0, 0],
      [0, 0, 0, 0, 1, 1],
    ],
    consent: [true, true],
  };
}
function view(survey: Survey, print = false, locale: Locale = 'zh-Hans', source = charts) {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(createElement(PairFamily, { survey, charts: source, locale, print }));
  return host;
}

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'scenario changes only affect practice and choose two relevant revealed answers in %s',
  (locale) => {
    const host = document.createElement('div');
    const root = createRoot(host);
    const survey = shared();
    const options = surveyScenes(locale);
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    try {
      act(() => root.render(createElement(PairFamily, { locale, survey, charts })));
      expect(host.querySelector('h3')?.textContent).toBe(familyTitle(locale));
      expect(host.querySelectorAll('button[data-family]')).toHaveLength(4);
      expect(host.querySelector('[aria-pressed="true"]')?.getAttribute('data-family')).toBe('couple');
      for (const scene of familyCases(locale)) {
        const button = host.querySelector<HTMLButtonElement>('[data-family="' + scene.id + '"]')!;
        act(() => button.click());
        expect(button.getAttribute('aria-pressed')).toBe('true');
        expect(host.querySelectorAll('[aria-pressed="true"]')).toHaveLength(1);
        const article = host.querySelector<HTMLElement>('.pfm-detail')!;
        expect(article.dataset.scene).toBe(scene.id);
        for (const text of [scene.issue, scene.say, scene.reply, scene.trial, scene.review])
          expect(article.textContent).toContain(text);
        const rows = host.querySelectorAll<HTMLElement>('.pfm-answer');
        expect(host.querySelector('.pfm-bridge')?.textContent).toContain(scene.bridge);
        expect(Array.from(rows, (row) => row.dataset.topic)).toEqual(scene.topics);
        for (const row of rows) {
          const index = options.findIndex((q) => q.id === row.dataset.topic);
          const first = survey.answers[0][index]!,
            second = survey.answers[1][index]!;
          expect(row.dataset.match).toBe(String(first === second));
          expect(row.textContent).toContain(options[index]!.choices[first]);
          expect(row.textContent).toContain(options[index]!.choices[second]);
        }
      }
      expect(survey).toEqual(shared());
      expect(host.querySelector('.pfm-print-note')?.textContent).toBe(familyLabels(locale).privacy);
      act(() => root.render(createElement(PairFamily, { locale, survey, charts, print: true })));
      expect(host.querySelector('.pair-family.is-print')).not.toBeNull();
      expect(host.querySelector('button,input,[aria-live],[aria-pressed],.pfm-voices')).toBeNull();
      expect(host.querySelectorAll('.pfm-detail')).toHaveLength(4);
      expect(
        Array.from(host.querySelectorAll<HTMLElement>('.pfm-answer'), (row) => row.dataset.topic),
      ).toEqual(['conflict', 'parents']);
      expect(host.textContent).not.toMatch(/undefined|null|NaN/);
    } finally {
      act(() => root.unmount());
      vi.unstubAllGlobals();
    }
  },
);

test('BaZi stays traceable with missing hours and falls back without predicting when a day is missing', () => {
  const partial = view(emptySurvey()).querySelector('.pfm-chart')!.textContent;
  expect(partial).toContain('PAIR-DAY-1');
  expect(partial).toContain('辰和酉');
  expect(partial).toContain('六合');
  expect(partial).toContain('时柱');
  const data = view(shared(), false, 'zh-Hans', [charts[0], chart(missing)]);
  expect(data.querySelector('.pfm-chart')!.textContent).not.toContain('六合');
  expect(data.querySelector('.pfm-chart')!.textContent).toContain('女方');
  expect(data.querySelectorAll('.pfm-answer')).toHaveLength(2);
  expect(data.querySelector('.pfm-detail')).not.toBeNull();
});

test('without two consents and explicit reveal neither mode leaks answers or chooses survey advice', () => {
  for (const print of [true, false]) {
    const baseline = view(emptySurvey(), print);
    expect(baseline.querySelector('.pfm-answer')).toBeNull();
    expect(baseline.querySelector('.pfm-survey')!.textContent).toContain(familyLabels('zh-Hans').noAnswers);
    for (const candidate of [
      { ...shared(), stage: 'consent' as const },
      { ...shared(), consent: [true, false] as [boolean, boolean] },
    ]) {
      expect(view(candidate, print).textContent).toBe(baseline.textContent);
    }
  }
});

test('first disagreement takes priority, and agreement uses the actual shared preference', () => {
  const survey = shared();
  const scenes = surveyScenes('en');
  const action = () => view(survey, false, 'en').querySelector('.pfm-survey .pfm-practice')!.textContent;
  expect(action()).toContain(scenes[1].actions[2]);
  survey.answers[1][1] = 1;
  expect(view(survey).querySelector('.pfm-bridge')).toBeNull();
  expect(action()).toContain(scenes[0].actions[0]);
  survey.answers[0][0] = 1;
  survey.answers[1][0] = 1;
  expect(action()).toContain(scenes[0].actions[1]);
});
