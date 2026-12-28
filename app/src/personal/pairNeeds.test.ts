// @vitest-environment jsdom
import { act, createElement, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { PairNeeds, type Needs } from './PairNeeds';
import { needOptions, needsLabels } from './pairNeedsLabels';
import { needsPlan } from './pairNeedsPlans';
import { pairLabels } from './pairLabels';

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'all 36 states respect explicit choices on screen and in print in %s',
  (locale) => {
    const l = needsLabels(locale);
    const options = [null, ...needOptions];
    const plans = new Set<string>();
    for (const a of options)
      for (const b of options) {
        const needs: Needs = [a, b];
        const next = needsPlan(locale, needs);
        expect(next).toBeTruthy();
        expect(needsPlan(locale, [b, a])).toBe(next);
        if (a && b) plans.add(next);
        const screen = renderToStaticMarkup(createElement(PairNeeds, { locale, needs, onChange: () => {} }));
        const sheet = renderToStaticMarkup(createElement(PairNeeds, { locale, needs }));
        for (const view of [screen, sheet]) {
          expect(view).toContain(l.title);
          expect(view).not.toMatch(
            /上一次|饭后|包裹|散步|恋爱|partner|last time|parcel|dinner|pasangan|kali terakhir|makan malam|துணை|கடைசியாக|இரவு உணவு/iu,
          );
          expect(view).toContain(next);
          expect(view).toContain(l.check);
          expect(view).not.toMatch(/undefined|NaN|%|合盘得分|依恋型/);
          for (const key of needOptions) expect(view.includes(l.voices[key])).toBe(needs.includes(key));
        }
        expect(sheet).toContain('pair-needs is-print');
        expect(sheet).not.toMatch(/<select|<input|<button|role="status"/);
        needs.forEach((choice, index) => {
          expect(sheet).toContain(
            pairLabels(locale).people[index] + ' · ' + (choice ? l.names[choice] : l.absent),
          );
        });
        expect(screen.match(/<select/g)).toHaveLength(2);
      }
    expect(plans.size).toBe(15);
  },
);

test('choose and clear independently, rerender in a new language and clear both without retaining requests', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div');
  const root = createRoot(host);
  function Exercise({ locale }: { locale: 'en' | 'zh-Hans' }) {
    const [needs, setNeeds] = useState<Needs>([null, null]);
    return createElement(PairNeeds, { locale, needs, onChange: setNeeds });
  }
  const side = (index: number) =>
    host.querySelector<HTMLSelectElement>('.pn-choice[data-side="' + index + '"]')!;
  const reset = () => host.querySelector<HTMLButtonElement>('.pn-clear')!;
  const plan = () => host.querySelector('.pn-plan')!.textContent;
  async function pick(i: number, value: string) {
    await act(async () => {
      const select = side(i);
      select.value = value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
  try {
    await act(async () => root.render(createElement(Exercise, { locale: 'zh-Hans' })));
    expect(side(0).labels?.[0]?.textContent).toContain('男方');
    expect(side(1).labels?.[0]?.textContent).toContain('女方');
    expect(host.querySelector('.pn-request')).toBeNull();
    expect(plan()).toContain('什么情况下你想有人陪');
    expect(reset().disabled).toBe(true);
    await pick(0, 'space');
    expect(side(1).value).toBe('');
    expect(host.querySelectorAll('.pn-request')).toHaveLength(1);
    expect(plan()).toContain('婉拒');
    await pick(1, 'time');
    expect(plan()).toContain('什么时候想独处，什么时候希望有人陪');
    await act(async () => root.render(createElement(Exercise, { locale: 'en' })));
    expect(side(0).value).toBe('space');
    expect(side(1).value).toBe('time');
    expect(plan()).toContain('time alone and when you would welcome company');
    await pick(0, '');
    expect(side(1).value).toBe('time');
    expect(host.textContent).not.toContain(needsLabels('en').voices.space);
    await act(async () => reset().click());
    expect(side(1).value).toBe('');
    expect(reset().disabled).toBe(true);
    expect(host.querySelector('.pn-request')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
