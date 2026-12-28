// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { PairLife } from './PairLife';
import { lifeLabels, lifeTopics } from './pairLifeLabels';

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'all three scenes support independent example choices and a selection-free print view in %s',
  (locale) => {
    const host = document.createElement('div');
    const root = createRoot(host);
    const l = lifeLabels(locale);
    try {
      act(() => root.render(createElement(PairLife, { locale })));
      const choices = host.querySelectorAll<HTMLButtonElement>('.pair-life button[data-life]');
      expect(choices).toHaveLength(3);
      expect(choices[0]!.getAttribute('aria-pressed')).toBe('true');
      const detail = host.querySelector('.pair-life-detail')!;
      const sample = host.querySelector('.pair-life-agreement')!;
      expect(sample.getAttribute('role')).toBe('status');
      for (const [i, key] of lifeTopics.entries()) {
        const tab = choices[i]!;
        expect(tab.dataset.life).toBe(key);
        expect(tab.textContent).toBe(l[key].name);
        expect(tab.getAttribute('aria-controls')).toBe(detail.id);
        act(() => tab.click());
        expect(tab.getAttribute('aria-pressed')).toBe('true');
        expect(host.querySelectorAll('[data-life][aria-pressed="true"]')).toHaveLength(1);
        expect(detail.textContent).toContain(l[key].question);
        expect(detail.textContent).toContain(l[key].situation);
        expect(detail.textContent!.includes(l.optional)).toBe(key === 'education');
        expect(host.textContent).toContain(l[key].check);
        const buttons = detail.querySelectorAll<HTMLButtonElement>('button[data-plan]');
        expect(buttons).toHaveLength(2);
        expect(buttons[0]!.getAttribute('aria-pressed')).toBe('true');
        expect(buttons[1]!.getAttribute('aria-controls')).toBe(sample.id);
        expect(sample.textContent).toContain(l[key].plans[0][1]);
        act(() => buttons[1]!.click());
        expect(buttons[1]!.getAttribute('aria-pressed')).toBe('true');
        expect(buttons[0]!.getAttribute('aria-pressed')).toBe('false');
        expect(sample.textContent).toContain(l[key].plans[1][1]);
        expect(sample.textContent).not.toContain(l[key].plans[0][1]);
      }
      act(() => choices[0]!.click());
      expect(sample.textContent).toContain(l.home.plans[1][1]);
      act(() => root.render(createElement(PairLife, { locale, print: true })));
      expect(host.querySelector('button,input,[aria-pressed],[role="status"]')).toBeNull();
      const articles = host.querySelectorAll('.pair-life.is-print .pair-life-item');
      expect(articles).toHaveLength(3);
      for (const [index, key] of lifeTopics.entries()) {
        const text = articles[index]!.textContent!;
        expect(text.includes(l.optional)).toBe(key === 'education');
        for (const txt of [
          l[key].scene,
          l[key].situation,
          l[key].question,
          ...l[key].plans.flat(),
          l[key].check,
        ]) {
          expect(text).toContain(txt);
        }
        expect(text).not.toMatch(/undefined|null|NaN/);
      }
    } finally {
      act(() => root.unmount());
    }
  },
);

test('language changes keep the current example but reopening starts afresh', () => {
  const host = document.createElement('div');
  const root = createRoot(host);
  try {
    act(() => root.render(createElement(PairLife, { locale: 'zh-Hans' })));
    act(() => host.querySelector<HTMLButtonElement>('[data-life="money"]')!.click());
    act(() => host.querySelector<HTMLButtonElement>('[data-plan="1"]')!.click());
    act(() => root.render(createElement(PairLife, { locale: 'en' })));
    expect(host.textContent).toContain(lifeLabels('en').money.plans[1][1]);
    act(() => root.render(null));
    act(() => root.render(createElement(PairLife, { locale: 'en' })));
    expect(host.textContent).toContain(lifeLabels('en').home.plans[0][1]);
  } finally {
    act(() => root.unmount());
  }
});

test('Chinese text explicitly allows skipping child care and keeps the sample chapter compact', () => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(createElement(PairLife, { locale: 'zh-Hans', print: true }));
  expect(host.textContent).toContain('不适用就跳过');
  expect(host.textContent).toContain('如果孩子也愿意');
  expect(host.textContent!.length).toBeLessThan(680);
});
