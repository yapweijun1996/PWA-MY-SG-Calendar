import { expect, test } from 'vitest';
import { createCalendarAdapter, type WorkerLike } from './calendar-adapter';
import type { WorkerRequest, WorkerResponse } from './protocol';

type Behavior = (request: WorkerRequest, send: (response: WorkerResponse) => void) => void;
function fakeWorker(behavior: Behavior): { worker: WorkerLike; terminated: () => boolean; crash(): void } {
  const listeners: { message: ((event: MessageEvent<WorkerResponse>) => void)[]; error: (() => void)[] } = {
    message: [],
    error: [],
  };
  let terminated = false;
  const worker: WorkerLike = {
    postMessage: (request) =>
      queueMicrotask(() =>
        behavior(request, (response) =>
          listeners.message.forEach((l) => l({ data: response } as MessageEvent<WorkerResponse>)),
        ),
      ),
    terminate: () => {
      terminated = true;
    },
    addEventListener: ((type: 'message' | 'error', listener: never) => {
      (listeners[type] as unknown[]).push(listener);
    }) as WorkerLike['addEventListener'],
  };
  return { worker, terminated: () => terminated, crash: () => listeners.error.forEach((l) => l()) };
}
const ok: Behavior = (request, send) => {
  if (request.type === 'init') send({ type: 'ready', id: request.id });
  else if (request.type === 'astros')
    send({
      type: 'astros',
      id: request.id,
      days: Array.from({ length: request.days }, (_, i) =>
        request.startJdn + i === 2_461_443
          ? { solarTerm: null, moonPhase: { phase: 'new', uncertain: true } }
          : null,
      ),
    });
  else if (request.type === 'astro')
    send({
      type: 'astro',
      id: request.id,
      day:
        request.jdn === 2_461_443 ? { solarTerm: null, moonPhase: { phase: 'new', uncertain: true } } : null,
    });
  else
    send({
      type: 'month',
      id: request.id,
      cells: Array.from({ length: request.days }, (_, i) => ({
        lunar: { month: 1, day: i + 1, leap: false, uncertain: false },
        saka: null,
        hijri: null,
      })),
    });
};

test('ready adapter returns date-keyed cells and converts civil dates to a Julian day number', async () => {
  let requested = 0;
  const fake = fakeWorker((request, send) => {
    if (request.type === 'month') requested = request.startJdn;
    ok(request, send);
  });
  const result = await createCalendarAdapter({ wasmUrl: 'x.wasm', workerFactory: () => fake.worker });
  expect(result.status).toBe('ready');
  if (result.status !== 'ready') return;
  const cells = await result.adapter.month('2027-02-06', 3);
  expect(requested).toBe(2_461_443); // JDN of 2027-02-06
  expect(cells.map((c) => c.date)).toEqual(['2027-02-06', '2027-02-07', '2027-02-08']);
  await expect(result.adapter.month('2027-02-06', 63)).rejects.toThrow(RangeError);
  result.adapter.dispose();
  expect(fake.terminated()).toBe(true);
});

test('astro returns the engine answer for a civil date and null when the engine has none', async () => {
  const fake = fakeWorker(ok);
  const result = await createCalendarAdapter({ wasmUrl: 'x.wasm', workerFactory: () => fake.worker });
  if (result.status !== 'ready') throw new Error('expected ready');
  expect(await result.adapter.astro('2027-02-06')).toEqual({
    solarTerm: null,
    moonPhase: { phase: 'new', uncertain: true },
  });
  expect(await result.adapter.astro('2101-01-01')).toBeNull();
  result.adapter.dispose();
});

test('astro rejects when the worker answers with an error', async () => {
  const fake = fakeWorker((request, send) => {
    if (request.type === 'init') send({ type: 'ready', id: request.id });
    else send({ type: 'error', id: request.id, reason: 'not-ready' });
  });
  const result = await createCalendarAdapter({ wasmUrl: 'x.wasm', workerFactory: () => fake.worker });
  if (result.status !== 'ready') throw new Error('expected ready');
  await expect(result.adapter.astro('2027-02-06')).rejects.toThrow();
});

test.each(['abi-mismatch', 'fetch-failed', 'invalid-module', 'build-failed'] as const)(
  'engine failure %s becomes unavailable and stops the worker',
  async (reason) => {
    const fake = fakeWorker((request, send) => send({ type: 'error', id: request.id, reason }));
    expect(await createCalendarAdapter({ wasmUrl: 'x.wasm', workerFactory: () => fake.worker })).toEqual({
      status: 'unavailable',
      reason,
    });
    expect(fake.terminated()).toBe(true);
  },
);

test('an unresponsive worker times out and a crashing worker is reported', async () => {
  const silent = fakeWorker(() => undefined);
  expect(
    await createCalendarAdapter({ wasmUrl: 'x.wasm', timeoutMs: 20, workerFactory: () => silent.worker }),
  ).toEqual({ status: 'unavailable', reason: 'timeout' });
  expect(silent.terminated()).toBe(true);
  const crashing = fakeWorker(() => undefined);
  const pending = createCalendarAdapter({ wasmUrl: 'x.wasm', workerFactory: () => crashing.worker });
  await Promise.resolve();
  crashing.crash();
  expect(await pending).toEqual({ status: 'unavailable', reason: 'worker-failed' });
  expect(
    await createCalendarAdapter({
      wasmUrl: 'x.wasm',
      workerFactory: () => {
        throw new Error('no Worker');
      },
    }),
  ).toEqual({ status: 'unavailable', reason: 'worker-failed' });
});

test('astroRange answers a whole grid in one worker request', async () => {
  let requests = 0;
  const fake = fakeWorker((request, send) => {
    if (request.type !== 'init') requests += 1;
    ok(request, send);
  });
  const result = await createCalendarAdapter({ wasmUrl: 'x.wasm', workerFactory: () => fake.worker });
  if (result.status !== 'ready') throw new Error('not ready');
  const days = await result.adapter.astroRange('2027-02-05', 42);
  expect(requests).toBe(1);
  expect(days).toHaveLength(42);
  expect(days[1]?.moonPhase?.phase).toBe('new'); // 2027-02-06
  await expect(result.adapter.astroRange('2027-02-05', 63)).rejects.toThrow(RangeError);
  result.adapter.dispose();
});
