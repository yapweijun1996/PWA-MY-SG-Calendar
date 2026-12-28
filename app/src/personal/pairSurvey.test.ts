import { act, createElement, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { emptySurvey, PairSurvey, surveyReady, surveyTitle, type Survey } from './PairSurvey';
import { surveyScenes } from './pairSurveyLabels';

test('both turns stay separate and every reveal requires fresh consent from both people', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  let current = emptySurvey();
  function Exercise() {
    const [survey, set] = useState(emptySurvey);
    current = survey;
    return createElement(PairSurvey, { locale: 'zh-Hans', survey, onChange: set });
  }
  const one = (s: string) => host.querySelector<HTMLElement>(s)!;
  const click = async (s: string) => act(async () => one(s).click());
  const fill = async (choice: number) => {
    for (let i = 0; i < 6; i++)
      await click('.psv-question[data-index="' + i + '"] input[value="' + choice + '"]');
    await click('.psv-finish');
  };
  const print = () => renderToStaticMarkup(createElement(PairSurvey, { locale: 'en', survey: current }));
  try {
    await act(async () => root.render(createElement(Exercise)));
    expect(one('.psv-finish').hasAttribute('disabled')).toBe(true);
    await fill(0);
    expect(one('.pair-survey').dataset.stage).toBe('handoff');
    expect(one('input')).toBeNull();
    expect(host.textContent).not.toContain('一起出去走走');
    expect(print()).toBe('');
    await click('.psv-start');
    expect(one('input:checked')).toBeNull();
    await fill(1);
    expect(host.textContent).not.toContain('一起出去走走');
    expect(one('.psv-result')).toBeNull();
    await click('.psv-consent[data-side="1"]');
    expect(one('.psv-reveal').hasAttribute('disabled')).toBe(true);
    await click('.psv-consent[data-side="0"]');
    expect(surveyReady(current)).toBe(false);
    expect(print()).toBe('');
    await click('.psv-reveal');
    expect(surveyReady(current)).toBe(true);
    expect(host.querySelectorAll('[data-match="false"]')).toHaveLength(6);
    expect(print()).toContain('pair-survey is-print');
    await click('.psv-redo[data-side="0"]');
    expect(print()).toBe('');
    expect(one('input:checked')).toBeNull();
    await fill(1);
    expect(current.consent).toEqual([false, false]);
    expect(one('.psv-reveal').hasAttribute('disabled')).toBe(true);
    await click('.psv-consent[data-side="0"]');
    await click('.psv-consent[data-side="1"]');
    await click('.psv-reveal');
    expect(host.querySelectorAll('[data-match="true"]')).toHaveLength(6);
    await click('.psv-redo[data-side="1"]');
    expect(surveyReady(current)).toBe(false);
    await click('.psv-clear');
    expect(current).toEqual(emptySurvey());
    expect(one('input:checked')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

test('incomplete or invalid answers and missing consent cannot render even at the results stage', () => {
  const s = emptySurvey();
  s.stage = 'results';
  s.answers[0].fill(0);
  s.answers[1].fill(1);
  for (const consent of [
    [true, false],
    [false, true],
  ] as const)
    expect(surveyReady({ ...s, consent: [...consent] })).toBe(false);
  s.consent = [true, true];
  for (const missing of [
    [null, 1, 0, 1, 1, 1],
    [0, 1],
    [1, 1, 1, 1, 1, 1, 1],
    Array(6),
    [2, 1, 1, 1, 1, 1],
  ]) {
    s.answers[0] = missing as Survey['answers'][0];
    expect(surveyReady(s)).toBe(false);
    expect(renderToStaticMarkup(createElement(PairSurvey, { locale: 'zh-Hans', survey: s }))).toBe('');
  }
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'all six topics give answers and one action for each pair in %s',
  (locale) => {
    for (const a of [0, 1] as const)
      for (const b of [0, 1] as const) {
        const survey = emptySurvey();
        survey.stage = 'results';
        survey.consent = [true, true];
        survey.answers[0].fill(a);
        survey.answers[1].fill(b);
        const host = document.createElement('div');
        host.innerHTML = renderToStaticMarkup(createElement(PairSurvey, { locale, survey }));
        expect(host.textContent).toContain(surveyTitle(locale));
        expect(host.querySelector('button,input,select')).toBeNull();
        expect(host.querySelectorAll('.psv-result')).toHaveLength(6);
        for (const scene of surveyScenes(locale)) {
          const row = host.querySelector<HTMLElement>('[data-topic="' + scene.id + '"]')!;
          expect(row.dataset.match).toBe(String(a === b));
          expect(row.textContent).toContain(scene.choices[a]);
          expect(row.textContent).toContain(scene.choices[b]);
          expect(row.textContent).toContain(scene.actions[a === b ? a : 2]);
        }
      }
  },
);
