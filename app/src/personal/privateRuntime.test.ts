// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, expect, test, vi } from 'vitest';
import { calculatePrivate } from './privateAdapter';
import { allowsChartOrigin, decodePrivate, isLoopback, isPrivateRequest } from './privateProtocol';
import type { PrivateBirth } from './privateInput';
import type { Method } from './protocol';

const local = new URL('http://127.0.0.1:4189/preview/assets/private-worker.js');
const input: PrivateBirth = { date: '2024-02-10', minute: 30, region: 'SG', longitude: 103.8 };
const request = { method: 'bazi', input, policy: 0 } as const;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

test('private input and policy are restricted before a worker is created', async () => {
  const factory = vi.fn();
  vi.stubGlobal('Worker', factory);
  const signal = new AbortController().signal;
  for (const url of [
    'https://calendar.example',
    'http://localhost.example',
    'file://localhost/',
    'https://192.168.0.3',
  ]) {
    vi.stubGlobal('location', new URL(url));
    await expect(calculatePrivate('bazi', input, 0, signal)).rejects.toThrow('bad-request');
  }
  vi.stubGlobal('location', local);
  expect(isLoopback(local)).toBe(true);
  expect(isPrivateRequest(request)).toBe(true);
  for (const patch of [
    { minute: null },
    { minute: 0.5 },
    { minute: 1440 },
    { date: '2024-02-31' },
    { date: '1899-12-31' },
    { longitude: NaN },
    { longitude: 98 },
    { longitude: 121 },
    { region: 'unknown' },
    { name: 'extra' },
  ]) {
    expect(isPrivateRequest({ ...request, input: { ...input, ...patch } })).toBe(false);
  }
  expect(isPrivateRequest({ ...request, url: 'other' })).toBe(false);
  await expect(calculatePrivate('ziwei', input, 0, signal)).rejects.toThrow('bad-request');
  await expect(calculatePrivate('bazi', input, 3, signal)).rejects.toThrow('bad-request');
  expect(factory).not.toHaveBeenCalled();
});

test('a local session terminates on cancellation, timeout, invalid reply or success', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('location', local);
  class WorkerStub {
    static latest: WorkerStub;
    terminate = vi.fn();
    postMessage = vi.fn();
    onmessage?: (event: { data: unknown }) => void;
    constructor() {
      WorkerStub.latest = this;
    }
  }
  vi.stubGlobal('Worker', WorkerStub);
  for (const action of ['abort', 'timeout', 'invalid-reply', 'success']) {
    const controller = new AbortController();
    const pending = calculatePrivate(
      'ziwei',
      { ...input, longitude: null, minute: null },
      0,
      controller.signal,
    );
    const worker = WorkerStub.latest;
    if (action === 'timeout') vi.advanceTimersByTime(10000);
    else if (action === 'abort') controller.abort();
    worker.onmessage?.({ data: action === 'invalid-reply' ? [9999] : [1] });
    if (action === 'success') await expect(pending).resolves.toEqual({ unavailable: 'time' });
    else if (action === 'abort') await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    else await expect(pending).rejects.toThrow(action);
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  }
});

async function post(location: URL, data: unknown) {
  vi.resetModules();
  const scope = new EventTarget();
  const reply = new Promise<unknown>((postMessage) => {
    vi.stubGlobal('self', Object.assign(scope, { location, postMessage }));
  });
  await import('./private.worker');
  scope.dispatchEvent(new MessageEvent('message', { data }));
  return reply;
}

test('the worker independently rejects non-loopback origins and malformed requests before fetching', async () => {
  const fetchAsset = vi.fn();
  vi.stubGlobal('fetch', fetchAsset);
  expect(await post(new URL('https://calendar.example'), request)).toBe('bad-request');
  expect(await post(local, { ...request, extra: true })).toBe('bad-request');
  expect(fetchAsset).not.toHaveBeenCalled();
});

const asset = new URL('../../../target/private-assets/wasm/private.wasm', import.meta.url);
test.skipIf(!existsSync(asset))(
  'real private WASM uses only a fixed asset request and validates clock fields',
  async () => {
    const bytes = readFileSync(asset);
    const fetchAsset = vi.fn(async () => new Response(bytes));
    vi.stubGlobal('fetch', fetchAsset);
    const raw = await post(local, request);
    const solar = decodePrivate(request, raw);
    expect(solar).toMatchObject({ solarMinute: 1391, solarDayShift: -1 });
    expect(solar).toHaveProperty('pillars.2.stem', 9);
    if (!Array.isArray(raw)) throw new Error('invalid-reply');
    for (const tail of [
      [1391, -1, NaN],
      [1391, 0, -78.9],
      [1391, -1, -77.9],
      [-1, 0, 0],
    ]) {
      expect(() => decodePrivate(request, [...raw.slice(0, 29), ...tail])).toThrow('invalid-reply');
    }
    const run = async (method: Method, birth: PrivateBirth) => {
      const selection = { method, input: birth, policy: 0 };
      return decodePrivate(selection, await post(local, selection));
    };
    const civil = await run('bazi', { ...input, longitude: null });
    expect(civil).toMatchObject({ solarMinute: null, solarDayShift: 0, correction: null });
    expect(civil).toHaveProperty('pillars.2.stem', 0);
    expect(await run('ziwei', { ...input, longitude: null })).toHaveProperty('stars.0', 9);
    expect(await run('ziwei', { ...input, longitude: null, minute: null })).toEqual({ unavailable: 'time' });
    expect(fetchAsset).toHaveBeenCalledTimes(4);
    for (const args of fetchAsset.mock.calls) {
      expect(args).toEqual([
        new URL('../wasm/private.wasm', local),
        {
          mode: 'same-origin',
          credentials: 'omit',
          redirect: 'error',
          referrerPolicy: 'no-referrer',
        },
      ]);
    }
  },
);

test('mobile builds pin the exact HTTPS origin in the adapter and worker', () => {
  vi.stubEnv('MODE', 'mobile-charts');
  vi.stubEnv('VITE_CHART_ORIGIN', 'https://charts.example');
  expect(allowsChartOrigin(new URL('https://charts.example/assets/worker.js'))).toBe(true);
  for (const url of [
    'http://charts.example',
    'https://charts.example.invalid',
    'https://charts.example:8443',
    'http://localhost',
  ]) {
    expect(allowsChartOrigin(new URL(url))).toBe(false);
  }
});

test('offline worker recovers only a single cached engine in its own application scope', async () => {
  const bytes = new Response('offline');
  const read = vi.fn().mockResolvedValue([bytes]);
  const open = vi.fn(async () => ({ matchAll: read }));
  vi.stubGlobal('self', { location: local });
  const url = new URL('../wasm/private.wasm', local);
  const cache = 'my-sg-calendar-precache-v2-' + new URL('../', local).href;
  const keys = vi.fn().mockResolvedValue(['other-' + new URL('../', local).href, cache + 'sibling/', cache]);
  vi.stubGlobal('caches', { keys, open });
  const offline = new TypeError('offline');
  const fetchAsset = vi.fn().mockRejectedValue(offline);
  vi.stubGlobal('fetch', fetchAsset);
  const { chartAsset } = await import('./chartAsset');
  expect(await chartAsset(url)).toBe(bytes);
  expect(open).toHaveBeenCalledWith(cache);
  expect(read).toHaveBeenCalledWith(url, { ignoreSearch: true });
  for (const matches of [[], [bytes, bytes]]) {
    read.mockResolvedValueOnce(matches);
    await expect(chartAsset(url)).rejects.toBe(offline);
  }
  keys.mockResolvedValueOnce([cache + 'sibling/']);
  await expect(chartAsset(url)).rejects.toBe(offline);
  fetchAsset.mockResolvedValueOnce(new Response('', { status: 404 }));
  expect((await chartAsset(url)).status).toBe(404);
  expect(read).toHaveBeenCalledTimes(3);
});
