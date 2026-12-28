// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import { locales } from '../data/repository';
import { PairResult } from './PairResult';
import { branches, stems } from './common';
import type { PrivateBazi } from './privateAdapter';
import type { Pillar } from './protocol';
import { selectionPositions } from './pairSelection';

function chart(text: string): PrivateBazi {
  const pillars = text.split(' ').map((pair): Pillar => {
    if (pair === '?') return { unavailable: 'time' };
    const stem = stems.indexOf(pair[0]!);
    const branch = branches.indexOf(pair[1]!);
    return { stem, branch, element: Math.floor(stem / 2), tenGod: null, period: null };
  });
  return { pillars, hourBasis: null, solarMinute: null, solarDayShift: 0, correction: null };
}

test.each(locales)(
  'the %s dial and matrix explain changes inline before any lesson is opened',
  async (locale) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    const charts: [PrivateBazi, PrivateBazi] = [chart('甲子 辛巳 庚辰 乙丑'), chart('甲申 己未 乙酉 ?')];
    const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
    const press = async (selector: string) => {
      const button = find(selector);
      button.focus();
      await act(async () => button.click());
      expect(document.activeElement).toBe(button);
      expect(button.getAttribute('aria-pressed')).toBe('true');
      expect(document.getElementById(button.getAttribute('aria-controls')!)).toBeTruthy();
    };
    try {
      await act(async () =>
        root.render(
          <PairResult charts={charts} locale={locale}>
            {null}
          </PairResult>,
        ),
      );
      expect(find('.pair-dial').hasAttribute('open')).toBe(true);
      expect(find('.pair-dial .pc-lesson-open').getAttribute('aria-expanded')).toBe('false');
      expect(host.querySelectorAll('.pdl-side button')).toHaveLength(8);
      for (const side of host.querySelectorAll('.pdl-side')) {
        expect(Array.from(side.querySelectorAll('button > strong'), (x) => x.textContent)).toEqual(
          selectionPositions(locale),
        );
      }
      expect(find('.pdl-side button[data-pillar="2"] small').textContent).toContain('庚辰');
      const current = () => find('.pair-dial [data-selection=takeaway]').textContent;
      const day = current();
      expect(day).toBeTruthy();
      for (const key of ['reason', 'example', 'check', 'scope']) {
        expect(find('.pair-dial [data-selection=' + key + ']').textContent).toBeTruthy();
      }
      const sides = host.querySelectorAll('.pdl-side');
      await press('.pdl-side:first-of-type [data-pillar="1"]');
      expect(current()).not.toBe(day);
      await press('.pdl-side:last-of-type [data-pillar="0"]');
      expect(find('.pdl-selected').textContent).toContain('辛巳');
      expect(find('.pdl-selected').textContent).toContain('甲申');
      expect(find('[data-position="1-0"]').getAttribute('aria-pressed')).toBe('true');
      expect(find('.pdl-match .pdl-answer').getAttribute('aria-live')).toBe('polite');
      expect(find('.pair-detail .pdl-answer').getAttribute('aria-live')).toBe('off');
      if (locale === 'zh-Hans') {
        expect(find('.pdl-match').textContent).toContain('相刑线索');
        expect(find('.pdl-match').textContent).toContain('地支六合');
      }
      await press('[data-position="2-3"]');
      expect(sides[1]?.querySelector('[data-pillar="3"]')?.getAttribute('aria-pressed')).toBe('true');
      expect(find('.pair-detail .pdl-answer').getAttribute('aria-live')).toBe('polite');
      expect(find('.pair-detail .pair-selection').textContent).toBe(
        find('.pdl-match .pair-selection').textContent,
      );
      expect(host.querySelector('[data-selection=example]')).toBeNull();
      expect(find('.pdl-match [data-selection=check]').textContent).toBeTruthy();
      await press('[data-position="2-2"]');
      expect(current()).toBe(day);
      expect(find('.pair-dial .pc-lesson-open').getAttribute('aria-expanded')).toBe('false');
    } finally {
      await act(async () => root.unmount());
      host.remove();
      vi.unstubAllGlobals();
    }
  },
);
