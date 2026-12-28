// @vitest-environment jsdom
import { act, useState } from 'react';
import type { BirthDraft } from './readingSession';
import { createRoot, type Root } from 'react-dom/client';
import { beforeEach, afterEach, expect, test, vi } from 'vitest';
import type { Locale } from '../data/repository';
import { Form } from './BirthForm';
import type { RecordInput } from './privateInput';

const initial: RecordInput = {
  city: 'SG',
  data: { date: '2000-02-29', minute: null, longitude: null, region: 'SG' },
};
let host: HTMLDialogElement;
let root: Root;
const review = vi.fn();
const get = <T extends HTMLElement = HTMLElement>(selector: string) => host.querySelector<T>(selector)!;
const year = () => get<HTMLInputElement>('#birth-year');
const picker = () => get<HTMLInputElement>('#birth-date');
const month = () => get<HTMLSelectElement>('#birth-month');
const day = () => get<HTMLSelectElement>('#birth-day');
const results = () =>
  Array.from(
    host.querySelectorAll<HTMLElement>('#birth-year-listbox [role=option]'),
    (item) => item.dataset.year,
  );
const active = () =>
  document.getElementById(year().getAttribute('aria-activedescendant') ?? '')?.dataset.year;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => {
    fn(0);
    return 1;
  });
  host = document.body.appendChild(document.createElement('dialog'));
  host.open = true;
  root = createRoot(host);
  review.mockReset();
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function Session({ locale, value, slot }: { locale: Locale; value: RecordInput | null; slot: number }) {
  const [draft, setDraft] = useState<BirthDraft | null>(null);
  return (
    <Form
      key={slot}
      draft={draft}
      setDraft={setDraft}
      locale={locale}
      initial={value}
      review={review}
      busy={false}
      issue=""
      clearIssue={() => {}}
    />
  );
}
async function render(locale: Locale = 'zh-Hans', value: RecordInput | null = initial, slot = 1) {
  await act(async () => root.render(<Session locale={locale} value={value} slot={slot} />));
}
async function fill(value: string, node: HTMLInputElement | HTMLSelectElement = year()) {
  await act(async () => {
    const select = node instanceof HTMLSelectElement;
    const proto = select ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(node, value);
    node.dispatchEvent(new Event(select ? 'change' : 'input', { bubbles: true }));
  });
}
async function press(key: string) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  await act(async () => {
    year().dispatchEvent(event);
  });
  return event;
}
async function click(selector: string) {
  await act(async () => get(selector).click());
}
async function focus() {
  await act(async () => year().focus());
}

test.each([
  ['zh-Hans', '出生年份'],
  ['en', 'Birth year'],
  ['ms', 'Tahun lahir'],
  ['ta', 'பிறந்த ஆண்டு'],
] as const)(
  'the editable %s combobox filters by prefix and commits exactly four digits',
  async (locale, title) => {
    await render(locale, null);
    expect(year().getAttribute('aria-label')).toBe(title);
    expect(year().inputMode).toBe('numeric');
    expect(year().getAttribute('role')).toBe('combobox');
    expect(year().getAttribute('aria-expanded')).toBe('false');
    await focus();
    expect(year().getAttribute('aria-controls')).toBe('birth-year-listbox');
    expect(results()).toHaveLength(201);
    expect(results()[0]).toBe('1900');
    expect(results().at(-1)).toBe('2100');
    await fill('199');
    expect(results()).toEqual(Array.from({ length: 10 }, (_, i) => '199' + i));
    expect(active()).toBeUndefined();
    await press('Enter');
    expect(year().value).toBe('199');
    await fill('1994');
    expect(results()).toEqual(['1994']);
    expect(get('[role=option]').getAttribute('aria-selected')).toBe('true');
    await press('Enter');
    expect(year().getAttribute('aria-expanded')).toBe('false');
    expect(year().value).toBe('1994');
    await fill('06', month());
    await fill('02', day());
    expect(picker().value).toBe('1994-06-02');
  },
);

test('keyboard highlights never commit a year on their own and Escape stays inside the dialog', async () => {
  await render();
  const outer = vi.fn();
  host.addEventListener('keydown', outer);
  await focus();
  expect(active()).toBe('2000');
  await press('ArrowDown');
  expect(active()).toBe('2001');
  await press('PageDown');
  expect(active()).toBe('2006');
  await press('PageUp');
  expect(active()).toBe('2001');
  await press('End');
  expect(active()).toBe('2100');
  await press('Home');
  expect(active()).toBe('1900');
  expect(picker().value).toBe(initial.data.date);
  outer.mockClear();
  expect((await press('Escape')).defaultPrevented).toBe(true);
  expect(outer).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(year());
  expect(get('#birth-year-listbox')).toBeNull();
  expect(year().getAttribute('aria-activedescendant')).toBeNull();
  expect((await press('Escape')).defaultPrevented).toBe(false);
  expect(outer).toHaveBeenCalledOnce();
  await press('ArrowUp');
  expect(active()).toBe('1999');
  await press('Enter');
  expect(year().value).toBe('1999');
  expect(month().value).toBe('02');
  expect(day().value).toBe('');
  expect(picker().value).toBe('');
  expect(day().options).toHaveLength(29);
});

test('clearing, browsing, choosing and tabbing away preserve the distinction between draft and selection', async () => {
  await render();
  await click('#birth-year-clear');
  expect(year().value).toBe('');
  expect(picker().value).toBe('');
  expect(document.activeElement).toBe(year());
  expect(day().value).toBe('29');
  await click('#birth-year-toggle');
  expect(results()).toEqual([]);
  await click('#birth-year-toggle');
  expect(results()).toHaveLength(201);
  await fill('200');
  await press('ArrowUp');
  expect(active()).toBe('2009');
  await act(async () => month().focus());
  expect(year().value).toBe('200');
  expect(year().getAttribute('aria-invalid')).toBe('true');
  expect(results()).toEqual([]);
  await focus();
  expect(results()).toHaveLength(10);
  await click('[data-year="2004"]');
  expect(results()).toEqual([]);
  expect(picker().value).toBe('2004-02-29');
  expect(document.activeElement).toBe(year());
  await click('#birth-year');
  expect(results()).toHaveLength(201);
  await click('[data-year="1900"]');
  expect(day().value).toBe('');
});

test('malformed text or a partial replacement immediately invalidates the old date, even across form submission', async () => {
  await render();
  await focus();
  for (const bad of ['', '19', '1899', '2101', '20001', '2e03', '2000-02-29', ' 2000', 'abc']) {
    await fill('2000');
    expect(picker().value).toBe('2000-02-29');
    await fill(bad);
    expect(year().value).toBe(bad);
    expect(picker().value).toBe('');
    if (bad && bad !== '19') {
      expect(results()).toEqual([]);
      expect(get('[role=status]').textContent).toContain('1900–2100');
    }
    await click('.pc-go');
    expect(review).not.toHaveBeenCalled();
    expect(year().getAttribute('aria-invalid')).toBe('true');
  }
  await fill('1994');
  expect(month().value).toBe('02');
  expect(day().value).toBe('');
  await fill('28', day());
  await click('.pc-go');
  expect(review).toHaveBeenCalledExactlyOnceWith(
    { ...initial, data: { ...initial.data, date: '1994-02-28' } },
    'civil',
  );
});

test('the native picker replaces an incomplete draft without reviving it on clear', async () => {
  await render();
  await focus();
  await fill('19');
  await act(async () => picker().focus());
  await fill('2024-12-31', picker());
  expect(year().value).toBe('2024');
  expect(month().value).toBe('12');
  expect(day().value).toBe('31');
  await fill('', picker());
  expect(year().value).toBe('');
  expect(month().value).toBe('');
  expect(day().value).toBe('');
});

test('lunar year 1899 is allowed only for conversion and leap months never use Gregorian day rollover', async () => {
  await render();
  await click('[data-calendar=lunar]');
  expect(picker()).toBeNull();
  expect(year().value).toBe('');
  await focus();
  expect(results()).toHaveLength(202);
  await fill('189');
  expect(results()).toEqual(['1899']);
  await click('[data-year="1899"]');
  await fill('02', month());
  await fill('30', day());
  await click('#birth-leap');
  await fill('2023');
  expect(day().value).toBe('30');
  expect(get<HTMLInputElement>('#birth-leap').checked).toBe(true);
  await click('.pc-go');
  expect(review).toHaveBeenCalledExactlyOnceWith(
    { ...initial, data: { ...initial.data, date: '2023-02-30' } },
    'leap',
  );
  await fill('19');
  await click('[data-calendar=civil]');
  expect(year().value).toBe('');
  expect(month().value).toBe('');
  expect(day().value).toBe('');
  await fill('1899');
  expect(year().getAttribute('aria-invalid')).toBe('true');
  expect(results()).toEqual([]);
});

test('a partial year survives a remounted entry tab without retaining the original reviewable date', async () => {
  await render();
  await focus();
  await fill('199');
  await render('zh-Hans', initial, 2);
  expect(year().value).toBe('199');
  expect(picker().value).toBe('');
  expect(day().value).toBe('29');
  await click('.pc-go');
  expect(review).not.toHaveBeenCalled();
  await fill('1996');
  expect(picker().value).toBe('1996-02-29');
});

test('a first tap can replace an existing year even if focus selection collapses after click', async () => {
  await render();
  const field = year();
  const pending: FrameRequestCallback[] = [];
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => pending.push(fn));
  const tap = async (position: number) => {
    await act(async () => {
      field.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      field.focus();
      field.click();
      // A WebKit tap can move the caret after the click handler completes.
      field.setSelectionRange(position, position);
      for (const fn of pending.splice(0)) fn(0);
    });
  };
  await tap(4);
  expect([field.selectionStart, field.selectionEnd]).toEqual([0, 4]);
  await tap(2);
  expect([field.selectionStart, field.selectionEnd]).toEqual([2, 2]);
});

test.each([
  ['shifted by the on-screen keyboard', -304, -24],
  ['still at the layout origin', 0, 0],
] as const)('a panned viewport keeps matching years beside a field %s', async (_, top, left) => {
  const viewport = Object.assign(new EventTarget(), {
    offsetTop: 304,
    offsetLeft: 24,
    height: 410,
    width: 402,
  });
  vi.stubGlobal('visualViewport', viewport);
  await render('zh-Hans', null);
  vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(new DOMRect(left, top, 470, 714));
  const box = vi
    .spyOn(year(), 'getBoundingClientRect')
    .mockReturnValue(new DOMRect(55 + left, 439 + top, 113, 44));
  const scroll = vi.fn();
  year().scrollIntoView = scroll;
  await focus();
  await fill('199');
  viewport.dispatchEvent(new Event('resize'));
  const popup = get('.pc-year-popup');
  expect(results()).toHaveLength(10);
  expect(popup.style.visibility).not.toBe('hidden');
  expect(popup.style.top).toBe('487px');
  expect(popup.style.left).toBe('55px');
  expect(popup.style.maxHeight).toBe('221px');
  expect(scroll).not.toHaveBeenCalled();
  box.mockReturnValue(new DOMRect(55 + left, 180 + top, 113, 44));
  viewport.dispatchEvent(new Event('scroll'));
  expect(popup.style.visibility).toBe('hidden');
  box.mockReturnValue(new DOMRect(55 + left, 610 + top, 113, 44));
  viewport.dispatchEvent(new Event('scroll'));
  expect(popup.style.visibility).not.toBe('hidden');
  expect(popup.style.top).toBe('606px');
  expect(popup.style.transform).toBe('translateY(-100%)');
  await click('[data-year="1994"]');
  expect(year().value).toBe('1994');
});

test.each([
  [390, 8, 374],
  [20, 168, 416],
])('a landscape keyboard leaves a usable year list beside an input at x=%d', async (left, min, size) => {
  const viewport = Object.assign(new EventTarget(), {
    offsetTop: 120,
    offsetLeft: 0,
    height: 86,
    width: 860,
  });
  vi.stubGlobal('visualViewport', viewport);
  await render('zh-Hans', null);
  vi.spyOn(year(), 'getBoundingClientRect').mockReturnValue(new DOMRect(left, 140, 140, 44));
  await focus();
  await fill('199');
  const popup = get('.pc-year-popup');
  expect(results()).toHaveLength(10);
  expect(popup.hasAttribute('data-side')).toBe(true);
  expect(parseFloat(popup.style.left)).toBe(min);
  expect(parseFloat(popup.style.width)).toBe(size);
  expect(parseFloat(popup.style.top)).toBeGreaterThanOrEqual(viewport.offsetTop);
  const height = parseFloat(popup.style.maxHeight);
  expect(height).toBeGreaterThanOrEqual(46);
  expect(parseFloat(popup.style.top) + height).toBeLessThanOrEqual(viewport.offsetTop + viewport.height);
  await press('End');
  expect(active()).toBe('1999');
  viewport.height = 390;
  viewport.offsetTop = 0;
  viewport.dispatchEvent(new Event('resize'));
  expect(popup.hasAttribute('data-side')).toBe(false);
  expect(popup.style.top).toBe('188px');
  expect(active()).toBe('1999');
  await press('Enter');
  expect(year().value).toBe('1999');
  expect(document.activeElement).toBe(year());
});

test('shrinking the list reveals the highlighted row without changing the date', async () => {
  await render();
  await focus();
  await press('End');
  const list = get('.pc-year-popup'),
    item = get('[data-year="2100"]');
  let height = 238;
  Object.defineProperty(list, 'clientHeight', { get: () => height });
  Object.defineProperties(item, { offsetTop: { value: 8800 }, offsetHeight: { value: 44 } });
  list.scrollTop = 8844 - height;
  height = 120;
  vi.stubGlobal('innerHeight', 300);
  vi.spyOn(year(), 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 132, 108, 44));
  list.style.maxHeight = '240px';
  await act(async () => {
    window.dispatchEvent(new Event('resize'));
  });
  expect(list.scrollTop).toBe(8844 - height);
  expect(year().value).toBe('2000');
  expect(active()).toBe('2100');
});
