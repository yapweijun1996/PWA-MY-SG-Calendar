// @vitest-environment jsdom
import { Blob as NodeBlob } from 'node:buffer';
import { strFromU8, unzipSync } from 'fflate';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import { dayCycle } from '../domain/day-cycle';
import { branches, stems } from './common';
import { PairPanels, type PairSource } from './PairPanels';
import { pairEpub } from './pairEpub';
import { pairEveryday } from './pairEveryday';
import { pairFirstLook } from './pairFirstLook';
import { pairDayGuide } from './pairDayGuide';
import { pairInsight } from './pairInsight';
import type { PrivateBazi } from './privateAdapter';

// jsdom has no JPEG encoder. The actual chapter serializer still runs.
vi.mock('./bookJacket', () => ({
  bookJacket: async () => ({ illustration: new Uint8Array(1), portrait: new Uint8Array(1) }),
}));

function member(date: string): PairSource['members'][0] {
  return {
    sample: true,
    birth: {
      city: 'SG',
      data: { date, minute: 40, region: 'SG', longitude: null },
      offsetSeconds: 28800,
      lunar: null,
    },
  };
}

function chart(date: string, onlyDay: boolean): PrivateBazi {
  const day = dayCycle(date)!.name;
  const pillars = (
    [
      [6, 4],
      [4, 2],
      [stems.indexOf(day[0]!), branches.indexOf(day[1]!)],
      [8, 0],
    ] as const
  ).map(([stem, branch], i) =>
    onlyDay && i !== 2
      ? { unavailable: 'context' as const }
      : { stem, branch, element: Math.floor(stem / 2), tenGod: null, period: null },
  );
  return { pillars, hourBasis: null, solarMinute: null, solarDayShift: 0, correction: null };
}

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'the %s book assigns the day example once and only illustrates verified context',
  async (locale) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.stubGlobal('requestAnimationFrame', () => 0);
    vi.stubGlobal('Blob', NodeBlob);
    vi.spyOn(window, 'print').mockImplementation(() => {});
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    const click = (selector: string) => act(async () => host.querySelector<HTMLElement>(selector)!.click());
    const male = '2000-02-20',
      female = '2000-02-15';
    try {
      for (const [cover, onlyDay] of [
        [true, false],
        [false, false],
        [true, true],
      ] as const) {
        const source: PairSource = {
          locale,
          policy: 0,
          members: [member(male), member(female)],
          charts: [chart(male, onlyDay), chart(female, onlyDay)],
        };
        const insight = pairInsight(source.charts, locale);
        const intro = pairFirstLook(insight.facts, locale)!;
        const guide = pairDayGuide(insight.facts, locale)!;
        const cross = pairEveryday(insight.facts, locale);
        expect(!!cross).toBe(!onlyDay);
        await act(async () => root.render(<PairPanels key={String(cover) + onlyDay} {...source} />));
        await click('[data-open=report]');
        if (!cover) await click('[data-include=cover]');
        const sheet = host.querySelector<HTMLElement>('.pair-sheet')!;
        const check = (text: string) => {
          expect(text.split(intro.example)).toHaveLength(2);
          for (const phrase of [
            intro.question,
            intro.finding,
            insight.dayLine,
            guide.meaning,
            insight.takeaway,
          ])
            expect(text).toContain(phrase);
          if (cross && cover) expect(text).toContain(cross);
          if (cross && !cover) expect(text).not.toContain(cross);
          expect(text).not.toMatch(
            /车票|改签|接送|婚宴|周末|加班|临时改约|预算|搬家|rebook|wedding|ticket|weekend|bajet|hujung minggu|menjemput|திருமண விருந்து|வார இறுதி/iu,
          );
          expect(text).not.toMatch(/2000-02-|undefined|NaN/);
        };
        check(sheet.textContent!);
        if (cover) expect(sheet.querySelector('.pair-cover')!.textContent).toContain(intro.example);
        const main = sheet.querySelector('.pair-sheet-day')!.textContent!;
        if (cover && cross) expect(main.indexOf(cross)).toBeGreaterThan(main.indexOf(insight.takeaway));
        if (!cover) expect(main).toContain(intro.example);
        if (onlyDay) expect(sheet.querySelector('.pair-sheet-day b')).toBeNull();
        const book = await pairEpub(sheet, locale, 'Book', 'Contents');
        const zip = unzipSync(new Uint8Array(await book.arrayBuffer()));
        const chapters = (cover ? [1, 2] : [1]).map(
          (id) =>
            new DOMParser().parseFromString(strFromU8(zip['c' + id + '.xhtml']!), 'application/xhtml+xml')
              .documentElement.textContent!,
        );
        check(chapters.join(' '));
        await click('.pc-report-print');
        await click('.pc-report-confirm');
        check(document.querySelector('body > .pc-report-copy')!.textContent!);
      }
    } finally {
      await act(async () => root.unmount());
      host.remove();
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }
  },
);
