import { act, createElement, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { beforeEach, afterEach, expect, test, vi } from 'vitest';
import type { Couple } from './pairReadingRules';
import type { Pillar } from './protocol';
import { PairWeddings } from './PairWeddings';
import {
  ceremonyPillar,
  emptyWeddingContext,
  hasWeddingContext,
  weddingHour,
  weddingParents,
  type WeddingContext,
} from './pairWeddingsContext';
import { matchesTradition } from './pairWeddingsSearch';
import { pairWeddingsLabels } from './pairWeddingsLabels';
import { PairTiming } from './PairTiming';
import { noonPillars, type ReviewedBirth } from './birthCalendar';
vi.mock('./birthCalendar', () => ({ noonPillars: vi.fn() }));

const unknown: Pillar = { unavailable: 'context' };
const fixture = (day: Pillar) => ({
  pillars: [unknown, unknown, day, unknown],
  hourBasis: null,
  solarMinute: null,
  solarDayShift: 0,
  correction: null,
});
const charts: Couple = [
  fixture({ stem: 6, branch: 4, element: 3, tenGod: null, period: null }),
  fixture({ stem: 1, branch: 9, element: 0, tenGod: null, period: null }),
];
let root: Root;
let host: HTMLDivElement;
const onChange = vi.fn();
const onPick = vi.fn();
const render = async (overrides: Partial<ComponentProps<typeof PairWeddings>> = {}) =>
  act(async () =>
    root.render(
      createElement(PairWeddings, {
        charts,
        locale: 'zh-Hans',
        start: '1993-05-04',
        end: '2100-12-31',
        dates: [],
        date: '2026-02-17',
        onChange,
        onPick,
        ...overrides,
      }),
    ),
  );
const find = (selector: string) => host.querySelector<HTMLElement>(selector);
const all = (selector: string) => Array.from(host.querySelectorAll<HTMLElement>(selector));
const click = async (selector: string) => act(async () => find(selector)!.click());
const choose = async (selector: string, value: string) =>
  act(async () => {
    const input = host.querySelector<HTMLSelectElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

test('three controlled choices span months, removal restores capacity, inspection never mutates the shortlist', async () => {
  await render();
  expect(all('.pw-day')).toHaveLength(28);
  await click('.pw-day[data-date="2026-02-17"]');
  expect(onChange).toHaveBeenLastCalledWith(['2026-02-17']);
  expect(onPick).not.toHaveBeenCalled();
  await render({ dates: ['2026-02-17'] });
  await click('.pw-prev');
  await click('.pw-day[data-date="2026-01-31"]');
  expect(onChange).toHaveBeenLastCalledWith(['2026-01-31', '2026-02-17']);
  const dates = ['2026-01-31', '2026-02-17', '2028-02-29'];
  await render({ dates });
  expect(all('.pw-candidate')).toHaveLength(3);
  expect(all('.pw-day:enabled')).toHaveLength(1);
  await click('.pw-day[data-date="2026-01-29"]');
  await click('.pw-candidate[data-date="2028-02-29"] .pw-inspect');
  expect(onPick).toHaveBeenCalledWith('2028-02-29');
  expect(onChange).toHaveBeenCalledTimes(2);
  await click('.pw-day[data-date="2026-01-31"]');
  expect(onChange).toHaveBeenLastCalledWith(dates.slice(1));
  await click('.pw-candidate[data-date="2026-02-17"] .pw-remove');
  expect(onChange).toHaveBeenLastCalledWith(['2026-01-31', '2028-02-29']);
  await render({ dates: dates.slice(1) });
  expect(all('.pw-day:enabled')).toHaveLength(31);
});

test('year and month controls respect partial endpoints, real weekdays, century leap rules and keyboard movement', async () => {
  await render({ date: '1993-05-04' });
  expect(find('.pw-prev')?.hasAttribute('disabled')).toBe(true);
  expect(all('.pw-day:disabled')).toHaveLength(3);
  await choose('.pw-year', '2028');
  await choose('.pw-month', '2');
  expect(all('.pw-day')).toHaveLength(29);
  const first = find('.pw-day')!;
  first.focus();
  first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  expect(document.activeElement?.getAttribute('data-date')).toBe('2028-02-08');
  await choose('.pw-year', '2100');
  expect(all('.pw-day')).toHaveLength(28);
  await choose('.pw-month', '12');
  expect(find('.pw-next')?.hasAttribute('disabled')).toBe(true);
  await click('.pw-day[data-date="2100-12-31"]');
  expect(onChange).toHaveBeenCalledWith(['2100-12-31']);
});

test('evidence uses the same local day calculation in all locales and print has no controls', async () => {
  const dates = ['2026-02-17', '1993-05-04', '2028-02-29'];
  await render({ dates });
  const feb = find('.pw-candidate[data-date="2026-02-17"]')!;
  expect(feb.textContent).toContain('星期二');
  expect(feb.textContent).toContain('壬戌');
  expect(feb.textContent).toContain('地支六冲');
  expect(feb.textContent).toContain('地支六害');
  const may = find('.pw-candidate[data-date="1993-05-04"]')!;
  expect(may.textContent).toContain('天干五合');
  expect(may.textContent).toContain('地支六合');
  for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
    await render({ dates, locale });
    const text = all('.pw-people').map((x) => x.textContent);
    await render({ dates, locale, onChange: undefined });
    expect(all('.is-print .pw-candidate').map((x) => x.dataset.date)).toEqual([...dates].sort());
    expect(all('.pw-people').map((x) => x.textContent)).toEqual(text);
    expect(find('button,select,input')).toBeNull();
    expect(host.textContent).not.toMatch(/undefined|null/);
  }
});

test('missing and no-link outcomes stay distinct and input outside coverage is not printed', async () => {
  await render({
    charts: [charts[0], fixture(unknown)],
    dates: ['2028-02-29', '2028-02-29', '2100-02-29', '1993-05-03', '2101-01-01'],
    onChange: undefined,
  });
  expect(all('.pw-candidate')).toHaveLength(1);
  expect(find('[data-person="0"]')?.dataset.state).toBe('none');
  expect(find('[data-person="1"]')?.dataset.state).toBe('missing');
  expect(find('[role=status]')?.textContent).toContain('有效日期');
  await render({ start: '2026-02-30' });
  expect(find('.pw-grid')).toBeNull();
});

test('month filters keep calendar order, combine household exclusions and leave the three chosen dates alone', async () => {
  const dates = ['2026-01-30', '2026-02-07', '2026-02-15'];
  await render({ dates });
  await click('.pw-search summary');
  await choose('.pw-filter', 'weekend');
  expect(find('.pw-total')?.textContent).toContain('8');
  expect(all('.pw-hit')).toHaveLength(6);
  await click('.pw-more');
  expect(all('.pw-hit').map((el) => el.dataset.date)).toEqual(
    ['01', '07', '08', '14', '15', '21', '22', '28'].map((d) => '2026-02-' + d),
  );
  expect(all('.pw-add:enabled')).toHaveLength(2);
  await choose('.pw-family[data-side="0"]', '6');
  expect(all('.pw-hit')).toHaveLength(4);
  expect(find('.pw-candidate[data-date="2026-02-07"] .pw-conflict')?.textContent).toContain('男方');
  await choose('.pw-family[data-side="1"]', '0');
  expect(all('.pw-hit')).toHaveLength(0);
  expect(find('.pw-no-results')).not.toBeNull();
  expect(find('.pw-candidate[data-date="2026-02-15"] .pw-conflict')?.textContent).toContain('女方');
  expect(all('.pw-day:enabled')).toHaveLength(2);
  expect(all('.pw-candidate')).toHaveLength(3);
  await click('.pw-next');
  expect(find('.pw-no-results')).not.toBeNull();
  await click('.pw-reset');
  expect(find('.pw-total')?.textContent).toContain('31');
  expect(all('.pw-conflict')).toHaveLength(0);
  expect(onChange).not.toHaveBeenCalled();
  expect(onPick).not.toHaveBeenCalled();
});

test('filtered results expose both natal comparisons and add or remove a date without selecting a lookup', async () => {
  const date = '2026-02-17';
  await render({ start: date, end: '2026-02-24' });
  await choose('.pw-filter', 'weekday');
  await choose('.pw-tradition', 'both');
  const row = '.pw-hit[data-date="' + date + '"]';
  expect(find(row + ' [data-side="0"]')?.textContent).toContain('地支六冲');
  expect(find(row + ' [data-side="1"]')?.textContent).toContain('地支六害');
  expect(find(row + ' .pw-hit-date')?.textContent).toContain('壬戌');
  await click(row + ' .pw-add');
  expect(onChange).toHaveBeenLastCalledWith([date]);
  expect(onPick).not.toHaveBeenCalled();
  await render({ start: date, end: '2026-02-24', dates: [date] });
  await click(row + ' .pw-add');
  expect(onChange).toHaveBeenLastCalledWith([]);
  await choose('.pw-filter', 'friSat');
  await choose('.pw-tradition', 'all');
  expect(all('.pw-hit').map((x) => x.dataset.date)).toEqual(['2026-02-20', '2026-02-21']);
  await choose('.pw-filter', 'sat');
  expect(all('.pw-hit').map((x) => x.dataset.date)).toEqual(['2026-02-21']);
  await choose('.pw-filter', 'sun');
  expect(all('.pw-hit').map((x) => x.dataset.date)).toEqual(['2026-02-22']);
});

test('missing and mixed evidence are not silently treated as clear or as matching both people', async () => {
  expect(matchesTradition([[], []], 'none')).toBe(true);
  expect(matchesTradition([[], null], 'none')).toBe(false);
  expect(matchesTradition([['combine', 'punish'], null], 'either')).toBe(true);
  expect(matchesTradition([['combine', 'punish'], null], 'both')).toBe(false);
  expect(matchesTradition([['combine', 'punish'], ['stem']], 'both')).toBe(true);
  expect(matchesTradition([['combine', 'punish'], null], 'punish')).toBe(true);
  await render({ charts: [charts[0], fixture(unknown)] });
  expect(find('.pw-unresolved')).not.toBeNull();
  for (const filter of ['both', 'none']) {
    await choose('.pw-tradition', filter);
    expect(all('.pw-hit')).toHaveLength(0);
  }
  await choose('.pw-tradition', 'clash');
  expect(find('.pw-hit[data-date="2026-02-17"] [data-side="1"]')?.dataset.state).toBe('missing');
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'planning prompts in %s stay in print, recurring family preferences stay out',
  async (locale) => {
    const dates = ['2026-02-06', '2026-02-07', '2026-02-08'];
    const l = pairWeddingsLabels(locale);
    await render({ locale, dates });
    await choose('.pw-family[data-side="0"]', '5');
    expect(find('.pw-conflict')?.textContent).toContain(l.conflict);
    await render({ locale, dates, onChange: undefined });
    const messages = all('.pw-household').map((el) => el.textContent);
    for (const [i, key] of (['fri', 'sat', 'sun'] as const).entries())
      expect(messages[i]).toContain(l.plans[key]);
    expect(find('.pw-search, .pw-conflict, button, input, select')).toBeNull();
    expect(host.textContent).not.toMatch(/NaN|undefined|null/);
  },
);

test('exploring an entire month does not trigger any noon worker requests or change the detail date', async () => {
  const birth: ReviewedBirth = {
    city: 'SG',
    data: { date: '1993-05-04', minute: 30, region: 'SG', longitude: null },
    offsetSeconds: 28800,
    lunar: null,
  };
  const onWedding = vi.fn();
  await act(async () =>
    root.render(
      createElement(PairTiming, {
        charts,
        births: [birth, birth],
        locale: 'en',
        onReport: vi.fn(),
        dates: [],
        onDates: onChange,
        onDate: onPick,
        onWedding,
        wedding: emptyWeddingContext,
        date: '',
      }),
    ),
  );
  await click('.pw-context summary');
  await choose('.pw-parent[data-slot="3"]', '0');
  expect(onWedding).toHaveBeenCalledWith({ time: '', parents: [null, null, null, 0] });
  await click('.pw-search summary');
  await choose('.pw-year', '2028');
  await choose('.pw-month', '2');
  await click('.pw-more');
  expect(all('.pw-hit')).toHaveLength(29);
  await choose('.pw-filter', 'weekday');
  await click('.pw-hit .pw-add');
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onPick).not.toHaveBeenCalled();
  expect(noonPillars).not.toHaveBeenCalled();
});

test('local clock uses minute boundaries and civil midnight even at the coverage endpoints', () => {
  for (const invalid of ['', '24:00', '12:60', '10:00:00', '9:30', '00:00Z'])
    expect(weddingHour(invalid)).toBeNull();
  for (const [h, branch] of [
    0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 0,
  ].entries()) {
    for (const suffix of [':00', ':59']) {
      const clock = String(h).padStart(2, '0') + suffix;
      expect(weddingHour(clock)?.branch).toBe(branch);
    }
  }
  expect(weddingHour('23:00')?.span).toBe('23:00–00:59');
  expect(weddingHour('01:00')?.span).toBe('01:00–02:59');
  const zi = weddingHour('23:59')!;
  expect(ceremonyPillar('2026-12-23', zi)?.name).toBe('戊子');
  expect(ceremonyPillar('2026-12-24', weddingHour('00:00')!)?.name).toBe('庚子');
  for (const date of ['1900-01-01', '2100-12-31']) expect(ceremonyPillar(date, zi)?.name[1]).toBe('子');
  expect(ceremonyPillar('2100-02-29', zi)).toBeNull();
});

test('controlled optional inputs preserve the other fields and never select a date', async () => {
  const dates = ['2026-02-17'];
  const onWedding = vi.fn();
  await render({ dates, onWedding });
  await click('.pw-context summary');
  expect(all('.pw-parent')).toHaveLength(4);
  expect(all('.pw-parent[data-slot="0"] option')).toHaveLength(13);
  expect(find('.pw-clock, .pw-relative')).toBeNull();
  const input = host.querySelector<HTMLInputElement>('.pw-time')!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, '23:09');
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  const wedding: WeddingContext = { ...emptyWeddingContext, time: '23:09' };
  expect(onWedding).toHaveBeenLastCalledWith(wedding);
  await render({ dates, onWedding, wedding });
  expect(find('.pw-clock')?.textContent).toContain('庚子');
  expect(find('.pw-parents')).toBeNull();
  await choose('.pw-parent[data-slot="0"]', '0');
  expect(onWedding).toHaveBeenLastCalledWith({ ...wedding, parents: [0, null, null, null] });
  await render({ dates, onWedding, wedding: { ...wedding, parents: [0, null, 6, null] } });
  await choose('.pw-parent[data-slot="0"]', '');
  expect(onWedding).toHaveBeenLastCalledWith({ ...wedding, parents: [null, null, 6, null] });
  await click('.pw-clear-context');
  expect(onWedding).toHaveBeenLastCalledWith(emptyWeddingContext);
  expect(onPick).not.toHaveBeenCalled();
  expect(onChange).not.toHaveBeenCalled();
  expect(noonPillars).not.toHaveBeenCalled();
});

test('known and unknown people, missing clocks, invalid signs and concurrent links stay distinct', async () => {
  expect(hasWeddingContext()).toBe(false);
  expect(hasWeddingContext(emptyWeddingContext)).toBe(false);
  expect(hasWeddingContext({ time: '00:00', parents: emptyWeddingContext.parents })).toBe(true);
  expect(hasWeddingContext({ time: '24:00', parents: [-1, 12, 0.5, NaN] })).toBe(false);
  const wedding: WeddingContext = { time: '', parents: [4, 9, null, 3] };
  expect(hasWeddingContext(wedding)).toBe(true);
  expect(weddingParents(wedding)).toEqual([
    { slot: 0, branch: 4 },
    { slot: 1, branch: 9 },
    { slot: 3, branch: 3 },
  ]);
  const dates = ['2026-02-17'];
  await render({ dates, wedding });
  expect(find('.pw-clock, .pw-hour-summary')).toBeNull();
  expect(find('.pw-relative[data-slot="0"]')?.textContent).toContain('六冲');
  expect(find('.pw-relative[data-slot="1"]')?.textContent).toContain('六害');
  expect(find('.pw-relative[data-slot="2"]')).toBeNull();
  expect(find('.pw-relative[data-slot="3"]')?.textContent).toContain('六合');
  await render({
    dates: ['2026-02-15'],
    charts: [fixture(unknown), charts[1]],
    wedding: { time: '09:00', parents: [5, null, 5, null] },
  });
  expect(find('.pw-hour-people [data-side="0"]')?.textContent).toContain('日柱未定');
  expect(find('.pw-hour-people [data-side="1"]')?.textContent).toContain('未见合冲刑害');
  expect(find('.pw-clock')?.textContent).toContain('六合 · 三刑配对');
  expect(all('.pw-relative')).toHaveLength(2);
  expect(find('.pw-relative')?.textContent).toContain('六合 · 三刑配对');
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'only explicit %s report context includes clocks and family signs',
  async (locale) => {
    const dates = ['2026-02-16', '2026-02-17', '2026-02-18'];
    const wedding: WeddingContext = { time: '23:09', parents: [0, 11, 4, 6] };
    await render({ locale, dates, wedding, onWedding: vi.fn() });
    const lines = () => all('.pw-hour-summary, .pw-clock, .pw-relative').map((el) => el.textContent);
    const expected = lines();
    expect(expected).toHaveLength(16);
    await render({ locale, dates, onChange: undefined });
    expect(lines()).toHaveLength(0);
    expect(host.textContent).not.toContain('23:09');
    await render({ locale, dates, wedding, onChange: undefined });
    expect(lines()).toEqual(expected);
    expect(find('input, button, select, details')).toBeNull();
    expect(host.textContent).not.toMatch(/undefined|null|NaN/);
    await render({ locale, wedding, onChange: undefined });
    expect(lines()).toHaveLength(0);
  },
);
