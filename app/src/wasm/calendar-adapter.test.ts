import { expect, test } from 'vitest';
import { createCalendarAdapter, type WorkerLike } from './calendar-adapter';
import { capabilities, isWorkerRequest, type WorkerRequest, type WorkerResponse } from './protocol';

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
  if (request.type === 'init')
    send({ type: 'ready', id: request.id, protocol: 1, abi: 3, capabilities: ['day-position-v1'] });
  else if (request.type === 'research' || request.type === 'deity')
    send({ type: 'error', id: request.id, reason: 'unsupported-capability' });
  else if (request.type === 'day-position') send({ ...request, position: 59 });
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
    if (request.type === 'init') ok(request, send);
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

test('position requests correlate date and id even with replies in reverse order', async () => {
  const queue: WorkerResponse[] = [];
  const fake = fakeWorker((request, send) => {
    if (request.type !== 'day-position') return ok(request, send);
    queue.push({ ...request, position: request.jdn === 2461089 ? 59 : 60 });
    if (queue.length === 2) queue.reverse().forEach(send);
  });
  const result = await createCalendarAdapter({ wasmUrl: 'x', workerFactory: () => fake.worker });
  if (result.status !== 'ready') throw new Error('not ready');
  const a = result.adapter;
  await expect(Promise.all([a.dayPosition('2026-02-17'), a.dayPosition('2026-02-18')])).resolves.toEqual([
    59, 60,
  ]);
  await expect(a.dayPosition('2026-02-29')).rejects.toThrow(RangeError);
  a.dispose();
});

test('v2 serves existing methods and does not dispatch unsupported requests', async () => {
  const requests: string[] = [];
  const fake = fakeWorker((r, send) => {
    requests.push(r.type);
    if (r.type === 'init') send({ type: 'ready', id: r.id, protocol: 1, abi: 2, capabilities: [] });
    else ok(r, send);
  });
  const result = await createCalendarAdapter({ wasmUrl: 'x', workerFactory: () => fake.worker });
  if (result.status !== 'ready') throw new Error('not ready');
  await expect(result.adapter.dayPosition('2026-02-17')).rejects.toMatchObject({
    reason: 'unsupported-capability',
  });
  await result.adapter.astro('2026-02-17');
  expect(requests).toEqual(['init', 'astro']);
  result.adapter.dispose();
});

test('a mismatched handshake is unavailable, not a ready worker', async () => {
  const fake = fakeWorker((r, send) =>
    send({ type: 'ready', id: r.id, protocol: 1, abi: 3, capabilities: [] }),
  );
  expect(await createCalendarAdapter({ wasmUrl: 'x', workerFactory: () => fake.worker })).toEqual({
    status: 'unavailable',
    reason: 'invalid-reply',
  });
  expect(fake.terminated()).toBe(true);
});

test('rejects invalid dates, positions and reply kinds, and settles pending calls on disposal', async () => {
  const fake = fakeWorker((r, send) => {
    if (r.type !== 'day-position') return ok(r, send);
    if (r.id === 2) send({ ...r, jdn: r.jdn + 1, position: 1 });
    if (r.id === 3) send({ ...r, position: 61 });
    if (r.id === 4) send({ type: 'astro', id: r.id, day: null });
  });
  const result = await createCalendarAdapter({ wasmUrl: 'x', workerFactory: () => fake.worker });
  if (result.status !== 'ready') throw new Error('not ready');
  const a = result.adapter;
  for (let n = 0; n < 3; n++)
    await expect(a.dayPosition('2026-02-17')).rejects.toMatchObject({ reason: 'invalid-reply' });
  const pending = a.dayPosition('2026-02-17');
  a.dispose();
  await expect(pending).rejects.toMatchObject({ reason: 'disposed' });
  await expect(a.astro('2026-02-17')).rejects.toMatchObject({ reason: 'disposed' });
});

test('v3 retains D60 but never posts A2–A4 queries', async () => {
  const fake = fakeWorker((r, send) => {
    expect(r.type).not.toBe('research');
    ok(r, send);
  });
  const a = await createCalendarAdapter({ wasmUrl: 'x', workerFactory: () => fake.worker });
  if (a.status !== 'ready') throw new Error('not ready');
  await expect(a.adapter.researchOnDate('2026-02-04')).rejects.toMatchObject({
    reason: 'unsupported-capability',
  });
  await expect(a.adapter.dayPosition('2026-02-17')).resolves.toBe(59);
  a.adapter.dispose();
});

test('v4 matches research replies by id, method and value and rejects malformed records', async () => {
  const fake = fakeWorker((r, send) => {
    if (r.type === 'init')
      return send({
        type: 'ready',
        id: r.id,
        protocol: 1,
        abi: 4,
        capabilities: ['day-position-v1', 'research-a2-a4-v1'],
      });
    if (r.type !== 'research') return ok(r, send);
    const missing = [-4, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const fields = [2461076, 46, 3, 3, 1, -4, ...missing, ...missing];
    if (r.id === 2) return send({ ...r, fields, method: 'jie-instant-v1' });
    if (r.id === 3) return send({ ...r, fields, value: r.value + 1 });
    if (r.id === 4) return send({ ...r, fields: fields.slice(1) });
    send({ ...r, fields });
  });
  const a = await createCalendarAdapter({ wasmUrl: 'x', workerFactory: () => fake.worker });
  if (a.status !== 'ready') throw new Error('not ready');
  const adapter = a.adapter;
  await expect(adapter.deityOnDate('2026-02-04')).rejects.toMatchObject({
    reason: 'unsupported-capability',
  });
  await expect(adapter.researchAtUt(NaN)).rejects.toMatchObject({ reason: 'bad-request' });
  await expect(adapter.researchOnDate('2026-02-29')).rejects.toThrow(RangeError);
  for (let n = 0; n < 3; n++)
    await expect(adapter.researchOnDate('2026-02-04')).rejects.toMatchObject({ reason: 'invalid-reply' });
  await expect(adapter.researchAtUt(2461075.25)).resolves.toMatchObject({
    officer: { status: 'unavailable', reason: 'missing-context' },
    sha: 'east',
  });
  adapter.dispose();
});

test('v5 adds A5 deity queries while preserving A2–A4 research', async () => {
  const missing = [-4, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const researchFields = [2461076, 46, 3, 3, 1, -4, ...missing, ...missing];
  const gapFields = [2461076, 46, -3, 0, 0, 0, 0, 0, 0, 0, 0, 0, -3, -3, -3];
  const fake = fakeWorker((r, send) => {
    if (r.type === 'init')
      return send({
        type: 'ready',
        id: r.id,
        protocol: 1,
        abi: 5,
        capabilities: ['day-position-v1', 'research-a2-a4-v1', 'daily-deity-a5-v1'],
      });
    if (r.type === 'research') return send({ ...r, fields: researchFields });
    if (r.type === 'deity') {
      if (r.id === 2) return send({ ...r, fields: gapFields, value: r.value + 1 });
      if (r.id === 3) return send({ ...r, fields: gapFields.slice(1) });
      return send({ ...r, fields: gapFields });
    }
    return ok(r, send);
  });
  const a = await createCalendarAdapter({ wasmUrl: 'x', workerFactory: () => fake.worker });
  if (a.status !== 'ready') throw new Error('not ready');
  const adapter = a.adapter;
  await expect(adapter.deityAtUt(NaN)).rejects.toMatchObject({ reason: 'bad-request' });
  await expect(adapter.deityOnDate('2026-02-29')).rejects.toThrow(RangeError);
  for (let n = 0; n < 2; n++)
    await expect(adapter.deityAtUt(2461075.334815)).rejects.toMatchObject({ reason: 'invalid-reply' });
  await expect(adapter.deityAtUt(2461075.334815)).resolves.toMatchObject({
    jdn: 2461076,
    day: { position: 46 },
    month: { status: 'unavailable', reason: 'uncertain-boundary' },
    deity: { status: 'unavailable', reason: 'uncertain-boundary' },
  });
  await expect(adapter.researchAtUt(2461075.25)).resolves.toMatchObject({
    officer: { status: 'unavailable', reason: 'missing-context' },
    sha: 'east',
  });
  adapter.dispose();
});

test('general worker accepts only bounded, profile-free requests', () => {
  const q = { type: 'research', id: 1, method: 'jie-date-v1', value: 2461076 };
  expect(isWorkerRequest(q)).toBe(true);
  for (const invalid of [
    { ...q, value: 2461076.5 },
    { ...q, method: 'other' },
    { ...q, profileId: 'x' },
    { ...q, method: 'jie-instant-v1', value: Infinity },
  ])
    expect(isWorkerRequest(invalid)).toBe(false);
  const d = { type: 'deity', id: 1, method: 'jie-date-v1', value: 2461076 };
  expect(isWorkerRequest(d)).toBe(true);
  expect(isWorkerRequest({ ...d, profileId: 'x' })).toBe(false);
  expect(isWorkerRequest({ ...q, type: 'deity', value: 2461076.5 })).toBe(false);
  expect(capabilities(4)).toEqual(['day-position-v1', 'research-a2-a4-v1']);
  expect(capabilities(5)).toEqual(['day-position-v1', 'research-a2-a4-v1', 'daily-deity-a5-v1']);
  const r = { type: 'day-position', id: 1, jdn: 2461089 };
  expect(isWorkerRequest(r)).toBe(true);
  for (const value of [
    null,
    { ...r, id: -1 },
    { ...r, jdn: 2461089 + 2 ** 32 },
    { ...r, jdn: 1.5 },
    { ...r, profileId: 'x' },
    { ...r, type: 'other' },
  ])
    expect(isWorkerRequest(value)).toBe(false);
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
