import { act, createElement, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Pillar } from './protocol';
import type { Couple } from './pairReadingRules';
import { PairMonths } from './PairMonths';
import { pairDay } from './pairYearRules';
import { pairMonthsLabels } from './pairMonthsLabels';

const unknown: Pillar = { unavailable: 'context' };
const fixture = (pillar: Pillar) => ({
  pillars: [unknown, unknown, pillar, unknown],
  hourBasis: null,
  solarMinute: null,
  solarDayShift: 0,
  correction: null,
});
const first: Pillar = { stem: 6, branch: 4, element: 3, tenGod: null, period: null };
const second: Pillar = { stem: 1, branch: 9, element: 0, tenGod: null, period: null };
const charts: Couple = [fixture(first), fixture(second)];
let host: HTMLDivElement;
let root: Root;
const onDate = vi.fn();
const render = (overrides: Partial<ComponentProps<typeof PairMonths>> = {}) =>
  act(async () =>
    root.render(
      createElement(PairMonths, {
        charts,
        start: '1993-05-04',
        date: '',
        locale: 'zh-Hans',
        onDate,
        ...overrides,
      }),
    ),
  );
const get = (selector: string) => host.querySelector<HTMLElement>(selector)!;
const click = (selector: string) => act(async () => get(selector).click());
const preview = () => get('.pm-reading').dataset.date;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.setSystemTime(new Date('2027-12-30T16:15:00Z'));
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
test('regional today, twelve shortcuts across New Year, leap day and explicit opt-in', async () => {
  await render();
  expect(preview()).toBe('2027-12-31');
  expect(host.querySelectorAll('.pm-shortcuts button')).toHaveLength(12);
  expect(get('.pm-shortcuts button:last-child').dataset.month).toBe('2028-11');
  await click('.pm-next');
  expect(preview()).toBe('2028-01-31');
  await click('.pm-next');
  expect(preview()).toBe('2028-02-29');
  expect(host.querySelectorAll('.pm-grid button')).toHaveLength(29);
  await act(async () => {
    get('.pm-grid [aria-pressed=true]').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
  });
  expect(preview()).toBe('2028-03-01');
  expect(document.activeElement).toBe(get('.pm-grid [aria-pressed=true]'));
  await click('.pm-prev');
  await click('.pm-today');
  await click('.pm-shortcuts [data-month="2028-02"]');
  await click('.pm-grid [data-date="2028-02-27"]');
  expect(onDate).not.toHaveBeenCalled();
  await click('.pm-apply');
  expect(onDate).toHaveBeenCalledWith('2028-02-27');
  await render({ date: '2028-02-27' });
  expect(get('.pm-apply:disabled')).toBeTruthy();
  await act(async () => {
    const year = get('.pm-year') as HTMLSelectElement;
    year.value = '2027';
    year.dispatchEvent(new Event('change', { bubbles: true }));
  });
  expect(preview()).toBe('2027-02-27');
  expect(onDate).toHaveBeenCalledTimes(1);
});
test('all four locales keep both people and their individual day evidence distinct', async () => {
  for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
    await render({ locale, date: '2028-02-01' });
    const ideas = pairMonthsLabels(locale).ideas;
    const sample = pairDay('2028-02-01', first, second)!;
    expect(get('.pm-reading h4').textContent).toContain(sample.name);
    sample.links.forEach((links, i) => {
      const card = get('.pm-reading [data-slot="' + i + '"]');
      expect(card.dataset.state).toBe(links?.length ? 'linked' : 'none');
      expect(card.querySelector('.pm-advice')?.textContent).toContain(ideas[links?.[0] ?? 'none'][i]);
    });
    expect(host.textContent).not.toMatch(/undefined|null/);
  }
  await render({ charts: [fixture(unknown), charts[1]] });
  expect(get('.pm-reading [data-slot="0"][data-state=missing]')).toBeTruthy();
  expect(host.querySelectorAll('.pm-advice')).toHaveLength(1);
  expect(get('.pm-grid [aria-pressed=true] i').textContent).toBe('?');
});
test('birth and supported end limit calendar days without relabelling gaps', async () => {
  await render({ start: '2100-12-15' });
  expect(preview()).toBe('2100-12-15');
  expect(host.querySelectorAll('.pm-grid button:disabled')).toHaveLength(14);
  expect(get('.pm-prev:disabled')).toBeTruthy();
  expect(get('.pm-next:disabled')).toBeTruthy();
  expect(host.querySelector('.pm-today')).toBeNull();
  await render({ start: '2101-01-01' });
  expect(get('[role=status]')).toBeTruthy();
  expect(host.querySelector('.pm-grid')).toBeNull();
});
