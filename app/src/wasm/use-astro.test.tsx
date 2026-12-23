// @vitest-environment jsdom
import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { AdapterResult, CalendarAdapter } from './calendar-adapter';
import { useAstro, useEngine, type Sky } from './use-astro';

const createCalendarAdapter = vi.hoisted(() => vi.fn());
vi.mock('./calendar-adapter', () => ({ createCalendarAdapter }));

function readyAdapter(): CalendarAdapter {
  return {
    dayPosition: async () => 1,
    researchOnDate: async () => {
      throw new Error('unused');
    },
    researchAtUt: async () => {
      throw new Error('unused');
    },
    deityOnDate: async () => {
      throw new Error('unused');
    },
    deityAtUt: async () => {
      throw new Error('unused');
    },
    month: async () => [],
    astro: async () => null,
    astroRange: async (_start, days) => Array.from({ length: days }, () => null),
    dispose: () => undefined,
  };
}

function ready(): AdapterResult {
  return { status: 'ready', adapter: readyAdapter() };
}

let latest: Sky = { status: 'loading', days: new Map() };
function Harness({ month, selected }: { month: string; selected: string }) {
  const sky = useAstro(useEngine(), month, 1, selected);
  useEffect(() => {
    latest = sky;
  }, [sky]);
  return null;
}

async function mount(month: string, selected: string): Promise<{ root: Root; host: HTMLElement }> {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  await act(async () => {
    root.render(<Harness month={month} selected={selected} />);
  });
  return { root, host };
}

async function unmount(root: Root, host: HTMLElement) {
  await act(async () => root.unmount());
  host.remove();
}

beforeEach(() => {
  createCalendarAdapter.mockReset();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  latest = { status: 'loading', days: new Map() };
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('retries a transient init failure once and becomes ready', async () => {
  createCalendarAdapter
    .mockResolvedValueOnce({ status: 'unavailable', reason: 'fetch-failed' })
    .mockResolvedValueOnce(ready());
  const { root, host } = await mount('2026-02', '2026-02-17');
  try {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(createCalendarAdapter).toHaveBeenCalledTimes(1);
    expect(latest.status).toBe('loading');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(createCalendarAdapter).toHaveBeenCalledTimes(2);
    expect(latest.status).toBe('ready');
  } finally {
    await unmount(root, host);
  }
});

test('stops after one transient retry', async () => {
  createCalendarAdapter.mockResolvedValue({ status: 'unavailable', reason: 'timeout' });
  const { root, host } = await mount('2026-02', '2026-02-17');
  try {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(createCalendarAdapter).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(createCalendarAdapter).toHaveBeenCalledTimes(2);
    expect(latest.status).toBe('unavailable');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(createCalendarAdapter).toHaveBeenCalledTimes(2);
  } finally {
    await unmount(root, host);
  }
});

test('does not retry a deterministic init failure and reconnects on a later view change', async () => {
  createCalendarAdapter
    .mockResolvedValueOnce({ status: 'unavailable', reason: 'abi-mismatch' })
    .mockResolvedValueOnce(ready());
  const { root, host } = await mount('2026-02', '2026-02-17');
  try {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(createCalendarAdapter).toHaveBeenCalledTimes(1);
    expect(latest.status).toBe('unavailable');

    await act(async () => {
      root.render(<Harness month="2026-03" selected="2026-03-17" />);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(createCalendarAdapter).toHaveBeenCalledTimes(2);
    expect(latest.status).toBe('ready');
  } finally {
    await unmount(root, host);
  }
});
