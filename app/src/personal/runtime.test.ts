// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, expect, test, vi } from 'vitest';
import { calculate } from './adapter';
import { decode, isSelection, type Method } from './protocol';

class TestWorker {
  static instances: TestWorker[] = [];
  postMessage = vi.fn();
  terminate = vi.fn();
  onmessage?: (e: { data: unknown }) => void;
  onerror?: () => void;
  constructor() {
    TestWorker.instances.push(this);
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  TestWorker.instances = [];
});

test('only fixed fixture IDs and method policies may leave the page', async () => {
  vi.stubGlobal('Worker', TestWorker);
  const selection = { method: 'bazi', example: 0, policy: 0 };
  for (const extra of [
    { date: '2000-01-01' },
    { url: 'invalid' },
    { example: 1.5 },
    { policy: -1 },
    { method: 'other' },
  ]) {
    expect(isSelection({ ...selection, ...extra })).toBe(false);
  }
  const controller = new AbortController();
  await expect(calculate('bazi', 6, 0, controller.signal)).rejects.toThrow('bad-request');
  controller.abort();
  await expect(calculate('bazi', 0, 0, controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
  expect(TestWorker.instances).toHaveLength(0);
});

test('each request owns its worker and an aborted reply cannot reach its successor', async () => {
  vi.stubGlobal('Worker', TestWorker);
  const first = new AbortController();
  const pending = calculate('ziwei', 1, 0, first.signal);
  const original = TestWorker.instances[0]!;
  expect(original.postMessage).toHaveBeenCalledWith({ method: 'ziwei', example: 1, policy: 0 });
  first.abort();
  const next = calculate('ziwei', 4, 2, new AbortController().signal);
  original.onmessage?.({ data: [1] });
  const current = TestWorker.instances[1]!;
  current.onmessage?.({ data: [2] });
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  await expect(next).resolves.toEqual({ unavailable: 'lunar' });
  for (const worker of TestWorker.instances) expect(worker.terminate).toHaveBeenCalledOnce();
});

test('BaZi rejects inconsistent pairs, elements, relationships and hour bases before interpretation', () => {
  const values = [
    0, 0, 4, 0, 0, 2460344.85, 2460710.09, 0, 2, 2, 1, 2, 2460344.85, 2460374.6, 0, 0, 4, 0, -1, -1, -1, 0, 0,
    0, 0, 0, -1, -1, 0,
  ];
  expect(decode('bazi', values)).toHaveProperty('hourBasis', 0);
  for (const [index, value] of [
    [2, 3],
    [3, 4],
    [11, 8],
    [18, 0],
    [28, 4],
  ] as const) {
    const altered = values.slice();
    altered[index] = value;
    expect(() => decode('bazi', altered)).toThrow('invalid-reply');
  }
});

test('worker failures, malformed records and timeout all terminate', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('Worker', TestWorker);
  for (const code of ['abi-mismatch', 'invalid-reply', 'worker-failed', 'timeout']) {
    const pending = calculate('bazi', 0, 0, new AbortController().signal);
    const worker = TestWorker.instances.at(-1)!;
    if (code === 'timeout') vi.advanceTimersByTime(10000);
    else if (code === 'worker-failed') worker.onerror?.();
    else worker.onmessage?.({ data: code === 'invalid-reply' ? [1] : code });
    await expect(pending).rejects.toThrow(code);
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  }
});

test('invalid numeric ranges or lengths cannot turn into partial charts', () => {
  for (const invalid of [[0], [5], Array(46).fill(0), Array(46).fill(NaN), Array(47).fill(2)]) {
    expect(() => decode('ziwei', invalid)).toThrow('invalid-reply');
  }
  for (const invalid of [[], Array(29).fill(0), Array(29).fill(Infinity)]) {
    expect(() => decode('bazi', invalid)).toThrow('invalid-reply');
  }
});

test('a worker loads only its own subpath asset once and rejects a module without ABI 1', async () => {
  const scope = new EventTarget();
  const response = new Promise<unknown>((postMessage) => {
    vi.stubGlobal(
      'self',
      Object.assign(scope, {
        location: { href: 'https://example.test/preview/assets/personal-worker.js' },
        postMessage,
      }),
    );
  });
  // An empty valid WASM module exercises the ABI check independently of Rust.
  const fetchAsset = vi.fn(async () => new Response(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0])));
  vi.stubGlobal('fetch', fetchAsset);
  await import('./personal.worker');
  const data = { method: 'bazi', example: 0, policy: 0 };
  scope.dispatchEvent(new MessageEvent('message', { data }));
  scope.dispatchEvent(new MessageEvent('message', { data }));
  await expect(response).resolves.toBe('abi-mismatch');
  expect(fetchAsset).toHaveBeenCalledOnce();
  expect(fetchAsset).toHaveBeenCalledWith(new URL('https://example.test/preview/wasm/personal.wasm'), {
    mode: 'same-origin',
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
  });
});

// The isolated example is optional in a general calendar checkout.
const asset = new URL('../../../target/personal-assets/wasm/personal.wasm', import.meta.url);
test.skipIf(!existsSync(asset))('WASM ABI 1 decodes all 36 fixed chart selections', async () => {
  const { instance } = await WebAssembly.instantiate(readFileSync(asset));
  const { personal_abi, personal_calculate, personal_field } = instance.exports;
  if (
    typeof personal_abi !== 'function' ||
    typeof personal_calculate !== 'function' ||
    typeof personal_field !== 'function'
  )
    throw new Error('missing chart ABI');
  expect(personal_abi()).toBe(1);
  expect(instance.exports).not.toHaveProperty('abi_version');
  const run = (method: Method, id: number, policy: number) => {
    const size = personal_calculate(method === 'bazi' ? 0 : 1, id, policy);
    return decode(
      method,
      Array.from({ length: size }, (_, i) => personal_field(i)),
    );
  };
  for (let policy = 0; policy <= 2; policy++) {
    for (let id = 0; id <= 5; id++) {
      const bazi = run('bazi', id, policy);
      const ziwei = run('ziwei', id, policy);
      expect(bazi).toHaveProperty('pillars.length', 4);
      if (id === 1 || id === 5) expect(bazi).toHaveProperty('pillars.0.unavailable', 'boundary');
      if (id === 1 || id === 4) expect(ziwei).toEqual({ unavailable: id === 1 ? 'time' : 'lunar' });
      else expect(ziwei).toHaveProperty('stars.length', 14);
      if (id === 2) {
        expect(bazi).toHaveProperty('pillars.2.stem', policy === 2 ? 7 : 6);
        expect(bazi).toHaveProperty('hourBasis', policy === 0 ? 6 : 7);
      }
      if (id === 3) expect(ziwei).toHaveProperty('effectiveMonth', policy === 0 ? 3 : 2);
    }
  }
});
