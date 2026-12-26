import { act, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { usePwa, type PwaOptions, type PwaState } from './use-pwa';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function Harness({
  flush,
  options,
  assign,
}: {
  flush: () => Promise<void>;
  options: PwaOptions;
  assign: (state: PwaState) => void;
}) {
  const state = usePwa(flush, options);
  useEffect(() => {
    assign(state);
  }, [assign, state]);
  return null;
}

function installServiceWorker() {
  const worker = { postMessage: vi.fn(), state: 'installed', addEventListener: vi.fn() };
  const registration = {
    waiting: worker,
    installing: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    update: vi.fn(async () => undefined),
  };
  const listeners = new Set<(event: Event) => void>();
  const serviceWorker = {
    controller: { scriptURL: new URL('sw.js', new URL(import.meta.env.BASE_URL, location.href)).href },
    register: vi.fn(async () => registration),
    addEventListener: vi.fn((type: string, listener: (event: Event) => void) => {
      if (type === 'controllerchange') listeners.add(listener);
    }),
    removeEventListener: vi.fn((type: string, listener: (event: Event) => void) => {
      if (type === 'controllerchange') listeners.delete(listener);
    }),
  };
  vi.stubGlobal('navigator', { serviceWorker, onLine: true, languages: ['en'] });
  return {
    worker,
    fireControllerChange() {
      for (const listener of [...listeners]) listener(new Event('controllerchange'));
    },
  };
}

async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

async function until(check: () => boolean) {
  for (let i = 0; i < 100; i++) {
    if (check()) return;
    await settle();
  }
  throw new Error('Timed out waiting for hook state');
}

async function mountPwa(flush: () => Promise<void>, options: PwaOptions = {}) {
  const sw = installServiceWorker();
  let latest: PwaState | null = null;
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<Harness flush={flush} options={options} assign={(state) => (latest = state)} />);
  });
  await until(() => latest?.status === 'available');
  return {
    get data() {
      if (!latest) throw new Error('Hook not mounted');
      return latest;
    },
    sw,
    async unmount() {
      await act(async () => root.unmount());
      container.remove();
    },
  };
}

beforeEach(() => {
  vi.stubEnv('PROD', true);
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test('update timeout invalidates a pending controller flush', async () => {
  let calls = 0;
  const pendingFlush = deferred<void>();
  const flush = vi.fn(() => {
    calls += 1;
    return calls === 1 ? Promise.resolve() : pendingFlush.promise;
  });
  const reload = vi.fn();
  const tab = await mountPwa(flush, { reload });
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.stubGlobal('requestAnimationFrame', (cb: (time: number) => void) => {
    cb(0);
    return 1;
  });
  await act(async () => {
    await tab.data.update();
  });
  expect(tab.sw.worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
  await act(async () => {
    tab.sw.fireControllerChange();
    await Promise.resolve();
    await Promise.resolve();
  });
  expect(flush).toHaveBeenCalledTimes(2);
  expect(tab.data.status).toBe('updating');
  await act(async () => {
    vi.advanceTimersByTime(15000);
    await Promise.resolve();
  });
  expect(tab.data.status).toBe('failed');
  await act(async () => {
    pendingFlush.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
  expect(reload).not.toHaveBeenCalled();
  expect(tab.data.status).toBe('failed');
  await tab.unmount();
});

test('flush failure clears the old timer before a later update', async () => {
  let calls = 0;
  const pendingFlush = deferred<void>();
  const flush = vi.fn(() => {
    calls += 1;
    if (calls === 1) return Promise.resolve();
    if (calls === 2) return Promise.reject(new Error('Preferences are not persisted'));
    return pendingFlush.promise;
  });
  const tab = await mountPwa(flush, { reload: vi.fn() });
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.stubGlobal('requestAnimationFrame', (cb: (time: number) => void) => {
    cb(0);
    return 1;
  });
  await act(async () => {
    await tab.data.update();
  });
  await act(async () => {
    tab.sw.fireControllerChange();
    await Promise.resolve();
    await Promise.resolve();
  });
  expect(tab.data.status).toBe('failed');
  expect(vi.getTimerCount()).toBe(0);
  await act(async () => {
    vi.advanceTimersByTime(10000);
  });
  let second!: Promise<void>;
  await act(async () => {
    second = tab.data.update();
    await Promise.resolve();
  });
  expect(tab.data.status).toBe('updating');
  await act(async () => {
    vi.advanceTimersByTime(5000);
  });
  expect(tab.data.status).toBe('updating');
  pendingFlush.resolve();
  await act(async () => {
    await second;
    await Promise.resolve();
  });
  expect(tab.sw.worker.postMessage).toHaveBeenCalledTimes(2);
  await tab.unmount();
});

test('background rAF stall is bounded by the fallback timer', async () => {
  let release!: () => void;
  const flush = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        release = resolve;
      }),
  );
  const tab = await mountPwa(flush);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const raf = vi.fn(() => 1);
  vi.stubGlobal('requestAnimationFrame', raf);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  let update!: Promise<void>;
  await act(async () => {
    update = tab.data.update();
    await Promise.resolve();
  });
  expect(raf).toHaveBeenCalledTimes(1);
  expect(flush).not.toHaveBeenCalled();
  await act(async () => {
    vi.advanceTimersByTime(99);
    await Promise.resolve();
  });
  expect(flush).not.toHaveBeenCalled();
  await act(async () => {
    vi.advanceTimersByTime(1);
    await Promise.resolve();
    await Promise.resolve();
  });
  expect(flush).toHaveBeenCalledTimes(1);
  release();
  await act(async () => {
    await update;
  });
  expect(tab.sw.worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
  await tab.unmount();
});
