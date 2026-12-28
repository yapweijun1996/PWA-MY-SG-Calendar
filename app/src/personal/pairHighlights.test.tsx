// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { PairHighlights } from './PairHighlights';
import { baziLabels } from './baziLabels';
import { branches, stems } from './common';
import { selectionPositions } from './pairSelection';
import { pairLabels } from './pairLabels';
import type { Couple } from './pairReadingRules';
import { compareCharts } from './pairRules';
import type { Pillar } from './protocol';

function chart(source: string): Couple[0] {
  const pillars = source.split(' ').map((pair): Pillar => {
    if (pair === '?') return { unavailable: 'time' };
    const stem = stems.indexOf(pair[0]!);
    return {
      stem,
      branch: branches.indexOf(pair[1]!),
      element: Math.floor(stem / 2),
      tenGod: null,
      period: null,
    };
  });
  return { pillars, hourBasis: null, solarMinute: null, solarDayShift: 0, correction: null };
}
function props(charts: Couple) {
  return { charts, grid: compareCharts(...charts).grid };
}
const mixed = props([chart('? ? 甲子 ?'), chart('? ? 己未 ?')]);
test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'four visible topics, mixed evidence and print stay aligned in %s',
  (locale) => {
    const { links } = pairLabels(locale);
    const host = document.createElement('div');
    const print = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(<PairHighlights locale={locale} {...mixed} inspect={() => {}} />);
    print.innerHTML = renderToStaticMarkup(<PairHighlights locale={locale} {...mixed} />);
    expect(host.querySelector('.ph-scope')?.textContent).toBeTruthy();
    expect(host.querySelector('details,[hidden]')).toBeNull();
    const invitation = host.querySelector('.ph-limit strong')?.textContent;
    expect(invitation).toMatch(/[？?]/);
    expect(host.querySelector('.ph-limit')?.nextElementSibling?.className).toBe('ph-topics');
    expect(print.querySelector('.ph-limit strong')?.textContent).toBe(invitation);
    for (const identity of pairLabels(locale).people)
      expect(host.querySelector('.ph-reference')?.textContent).toContain(identity);
    if (locale === 'zh-Hans') {
      expect(invitation).toContain('双方都愿意认识彼此吗');
      expect(
        Array.from(host.querySelectorAll('.ph-topics dt'), (node) =>
          node.textContent!.split(' · ')[1]!.slice(0, 4),
        ),
      ).toEqual(['成长习惯', '日常安排', '互动方式', '长远计划']);
      expect(host.textContent).not.toMatch(/婚宴|预算|加班|家务|亲密相处|两家|另一半|交往/);
      expect(host.querySelector('.ph-reference')?.textContent).toContain('男方日柱甲子与女方日柱己未');
    }
    expect(print.querySelector('button,.ph-scope,[aria-live]')).toBeNull();
    const questions = host.querySelectorAll('.ph-topics dd');
    expect(questions).toHaveLength(4);
    for (const [i, name] of baziLabels(locale).names.entries()) {
      const title = host.querySelectorAll('dt')[i]!.textContent;
      expect(title).toContain(name);
      expect(title).toContain(selectionPositions(locale)[i]);
      expect(questions[i]!.textContent).toMatch(/[？?]/);
    }
    expect(host.querySelector('[data-pillar="2"] dt small')?.textContent).toBeFalsy();
    expect(host.querySelector('[data-pillar="3"] dt small')?.textContent).toBeTruthy();
    expect(host.querySelectorAll('.ph-reference')).toHaveLength(2);
    for (const node of host.querySelectorAll('.ph-reference')) {
      for (const word of ['甲子', '己未', links.stem, links.harm]) expect(node.textContent).toContain(word);
    }
    expect(new Set(Array.from(host.querySelectorAll('.ph-meaning'), (e) => e.textContent)).size).toBe(2);
    for (const selector of ['.ph-topics', '.ph-meaning', '.ph-reference', '.ph-topic']) {
      const texts = (container: HTMLElement) =>
        Array.from(container.querySelectorAll(selector), (e) => e.textContent);
      expect(texts(print)).toEqual(texts(host));
    }
    expect(host.textContent).not.toMatch(/年柱看家庭背景|undefined|NaN/);
  },
);
test('the overview cycles independently, inspects the shown cell and never carries stale evidence across edits', () => {
  const source = props([chart('庚午 辛巳 庚辰 己卯'), chart('壬子 丁未 乙酉 丁丑')]);
  const inspect = vi.fn();
  const host = document.createElement('div');
  const root = createRoot(host);
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  try {
    const render = (input: typeof source) =>
      act(() => root.render(<PairHighlights locale="zh-Hans" {...input} inspect={inspect} />));
    render(source);
    const bond = host.querySelector('[data-kind=bond]')!;
    const friction = host.querySelector('[data-kind=friction]')!;
    const saved = friction.textContent;
    const topics = host.querySelector('.ph-topics')!.textContent;
    const previous = bond.querySelector('.ph-reference')!.textContent;
    expect(previous).toContain('庚辰');
    act(() => bond.querySelector<HTMLButtonElement>('.ph-next')!.click());
    expect(bond.querySelector('.ph-reference')!.textContent).not.toBe(previous);
    expect(friction.textContent).toBe(saved);
    expect(host.querySelector('.ph-topics')!.textContent).toBe(topics);
    const cell = bond.querySelector<HTMLButtonElement>('.ph-find')!;
    const [i, j] = cell.dataset.cell!.split('-').map(Number);
    act(() => cell.click());
    expect(inspect).toHaveBeenCalledWith(i, j);
    render(mixed);
    expect(host.querySelectorAll('.ph-find[data-cell="2-2"]')).toHaveLength(2);
    render(props([chart('? ? 甲子 ?'), chart('? ? ? ?')]));
    expect(host.querySelectorAll('.ph-empty')).toHaveLength(1);
    expect(host.textContent).toContain('暂时无法判断');
    expect(host.querySelector('.ph-reference,.ph-find,.ph-next')).toBeNull();
  } finally {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
