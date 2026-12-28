// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { PairLetters, letterTitle } from './PairLetters';
import { letter } from './pairLettersRules';
import { needOptions } from './pairNeedsLabels';
import type { OverviewInput } from './pairOverviewRules';
import type { PrivateBazi } from './privateAdapter';
import type { Pillar } from './protocol';
import { stems, branches } from './common';

const choices = ['ideas', 'express', 'care', 'time', 'listen'] as const;

function chart(day: string): PrivateBazi {
  const unknown: Pillar = { unavailable: 'time' };
  const stem = stems.indexOf(day[0]!);
  const pillar =
    day === '?'
      ? unknown
      : {
          stem,
          branch: branches.indexOf(day[1]!),
          element: Math.floor(stem / 2),
          tenGod: null,
          period: null,
        };
  return {
    pillars: [unknown, unknown, pillar, unknown],
    hourBasis: null,
    solarMinute: null,
    solarDayShift: 0,
    correction: null,
  };
}
const input: OverviewInput = {
  locale: 'zh-Hans',
  charts: [chart('庚辰'), chart('乙酉')],
  responses: [null, null],
  needs: [null, null],
};

const selected: OverviewInput = { ...input, responses: ['listen', 'ideas'], needs: ['help', 'space'] };

test('the letter keeps both choices in the addressee’s perspective', () => {
  const him = letter(selected, 0),
    her = letter(selected, 1);
  expect(him.reflection).toBe(him.exercise.tasks.listen);
  expect(him.bridge).toBe(him.exercise.tasks.ideas);
  expect(him.voice).toBe(him.exercise.requests.space);
  expect(him.request).toBe(him.exercise.requests.help);
  expect(her.voice).toBe(her.exercise.requests.help);
  expect(her.request).toBe(her.exercise.requests.space);
  expect(her.actions).toEqual([...him.actions].reverse());
  expect(her.needs).toEqual([...him.needs].reverse());
  expect(him.evidence).toContain('你 庚辰 · 对方 乙酉 · 天干五合、地支六合');
  expect(her.evidence).toContain('你 乙酉 · 对方 庚辰');
  const reversed: OverviewInput = {
    ...selected,
    charts: [selected.charts[1], selected.charts[0]],
    responses: ['ideas', 'listen'],
    needs: ['space', 'help'],
  };
  expect(letter(reversed, 1)).toEqual(him);
});
test('no day-based response examples or chart links replace unanswered questions', () => {
  const blank = letter(input, 0);
  expect(blank.reflectionOnDay).toContain('「庚」属金');
  expect(letter(input, 1).reflectionOnDay).toContain('「乙」属木');
  expect(blank.actions).toEqual(['未作答', '未作答']);
  expect(blank.needs).toEqual(['未作答', '未作答']);
  expect(blank.reflection).toBeNull();
  expect(blank.request).toBeNull();
  expect(blank.voice).toBeNull();
  const partial = letter(
    { ...input, charts: [chart('?'), chart('乙酉')], needs: [null, 'time'], responses: ['ideas', null] },
    0,
  );
  expect(partial.evidence).toContain('你 — · 对方 乙酉');
  expect(partial.prompt).toBeNull();
  expect(partial.reflectionOnDay).toBeNull();
  expect(partial.voice).toBe(partial.exercise.requests.time);
  expect(partial.bridge).toBeNull();
  for (const [day, key] of [
    ['己未', 'mixed'],
    ['丙寅', 'neutral'],
    ['庚午', 'tension'],
  ] as const) {
    const candidate = letter({ ...selected, charts: [chart('甲子'), chart(day)] }, 1);
    expect(candidate.prompt).toBe(candidate.exercise.readings[key]);
    expect(candidate.request).toBe(candidate.exercise.requests.space);
  }
});
test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'static %s chapters print one letter at a time',
  (locale) => {
    for (const side of [0, 1] as const) {
      for (const need of needOptions)
        for (const action of choices) {
          const props: OverviewInput = {
            ...selected,
            locale,
            needs: [need, need],
            responses: [action, action],
          };
          const model = letter(props, side);
          const host = document.createElement('div');
          host.innerHTML = renderToStaticMarkup(createElement(PairLetters, { ...props, side }));
          expect(host.querySelectorAll('.plet-letter')).toHaveLength(1);
          expect(host.querySelector('.pair-letters.is-print button,input,select')).toBeNull();
          expect(host.textContent).toContain(letterTitle(locale, side));
          expect(host.textContent).not.toContain(letterTitle(locale, side === 1 ? 0 : 1));
          expect(host.textContent).toContain(model.reflectionOnDay);
          expect(host.textContent).toContain(model.partner);
          expect(host.textContent).toContain(model.placement);
          expect(host.querySelector('.plet-voice p:first-child')?.textContent).toContain(
            model.exercise.requests[need],
          );
          expect(host.querySelector('.plet-voice p:last-child')?.textContent).toContain(
            model.exercise.requests[need],
          );
          expect(host.textContent).toContain(model.exercise.tasks[action]);
          expect(host.textContent).not.toMatch(/undefined|NaN|null/);
        }
    }
  },
);
test('the active letter can switch perspective without losing focus or persisting a choice', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    await act(async () => root.render(createElement(PairLetters, selected)));
    expect(host.querySelector('.plet-letter')?.getAttribute('data-side')).toBe('0');
    for (const side of [1, 0] as const) {
      const button = host.querySelector<HTMLButtonElement>('.plet-switch button[data-side="' + side + '"]')!;
      button.focus();
      await act(async () => button.click());
      expect(button.getAttribute('aria-pressed')).toBe('true');
      expect(document.activeElement).toBe(button);
      const body = document.getElementById(button.getAttribute('aria-controls')!)!;
      expect(body.getAttribute('data-side')).toBe(String(side));
      expect(body.querySelector('.plet-voice')?.textContent).toContain(letter(selected, side).voice);
    }
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

test('the two directions distinguish a principal stem, a secondary root and an unattested role', () => {
  const him = letter(input, 0),
    her = letter(input, 1);
  expect(him.reflectionOnDay).toContain('其中以戊为主，对你是偏印');
  expect(him.partner).toContain('对方的日干乙，对应的是正财');
  expect(him.placement).toContain('日柱辰中藏有乙');
  expect(him.placement).toContain('在你的夫妻宫里，但本气是戊');
  expect(her.reflectionOnDay).toContain('其中以辛为主，对你是七杀');
  expect(her.partner).toContain('对方的日干庚，对应的是正官');
  expect(her.placement).toContain('未见庚');
  expect(her.partial).toBe(true);
  const exact = letter({ ...input, charts: [chart('庚辰'), chart('戊午')] }, 0);
  expect(exact.partner).toContain('恰好也是戊');
  expect(exact.contrast).toBe('');
  expect(exact.placement).not.toContain('但本气');
});

test('unanswered fields are marked without fabricating a reply or a story', () => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(createElement(PairLetters, input));
  expect(host.textContent).not.toMatch(/渡口|晚饭|面试|船票|[“”]/);
  expect(host.querySelector('.plet-voice')).toBeNull();
  for (const field of ['responses', 'needs']) {
    expect(host.querySelector('[data-field="' + field + '"]')?.textContent).toEqual(
      '你 · 未作答 · 对方 · 未作答',
    );
  }
  const half = letter({ ...input, needs: ['time', null], responses: [null, 'ideas'] }, 0);
  expect(half.voice).toBeNull();
  expect(half.request).toBe(half.exercise.requests.time);
  expect(half.reflection).toBeNull();
  expect(half.bridge).toBe(half.exercise.tasks.ideas);
  expect(half.coordination).toBeNull();
  expect(half.balance).toBeNull();
});
