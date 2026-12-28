// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Locale } from '../data/repository';
import { Ziwei } from './Ziwei';
import { dignity, ziweiDepth, ziweiDepthReport } from './ziweiDepth';
import type { ZiweiResult } from './protocol';

// Synthetic Z1, following the worked projection in PERSONAL-CHARTS-RESEARCH.
const example: Exclude<ZiweiResult, { unavailable: string }> = {
  lunar: { year: 2024, month: 1, day: 1, leap: false },
  effectiveMonth: 1,
  hourBranch: 0,
  body: 2,
  bureau: 6,
  palaces: [2, 1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3].map((branch, id) => ({
    branch,
    stem: [2, 3, 2, 1, 0, 9, 8, 7, 6, 5, 4, 3][id]!,
  })),
  stars: [9, 8, 6, 5, 4, 1, 7, 8, 9, 10, 11, 0, 1, 5],
};
let host: HTMLElement;
let root: Root;

function Harness({ locale, result, policy }: { locale: Locale; result: typeof example; policy: number }) {
  const [selected, onSelect] = useState(0);
  return <Ziwei {...{ locale, result, selected, onSelect, policy }} />;
}
async function render(locale: Locale = 'zh-Hans', result = example, policy = 0) {
  await act(async () => root.render(<Harness {...{ locale, result, policy }} />));
}
async function click(selector: string) {
  await act(async () => host.querySelector<HTMLElement>(selector)!.click());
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

test('fixed branch positions, empty palace and two-star inspector agree with the example', async () => {
  await render();
  const cells = Array.from(host.querySelectorAll('li'));
  expect(cells.map((c) => c.style.gridRow + c.style.gridColumn)).toEqual([
    '41',
    '42',
    '43',
    '44',
    '34',
    '24',
    '14',
    '13',
    '12',
    '11',
    '21',
    '31',
  ]);
  expect(host.querySelector('.zw-markers')?.textContent).toBe('丙寅身宫');
  expect(host.querySelector('.zw-empty')?.textContent).toBe('无主星');
  expect(host.querySelector('.zw-axis')?.textContent).toContain('火六局');
  await click('li:nth-child(6) button');
  expect(host.querySelectorAll('li button[aria-pressed=true]')).toHaveLength(1);
  expect(host.querySelector('h3')?.textContent).toBe('疾厄');
  expect(Array.from(host.querySelectorAll('.zw-star strong'), (el) => el.textContent)).toEqual([
    '紫微',
    '贪狼',
  ]);
  await click('.zw-modes button:last-child');
  expect(host.querySelector('.zw-list [aria-pressed=true]')?.textContent).toContain('疾厄');
  expect(host.querySelector('.zw-axis')).toBeNull();
  await click('li:last-child button');
  await click('[aria-label="下一宫"]');
  expect(host.querySelector('h3')?.textContent).toBe('命宫');
  await click('[aria-label="上一宫"]');
  expect(host.querySelector('h3')?.textContent).toBe('父母');
});
test('narrow list preserves selection across translations, with a return focus target', async () => {
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  await render();
  await click('li:nth-child(7) button');
  expect(document.activeElement).toBe(host.querySelector('h3'));
  for (const locale of ['en', 'ms', 'ta', 'zh-Hans'] as const) {
    await render(locale);
    expect(host.querySelectorAll('.zw-list li button')).toHaveLength(12);
    expect(host.querySelector('li:nth-child(7) button[aria-pressed=true]')?.textContent).toContain('壬申');
    expect(host.querySelector('.zw-detail')?.textContent).toContain('太阴');
    expect(host.textContent).not.toContain('undefined');
  }
  await click('.zw-return');
  expect(document.activeElement).toBe(host.querySelector('li [aria-pressed=true]'));
});
test('shows the original leap date alongside the effective month and policy', async () => {
  const lunar = { year: 2023, month: 2, day: 15, leap: true };
  await render('zh-Hans', { ...example, lunar, effectiveMonth: 3, hourBranch: 4 }, 0);
  const method = host.querySelectorAll('details')[1]!;
  expect(method.textContent).toContain('2023年闰2月15日');
  expect(method.textContent).toContain('安命用月3');
  expect(method.textContent).toContain('闰月按下月');
  await render('zh-Hans', { ...example, lunar, effectiveMonth: 2, hourBranch: 4 }, 1);
  expect(method.textContent).toContain('安命用月2');
  expect(method.textContent).toContain('十六起按下月');
});

async function choose(selector: string, value: string) {
  const control = host.querySelector<HTMLSelectElement>(selector)!;
  await act(async () => {
    control.value = value;
    control.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

test('isolates optional overlays from production and maps the six stars and four transformations', async () => {
  try {
    vi.stubEnv('MODE', 'production');
    await render();
    expect(host.querySelector('.zw-layers')).toBeNull();
    vi.stubEnv('MODE', 'charts');
    await render();
    expect(host.querySelector('.zw-layers')).not.toBeNull();
    expect(host.querySelectorAll('.zw-extra')).toHaveLength(0);
    vi.stubEnv('MODE', 'private-charts');
    await render();
    expect(host.querySelectorAll('.zw-extra')).toHaveLength(0);
    await click('.zw-layers summary');
    await click('[data-layer=aux]');
    await click('[data-layer=hua]');
    expect(host.querySelectorAll('.zw-map [data-kind=hua]')).toHaveLength(4);
    expect(host.querySelector('.zw-change-reading')?.textContent).toContain('官禄宫 · 太阳化忌');
    const cells = Array.from(host.querySelectorAll('.zw-map li button'), (el) => el.textContent);
    expect(cells[1]).toContain('天魁');
    expect(cells[1]).toContain('廉贞 · 化禄');
    expect(cells[4]).toContain('右弼 · 文昌');
    expect(cells[7]).toContain('天钺');
    expect(cells[8]).toContain('太阳 · 化忌');
    expect(cells[9]).toContain('武曲 · 化科');
    expect(cells[9]).toContain('破军 · 化权');
    expect(cells[10]).toContain('左辅 · 文曲');
    await click('.zw-map li:nth-child(10) button');
    expect(host.querySelector('.zw-detail .zw-extra')?.textContent).toContain('破军 · 化权');
    await click('[data-layer=hua]');
    expect(host.querySelector('[data-kind=hua]')).toBeNull();
    expect(host.querySelector('.zw-change-reading')).toBeNull();
    await click('[data-layer=aux]');
    expect(host.querySelector('.zw-extra')).toBeNull();
    expect(host.querySelectorAll('.zw-star')).toHaveLength(2);
  } finally {
    vi.unstubAllEnvs();
  }
});
test('annual and decade layers require explicit choices and preserve distinct palace roles', async () => {
  try {
    vi.stubEnv('MODE', 'private-charts');
    await render();
    await click('.zw-layers summary');
    await click('[data-layer=decade]');
    await click('[data-layer=annual]');
    expect(host.querySelector('.zw-extra')).toBeNull();
    await choose('.zw-year select', '2039');
    expect(host.querySelector('.zw-cycle')?.textContent).toContain('虚岁 16');
    expect(host.querySelector('.zw-cycle')?.textContent).toContain('流年 · 命宫 → 交友');
    expect(host.querySelector('[data-kind=decade]')).toBeNull();
    await choose('.zw-direction select', 'forward');
    expect(host.querySelector('.zw-cycle')?.textContent).toContain('大限 · 父母');
    await choose('.zw-direction select', 'reverse');
    expect(host.querySelector('.zw-cycle')?.textContent).toContain('大限 · 兄弟');
    await choose('.zw-year select', '2028');
    expect(host.querySelector('.zw-cycle')?.textContent).toContain('尚未起限');
    await choose('.zw-year select', '2029');
    expect(host.querySelector('.zw-cycle')?.textContent).toContain('大限 · 命宫');
    await click('.zw-modes button:last-child');
    for (const locale of ['en', 'ms', 'ta', 'zh-Hans'] as const) {
      await render(locale);
      expect(host.querySelectorAll('.zw-list [data-kind=annual]')).toHaveLength(12);
      expect(host.querySelectorAll('.zw-list [data-kind=decade]')).toHaveLength(12);
      expect(host.textContent).not.toContain('undefined');
    }
  } finally {
    vi.unstubAllEnvs();
  }
});

test('seven traditional grades follow the volume 2 table across 12 branches and 14 major stars', () => {
  // Read across the source branch rows in native major-star order.
  const rows = [
    '40611400110010',
    '06505300050101',
    '12123001400002',
    '11034426306016',
    '23104306062001',
    '14140626612644',
    '00116415110010',
    '06205305052101',
    '12221023400602',
    '11434411306216',
    '23504301062001',
    '14640620612644',
  ];
  rows.forEach((row, branch) => {
    expect(Array.from({ length: 14 }, (_, i) => dignity(i, branch)).join('')).toBe(row);
  });
  expect(dignity(14, 0)).toBeNull();
  expect(dignity(0, 12)).toBeNull();
});

test('relatives, grades and flying changes use the selected stem and existing natal placements', () => {
  const d = ziweiDepth(example, 'zh-Hans', 0)!;
  expect(d.relatives.map((r) => r.id)).toEqual([0, 8, 4, 6]);
  expect(d.relatives.map((r) => r.value)).toEqual([
    '无主星',
    '太阳 (旺)',
    '巨门 (陷)',
    '天机 (得地) · 太阴 (利)',
  ]);
  expect(d.flights.map((r) => r.id)).toEqual([10, 6, 4, 1]);
  expect(ziweiDepth(example, 'zh-Hans', 8)?.flights[0]?.value).toBe('官禄 · 午 · 自化');
  const leap = { ...example, lunar: { ...example.lunar, leap: true } };
  expect(ziweiDepth(leap, 'zh-Hans', 10)?.flights.map((r) => r.id)).toEqual([5, 6, -1, 6]);
  expect(ziweiDepthReport(leap, 'zh-Hans', 10).join(' ')).toContain('右弼位置未定');
  expect(ziweiDepthReport(example, 'en', 12)).toEqual([]);
  expect(ziweiDepthReport({ ...example, palaces: example.palaces.slice(1) }, 'en', 0)).toEqual([]);
  for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
    for (let i = 0; i < 12; i++) {
      const lines = ziweiDepthReport(example, locale, i);
      expect(lines).toHaveLength(11);
      expect(lines.join(' ')).not.toMatch(/undefined|null/);
    }
  }
});

test('expanded details link to related palaces and recompute report and markers in mobile mode', async () => {
  try {
    vi.stubEnv('MODE', 'mobile-charts');
    await render();
    expect(host.querySelector('.zw-related')).toBeNull();
    const details = host.querySelector<HTMLDetailsElement>('.zw-depth')!;
    async function toggle() {
      await act(async () => {
        details.open = !details.open;
        details.dispatchEvent(new Event('toggle'));
      });
    }
    await toggle();
    expect(host.querySelectorAll('.zw-map [data-kind=relation]')).toHaveLength(4);
    expect(host.querySelector('.zw-related')?.textContent).toContain('太阳 (旺)');
    await click('.zw-related button');
    expect(host.querySelector('h3')?.textContent).toBe('官禄');
    expect(host.querySelector('.zw-flight')?.textContent).toContain('官禄 · 午 · 自化');
    await click('.zw-modes button:last-child');
    expect(host.querySelectorAll('.zw-list [data-kind=relation]')).toHaveLength(4);
    await toggle();
    expect(host.querySelector('.zw-extra')).toBeNull();
  } finally {
    vi.unstubAllEnvs();
  }
});

test('incoming flights invert all 48 palace changes, retaining duplicate stems and genuine self paths', () => {
  const project = (chart: typeof example) => chart.palaces.map((_, id) => ziweiDepth(chart, 'zh-Hans', id)!);
  const all = project(example);
  const paths = all.flatMap((p) => p.flights);
  expect(paths).toHaveLength(48);
  expect(new Set(paths.map((p) => p.key)).size).toBe(48);
  expect(all.flatMap((p) => p.incoming)).toHaveLength(48);
  expect(all[0]?.incoming).toEqual([]);
  expect(all[10]?.incoming.filter((p) => p.heading === '化禄 · 天同').map((p) => p.source)).toEqual([0, 2]);
  all.forEach((depth, id) => {
    expect(depth.incoming).toEqual(paths.filter((p) => p.id === id));
    expect(depth.self).toEqual(depth.incoming.filter((p) => p.source === id));
    for (const path of depth.flights) {
      expect(path.source).toBe(id);
      expect(example.palaces[path.opposite]?.branch).toBe((example.palaces[path.id]!.branch + 6) % 12);
    }
  });
  const leap = project({ ...example, lunar: { ...example.lunar, leap: true } });
  expect(leap.every((d) => d.incomplete)).toBe(true);
  expect(leap.flatMap((d) => d.incoming)).toHaveLength(47);
  expect(leap.flatMap((d) => d.flights).find((p) => p.id < 0)).toMatchObject({
    source: 10,
    heading: '化科 · 右弼',
    opposite: -1,
  });
  const missingStem = example.palaces.map((p, i) => (i === 4 ? { ...p, stem: 10 } : p));
  expect(ziweiDepth({ ...example, palaces: missingStem }, 'en', 0)).toBeNull();
});

async function toggleFlights() {
  await click('.zw-launch');
  await act(async () => {
    host.querySelector('.zw-depth')!.dispatchEvent(new Event('toggle'));
  });
}
test('route selection, opposite jump and landing inspection preserve the directed path on grid and list', async () => {
  try {
    vi.stubEnv('MODE', 'mobile-charts');
    await render();
    const map = () => host.querySelector<SVGSVGElement>('.zw-flight-map');
    const markers = () => Array.from(host.querySelectorAll('[data-kind=flight]'), (n) => n.textContent);
    await toggleFlights();
    expect(map()?.dataset).toMatchObject({ from: '2', to: '4' });
    expect(markers()).toEqual(['起宫', '落宫']);
    await click('.zw-route button:last-child');
    expect(host.querySelector('.zw-trace[aria-pressed=true]')?.textContent).toContain('化权 · 天机');
    expect(host.querySelector<HTMLButtonElement>('.zw-jump-opposite')?.disabled).toBe(true);
    await click('.zw-route button:first-child');
    expect(host.querySelector('.zw-route')?.textContent).toContain('命宫 丙 → 福德 · 辰');
    await click('.zw-flight .zw-jump');
    expect(host.querySelector('h3')?.textContent).toBe('福德');
    expect(host.querySelector('[data-flow=in]')?.getAttribute('aria-pressed')).toBe('true');
    expect(map()?.dataset).toMatchObject({ from: '2', to: '4' });
    await click('.zw-flight .zw-jump');
    expect(host.querySelector('h3')?.textContent).toBe('命宫');
    await click('.zw-jump-opposite');
    expect(host.querySelector('h3')?.textContent).toBe('财帛');
    await click('.zw-map li:nth-child(9) button');
    await click('[data-flow=self]');
    expect(markers()).toEqual(['自化']);
    expect(map()?.dataset).toMatchObject({ from: '6', to: '6' });
    expect(map()?.querySelector('[marker-end]')?.getAttribute('d')).toContain('C');
    await click('.zw-modes button:last-child');
    expect(map()).toBeNull();
    expect(markers()).toEqual(['自化']);
    for (const locale of ['en', 'ms', 'ta', 'zh-Hans'] as const) {
      await render(locale);
      expect(host.querySelectorAll('.zw-trace[aria-pressed=true]')).toHaveLength(1);
      expect(host.textContent).not.toMatch(/undefined|null/);
    }
    await toggleFlights();
    expect(markers()).toEqual([]);
    expect(host.querySelector('.zw-route')).toBeNull();
  } finally {
    vi.unstubAllEnvs();
  }
});

test('unknown destinations never appear as arrows or clickable paths and empty modes clear old highlights', async () => {
  try {
    vi.stubEnv('MODE', 'charts');
    await render('zh-Hans', { ...example, lunar: { ...example.lunar, leap: true } });
    await toggleFlights();
    await click('[data-flow=in]');
    expect(host.querySelector('.zw-flight')?.textContent).toContain('没有已确定的飞入路径');
    expect(host.querySelector('.zw-flight-map')).toBeNull();
    expect(host.querySelector('.zw-trine-map polygon')).not.toBeNull();
    expect(host.querySelector('.zw-trine-map [marker-end]')).toBeNull();
    expect(host.querySelector('.zw-flight-gap')?.textContent).toContain('戊干化科');
    await click('[data-flow=self]');
    expect(host.querySelector('.zw-flight')?.textContent).toContain('没有已确定的自化');
    await click('.zw-map li:nth-child(11) button');
    await click('[data-flow=out]');
    expect(host.querySelectorAll('.zw-flight .zw-depth-row')).toHaveLength(4);
    expect(host.querySelectorAll('.zw-trace')).toHaveLength(3);
    expect(host.querySelector('.zw-withheld')?.textContent).toContain('右弼位置未定');
    expect(host.querySelector('.zw-withheld')?.closest('.zw-depth-row')?.querySelector('button')).toBeNull();
    await click('.zw-flight .zw-depth-row:last-of-type .zw-trace');
    expect(host.querySelector('.zw-route')?.textContent).toContain('化忌 · 天机');
    await click('.zw-route button:last-child');
    expect(host.querySelector('.zw-route')?.textContent).toContain('化禄 · 贪狼');
  } finally {
    vi.unstubAllEnvs();
  }
});

test('compares natal, decade and annual roles by branch, including related palaces and path endpoints', async () => {
  try {
    vi.stubEnv('MODE', 'mobile-charts');
    await render();
    await click('.zw-layers summary');
    await click('[data-layer=decade]');
    await choose('.zw-direction select', 'forward');
    expect(host.querySelector('.zw-compare')).toBeNull();
    await choose('.zw-year select', '2028');
    expect(host.querySelector('.zw-compare')).toBeNull();
    await choose('.zw-year select', '2039');
    expect(host.querySelector('[data-anchor=annual]')).toBeNull();
    expect(host.querySelectorAll('.zw-map [data-kind=decade-role]')).toHaveLength(12);
    await click('[data-layer=annual]');
    const cells = (id: number) =>
      Array.from(
        host.querySelectorAll('.zw-compare tr[data-palace="' + id + '"] td'),
        (el) => el.firstChild?.textContent,
      );
    expect(cells(0)).toEqual(['命宫', '兄弟', '疾厄']);
    expect(host.querySelector('.zw-compare')?.textContent).toContain('2039–2048');
    await toggleFlights();
    expect(host.querySelectorAll('.zw-compare tbody tr')).toHaveLength(5);
    expect(host.querySelector('.zw-compare tr[data-palace="10"]')?.textContent).toContain('落宫');
    expect(host.querySelector('.zw-related .zw-role-names')?.textContent).toContain(
      '大限 · 兄弟 / 流年 · 疾厄',
    );
    expect(host.querySelector('.zw-relations-map polygon')?.getAttribute('points')).toBe(
      '12.5,87.5 37.5,12.5 87.5,62.5',
    );
    await click('.zw-route button:last-child');
    expect(host.querySelectorAll('.zw-compare tbody tr')).toHaveLength(4);
    await click('[data-anchor=decade]');
    expect(host.querySelector('h3')?.textContent).toBe('父母');
    expect(cells(11)).toEqual(['父母', '命宫', '财帛']);
    await click('[data-anchor=annual]');
    expect(host.querySelector('h3')?.textContent).toBe('交友');
    await click('[data-anchor=natal]');
    await choose('.zw-direction select', 'reverse');
    expect(cells(0)).toEqual(['命宫', '父母', '疾厄']);
    await click('.zw-compare [data-scope=all]');
    for (const locale of ['en', 'ta', 'ms', 'zh-Hans'] as const) {
      await render(locale);
      expect(host.querySelectorAll('.zw-compare tbody tr')).toHaveLength(12);
      expect(host.querySelectorAll('.zw-compare [data-column=decade]')).toHaveLength(12);
      expect(host.textContent).not.toMatch(/undefined|null/);
    }
    await click('.zw-compare tr[data-palace="3"] button');
    expect(host.querySelector('h3')?.textContent).toBe('子女');
    await choose('.zw-year select', '2028');
    expect(host.querySelector('[data-column=decade]')).toBeNull();
    expect(host.querySelectorAll('[data-column=annual]')).toHaveLength(12);
    await choose('.zw-year select', '');
    expect(host.querySelector('.zw-compare')).toBeNull();
  } finally {
    vi.unstubAllEnvs();
  }
});

test('manual flight continuation and trines rewind to the exact highlighted transformation', async () => {
  try {
    vi.stubEnv('MODE', 'private-charts');
    await render();
    await toggleFlights();
    await click('.zw-route button:last-child');
    const expected = host.querySelector('.zw-route')?.textContent;
    await click('.zw-continue');
    expect(host.querySelector('h3')?.textContent).toBe('迁移');
    expect(host.querySelector('.zw-trail')?.textContent).toContain('化权');
    expect(host.querySelector('[data-flow=out]')?.getAttribute('aria-pressed')).toBe('true');
    await click('.zw-related button');
    expect(host.querySelectorAll('.zw-steps button')).toHaveLength(2);
    expect(host.querySelector('.zw-trail')?.textContent).toContain('三合');
    await click('.zw-back');
    expect(host.querySelector('h3')?.textContent).toBe('迁移');
    await click('.zw-steps button');
    expect(host.querySelector('.zw-trail')).toBeNull();
    expect(host.querySelector('.zw-route')?.textContent).toBe(expected);
    expect(document.activeElement).toBe(host.querySelector('.zw-depth summary'));
    await click('.zw-flight [data-active=true] .zw-jump');
    await click('.zw-flight [data-active=true] .zw-jump');
    expect(host.querySelector('.zw-trail')?.textContent).toContain('已回到');
    await click('.zw-back');
    expect(host.querySelector('[data-flow=in]')?.getAttribute('aria-pressed')).toBe('true');
    await click('.zw-reset');
    expect(host.querySelector('.zw-trail')).toBeNull();
    expect(host.querySelector('h3')?.textContent).toBe('迁移');
    for (let i = 0; i < 14; i++) await click('.zw-related button');
    expect(host.querySelectorAll('.zw-steps button')).toHaveLength(12);
    await toggleFlights();
    await toggleFlights();
    expect(host.querySelector('.zw-trail')).toBeNull();
  } finally {
    vi.unstubAllEnvs();
  }
});

test.each(['en', 'zh-Hans', 'ms', 'ta'] as const)(
  'every natal palace in %s has a distinct reading and a separate opposite',
  async (locale) => {
    await render(locale);
    const replies = new Set<string>();
    for (let i = 0; i < 12; i++) {
      await click('li:nth-child(' + (i + 1) + ') button');
      const card = host.querySelector('.zw-reading')!;
      const reply = card.querySelector('.zw-reply')!.textContent!;
      expect(reply.length).toBeGreaterThan(30);
      expect(card.querySelectorAll('.zw-trine-reading')).toHaveLength(2);
      expect(card.querySelector('.zw-context')?.textContent).toContain('寅');
      replies.add(reply);
      expect(card.textContent).not.toMatch(/undefined|NaN|null/);
      const across = card.querySelector('.zw-across')!;
      expect(across.textContent).toContain(
        ['壬申', '辛未', '庚午', '己巳', '戊辰', '丁卯', '丙寅', '丁丑', '丙子', '乙亥', '甲戌', '癸酉'][i],
      );
    }
    expect(replies.size).toBe(12);
  },
);

test('the natal reading keeps opposing stars out of an empty palace and updates its reading on selection', async () => {
  await render();
  expect(host.querySelector('.zw-reading')?.textContent).toContain('空宫');
  expect(host.querySelector('.zw-across')?.textContent).toContain('迁移宫 壬申 · 天机 / 太阴');
  expect(host.querySelectorAll('.zw-star')).toHaveLength(0);
  expect(host.querySelector('.zw-reply')?.textContent).toContain('不能当作本宫主星');
  await click('li:nth-child(6) button');
  expect(host.querySelector('.zw-reply')?.textContent).toContain('紫微要定主次，贪狼想多尝试');
  expect(host.querySelector('.zw-reply')?.textContent).toContain('只就作息而言');
  await click('li:nth-child(9) button');
  expect(host.querySelector('.zw-reply')?.textContent).toContain('太阳重公开承担');
  expect(host.querySelector('.zw-reply')?.textContent).toContain('调整人手和进度');
});
