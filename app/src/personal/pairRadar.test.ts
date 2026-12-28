// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { stems, branches } from './common';
import { PairRadar } from './PairRadar';
import { radarData } from './pairRadarRules';
import { radarLabels } from './pairRadarLabels';
import type { PrivateBazi } from './privateAdapter';
import type { Pillar } from './protocol';

function chart(code: string): PrivateBazi {
  const pillars = code.split(' ').map((pair): Pillar => {
    if (pair === '?') return { unavailable: 'time' };
    const stem = stems.indexOf(pair[0]!);
    const branch = branches.indexOf(pair[1]!);
    return { stem, branch, element: Math.floor(stem / 2), tenGod: null, period: null };
  });
  return { pillars, hourBasis: null, solarMinute: null, solarDayShift: 0, correction: null };
}
const fixture = (): [PrivateBazi, PrivateBazi] => [
  chart('庚午 辛巳 庚辰 己卯'),
  chart('壬子 丁未 乙酉 丁丑'),
];

test('visible and hidden counts never mix, and repeats keep distinct source pillars', () => {
  const [a, b] = fixture();
  const visible = radarData(a, 'visible');
  expect(visible.counts).toEqual([0, 0, 1, 3, 0]);
  expect(visible.evidence[3]!.map(({ pillar, stem }) => [pillar, stems[stem]])).toEqual([
    [0, '庚'],
    [1, '辛'],
    [2, '庚'],
  ]);
  expect(radarData(b, 'visible').counts).toEqual([1, 2, 0, 0, 1]);
  const hidden = radarData(a, 'hidden');
  expect(hidden.counts).toEqual([2, 2, 3, 1, 1]);
  expect(hidden.evidence[1]!.map(({ branch, stem }) => branches[branch]! + stems[stem])).toEqual([
    '午丁',
    '巳丙',
  ]);
  expect(radarData(b, 'hidden').counts).toEqual([1, 1, 2, 2, 2]);
});

test('each axis can reach four and never exceed it, even with twelve hidden occurrences', () => {
  for (const [i, b] of Array.from(branches).entries()) {
    const pair = stems[i % 2]! + b;
    const sample = chart(Array(4).fill(pair).join(' '));
    expect(radarData(sample, 'visible').counts).toEqual([4, 0, 0, 0, 0]);
    const hidden = radarData(sample, 'hidden').counts!;
    expect(hidden.every((n) => n === 0 || n === 4)).toBe(true);
    expect(Math.max(...hidden)).toBe(4);
  }
  expect(radarData(chart('甲寅 甲寅 甲寅 甲寅'), 'hidden').counts).toEqual([4, 4, 4, 0, 0]);
});

test('partial counts stay on the same scale, invalid and truncated slots are excluded, missing is not zero', () => {
  const a = chart('庚午 辛巳 庚辰 ?');
  a.pillars[1] = { unavailable: 'boundary' };
  expect(radarData(a, 'visible')).toMatchObject({ missing: [1, 3], coverage: 2, counts: [0, 0, 0, 2, 0] });
  expect(radarData(chart('甲丑 ?'), 'hidden')).toMatchObject({
    missing: [0, 1, 2, 3],
    coverage: 0,
    counts: null,
  });
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(
    createElement(PairRadar, { charts: [a, chart('? ? ? ?')], locale: 'zh-Hans' }),
  );
  expect(host.querySelectorAll('.pradar-series')).toHaveLength(1);
  expect(host.querySelector('.pradar-partial')!.textContent).toContain('男方 · 月柱 / 时柱');
  expect(host.querySelector('.pradar-legend')!.textContent).toContain('女方 0/4');
  expect(host.querySelector('.pradar-axis button')!.getAttribute('aria-label')).toContain('女方 —');
  expect(host.querySelector('.pradar-detail')!.textContent).toContain('资料不足');
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'native axis controls preserve selection when changing layers, and print remains static in %s',
  (locale) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const host = document.createElement('div');
    const root = createRoot(host);
    const charts = fixture();
    try {
      act(() => root.render(createElement(PairRadar, { charts, locale })));
      const axes = host.querySelectorAll<HTMLButtonElement>('.pradar-axis button');
      const modes = host.querySelectorAll<HTMLButtonElement>('.pradar-modes button');
      expect(axes).toHaveLength(5);
      expect(modes).toHaveLength(2);
      const detail = host.querySelector('.pradar-detail')!;
      const labels = radarLabels(locale);
      for (const [index, m] of (['visible', 'hidden'] as const).entries()) {
        const button = modes[index]!;
        const description = button.querySelector('.pradar-rule')!;
        expect(description.getAttribute('data-mode')).toBe(m);
        expect(description.textContent).toBe(labels.rule[m]);
        expect(button.getAttribute('aria-describedby')).toBe(description.id);
        expect(button.getAttribute('aria-controls')).toBe(detail.id);
        expect(button.querySelector('strong')!.textContent).toBe(labels[m]);
      }
      const guide = host.querySelector('.pradar-note')!;
      expect(host.querySelector('.pradar-axis')!.getAttribute('aria-describedby')).toBe(guide.id);
      expect(guide.textContent).toContain('4/4');
      for (const key of ['coverageHelp', 'scale', 'limit'] as const)
        expect(guide.textContent).toContain(labels[key]);
      expect(axes[1]!.getAttribute('aria-controls')).toBe(detail.id);
      act(() => axes[1]!.click());
      expect(axes[1]!.getAttribute('aria-pressed')).toBe('true');
      expect(detail.textContent).toContain('丁');
      act(() => modes[1]!.click());
      expect(modes[1]!.getAttribute('aria-pressed')).toBe('true');
      expect(axes[1]!.getAttribute('aria-pressed')).toBe('true');
      expect(detail.textContent).toContain('巳 → 丙');
      expect(axes[1]!.getAttribute('aria-label')).toMatch(/ 2 · .+ 1$/);
      expect(host.innerHTML).not.toMatch(/NaN|undefined/);
      act(() => root.render(createElement(PairRadar, { charts, locale, print: true })));
      expect(host.querySelector('.pair-radar.is-print')).toBeTruthy();
      expect(host.querySelector('.pradar-note')!.textContent).toBe(labels.printed);
      expect(host.querySelector('.pradar-note')!.textContent).toContain('4/4');
      expect(host.querySelector('.pradar-modes,.pradar-source,.pradar-detail')).toBeNull();
      expect(host.querySelector('button')).toBeNull();
      expect(host.querySelectorAll('.pradar-series')).toHaveLength(2);
      expect(Array.from(host.querySelectorAll('tbody td'), (td) => td.textContent)).toEqual([
        '0',
        '1',
        '0',
        '2',
        '1',
        '0',
        '3',
        '0',
        '0',
        '1',
      ]);
      expect(host.innerHTML).not.toMatch(/NaN|undefined/);
    } finally {
      act(() => root.unmount());
      vi.unstubAllGlobals();
    }
  },
);

test('coincident series have equal coordinates, distinct marks and dashed overlay', () => {
  const [chart] = fixture();
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(createElement(PairRadar, { charts: [chart, chart], locale: 'en' }));
  const [a, b] = host.querySelectorAll('.pradar-series');
  expect(a!.querySelectorAll('circle')).toHaveLength(5);
  expect(b!.querySelectorAll('path')).toHaveLength(5);
  const [solid, dashed] = [a!, b!].map((s) => s.querySelector('polygon')!);
  expect(solid!.getAttribute('points')).toEqual(dashed!.getAttribute('points'));
  expect(solid!.getAttribute('stroke-dasharray')).toBeNull();
  expect(dashed!.getAttribute('stroke-dasharray')).toBeTruthy();
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'Water and Wood keep their identity and refresh sources, positions and labels in both directions in %s',
  (locale) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const host = document.createElement('div');
    const root = createRoot(host);
    const l = radarLabels(locale);
    const charts = fixture();
    try {
      act(() => root.render(createElement(PairRadar, { charts, locale })));
      const buttons = host.querySelectorAll<HTMLButtonElement>('.pradar-axis button');
      const toggle = host.querySelectorAll<HTMLButtonElement>('.pradar-modes button');
      const detail = host.querySelector<HTMLElement>('.pradar-detail')!;
      for (const i of [4, 0]) {
        act(() => buttons[i]!.click());
        for (const layer of [0, 1, 0] as const) {
          act(() => toggle[layer]!.click());
          const mode = layer === 1 ? 'hidden' : 'visible';
          expect(detail.dataset.mode).toBe(mode);
          expect(detail.dataset.element).toBe(String(i));
          expect(detail.querySelector('h3')!.textContent).toBe(l.elements[i] + ' · ' + l[mode]);
          expect(host.querySelector('.pradar-axis [aria-pressed="true"]')).toBe(buttons[i]);
          expect(host.querySelectorAll('.pradar-axis [aria-pressed="true"]')).toHaveLength(1);
          for (const [side, c] of charts.entries()) {
            const expected = radarData(c, mode);
            const row = detail.querySelector('.pradar-row[data-side="' + side + '"]')!;
            const points = host
              .querySelector('.pradar-series[data-side="' + side + '"] polygon')!
              .getAttribute('points')!
              .split(' ');
            expect(points).toHaveLength(5);
            expected.counts!.forEach((count, index) => {
              expect(buttons[index]!.querySelector('b[data-side="' + side + '"]')!.textContent).toBe(
                String(count),
              );
              expect(buttons[index]!.getAttribute('aria-label')).toContain(l.people[side] + ' ' + count);
              const [x, y] = points[index]!.split(',').map(Number);
              expect(Math.hypot(x!, y!)).toBeCloseTo(count * 22, 1);
            });
            expect(row.querySelector('.pradar-key')!.textContent).toContain(l.times(expected.counts![i]!));
            const sources = row.querySelectorAll<HTMLElement>('.pradar-source');
            expect(sources).toHaveLength(expected.counts![i]!);
            if (!sources.length) expect(row.textContent).toContain(l.none);
            for (const [k, source] of sources.entries()) {
              const e = expected.evidence[i]![k]!;
              expect(source.dataset.pillar).toBe(String(e.pillar));
              expect(source.textContent).toContain(l.names[e.pillar]);
              const pillar = c.pillars[e.pillar]!;
              if ('unavailable' in pillar) throw new Error('A missing pillar cannot provide evidence');
              expect(source.querySelector('.pradar-pillar')!.textContent).toBe(
                stems[pillar.stem]! + branches[pillar.branch]!,
              );
              const counted = source.querySelectorAll('[data-counted="true"]');
              expect(counted).toHaveLength(1);
              expect(counted[0]!.textContent).toBe(
                mode === 'visible' ? stems[pillar.stem] : branches[pillar.branch],
              );
              expect(source.textContent).toContain(branches[e.branch] + ' → ' + stems[e.stem]);
              expect(source.textContent).toContain(l.elements[i]);
            }
          }
        }
      }
    } finally {
      act(() => root.unmount());
      vi.unstubAllGlobals();
    }
  },
);

test('the chart explains pillar coverage separately from counts and relationship quality', () => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(createElement(PairRadar, { charts: fixture(), locale: 'zh-Hans' }));
  expect(host.querySelector('.pradar-rule[data-mode=visible]')!.textContent).toContain('第一个字（天干）');
  expect(host.querySelector('.pradar-rule[data-mode=hidden]')!.textContent).toContain('第二个字（地支）');
  expect(host.querySelector('.pradar-coverage')!.textContent).toContain('4/4 表示年、月、日、时四柱都已计入');
  expect(host.querySelector('.pradar-scale')!.textContent).toContain('中心为 0');
  expect(host.querySelector('.pradar-limit')!.textContent).toContain('面积和重叠多少也不能判断两人合不合');
  expect(host.querySelectorAll('.pradar-plot > g:first-child > polygon')).toHaveLength(4);
});
