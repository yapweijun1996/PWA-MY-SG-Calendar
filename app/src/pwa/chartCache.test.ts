// @vitest-environment node
import { createHash } from 'node:crypto';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { mobileCacheName, mobileCachePrefix, mobileWasm } from './chartCache';

const scope = 'https://preview.example/test/';
const build = 'mobile-A';
const expected = 'my-sg-calendar-mobile:https%3A%2F%2Fpreview.example%2Ftest%2F:mobile-A';
const revision = 'engine A';
const integrity = 'sha384-' + createHash('sha384').update(revision).digest('base64');
const url = new URL('wasm/private.wasm', scope);
const hashes = { 'private.wasm': integrity };
const load = () => mobileWasm(url, build, hashes);
const network = vi.fn<typeof fetch>();
const read = vi.fn<() => Promise<Response[]>>();
const open = vi.fn(async () => ({ matchAll: read }));
const has = vi.fn(async (name: string) => name === expected);

beforeEach(() => {
  vi.stubGlobal('self', { location: new URL('assets/worker-A.js', scope) });
  vi.stubGlobal('caches', { has, open });
  vi.stubGlobal('fetch', network);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

test.each(['private.wasm', 'personal.wasm', 'calendar_wasm.wasm'])(
  'a valid cached %s is usable offline and not consumed by verification',
  async (file) => {
    expect(mobileCachePrefix(scope)).toBe('my-sg-calendar-mobile:https%3A%2F%2Fpreview.example%2Ftest%2F:');
    expect(mobileCacheName(scope, build)).toBe(expected);
    const engine = new URL('wasm/' + file, scope);
    read.mockResolvedValueOnce([new Response(revision)]);
    const response = await mobileWasm(engine, build, { [file]: integrity });
    expect(has).toHaveBeenCalledWith(expected);
    expect(open).toHaveBeenCalledWith(expected);
    expect(read).toHaveBeenCalledWith(engine, { ignoreSearch: true });
    expect(response.bodyUsed).toBe(false);
    expect(await response.text()).toBe(revision);
    expect(network).not.toHaveBeenCalled();
  },
);

test('no old, sibling or legacy cache is accepted while this build is absent', async () => {
  const stale = [
    'my-sg-calendar-precache-v2-' + scope,
    mobileCacheName(scope, 'mobile-B'),
    mobileCacheName(scope + 'other/', build),
  ];
  has.mockImplementationOnce(async (name) => stale.includes(name));
  network.mockRejectedValueOnce(new TypeError('offline'));
  await expect(load()).rejects.toThrow('offline');
  expect(has).toHaveBeenCalledTimes(1);
  expect(has).toHaveBeenCalledWith(expected);
  expect(open).not.toHaveBeenCalled();
});

test.each([
  ['missing', () => []],
  ['conflicting revisions', () => [new Response(revision), new Response('engine B')]],
  ['wrong bytes', () => [new Response('engine B')]],
  ['wrong status', () => [new Response(revision, { status: 404 })]],
  ['unreadable body', () => [Response.error()]],
] as const)('a cache with %s falls back to a request pinned to the same engine', async (_, entries) => {
  read.mockResolvedValueOnce(entries());
  network.mockResolvedValueOnce(new Response(revision));
  const response = await load();
  expect(network).toHaveBeenCalledTimes(1);
  expect(network).toHaveBeenCalledWith(url, {
    mode: 'same-origin',
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    cache: 'reload',
    integrity,
  });
  expect(await response.text()).toBe(revision);
});

test('storage errors still require the pinned bytes even if fetch ignores its integrity option', async () => {
  for (const response of [
    new Response('engine B'),
    new Response(revision, { status: 404 }),
    new Response(''),
  ]) {
    read.mockRejectedValueOnce(new Error('storage unavailable'));
    network.mockResolvedValueOnce(response);
    await expect(load()).rejects.toThrow('Invalid mobile engine');
  }
});

test('a disturbed cached body can be replaced by a verified response', async () => {
  const consumed = new Response(revision);
  await consumed.text();
  read.mockResolvedValueOnce([consumed]);
  network.mockResolvedValueOnce(new Response(revision));
  expect(await (await load()).text()).toBe(revision);
});

test('missing integrity, a different origin, scope, or query is rejected before any I/O', async () => {
  for (const source of [
    'https://other.example/test/wasm/private.wasm',
    '/different/wasm/private.wasm',
    'wasm/private.wasm?other',
    'wasm/unknown.wasm',
  ]) {
    await expect(mobileWasm(new URL(source, scope), build, hashes)).rejects.toThrow(
      'Unexpected mobile engine',
    );
  }
  await expect(mobileWasm(url, build, { 'private.wasm': 'sha384-short' })).rejects.toThrow(
    'Unexpected mobile engine',
  );
  expect(has).not.toHaveBeenCalled();
  expect(network).not.toHaveBeenCalled();
});
