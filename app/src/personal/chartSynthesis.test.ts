// @vitest-environment jsdom
import { act, createElement, type ComponentProps } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { ChartReport } from './ChartReport';
import { ChartSynthesis } from './ChartSynthesis';
import { synthesisLabels } from './chartSynthesisLabels';
import { ziweiInsight } from './ziweiInsight';
import { chartSynthesis } from './chartSynthesisRules';
import type { BaziResult } from './protocol';
import type { Chart } from './ziweiLayers';

const bazi: BaziResult = {
  pillars: [
    { stem: 0, branch: 4, element: 0, tenGod: 0, period: null },
    { stem: 2, branch: 2, element: 1, tenGod: 2, period: null },
    { stem: 0, branch: 4, element: 0, tenGod: null, period: null },
    { stem: 0, branch: 0, element: 0, tenGod: 0, period: null },
  ],
  hourBasis: 0,
};
const ziwei: Chart = {
  lunar: { year: 2024, month: 1, day: 1, leap: false },
  effectiveMonth: 1,
  hourBranch: 0,
  body: 2,
  bureau: 6,
  palaces: [2, 1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3].map((branch, i) => ({
    branch,
    stem: [2, 3, 2, 1, 0, 9, 8, 7, 6, 5, 4, 3][i]!,
  })),
  stars: [9, 8, 6, 5, 4, 1, 7, 8, 9, 10, 11, 0, 1, 5],
};
function chapter(overrides: Partial<ComponentProps<typeof ChartSynthesis>> = {}) {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(
    createElement(ChartSynthesis, {
      locale: 'zh-Hans',
      ziweiGap: 'unknown',
      synthetic: true,
      bazi,
      ziwei,
      ...overrides,
    }),
  );
  return host;
}

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'the %s chapter follows the actual branch and preserves empty and repeated palaces',
  (locale) => {
    const host = chapter({ locale });
    const l = synthesisLabels(locale);
    expect(l.topics).toHaveLength(12);
    expect(l.themes).toHaveLength(10);
    expect(host.querySelectorAll('.pcs-topic')).toHaveLength(4);
    expect(host.querySelectorAll('.pcs-evidence')).toHaveLength(4);
    expect(host.querySelectorAll('.pcs-bazi')).toHaveLength(4);
    expect(host.querySelectorAll('.pcs-ziwei')).toHaveLength(2);
    expect(host.querySelectorAll('.pcs-link')).toHaveLength(4);
    expect(host.querySelector('.pcs-reply,.pcs-question')).toBeNull();
    for (const [topic, id] of [
      ['day', 10],
      ['hour', 2],
    ] as const) {
      const note = host.querySelector('[data-topic="' + topic + '"] .pcs-ziwei')!;
      expect(note.textContent).toEqual(ziweiInsight(ziwei, locale, id)!.summary);
    }
    expect(host.querySelector('[data-topic="year"] .pcs-ziwei')).toBeNull();
    expect(host.querySelector('[data-topic="month"] .pcs-link')?.textContent).toContain(l.themes[2]!.text);
    expect(host.querySelector('[data-topic="month"] .pcs-link')?.textContent).toContain(l.themes[0]!.text);
    expect(host.querySelector('[data-topic="hour"] .pcs-bazi')?.textContent).toContain(l.themes[9]!.text);
    expect(host.textContent).not.toMatch(/undefined|null|NaN/);
    expect(host.querySelector('.pcs-gap,button,input,select')).toBeNull();
  },
);

test('natal location remains stable while the stem changes its own interpretation', () => {
  expect(chartSynthesis(bazi, ziwei)).toMatchObject([
    { index: 2, palace: 10, stars: [4], god: null },
    { index: 0, palace: 10, earlier: 2, god: 0 },
    { index: 1, palace: 0, stars: [], god: 2 },
    { index: 3, palace: 2, stars: [11], god: 0 },
  ]);
  const host = chapter();
  expect(host.querySelector('[data-topic="day"]')?.textContent).toContain('福德宫 戊辰 · 天同');
  expect(host.querySelector('[data-topic="month"]')?.textContent).toContain('命宫 丙寅 · 无主星');
  const l = synthesisLabels('zh-Hans');
  for (const stem of [0, 2, 4, 6, 8]) {
    const year = { stem, branch: 6, element: stem / 2, tenGod: stem, period: null };
    const page = chapter({ bazi: { ...bazi, pillars: [year, ...bazi.pillars.slice(1)] } });
    const topic = page.querySelector('[data-topic="year"]')!;
    expect(topic.querySelector('.pcs-ziwei')?.textContent).toBe(ziweiInsight(ziwei, 'zh-Hans', 8)!.summary);
    expect(topic.querySelector('.pcs-bazi')?.textContent).toContain(l.themes[stem]!.text);
    expect(topic.querySelector('.pcs-evidence')?.textContent).toContain('本气 丁（伤官）');
  }
});

test('a missing chart or day prevents a cross-reading, other gaps remain local', () => {
  for (const result of [
    chapter({ ziwei: null }),
    chapter({ bazi: null }),
    chapter({
      bazi: {
        ...bazi,
        pillars: [...bazi.pillars.slice(0, 2), { unavailable: 'boundary' }, bazi.pillars[3]!],
      },
    }),
  ]) {
    expect(result.querySelector('.pcs-gap')).toBeTruthy();
    expect(result.querySelector('.pcs-topic')).toBeNull();
  }
  const page = chapter({
    bazi: {
      ...bazi,
      pillars: [
        { stem: 0, branch: 4, element: 0, tenGod: 4, period: null },
        ...bazi.pillars.slice(1, 3),
        { unavailable: 'time' },
      ],
    },
  });
  expect(page.querySelectorAll('.pcs-gap')).toHaveLength(2);
  expect(page.querySelectorAll('.pcs-evidence')).toHaveLength(2);
  expect(page.querySelector('[data-topic="hour"]')?.textContent).toContain('时辰未知');
});

test('selecting the chapter resets consent and prints only the current preview', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const props: ComponentProps<typeof ChartReport> = {
    locale: 'zh-Hans',
    date: '2024-02-10',
    clock: '00:30',
    place: 'Singapore',
    zone: 'Asia/Singapore',
    palace: 0,
    baziPolicy: 0,
    ziweiPolicy: 0,
    synthetic: true,
    bazi,
    ziwei,
    History: () => createElement('div', { className: 'fake-history' }),
  };
  const click = (selector: string) => act(async () => host.querySelector<HTMLElement>(selector)!.click());
  try {
    await act(async () => root.render(createElement(ChartReport, props)));
    await click('.pc-report-toggle');
    expect(host.querySelector('.pc-synthesis')).toBeNull();
    const old = host.querySelector('.fake-history');
    await click('.pc-report-print');
    await click('[data-synthesis]');
    expect(host.querySelector('.pc-report-confirm')).toBeNull();
    expect(host.querySelectorAll('.fake-history')).toHaveLength(1);
    expect(host.querySelector('.fake-history')).not.toBe(old);
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    await click('.pc-report-print');
    await click('.pc-report-confirm');
    expect(print).toHaveBeenCalledOnce();
    const copy = document.querySelector('.pc-report-copy')!;
    expect(copy.querySelectorAll('.pcs-ziwei')).toHaveLength(2);
    expect(copy.querySelectorAll('.pcs-bazi')).toHaveLength(4);
    expect(copy.querySelectorAll('.pcs-evidence')).toHaveLength(4);
    expect(copy.querySelector('.bz-reading-basis')?.textContent).toContain('日支辰');
    expect(copy.querySelector('.pc-synthesis')?.textContent).not.toMatch(/晚饭|举个例子|可以这样说/);
    expect(copy.querySelector('.pc-synthesis')?.textContent).toBe(
      host.querySelector('.pc-synthesis')?.textContent,
    );
    expect(copy.querySelector('.pc-reading-size,button,.fake-history')).toBeNull();
    await act(async () => {
      window.dispatchEvent(new Event('afterprint'));
    });
    expect(document.querySelector('.pc-report-copy')).toBeNull();
    await click('.pc-report-toggle');
    await click('.pc-report-toggle');
    expect(host.querySelector('.pc-synthesis')).toBeNull();
    await act(async () =>
      root.render(createElement(ChartReport, { ...props, key: 'both', initialSynthesis: true })),
    );
    expect(host.querySelector<HTMLInputElement>('[data-synthesis]')?.checked).toBe(true);
    expect(host.querySelectorAll('.pcs-topic')).toHaveLength(4);
    await click('.pc-report-toggle');
    await click('.pc-report-toggle');
    expect(host.querySelector<HTMLInputElement>('[data-synthesis]')?.checked).toBe(false);
    expect(host.querySelector('.pc-synthesis')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});

test('an inconsistent day master cannot seed a combined reading or a stem comparison', () => {
  const invalid = {
    ...bazi,
    pillars: [bazi.pillars[0]!, bazi.pillars[1]!, bazi.pillars[0]!, bazi.pillars[3]!],
  };
  expect(chartSynthesis(invalid, ziwei)).toEqual([]);
  const host = chapter({ bazi: invalid });
  expect(host.querySelector('.pcs-topic, .pcs-reply')).toBeNull();
  expect(host.querySelector('.pcs-gap')?.textContent).toContain('依据不足');
});

test('the day master has no manufactured label, repeated branches have a single star reading, and empty seats stay empty', () => {
  const host = chapter();
  expect(host.querySelector('[data-topic="day"] .pcs-evidence')!.textContent).toContain(
    '甲辰 日主 · 本气 戊（偏财）',
  );
  expect(host.querySelector('[data-topic="year"] .pcs-evidence')!.textContent).toContain('甲辰 比肩');
  expect(host.querySelector('[data-topic="year"] h4')!.textContent).toContain('与日柱同见辰');
  expect(host.querySelector('[data-topic="year"] .pcs-bazi')!.textContent).toContain(
    '日柱的甲木是日主。年柱也见甲木，与日主同干，取比肩',
  );
  expect(host.querySelector('[data-topic="year"] .pcs-link')!.textContent).toContain('自主决定');
  expect(host.querySelector('[data-topic="month"] .pcs-ziwei')).toBeNull();
  expect(host.querySelector('[data-topic="month"] .pcs-evidence')!.textContent).toContain(
    '命宫 丙寅 · 无主星',
  );
  expect(host.querySelector('[data-topic="month"]')!.textContent).not.toMatch(/天机|太阴/);
  expect(host.querySelector('[data-topic="hour"] .pcs-link')!.textContent).toContain('正印和天梁');
  expect(host.textContent).not.toMatch(/命中注定|相互印证|举个例子|换你来试|晚饭/);
});

test.each([null, 1, -1, 5.5, 10])(
  'an incoherent hour basis %s cannot supply even a matching branch',
  (hourBasis) => {
    const page = chapter({ bazi: { ...bazi, hourBasis } });
    expect(page.querySelectorAll('.pcs-evidence')).toHaveLength(3);
    expect(page.querySelector('[data-topic="hour"].pcs-gap')).toBeTruthy();
    expect(page.querySelector('[data-topic="hour"] .pcs-link')).toBeNull();
    expect(page.querySelector('[data-topic="day"] .pcs-evidence')).toBeTruthy();
  },
);

test('a bad earlier pillar does not consume a later valid palace and a shared main stem is read once', () => {
  const month = { stem: 0, branch: 2, element: 0, tenGod: 0, period: null };
  const page = chapter({
    bazi: { ...bazi, pillars: [{ ...month, tenGod: 1 }, month, ...bazi.pillars.slice(2)] },
  });
  expect(page.querySelector('[data-topic="year"].pcs-gap')).toBeTruthy();
  expect(page.querySelector('[data-topic="month"] .pcs-evidence')!.textContent).toContain(
    '命宫 丙寅 · 无主星',
  );
  expect(page.querySelector('[data-topic="month"] .pcs-bazi')!.textContent).toContain('同为甲');
});

test('the identical pillar and palace change emphasis with the actual star combination', () => {
  const changed = {
    ...ziwei,
    stars: [0, -1, -3, -4, -5, -8]
      .map((d) => (14 + 4 + d) % 12)
      .concat([0, 1, 2, 3, 4, 5, 6, 10].map((d) => (14 - 4 + d) % 12)),
  };
  const previous = chapter(),
    next = chapter({ ziwei: changed });
  const day = (el: Element, selector: string) =>
    el.querySelector('[data-topic="day"] ' + selector)?.textContent;
  expect(day(previous, '.pcs-bazi')).toBe(day(next, '.pcs-bazi'));
  expect(day(previous, '.pcs-ziwei')).not.toBe(day(next, '.pcs-ziwei'));
  expect(day(previous, '.pcs-link')).not.toBe(day(next, '.pcs-link'));
  expect(day(next, '.pcs-ziwei')).toBe(ziweiInsight(changed, 'zh-Hans', 10)!.summary);
});

test('duplicate branch positions and unknown co-locations never fabricate a combined reading', () => {
  const duplicate = { ...ziwei, palaces: [ziwei.palaces[1]!, ...ziwei.palaces.slice(1)] };
  expect(chapter({ ziwei: duplicate }).querySelectorAll('.pcs-evidence')).toHaveLength(0);
  const unsupported = { ...ziwei, stars: [4, 4, ...ziwei.stars.slice(2)] };
  const page = chapter({ ziwei: unsupported });
  expect(page.querySelector('[data-topic="day"].pcs-gap')).toBeTruthy();
  expect(page.querySelector('[data-topic="day"] .pcs-ziwei')).toBeNull();
});

test('a valid alternate Zi-hour basis changes the hour stem but leaves the day master as the god reference', () => {
  const hour = { stem: 2, branch: 0, element: 1, tenGod: 2, period: null };
  const page = chapter({ bazi: { hourBasis: 1, pillars: [...bazi.pillars.slice(0, 3), hour] } });
  expect(page.querySelector('[data-topic="hour"] .pcs-evidence')!.textContent).toContain(
    '丙子 食神 · 本气 癸（正印）',
  );
  expect(page.querySelector('[data-topic="day"] .pcs-evidence')!.textContent).toContain('甲辰 日主');
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'two empty palaces retain their own evidence but share one explanation in %s',
  (locale) => {
    const orbit = {
      ...ziwei,
      body: 8,
      hourBranch: 6,
      palaces: [...ziwei.palaces.slice(6), ...ziwei.palaces.slice(0, 6)],
      stars: [11, 10, 8, 7, 6, 3, 5, 6, 7, 8, 9, 10, 11, 3],
    };
    // Keep the two empty branches of the noon sample without borrowing trine stars.
    const noon = { stem: 6, branch: 6, element: 3, tenGod: 6, period: null };
    const page = chapter({
      locale,
      ziwei: orbit,
      bazi: { ...bazi, pillars: [...bazi.pillars.slice(0, 3), noon] },
    });
    expect(page.querySelectorAll('.pcs-ziwei')).toHaveLength(1);
    expect(page.querySelector('[data-topic="hour"] .pcs-ziwei')!.textContent).toEqual(
      ziweiInsight(orbit, locale, 2)!.summary,
    );
    expect(page.querySelector('[data-topic="day"] .pcs-ziwei,[data-topic="month"] .pcs-ziwei')).toBeNull();
    expect(page.textContent!.split(synthesisLabels(locale).empty)).toHaveLength(2);
    expect(page.querySelectorAll('.pcs-evidence')).toHaveLength(4);
    expect(page.querySelector('[data-topic="year"] h4')!.textContent).toContain('辰');
    if (locale === 'zh-Hans') {
      expect(page.querySelector('[data-topic="day"] h4')!.textContent).toContain('日主与偏财');
      expect(page.querySelector('[data-topic="month"] h4')!.textContent).toContain('食神与比肩');
      expect(page.querySelector('[data-topic="year"] .pcs-link')!.textContent).toContain('负责');
      expect(page.querySelector('[data-topic="month"] .pcs-bazi')!.textContent).toContain('甲木生丙火');
      expect(page.querySelector('[data-topic="hour"] .pcs-bazi')!.textContent).toContain('丁火克庚金');
    }
    expect(page.querySelector('[data-topic="year"] .pcs-bazi')!.textContent).not.toBe(
      page.querySelector('[data-topic="day"] .pcs-bazi')!.textContent,
    );
  },
);
test('stem directions include generator and controller, with polarity and identical day stem distinguished', () => {
  const day = (stem: number, branch: number) => {
    const d = { stem, branch, element: stem >> 1, tenGod: null, period: null };
    return chapter({
      bazi: {
        hourBasis: null,
        pillars: [{ unavailable: 'context' }, { unavailable: 'context' }, d, { unavailable: 'time' }],
      },
    }).querySelector('[data-topic="day"] .pcs-bazi')!.textContent;
  };
  expect(day(0, 4)).toContain('甲木克戊土，同属阳');
  expect(day(0, 0)).toContain('癸水生甲木，阴阳不同');
  expect(day(6, 6)).toContain('丁火克庚金，阴阳不同');
  expect(day(2, 4)).toContain('丙火生戊土，同属阳');
  expect(day(0, 2)).toContain('与日主同干');
  expect(day(8, 0)).toContain('壬水与癸水五行相同，阴阳不同');
});
test('repeated non-day branches compare the actual visible roles and do not invent a difference', () => {
  const yr = { stem: 4, branch: 2, tenGod: 4, element: 2, period: null };
  const month = (stem: number) =>
    chapter({
      bazi: {
        ...bazi,
        pillars: [yr, { ...yr, stem, tenGod: stem, element: stem / 2 }, ...bazi.pillars.slice(2)],
      },
    }).querySelector('[data-topic="month"]')!;
  expect(month(2).textContent).toContain('戊土（偏财）换成丙火（食神）');
  expect(month(2).textContent).toContain('持续磨练');
  expect(month(4).textContent).toContain('年柱和月柱都是戊寅');
  expect(month(4).textContent).toContain('重复出现不能说明');
  expect(month(0).textContent).toContain('寅中原本就藏着甲木');
});
