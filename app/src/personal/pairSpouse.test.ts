import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { PairSpouse } from './PairSpouse';
import { spouseEvidence } from './pairSpouseRules';
import { spouseLabels } from './pairSpouseLabels';
import { decode } from './protocol';
import type { Charts } from './pairZiweiRules';
import type { Locale } from '../data/repository';

// Synthetic private ABI examples from the single-year comparison.
function chart(values: number[]) {
  const result = decode('ziwei', values);
  if (!('palaces' in result)) throw Error('unexpected synthetic chart');
  return result;
}

const pair: Charts = [
  chart([
    1990, 4, 21, 0, 4, 5, 10, 6, 4, 0, 3, 11, 2, 10, 1, 9, 0, 8, 9, 7, 8, 6, 7, 5, 6, 4, 5, 3, 4, 2, 5, 1, 2,
    1, 11, 10, 9, 6, 2, 3, 4, 5, 6, 7, 8, 0,
  ]),
  chart([
    1993, 3, 13, 1, 4, 8, 1, 3, 7, 9, 6, 8, 5, 7, 4, 6, 3, 5, 2, 4, 1, 3, 0, 2, 1, 1, 0, 0, 9, 11, 8, 10, 8,
    7, 5, 4, 3, 0, 8, 9, 10, 11, 0, 1, 2, 6,
  ]),
];

function print(charts: Charts = pair, year: number | null = 2026, locale: Locale = 'zh-Hans') {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(createElement(PairSpouse, { charts, locale, year, print: true }));
  return host;
}

test('each natal star is traced by ID in the other chart, independent of slot order and year', () => {
  const { people, shared } = spouseEvidence(pair, 'zh-Hans', 2026);
  expect(shared).toEqual([]);
  expect(people[0]).toMatchObject({
    primary: { pair: '丙戌', stars: '武曲', body: true },
    traces: [
      {
        star: 3,
        id: 5,
        palace: '疾厄宫',
        pair: '丙辰',
        meaning: '只看日常负荷，固定能留出的空当比偶尔的清闲更能说明节奏。',
      },
    ],
    projection: { primary: { id: 8, stars: '贪狼' }, match: { offset: 6 } },
  });
  expect(people[1]).toMatchObject({
    primary: { pair: '己未', stars: '天机' },
    traces: [{ star: 1, id: 11, palace: '父母宫', pair: '己丑' }],
  });
  expect(spouseEvidence([pair[1], pair[0]], 'zh-Hans', 2026).people).toEqual([...people].reverse());
  expect(spouseEvidence([pair[0], pair[0]], 'zh-Hans', null).shared).toEqual(['武曲']);
  expect(print(pair, 2020).querySelector('[data-person="0"] [data-relation="0"]')).toBeTruthy();
  expect(print(pair, 2024).querySelector('[data-person="0"] [data-relation="4"]')).toBeTruthy();
  expect(print().querySelector('[data-person="1"] [data-relation="outside"]')).toBeTruthy();
  expect(print(pair, null).querySelector('.ps-annual')).toBeNull();
});

test('print keeps annual and natal gaps separate from empty and double-star placements', () => {
  const man = pair[0];
  if (!('palaces' in man)) throw Error('missing chart');
  // Exercise the rendering branches independently of star placement calculations.
  const empty = { ...man, stars: man.stars.map((b) => (b === 10 ? 4 : b)) };
  const double = { ...man, stars: man.stars.map((b, i) => (i === 1 ? 10 : b)) };
  const host = print([empty, double]);
  expect(host.querySelector('[data-person="0"] .ps-natal')?.textContent).toBe('无主星');
  expect(host.querySelector('[data-person="0"] .ps-trace')).toBeNull();
  expect(host.querySelector('[data-person="0"] [data-offset="6"]')?.textContent).toContain('武曲');
  expect(host.querySelectorAll('[data-person="1"] .ps-trace')).toHaveLength(2);
  expect(print(pair, 1991).querySelectorAll('.ps-gap[data-reason="before"]')).toHaveLength(1);
  expect(print(pair, 2115).querySelectorAll('.ps-gap[data-reason="outside"]')).toHaveLength(2);
  for (const unavailable of ['time', 'lunar', 'rollover', 'context'] as const) {
    const partial = print([man, { unavailable }]);
    expect(partial.querySelector('.ps-gap')?.getAttribute('data-reason')).toBe(unavailable);
    expect(partial.querySelector('.ps-shared,.ps-trace')).toBeNull();
    expect(partial.querySelector('.ps-natal')?.textContent).toContain('武曲');
    expect(partial.querySelectorAll('.ps-annual')).toHaveLength(1);
  }
  const missing = print([{ unavailable: 'time' }, { unavailable: 'lunar' }]);
  expect(missing.querySelectorAll('.ps-gap')).toHaveLength(2);
  expect(missing.querySelector('.ps-discuss,.ps-shared,.ps-annual')).toBeNull();
});

test('one related palace selection highlights both sides and the static chapter has no controls', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
      await act(async () => root.render(createElement(PairSpouse, { charts: pair, locale, year: 2026 })));
      expect(host.querySelectorAll('button')).toHaveLength(6);
      expect(host.querySelector('h3')?.textContent).toBe(spouseLabels(locale).title);
      for (const offset of [4, 8, 6]) {
        await act(async () =>
          host.querySelector<HTMLButtonElement>('[data-offset="' + offset + '"]')!.click(),
        );
        expect(host.querySelectorAll('[aria-pressed="true"][data-offset="' + offset + '"]')).toHaveLength(2);
        const linked = Array.from(host.querySelectorAll('.ps-linked'), (e) => e.textContent);
        expect(linked).toHaveLength(2);
        for (const [i, side] of spouseEvidence(pair, locale, 2026).people.entries()) {
          if (!('reading' in side) || !side.reading) throw Error('missing natal reading');
          const row = side.rows.find((x) => x.offset === offset)!;
          expect(host.querySelector('.ps-discuss')?.textContent).toContain(row.name);
          expect(linked[i]).toBe(
            offset === 6 ? side.reading.axis : side.reading.trines[offset === 4 ? 0 : 1],
          );
        }
      }
      const chapter = print(pair, 2026, locale);
      expect(chapter.querySelector('.pair-spouse.is-print')).toBeTruthy();
      expect(chapter.querySelector('button,input,select')).toBeNull();
      expect(chapter.textContent).not.toMatch(/undefined|null/);
      for (const selector of [
        '.ps-trace',
        '.ps-annual',
        '.ps-natal',
        '.ps-related',
        '.ps-reading',
        '.ps-linked',
        '.ps-point',
        '.ps-discuss',
      ]) {
        const text = (node: HTMLElement) => Array.from(node.querySelectorAll(selector), (e) => e.textContent);
        expect(text(chapter)).toEqual(text(host));
      }
    }
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

test('a trace on one person never suppresses the same annual topic on the other chart', () => {
  for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
    for (const charts of [pair, [pair[1], pair[0]] as Charts]) {
      const slot = charts[0] === pair[0] ? 0 : 1;
      const sample = spouseEvidence(charts, locale, 2029).people[slot]!;
      if (!('traces' in sample) || !sample.projection || !('primary' in sample.projection))
        throw Error('missing projection');
      expect(sample.projection.primary.id).toBe(5);
      expect(sample.traces?.[0]?.id).toBe(5);
      const text = sample.projection.meaning;
      expect(text).toBeTruthy();
      const chapter = print(charts, 2029, locale);
      expect(chapter.querySelector('[data-person="' + slot + '"] .ps-annual')?.textContent).toContain(text);
      // In 2026 the trace targets the same person as the annual topic, so it remains shown once.
      const early = print(charts, 2026, locale);
      expect(early.querySelector('[data-person="' + (1 - slot) + '"] .ps-annual')?.textContent).not.toContain(
        text,
      );
      expect(early.querySelector('[data-person="' + slot + '"] .ps-trace')?.textContent).toContain(text);
    }
  }
});

test('the opening contrast and trace use both actual charts, without annual or conversation substitutions', () => {
  const chapter = print();
  expect(chapter.querySelector('.ps-point')?.textContent).toContain('男方武曲看长期投入，女方天机看变通');
  expect(chapter.querySelector('.ps-reading')?.textContent).toContain('武曲看实际投入');
  expect(chapter.querySelector('[data-person="1"] .ps-reading')?.textContent).toContain('天机重应变');
  expect(chapter.querySelector('.ps-linked')?.textContent).toContain('贪狼重尝试');
  expect(chapter.textContent).not.toMatch(/[？?]|晚饭/);
  const swapped = print([pair[1], pair[0]]);
  expect(swapped.querySelector('.ps-point')?.textContent).toContain('男方天机看变通，女方武曲看长期投入');
  expect(print(pair, 2029).querySelector('.ps-point')?.textContent).toBe(
    chapter.querySelector('.ps-point')?.textContent,
  );
  expect(print([pair[0], { unavailable: 'time' }]).querySelector('.ps-point,.ps-discuss')).toBeNull();
});
