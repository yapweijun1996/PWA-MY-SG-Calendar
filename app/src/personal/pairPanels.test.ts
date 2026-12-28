// @vitest-environment jsdom
import { Blob as NodeBlob } from 'node:buffer';
import { strFromU8, unzipSync } from 'fflate';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { PairPanels, type PairSource } from './PairPanels';
import { pairEpub } from './pairEpub';
import { calculatePrivate, requestPrivate, type PrivateBazi } from './privateAdapter';
import { decode, type ZiweiResult } from './protocol';

vi.mock('./privateAdapter', () => ({ calculatePrivate: vi.fn(), requestPrivate: vi.fn() }));

const chart: PrivateBazi = {
  pillars: Array.from({ length: 4 }, () => ({ unavailable: 'context' }) as const),
  hourBasis: null,
  solarMinute: null,
  solarDayShift: 0,
  correction: null,
};

const source: PairSource = {
  locale: 'zh-Hans',
  charts: [chart, chart],
  policy: 1,
  members: [
    {
      sample: true,
      birth: {
        city: 'SG',
        data: { date: '1988-05-06', minute: 730, region: 'SG', longitude: 103.8 },
        offsetSeconds: 28800,
        lunar: null,
      },
    },
    {
      sample: true,
      birth: {
        city: 'MY-14',
        data: { date: '1994-02-03', minute: 500, region: 'MY', longitude: null },
        offsetSeconds: 28800,
        lunar: null,
      },
    },
  ],
};

let host: HTMLDivElement, root: Root;
const lookup = vi.mocked(calculatePrivate);
const find = (s: string) => host.querySelector<HTMLElement>(s);
const click = (s: string) =>
  act(async () => {
    find(s)!.click();
  });

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('requestAnimationFrame', () => 0);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(createElement(PairPanels, source)));
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  lookup.mockReset();
  vi.mocked(requestPrivate).mockReset();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('leaving the star view cancels both civil-time requests and ignores their late results', async () => {
  const resolve: Array<(value: ZiweiResult) => void> = [];
  lookup.mockImplementation(() => new Promise<ZiweiResult>((done) => resolve.push(done)));
  await click('[data-open=stars]');
  expect(lookup).not.toHaveBeenCalled();
  await click('.pair-zw-go');
  expect(lookup).toHaveBeenCalledTimes(2);
  for (const [method, input, policy] of lookup.mock.calls) {
    expect([method, input.longitude, policy]).toEqual(['ziwei', null, 0]);
  }
  expect(source.members[0].birth.data.longitude).toBe(103.8);
  await click('[data-open=report]');
  expect(lookup.mock.calls.every((call) => call[3].aborted)).toBe(true);
  await act(async () => resolve.forEach((done) => done({ unavailable: 'lunar' })));
  expect(find('[data-include=stars]')?.hasAttribute('disabled')).toBe(true);
  await click('[data-open=stars]');
  expect(find('.pair-zw')).toBeNull();
  expect(find('.pair-zw-go')).toBeTruthy();
});

test('a failed calculation discards partial output and can be retried', async () => {
  lookup.mockRejectedValueOnce(new Error('fetch-failed')).mockResolvedValue({ unavailable: 'context' });
  await click('[data-open=stars]');
  await click('.pair-zw-go');
  expect(find('[role=alert]')).toBeTruthy();
  expect(find('.pair-zw')).toBeNull();
  expect(lookup.mock.calls[1]![3].aborted).toBe(true);
  await click('.pair-zw-go');
  expect(find('[role=alert]')).toBeNull();
  expect(host.querySelectorAll('.pair-zw-missing')).toHaveLength(2);
});

test('closing a report removes its private print copy and reopening resets permission and details', async () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => {});
  await click('[data-open=report]');
  expect(find('.pair-sheet')?.textContent).not.toContain('1988-05-06');
  expect(find('.pair-cover .pair-advice')).toBeTruthy();
  expect(find('[data-include=topics]:checked')).toBeNull();
  expect(find('[data-include=decade]:disabled')).toBeTruthy();
  await click('[data-include=topics]');
  expect(host.querySelectorAll('.pair-sheet .pair-topic-item')).toHaveLength(4);
  await click('[data-include=cover]');
  expect(find('.pair-cover')).toBeNull();
  expect(find('.pair-sheet .pair-advice')).toBeTruthy();
  await click('[data-include=include]');
  await click('.pc-report-print');
  expect(print).not.toHaveBeenCalled();
  await click('.pc-report-confirm');
  const copy = document.querySelector('body > .pc-report-copy');
  expect(copy?.textContent).toContain('1988-05-06');
  expect(copy?.textContent).toContain('1994-02-03');
  expect(copy?.querySelector('input,button')).toBeNull();
  await click('[data-open=reading]');
  expect(document.querySelector('.pc-report-copy')).toBeNull();
  await click('[data-open=report]');
  expect(find('.pc-report-confirm')).toBeNull();
  expect(find('.pair-sheet-private')).toBeNull();
  expect(find('.pair-cover')).toBeTruthy();
  expect(find('.pair-sheet .pair-topic-item')).toBeNull();
  expect(print).toHaveBeenCalledTimes(1);
});

async function weddingDate(value: string) {
  const input = host.querySelector<HTMLInputElement>('.pt-date')!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

test('an unavailable lunar year has no civil fallback and retries independently of the noon chart', async () => {
  lookup.mockResolvedValue(chart);
  const convert = vi.mocked(requestPrivate).mockResolvedValueOnce(0).mockResolvedValueOnce(20251229);
  await click('[data-open=timing]');
  await weddingDate('1994-02-02');
  expect(convert).not.toHaveBeenCalled();
  await weddingDate('2026-02-16');
  expect(find('.pair-link')?.textContent).toContain('农历年未定');
  await click('.pair-retry');
  expect(find('.pair-link')?.textContent).toContain('婚期对应农历年 · 2025');
  expect(lookup).toHaveBeenCalledTimes(1);
  expect(convert).toHaveBeenCalledTimes(2);
  await click('.pt-clear');
  expect(find('.pair-link')).toBeNull();
});

test('late conversion replies cannot overwrite a newer date or restore a cleared one', async () => {
  lookup.mockResolvedValue(chart);
  const replies: Array<(v: number) => void> = [];
  const convert = vi
    .mocked(requestPrivate)
    .mockImplementation(() => new Promise<number>((resolve) => replies.push(resolve)));
  await click('[data-open=timing]');
  await weddingDate('2026-02-16');
  await weddingDate('2026-02-17');
  expect(convert.mock.calls[0]![1].aborted).toBe(true);
  await act(async () => replies[1]!(20260101));
  await act(async () => replies[0]!(20251229));
  expect(find('.pair-link')?.textContent).toContain('婚期对应农历年 · 2026');
  await weddingDate('2026-02-18');
  await click('.pt-clear');
  expect(convert.mock.calls[2]![1].aborted).toBe(true);
  await act(async () => replies[2]!(20260102));
  expect(find('.pair-link')).toBeNull();
});

test('the default decade uses the local lunar year without activating a wedding date or annual overlay', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-02-15T16:01:00Z'));
  const star = decode(
    'ziwei',
    [
      1990, 4, 21, 0, 4, 5, 10, 6, 4, 0, 3, 11, 2, 10, 1, 9, 0, 8, 9, 7, 8, 6, 7, 5, 6, 4, 5, 3, 4, 2, 5, 1,
      2, 1, 11, 10, 9, 6, 2, 3, 4, 5, 6, 7, 8, 0,
    ],
  );
  if (!('palaces' in star)) throw Error('Invalid synthetic Zi Wei chart');
  lookup.mockResolvedValue(star);
  vi.mocked(requestPrivate).mockResolvedValue(20251229);
  await click('[data-open=stars]');
  await click('.pair-zw-go');
  expect(vi.mocked(requestPrivate).mock.calls[0]![0]).toEqual({ action: 'lunar', date: '2026-02-16' });
  expect(find('.pair-range summary')?.textContent).toContain('2025–2034');
  expect(find('.pair-zw-annual')).toBeNull();
  await click('[data-open=timing]');
  expect(host.querySelector<HTMLInputElement>('.pt-date')?.value).toBe('');
});

test('unknown days wait for responses and never attach example traits to a missing pillar', async () => {
  await click('[data-open=reading]');
  expect(host.querySelectorAll('.pd-person small')).toHaveLength(2);
  expect(find('.pd-person small')?.textContent).toBe('未作答');
  expect(find('.pair-reading')?.textContent).toContain('日柱');
  const pick = async (side: number, value: string) => {
    const select = host.querySelectorAll<HTMLSelectElement>('.pd-person select')[side]!;
    await act(async () => {
      select.value = value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
  };
  await pick(0, 'ideas');
  expect(find('.pd-try')).toBeNull();
  expect(find('.pd-result')?.textContent).toContain('两人都选好');
  await pick(1, 'time');
  const scene = find('.pd-result')?.textContent;
  expect(scene).toContain('先确认时间和马上做决定是两件事');
  expect(scene).toContain('什么时候需要答复？');
  await click('[data-open=report]');
  expect(find('.pd-result')).toBeNull();
  await click('[data-include=dynamics]');
  expect(find('.pd-result')?.textContent).toBe(scene);
  expect(find('.pd-person select')).toBeNull();
  expect(find('.pd-person small')?.textContent).toBe('自己选的');
  expect(find('.pair-sheet-private')).toBeNull();
  await click('[data-open=reading]');
  await click('.pd-reset');
  expect(find('.pd-try')).toBeNull();
  await click('[data-open=report]');
  expect(find('[data-include=dynamics]:checked')).toBeNull();
});

test('the free book keeps both day links and reciprocal interpretations without scripted dialogue or birth details', async () => {
  vi.stubGlobal('Blob', NodeBlob);
  vi.spyOn(window, 'print').mockImplementation(() => {});
  const withDay = (stem: number, branch: number): PrivateBazi => {
    const pillars = [...chart.pillars];
    pillars[2] = { stem, branch, element: Math.floor(stem / 2), tenGod: null, period: null };
    return { ...chart, pillars, correction: -71.7789 };
  };
  // 甲子 and 己未 have a combination of stems and a harm link between branches.
  const input: PairSource = { ...source, charts: [withDay(0, 0), withDay(5, 7)] };
  await act(async () => root.render(createElement(PairPanels, input)));
  await click('[data-open=report]');
  await click('[data-include=cover]');
  expect(find('.pair-sheet .po-day')).toBeNull();
  expect(find('.pair-sheet .pair-conversation')).toBeNull();
  await click('[data-include=overview]');
  await click('[data-include=reading]');
  const sheet = find('.pair-sheet')!;
  const expected = ['天干五合、地支六害', '正财', '正官', '夫妻宫子', '夫妻宫未'];
  const check = (text: string) => {
    for (const phrase of expected) expect(text).toContain(phrase);
    expect(text).not.toMatch(/1988-05-06|1994-02-03|71\.7789|103\.8|我排十分钟|风扇照开|晚饭|面包店/);
  };
  check(sheet.textContent!);
  const book = await pairEpub(sheet, 'zh-Hans', 'Test', 'Contents');
  const zip = unzipSync(new Uint8Array(await book.arrayBuffer()));
  check(['c1.xhtml', 'c2.xhtml', 'c3.xhtml'].map((file) => strFromU8(zip[file]!)).join(' '));
  await click('.pc-report-print');
  await click('.pc-report-confirm');
  check(document.querySelector('body > .pc-report-copy')!.textContent!);
});

test.each(['en', 'zh-Hans', 'ms', 'ta'] as const)(
  'topic groups keep all destinations named and return focus after repeated visits in %s',
  async (locale) => {
    await act(async () => root.render(createElement(PairPanels, { ...source, locale })));
    const menu = find('.pair-shortcuts')!;
    expect(menu.lang).toBe(locale);
    const groups = Array.from(menu.querySelectorAll<HTMLElement>('[data-topic-group]'));
    expect(groups.map((group) => group.dataset.topicGroup)).toEqual(['start', 'connect', 'plan', 'compare']);
    for (const group of groups) {
      const heading = group.querySelector('h3')!;
      expect(heading.textContent).toBeTruthy();
      expect(group.getAttribute('aria-labelledby')).toBe(heading.id);
    }
    const buttons = Array.from(menu.querySelectorAll<HTMLButtonElement>('button[data-open]'));
    expect(buttons.map((button) => button.dataset.open)).toEqual([
      'overview',
      'portrait',
      'needs',
      'survey',
      'letters',
      'family',
      'life',
      'months',
      'timing',
      'reading',
      'stars',
      'report',
    ]);
    for (const button of buttons) {
      const panel = document.getElementById(button.getAttribute('aria-controls')!)!;
      expect(panel.hidden).toBe(true);
      expect(panel.getAttribute('aria-labelledby')).toBe(button.id);
      expect(button.getAttribute('aria-label')).toBe(button.querySelector('span')!.firstChild!.textContent);
    }
    const notes = ['overview', 'reading', 'report', 'portrait'].map((view) => {
      const button = find('[data-open=' + view + ']')!;
      const note = button.querySelector('small')!;
      expect(button.getAttribute('aria-describedby')).toBe(note.id);
      expect(note.textContent).toBeTruthy();
      return note.textContent;
    });
    expect(new Set(notes).size).toBe(notes.length);

    let frame: FrameRequestCallback;
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frame = callback;
      return 1;
    });
    const overview = buttons[0]!;
    menu.scrollIntoView = overview.scrollIntoView = vi.fn();
    for (let i = 0; i < 2; i++) {
      await click('[data-open=overview]');
      frame!(0);
      expect(document.activeElement).toBe(find('.pair-layer-overview .pair-section-title'));
      expect(document.activeElement?.textContent).toBe(overview.getAttribute('aria-label'));
      expect(overview.getAttribute('aria-expanded')).toBe('true');
      await click('.pair-section-bar button');
      frame!(0);
      expect(overview.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(overview);
    }
  },
);
