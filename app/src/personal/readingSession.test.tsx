// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, test, vi } from 'vitest';
import { resolveBirth, type ReviewedBirth } from './birthCalendar';
import { PairChart, ReusePair } from './PairChart';
import type { RecordInput } from './privateInput';
import { blankPair, confirmDraftLoad, type BirthDraft, type PairInputs } from './readingSession';

vi.mock('./birthCalendar', () => ({
  resolveBirth: vi.fn(async (record: RecordInput) => ({ ...record, offsetSeconds: 28800, lunar: null })),
  offsetLabel: () => '+08:00',
  validLunarDraft: () => false,
}));
vi.mock('./PairPanels', () => ({ PairPanels: () => null }));
vi.mock('./PairResult', () => ({ PairResult: () => null }));
vi.mock('./ProfileVault', () => ({
  ProfileVault: ({ onLoad }: { onLoad: (record: RecordInput) => void }) => (
    <button className="pc-vault-load" onClick={() => onLoad(incoming)} />
  ),
}));

const incoming: ReviewedBirth = {
  city: 'SG',
  data: { date: '2000-01-02', minute: 0, region: 'SG', longitude: null },
  offsetSeconds: 28800,
  lunar: null,
};
const previous: ReviewedBirth = {
  ...incoming,
  data: { ...incoming.data, date: '1990-05-15', minute: 570 },
};
const empty: BirthDraft = { city: '', date: '', kind: 'civil', known: null, time: '', solar: false };
const filled: BirthDraft = { ...empty, city: 'SG', date: '2000-01-02', known: true, time: '00:00' };

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

test('loading into empty, compatible or restored fields needs no confirmation', () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  for (const draft of [
    null,
    empty,
    { ...empty, date: '--', kind: 'lunar' as const },
    { ...empty, city: 'SG', date: '2000--02' },
    filled,
  ]) {
    expect(confirmDraftLoad('en', draft, null, incoming)).toBe(true);
  }
  const restored = { ...filled, time: '09:30', date: previous.data.date };
  expect(confirmDraftLoad('en', restored, previous, incoming)).toBe(true);
  expect(confirm).not.toHaveBeenCalled();
});

test('partial, pasted, lunar and clock conflicts require explicit permission', () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  const changes: Partial<BirthDraft>[] = [
    { city: 'MY-14' },
    { date: '199--' },
    { date: '-02-' },
    { date: '2000-01-02--' },
    { kind: 'lunar' },
    { kind: 'leap' },
    { solar: true },
    { time: '00:01' },
    { known: false, time: '' },
  ];
  for (const change of changes) {
    expect(confirmDraftLoad('ms', { ...filled, ...change }, null, incoming)).toBe(false);
  }
  expect(confirm).toHaveBeenCalledTimes(changes.length);
  const unknown = { ...incoming, data: { ...incoming.data, minute: null } };
  expect(confirmDraftLoad('ms', filled, null, unknown)).toBe(false);
  expect(confirmDraftLoad('ms', { ...empty, known: false }, null, unknown)).toBe(true);
});

test('all four prompts are localised and omit personal details', () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
  for (const locale of ['en', 'zh-Hans', 'ms', 'ta'] as const) {
    expect(confirmDraftLoad(locale, filled, null, previous)).toBe(true);
  }
  const messages = confirm.mock.calls.map(([text]) => text);
  expect(new Set(messages).size).toBe(4);
  for (const text of messages) expect(text).not.toMatch(/SG|1990|2000|00:00|09:30/);
});

test('only actual members can be reused, retaining the original position', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div');
  const root = createRoot(host);
  const load = vi.fn();
  try {
    await act(async () =>
      root.render(
        <ReusePair
          locale="zh-Hans"
          members={[
            { birth: previous, sample: true },
            { birth: incoming, sample: false },
          ]}
          disabled={false}
          load={load}
        />,
      ),
    );
    expect(host.querySelector('[data-load-member="0"]')).toBeNull();
    const button = host.querySelector<HTMLButtonElement>('[data-load-member="1"]')!;
    expect(button.textContent).toContain('载入核对');
    button.click();
    expect(load).toHaveBeenCalledWith({ city: incoming.city, data: incoming.data });
  } finally {
    await act(async () => root.unmount());
  }
});

test.each(['[data-load-current]', '.pc-vault-load'])(
  'cancelling %s preserves the unfinished entry and the sample flag, accepting reviews once',
  async (selector) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.stubGlobal('requestAnimationFrame', () => 0);
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const host = document.createElement('div');
    const root = createRoot(host);
    const input: PairInputs = {
      ...blankPair(),
      slot: 0,
      draft: { ...empty, date: '198--' },
      members: [{ birth: previous, sample: true }, null],
    };
    const setInput = vi.fn();
    try {
      await act(async () =>
        root.render(<PairChart locale="zh-Hans" current={incoming} input={input} setInput={setInput} />),
      );
      const click = () => act(async () => host.querySelector<HTMLElement>(selector)!.click());
      await click();
      expect(host.querySelector<HTMLInputElement>('#birth-year')!.value).toBe('198');
      expect(setInput).not.toHaveBeenCalled();
      expect(resolveBirth).not.toHaveBeenCalled();
      confirm.mockReturnValue(true);
      await click();
      expect(confirm).toHaveBeenCalledTimes(2);
      expect(resolveBirth).toHaveBeenCalledTimes(1);
      expect(setInput).toHaveBeenCalledTimes(1);
      expect(setInput.mock.calls[0]![0](input)).toEqual({
        ...blankPair(),
        members: [{ birth: incoming, sample: false }, null],
      });
    } finally {
      await act(async () => root.unmount());
    }
  },
);
