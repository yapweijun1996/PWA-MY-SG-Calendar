import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, test, vi } from 'vitest';
import * as calendar from '../birthCalendar';
import { PersonForm } from './PersonForm';
import { exampleOther } from './PairPage';
import { Life } from './Life';
import { wordsFor } from './compose';
import { comparePair } from './comparePair';
import type { Birth, Chart } from './facts';
import type { Member } from './circle';
import * as facts from './facts';
import * as store from './store';
import * as rules from './circle';

vi.mock('./Timeline', () => ({ Timeline: () => null }));
vi.mock('./Talk', () => ({ Chat: () => null, Sorry: () => null }));
vi.mock('./useAi', () => ({ useAi: () => ({ reset: vi.fn(), hangUp: vi.fn() }) }));
vi.mock('./days', async (original) => ({
  ...(await original<typeof import('./days')>()),
  loadPack: async () => ({}),
  planDays: () => ({ best: [], more: [] }),
}));

const w = wordsFor('zh-Hans');
const now = new Date(2026, 11, 31);
function chart(age: number) {
  return {
    born: { year: 2026 - age, month: 1, day: 1 },
    me: 0,
    help: [1, 2],
    roots: [],
    pillars: [0, 1, 2].map((branch) => ({ branch, stem: 0 })),
    shares: [20, 20, 20, 20, 20],
    decades: [],
  } as unknown as Chart;
}
const policy = {
  ask: { words: { tab: 'Ask' } },
  kinds: ['family', 'couple', 'friend', 'work'].map((id) => ({ id, name: id, max: 6 })),
  words: { pick: () => 'Pick', few: {} },
  pool: (_kind: string, people: Member[]) => people,
  start: (_kind: string, people: Member[]) => people.slice(0, 1),
  days: {
    words: { tab: 'Days', spans: {} },
    events: () => ['marry', 'move', 'travel'].map((id) => ({ id, name: id })),
    pool: (_event: string, people: Member[]) => people,
    start: (_event: string, people: Member[]) => people.slice(0, 1),
    max: () => 6,
  },
};
let root: ReturnType<typeof createRoot> | undefined;
afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
async function mount(age: number, name = 'Owner') {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(now);
  HTMLDialogElement.prototype.showModal = HTMLDialogElement.prototype.close = () => {};
  const person: Birth = {
    name,
    date: `${2026 - age}-01-01`,
    minute: 500,
    sex: 'female',
    city: 'SG',
    policy: 1,
    solar: true,
  };
  vi.spyOn(rules, 'circleFor').mockReturnValue(policy as unknown as rules.Circle);
  vi.spyOn(store, 'load').mockResolvedValue({
    person,
    partners: [],
    look: null,
    job: null,
    love: null,
    fit: {},
    cards: [],
  });
  vi.spyOn(store, 'save').mockResolvedValue('me');
  vi.spyOn(facts, 'buildChart').mockImplementation(async (b) => chart(b.date === person.date ? age : 30));
  const host = document.createElement('div');
  const app = createRoot(host);
  root = app;
  await act(async () => app.render(<Life locale="zh-Hans" dark={false} close={() => {}} />));
  const click = (selector: string) => act(async () => host.querySelector<HTMLElement>(selector)!.click());
  const buttons = (selector: string) => [...host.querySelectorAll(selector)].map((b) => b.textContent);
  return { click, buttons, host };
}

test.each([
  ['.who', 'move'],
  ['.who', 'marry'],
  ['.chips button:last-child', 'move'],
  ['.who', 'travel'],
])('adding via %s keeps the group for the displayed event %s', async (via, event) => {
  const { click, buttons } = await mount(event === 'move' ? 50 : 32);
  await click('.tabs button:nth-child(4)');
  if (event === 'travel') await click('.kinds button:last-child');
  expect(buttons('.kinds [aria-pressed=true]')).toEqual([event]);
  await click(via);
  if (via === '.who') await click('.persons button:last-child');
  await click('form button.text:last-child');
  expect(buttons('.kinds [aria-pressed=true]')).toEqual([event]);
  expect(buttons('.chips [aria-pressed=true]')).toEqual(['Owner', w.ui.pairExampleName]);
});

test.each([12, 13, 17, 18])('relationship choices on the form and group page at %i', async (age) => {
  const { click, buttons } = await mount(age);
  await click('.tabs button:nth-child(3)');
  expect
    .soft(buttons('.lab .chips button'))
    .toEqual(age < 18 ? ['父母', '兄弟姐妹', '祖父母', '其他家人', '朋友', '同学'] : w.pairKinds.slice(0, 6));
  if (age < 18) await click('.lab .chips button:nth-child(2)');
  await click('form button.text:last-child');
  if (age < 18) {
    expect(buttons('.kinds [aria-pressed=true]')).toEqual(['family']);
    expect(store.save).toHaveBeenCalledWith(
      expect.objectContaining({ partners: [expect.objectContaining({ kind: 6 })] }),
    );
  }
  expect(buttons('.kinds button')).toEqual(
    age < 18 ? ['family', 'friend'] : ['family', 'couple', 'friend', 'work'],
  );
});

test('invalid old relationships for minors do not reach a comparison', () => {
  for (const kind of [0, 1, 4]) {
    const result = comparePair(chart(17), chart(24), kind, w, now);
    expect(result.relation).toBe(kind === 1 ? '其他家人' : '朋友');
  }
});

test('the specific relation stays visible while the comparison uses family or friendship rules', () => {
  for (const [kind, group] of [
    [6, 'family'],
    [7, 'friend'],
    [8, 'family'],
  ] as const) {
    const result = comparePair(chart(11), chart(14), kind, w, now);
    expect(result.relation).toBe(w.pairKinds[kind]);
    expect(result.advice).toEqual(w.pairAdvice[group === 'family' ? 5 : 3]);
    if (result.verdict) expect(result.verdict.kind).toBe(group);
  }
});

test.each([6, 11])(
  'the parent sees child labels at age %i without renaming the saved person',
  async (age) => {
    const { click, buttons, host } = await mount(age, '我');
    document.body.append(host);
    expect(buttons('.who b')).toEqual(['孩子']);
    expect(buttons('.tabs button')[1]).toBe('深入看孩子');
    await click('.who');
    expect(buttons('.persons b')).toEqual(['孩子']);
    await click('.layer .line');
    expect(host.querySelector('[name=name]')?.getAttribute('placeholder')).toBe('孩子');
    expect(buttons('form button.go')).toEqual(['看孩子的八字']);
    await click('form button.go');
    await click('.tabs button:nth-child(3)');
    expect(host.querySelector('.lab .chips')?.getAttribute('aria-label')).toBe('对方是孩子的谁？');
    await click('form button.text:last-child');
    expect(store.save).toHaveBeenLastCalledWith(
      expect.objectContaining({ person: expect.objectContaining({ name: '我' }) }),
    );
    expect(buttons('.chips [aria-pressed=true]')).toContain('孩子');
    host.remove();
  },
);

test.each([false, true])(
  'date messages keep focus on the date for either form (second person %s)',
  async (second) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const host = document.body.appendChild(document.createElement('div'));
    const app = createRoot(host);
    root = app;
    const props = second ? { relation: { label: w.ui.kind, minor: false, kind: 3, change: vi.fn() } } : {};
    await act(async () =>
      app.render(
        <PersonForm w={w} now={now} initial={null} example={exampleOther('A')} done={vi.fn()} {...props} />,
      ),
    );
    const click = (selector: string) => act(async () => host.querySelector<HTMLElement>(selector)!.click());
    const check = async (field: string, value: string, message: string) => {
      const input = host.querySelector<HTMLInputElement>('[name=' + field + ']')!;
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await click('button.go');
      expect(host.querySelector('[role=alert]')!.textContent).toBe(message);
      expect(document.activeElement).toBe(input);
      expect(input.getAttribute('aria-invalid')).toBe('true');
    };
    await check('date', '', '请填出生日期。');
    const validity = vi
      .spyOn(host.querySelector<HTMLInputElement>('[name=date]')!, 'validity', 'get')
      .mockReturnValue({ badInput: true } as ValidityState);
    await check('date', '', '日历上没有这一天，请核对。');
    validity.mockRestore();
    for (const value of ['1899-12-31', '2027-01-01'])
      await check('date', value, '出生日期要在1900年到今天之间。');
    await click('.check input');
    await check('lunar-year', '', '请填出生日期。');
    await check('lunar-year', '1899', '出生日期要在1900年到今天之间。');
    await click('[name=sex]');
    const lookup = vi.spyOn(calendar, 'resolveBirth').mockRejectedValueOnce(new Error('invalid-birth'));
    await check('lunar-year', '2020', '日历上没有这一天，请核对。');
    lookup.mockResolvedValueOnce({ data: { date: '2027-01-01' } } as calendar.ReviewedBirth);
    await check('lunar-year', '2026', '出生日期要在1900年到今天之间。');
    host.remove();
  },
);
