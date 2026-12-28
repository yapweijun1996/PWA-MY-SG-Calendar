// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Locale } from '../data/repository';
import { Bazi } from './Bazi';
import type { BaziResult } from './protocol';

// Synthetic display fixture. The Rust suite independently checks the chart rules.
const example: BaziResult = {
  pillars: [
    { stem: 0, branch: 4, element: 0, tenGod: 0, period: [2460344.852171, 2460710.09] },
    { stem: 2, branch: 2, element: 1, tenGod: 2, period: [2460344.852171, 2460374.6] },
    { stem: 0, branch: 4, element: 0, tenGod: null, period: null },
    { stem: 0, branch: 0, element: 0, tenGod: 0, period: null },
  ],
  hourBasis: 0,
};

let host: HTMLElement;
let root: Root;

function Harness({ locale, result }: { locale: Locale; result: BaziResult }) {
  const [selected, select] = useState(2);
  return <Bazi locale={locale} result={result} selected={selected} onSelect={select} policy={0} />;
}

async function render(locale: Locale, result = example) {
  await act(async () => root.render(<Harness locale={locale} result={result} />));
}

async function click(selector: string) {
  const button = host.querySelector<HTMLButtonElement>(selector)!;
  await act(async () => button.click());
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

test('table and list share one selection and local time evidence', async () => {
  await render('zh-Hans');
  expect(host.querySelectorAll('th[scope=col]')).toHaveLength(4);
  expect(host.querySelectorAll('th[scope=row]')).toHaveLength(4);
  expect(host.querySelector('tfoot tr')?.textContent).toBe('天干五行木火木木');
  expect(host.querySelector('tfoot tr:last-child')?.textContent).toBe('十神比肩食神日主比肩');
  expect(host.querySelector('h3')?.textContent).toContain('日柱 · 甲辰');
  await click('th:nth-child(3) button');
  expect(host.querySelector('h3')?.textContent).toContain('月柱 · 丙寅');
  expect(host.querySelector('dl')?.textContent).toContain('食神');
  expect(host.querySelector('details:last-of-type')?.textContent).toContain('2024-02-04 16:27');
  await click('.bz-modes button:last-child');
  expect(host.querySelector('table')).toBeNull();
  expect(host.querySelector('ol [aria-pressed=true]')?.textContent).toContain('月柱');
  await click('ol li:last-child button');
  expect(host.querySelector('dl')?.textContent).toContain('起时日干甲');
  await click('[aria-label="下一柱"]');
  expect(host.querySelector('[role=status]')?.textContent).toBe('已选 · 年柱');
  await click('[aria-label="上一柱"]');
  expect(host.querySelector('h3')?.textContent).toContain('时柱 · 甲子');
  await click('.bz-return');
  expect(document.activeElement).toBe(host.querySelector('ol li:last-child button'));
});

test('unknown time and solar boundaries withhold only affected details', async () => {
  await render('zh-Hans', {
    pillars: [
      { unavailable: 'boundary' },
      { unavailable: 'boundary' },
      example.pillars[2]!,
      { unavailable: 'time' },
    ],
    hourBasis: null,
  });
  expect(host.querySelector('h3')?.textContent).toContain('甲辰');
  expect(host.querySelectorAll('[rowspan="2"]')).toHaveLength(3);
  await click('th:nth-child(3) button');
  expect(host.querySelector('section .bz-reason')?.textContent).toContain('接近交节，月柱暂无法确定');
  expect(host.querySelector('dl')).toBeNull();
  await click('th:last-child button');
  expect(host.querySelector('section .bz-reason')?.textContent).toContain('时辰未知，无法确定时柱');
  expect(host.querySelector('dl')).toBeNull();
});

test('narrow reading mode retains the numeric selection across languages', async () => {
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  for (const locale of ['en', 'zh-Hans', 'ms', 'ta'] as const) {
    await render(locale);
    expect(host.querySelectorAll('ol button')).toHaveLength(4);
    expect(host.querySelector('ol li:nth-child(3) [aria-pressed=true]')?.textContent).toContain('甲辰');
    expect(host.querySelector('h3')?.textContent).toContain('甲辰');
    expect(host.textContent).not.toContain('undefined');
  }
});
