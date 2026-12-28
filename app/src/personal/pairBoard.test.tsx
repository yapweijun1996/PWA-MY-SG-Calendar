// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import { locales, type Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { stems, branches } from './common';
import { PairBoard } from './PairBoard';
import { pairBoard } from './pairBoardText';
import { pairLabels } from './pairLabels';
import { pairPurposes, type PairPurpose } from './pairPurpose';
import { comparePillars } from './pairRules';
import { pairSelection, selectionPositions } from './pairSelection';
import type { Pillar } from './protocol';

const pillars: [string[], string[]] = [
  ['壬申', '丙午', '乙丑', '辛巳'],
  ['甲戌', '乙亥', '己未', '壬申'],
];

function resolve(code: string): Pillar {
  if (code === '—') return { unavailable: 'time' };
  const stem = stems.indexOf(code[0]!);
  return {
    stem,
    branch: branches.indexOf(code[1]!),
    element: Math.floor(stem / 2),
    tenGod: null,
    period: null,
  };
}

function selection(locale: Locale, row: number, col: number, right = pillars[1][col]!) {
  const a = resolve(pillars[0][row]!);
  const b = resolve(right);
  return pairSelection(a, b, row, col, comparePillars(a, b), locale);
}

test.each(locales)('questions track each of the two actual axes and all five purposes in %s', (locale) => {
  const ordered = new Set<string>();
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 4; col++) {
      const reading = selection(locale, row, col);
      const open = pairBoard(locale, 'open', row, col, reading);
      expect(open.conclusion).toBe(reading.takeaway);
      expect(open.left).toBe(pairBoard(locale, 'open', row, row, selection(locale, row, row)).left);
      expect(open.right).toBe(pairBoard(locale, 'open', col, col, selection(locale, col, col)).right);
      ordered.add(open.left + ' / ' + open.right);
      const choices = new Set<string>();
      for (const purpose of pairPurposes) {
        const text = pairBoard(locale, purpose, row, col, reading);
        expect(text.left).toMatch(/[?？]$/u);
        expect(text.right).toMatch(/[?？]$/u);
        expect(text.left).not.toBe(text.right);
        expect(text.conclusion).toBeTruthy();
        expect(Object.values(text).join(' ')).not.toMatch(
          /男方|女方|婚宴|预算|上次|婚礼|wedding|budget|last time|perkahwinan|bajet|திருமண|undefined|NaN|%/iu,
        );
        choices.add(JSON.stringify(text));
      }
      expect(choices.size).toBe(5);
    }
  expect(ordered.size).toBe(16);
});

test('an unlinked pair permits a discussion, while an uncertain or stale cell cannot invent one', () => {
  const known = selection('zh-Hans', 0, 0);
  expect(known.scope).toContain('不能说两个人不合');
  expect(pairBoard('zh-Hans', 'open', 0, 0, known).left).toContain('习惯');
  const stale = pairSelection(resolve('乙丑'), resolve('己未'), 2, 2, [], 'zh-Hans');
  const missing = selection('zh-Hans', 3, 3, '—');
  expect(missing.reason).toContain('女方 · 时辰未知');
  for (const [i, item] of [
    [2, stale],
    [3, missing],
  ] as const) {
    for (const purpose of pairPurposes)
      expect(pairBoard('zh-Hans', purpose, i, i, item)).toEqual({
        left: item.takeaway,
        right: item.check,
        conclusion: item.reason,
      });
  }
  const day = selection('zh-Hans', 2, 2);
  const otherDay = selection('zh-Hans', 2, 2, '甲子');
  expect(day.reason).toMatch(/地支六冲、相刑线索/);
  expect(pairBoard('zh-Hans', 'open', 2, 2, otherDay).conclusion).not.toBe(
    pairBoard('zh-Hans', 'open', 2, 2, day).conclusion,
  );
  expect(pairBoard('zh-Hans', 'introduce', 2, 2, day).conclusion).toContain('分别征得同意');
});

test.each(locales)('one controlled selection and one copy of each guide cue in %s', async (locale) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const onSelect = vi.fn();
  const buttons = () => Array.from(host.querySelectorAll<HTMLButtonElement>('[data-board-topic]'));
  const render = async (
    row: number,
    col: number,
    purpose: PairPurpose = 'open',
    right = pillars[1][col]!,
  ) => {
    const reading = selection(locale, row, col, right);
    const codes: [string[], string[]] = [pillars[0], [...pillars[1]]];
    codes[1][col] = right;
    await act(async () =>
      root.render(
        <PairBoard
          locale={locale}
          purpose={purpose}
          row={row}
          col={col}
          pillars={codes}
          grid={codes[0].map((a) => codes[1].map((b) => comparePillars(resolve(a), resolve(b))))}
          reading={reading}
          onSelect={onSelect}
          guide={
            <button type="button" data-voice="">
              Guide
            </button>
          }
        />,
      ),
    );
    expect(buttons().map((button) => button.textContent)).toEqual(selectionPositions(locale));
    const pressed = buttons().filter((button) => button.getAttribute('aria-pressed') === 'true');
    expect(pressed).toEqual(row === col ? [buttons()[row]] : []);
    expect(host.querySelectorAll('.pair-board-guide [data-voice]')).toHaveLength(1);
    expect(host.querySelectorAll('[data-guide-spot]')).toHaveLength(3);
    const words = pairBoard(locale, purpose, row, col, reading);
    expect(host.querySelector('.pair-board-evidence strong')?.textContent).toBe(reading.signal);
    for (const key of ['left', 'right', 'conclusion'] as const)
      expect(host.querySelector('[data-guide-spot="' + key + '"]')?.textContent).toBe(words[key]);
    for (const [i, axis] of [row, col].entries()) {
      const card = host.querySelector<HTMLElement>('.pair-board-note[data-side="' + i + '"]')!;
      const heading = document.getElementById(card.getAttribute('aria-labelledby')!)!;
      expect(heading.textContent).toContain(pairLabels(locale).people[i]);
      expect(heading.textContent).toContain(baziLabels(locale).names[axis]);
      expect(heading.querySelector('b')?.textContent).toBe(codes[i]![axis]);
    }
  };
  try {
    await render(2, 2, 'introduce');
    await render(1, 2, 'consider');
    for (const [i, button] of buttons().entries()) {
      expect(button.type).toBe('button');
      expect(document.getElementById(button.getAttribute('aria-controls')!)).toBeTruthy();
      button.focus();
      await act(async () => button.click());
      expect(onSelect).toHaveBeenLastCalledWith(i, i);
      await render(i, i);
      expect(document.activeElement).toBe(button);
    }
    await render(3, 3, 'together', '—');
    expect(onSelect).toHaveBeenCalledTimes(4);
    expect(host.querySelector('input,textarea,select')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
