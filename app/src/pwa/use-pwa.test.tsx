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
    scope: location.origin + '/',
    waiting: worker as typeof worker | null,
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
    registration,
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

async function mobilePwa(flush = vi.fn(async () => {})) {
  vi.stubEnv('MODE', 'mobile-charts');
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  const reload = vi.fn();
  const send = vi.fn();
  const close = vi.fn();
  const channel = { postMessage: send, close, onmessage: vi.fn<(message: { data: string }) => void>() };
  vi.stubGlobal(
    'BroadcastChannel',
    class {
      constructor() {
        return channel;
      }
    },
  );
  const ports: { close: () => void; onmessage: (message: { data: string }) => void }[] = [];
  vi.stubGlobal(
    'MessageChannel',
    class {
      port1 = { close: vi.fn(), onmessage: vi.fn<(message: { data: string }) => void>() };
      port2 = {};
      constructor() {
        ports.push(this.port1);
      }
    },
  );
  const tab = await mountPwa(flush, { reload });
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    cb(0);
    return 1;
  });
  const surface = (state: 'active' | 'home' | 'ended') => act(async () => tab.data.readerSurface!(state));
  const wait = (ms = 3000) =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
    });
  const wake = async (kind: 'online' | 'visible' | 'closed') => {
    if (kind === 'online') window.dispatchEvent(new Event('online'));
    else if (kind === 'visible') document.dispatchEvent(new Event('visibilitychange'));
    else channel.onmessage({ data: 'closing' });
    await wait(400);
  };
  return { ...tab, current: () => tab.data, visibility, ports, channel, reload, flush, surface, wait, wake };
}

test('mobile activates once only on a fresh idle home after protected writes and controller change', async () => {
  const tab = await mobilePwa();
  try {
    await tab.wait();
    expect(tab.sw.worker.postMessage).not.toHaveBeenCalled();
    await tab.surface('home');
    await tab.wait(1500);
    await tab.surface('active');
    await tab.wait();
    expect(tab.flush).not.toHaveBeenCalled();
    await tab.surface('home');
    await tab.wait();
    expect(tab.sw.worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' }, [expect.anything()]);
    expect(tab.flush).toHaveBeenCalledTimes(1);
    expect(tab.reload).not.toHaveBeenCalled();
    await act(async () => tab.sw.fireControllerChange());
    expect(tab.flush).toHaveBeenCalledTimes(2);
    expect(tab.reload).toHaveBeenCalledOnce();
    expect(tab.ports[0]!.close).toHaveBeenCalled();
  } finally {
    await tab.unmount();
  }
  expect(tab.channel.close).toHaveBeenCalled();
});

test('a pause survives wake-ups and End; resuming permits a safe retry', async () => {
  const tab = await mobilePwa();
  try {
    await tab.surface('home');
    await act(async () => tab.current().defer());
    await tab.wake('visible');
    await tab.wake('online');
    await tab.surface('ended');
    await tab.wait();
    expect(tab.current().deferred).toBe(true);
    expect(tab.sw.worker.postMessage).not.toHaveBeenCalled();
    await act(async () => tab.current().resumeUpdates!());
    await tab.wait(1000);
    expect(tab.sw.worker.postMessage).toHaveBeenCalledOnce();
  } finally {
    await tab.unmount();
  }
});

test('blocked windows retry after a close; a failed check retries online only when visible', async () => {
  const tab = await mobilePwa();
  try {
    await tab.surface('home');
    await tab.wait();
    await act(async () => tab.ports[0]!.onmessage({ data: 'blocked' }));
    expect(tab.current().status).toBe('blocked');
    expect(tab.reload).not.toHaveBeenCalled();
    await tab.wake('closed');
    await tab.wait();
    expect(tab.sw.worker.postMessage).toHaveBeenCalledTimes(2);
    await act(async () => tab.ports[1]!.onmessage({ data: 'failed' }));
    expect(tab.current().status).toBe('failed');
    tab.visibility.mockReturnValue('hidden');
    await tab.wake('online');
    await tab.wait();
    expect(tab.sw.worker.postMessage).toHaveBeenCalledTimes(2);
    tab.visibility.mockReturnValue('visible');
    await tab.wake('visible');
    await tab.wait();
    expect(tab.sw.worker.postMessage).toHaveBeenCalledTimes(3);
    await act(async () => tab.ports[2]!.onmessage({ data: 'failed' }));
    await tab.wake('online');
    await tab.wait();
    expect(tab.sw.worker.postMessage).toHaveBeenCalledTimes(4);
    await tab.wait(15000);
    expect(tab.current().status).toBe('failed');
    expect(tab.ports[3]!.close).toHaveBeenCalled();
    expect(tab.reload).not.toHaveBeenCalled();
  } finally {
    await tab.unmount();
  }
});

test('calendar input after End cancels an automatic reload, and an active session wins a pending write', async () => {
  const pending = deferred<void>();
  const flush = vi.fn(async () => {
    await pending.promise;
  });
  const tab = await mobilePwa(flush);
  try {
    await tab.surface('ended');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown'));
    });
    await tab.wait();
    expect(tab.flush).not.toHaveBeenCalled();
    await tab.surface('home');
    await tab.wait();
    expect(tab.flush).toHaveBeenCalledOnce();
    await tab.surface('active');
    await act(async () => pending.resolve());
    expect(tab.sw.worker.postMessage).not.toHaveBeenCalled();
    expect(tab.reload).not.toHaveBeenCalled();
    expect(tab.current().status).toBe('available');
  } finally {
    await tab.unmount();
  }
});

test('a hidden window cannot reload on controller change and can finish when visible again', async () => {
  const tab = await mobilePwa();
  try {
    await tab.surface('ended');
    await tab.wait(1000);
    tab.visibility.mockReturnValue('hidden');
    tab.sw.registration.waiting = null;
    await act(async () => tab.sw.fireControllerChange());
    expect(tab.reload).not.toHaveBeenCalled();
    tab.visibility.mockReturnValue('visible');
    await tab.wake('visible');
    await tab.wait(1000);
    expect(tab.sw.worker.postMessage).toHaveBeenCalledOnce();
    expect(tab.reload).toHaveBeenCalledOnce();
  } finally {
    await tab.unmount();
  }
});

test('when an installation fails, reconnecting checks for a new candidate without reloading a form', async () => {
  const tab = await mobilePwa();
  try {
    const registration = tab.sw.registration;
    registration.waiting = null;
    registration.update.mockRejectedValueOnce(new Error('offline'));
    await tab.surface('active');
    await tab.wake('online');
    expect(registration.update).toHaveBeenCalledOnce();
    registration.update.mockImplementationOnce(async () => {
      registration.waiting = tab.sw.worker;
      return undefined;
    });
    await tab.wake('visible');
    await tab.wait();
    expect(registration.update).toHaveBeenCalledTimes(2);
    expect(tab.sw.worker.postMessage).not.toHaveBeenCalled();
    expect(tab.reload).not.toHaveBeenCalled();
    await tab.surface('ended');
    await tab.wait(1000);
    expect(tab.sw.worker.postMessage).toHaveBeenCalledOnce();
  } finally {
    await tab.unmount();
  }
});

test('blocked retries still work without a pagehide hint and only while the home stays idle', async () => {
  const tab = await mobilePwa();
  try {
    await tab.surface('home');
    await tab.wait();
    await act(async () => tab.ports[0]!.onmessage({ data: 'blocked' }));
    await tab.wait(29000);
    expect(tab.sw.worker.postMessage).toHaveBeenCalledOnce();
    await tab.wait(1100);
    expect(tab.sw.worker.postMessage).toHaveBeenCalledTimes(2);
    await act(async () => tab.ports[1]!.onmessage({ data: 'blocked' }));
    await tab.surface('active');
    await tab.wait(32000);
    expect(tab.sw.worker.postMessage).toHaveBeenCalledTimes(2);
    expect(tab.reload).not.toHaveBeenCalled();
  } finally {
    await tab.unmount();
  }
});

test('a failed preference write prevents automatic activation, even when a worker is ready', async () => {
  const flush = vi.fn(async (): Promise<void> => {
    throw new Error('Failed to persist preferences');
  });
  const tab = await mobilePwa(flush);
  try {
    await tab.surface('home');
    await tab.wait();
    expect(flush).toHaveBeenCalledOnce();
    expect(tab.current().status).toBe('failed');
    expect(tab.sw.worker.postMessage).not.toHaveBeenCalled();
    expect(tab.reload).not.toHaveBeenCalled();
  } finally {
    await tab.unmount();
  }
});

async function ordinaryPwa({ taken = false, locks = true, dialog = false } = {}) {
  sessionStorage.clear();
  document.body.innerHTML = dialog ? '<dialog open></dialog>' : '';
  const reload = vi.fn();
  const shared = vi.fn();
  const request = vi.fn((_: string, options: { mode?: string }, run: (lock: object | null) => unknown) => {
    if (options.mode === 'shared') shared();
    return Promise.resolve(run(options.mode === 'shared' || !taken ? {} : null));
  });
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] });
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    cb(0);
    return 1;
  });
  const sw = installServiceWorker();
  if (locks) Object.assign(navigator, { locks: { request } });
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  let state!: PwaState;
  const wait = (ms = 6000) =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
    });
  await act(async () =>
    root.render(<Harness flush={async () => {}} options={{ reload }} assign={(next) => (state = next)} />),
  );
  return {
    sw,
    reload,
    shared,
    wait,
    state: () => state,
    async unmount() {
      await act(async () => root.unmount());
    },
  };
}

test('a free calendar installs a new version once, without a click', async () => {
  const tab = await ordinaryPwa();
  await tab.wait();
  expect(tab.sw.worker.postMessage).toHaveBeenCalledOnce();
  expect(tab.reload).not.toHaveBeenCalled();
  await act(async () => tab.sw.fireControllerChange());
  await tab.wait(60000);
  expect(tab.reload).toHaveBeenCalledOnce();
  expect(tab.sw.worker.postMessage).toHaveBeenCalledOnce();
  await tab.unmount();
});

test('an open panel or reading, a used page and a field hold the update back', async () => {
  const tab = await ordinaryPwa({ dialog: true });
  await tab.wait(120000);
  expect(tab.sw.worker.postMessage).not.toHaveBeenCalled();
  expect(tab.state().status).toBe('available');
  document.dispatchEvent(new Event('pointerdown'));
  expect(tab.shared).toHaveBeenCalled();
  document.querySelector('dialog')!.remove();
  await tab.wait(50000);
  expect(tab.sw.worker.postMessage).not.toHaveBeenCalled();
  const field = document.body.appendChild(document.createElement('input'));
  field.focus();
  await tab.wait(60000);
  expect(tab.sw.worker.postMessage).not.toHaveBeenCalled();
  field.remove();
  await tab.wait();
  expect(tab.sw.worker.postMessage).toHaveBeenCalledOnce();
  await tab.unmount();
});

test('Later, another page in use and a browser without locks leave the update to the reader', async () => {
  for (const options of [{}, { taken: true }, { locks: false }]) {
    const tab = await ordinaryPwa({ dialog: true, ...options });
    if (!Object.keys(options).length) await act(async () => tab.state().defer());
    document.querySelector('dialog')!.remove();
    await tab.wait(120000);
    expect(tab.sw.worker.postMessage).not.toHaveBeenCalled();
    await act(async () => {
      void tab.state().update();
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(tab.sw.worker.postMessage).toHaveBeenCalledOnce();
    await tab.unmount();
    vi.useRealTimers();
  }
});

test('a page that opens a reading during the switch keeps it, and a failed switch is not an alert', async () => {
  const tab = await ordinaryPwa();
  await tab.wait();
  const reading = document.body.appendChild(document.createElement('dialog'));
  reading.setAttribute('open', '');
  tab.sw.registration.waiting = null;
  await act(async () => tab.sw.fireControllerChange());
  await tab.wait(1200000);
  expect(tab.reload).not.toHaveBeenCalled();
  expect(tab.state().status).toBe('available');
  reading.remove();
  await tab.wait();
  expect(tab.reload).toHaveBeenCalledOnce();
  await tab.unmount();
  vi.useRealTimers();
  const stuck = await ordinaryPwa();
  await stuck.wait(30000);
  expect(stuck.state().status).toBe('available');
  await stuck.wait(300000);
  expect(stuck.sw.worker.postMessage).toHaveBeenCalledOnce();
  await stuck.unmount();
});

test('returning to the calendar checks for a new version at most every ten minutes', async () => {
  const tab = await ordinaryPwa({ dialog: true });
  document.dispatchEvent(new Event('visibilitychange'));
  expect(tab.sw.registration.update).not.toHaveBeenCalled();
  await tab.wait(601000);
  document.dispatchEvent(new Event('visibilitychange'));
  document.dispatchEvent(new Event('visibilitychange'));
  expect(tab.sw.registration.update).toHaveBeenCalledOnce();
  await tab.unmount();
});
