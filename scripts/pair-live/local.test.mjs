import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, symlink, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { startLivePreview } from './local.mjs';

const marker = '<meta name="pair-live" content="local">';
const key = 'simulated-local-key';
const prompt = { locale: 'zh-Hans', context: '资料不足。', question: '还能看什么？' };
const text = { type: 'text', text: '试读\n第二行' };
const audio = { type: 'audio', data: 'AAAAAA==' };

async function build(t) {
  const folder = await mkdtemp(join(tmpdir(), 'pair-live-test-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const root = join(folder, 'guide');
  await mkdir(join(root, 'assets'), { recursive: true });
  await writeFile(join(root, 'index.html'), '<head>' + marker + '</head>');
  await writeFile(join(root, 'assets', 'PrivateEntry-12345678.js'), 'void 0');
  return { root, folder };
}

async function preview(t, ask = async () => {}, apiKey = key) {
  const { root } = await build(t);
  const site = await startLivePreview({ root, apiKey, ask });
  t.after(site.close);
  assert.match(site.origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  const post = (body = prompt, headers = {}) =>
    call(site.origin, '/_guide/ask', {
      method: 'POST',
      headers: { Origin: site.origin, 'Content-Type': 'application/json', 'X-Pair-Guide': '1', ...headers },
      body: typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body),
    });
  return { ...site, root, post };
}

function call(origin, path, { method = 'GET', headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = request(origin, { path, method, headers, agent: false }, async (res) => {
      try {
        const chunks = [];
        for await (const chunk of res) chunks.push(chunk);
        const raw = Buffer.concat(chunks).toString();
        assert.ok(!raw.includes(key));
        assert.equal(res.headers['cache-control'], 'no-store');
        assert.equal(res.headers['set-cookie'], undefined);
        assert.equal(res.headers['access-control-allow-origin'], undefined);
        resolve({ status: res.statusCode, headers: res.headers, raw });
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
    req.end(body);
  });
}

function lines(response) {
  assert.match(response.headers['content-type'], /^application\/x-ndjson/);
  assert.ok(response.raw.endsWith('\n'));
  return response.raw
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line));
}

test('only isolated artifacts are served as snapshots with restrictive headers', async (t) => {
  const { origin, root } = await preview(t);
  const home = await call(origin, '/');
  assert.equal(home.status, 200);
  assert.ok(home.raw.includes(marker));
  assert.equal(home.headers['x-frame-options'], 'DENY');
  assert.match(home.headers['content-security-policy'], /connect-src 'self'/);
  assert.match(home.headers['content-security-policy'], /frame-ancestors 'none'/);
  for (const policy of ['microphone', 'camera', 'display-capture'])
    assert.ok(home.headers['permissions-policy'].includes(policy + '=()'));
  await writeFile(join(root, 'index.html'), key);
  assert.equal((await call(origin, '/index.html')).raw, home.raw);
  assert.equal((await call(origin, '/assets/PrivateEntry-12345678.js')).raw, 'void 0');
  for (const path of [
    '/../index.html',
    '/%2e%2e/index.html',
    '/data/../index.html',
    '/index.html?foo=1',
    '/.env',
    '/sw.js',
    '/_guide/status?x',
    '//index.html',
  ])
    assert.equal((await call(origin, path)).status, 404);
});

test('rejects other builds, unexpected assets and symlinks before listening', async (t) => {
  const { root, folder } = await build(t);
  const start = () => startLivePreview({ root, ask: async () => {} });
  await writeFile(join(root, 'index.html'), '<head></head>');
  await assert.rejects(start, /isolated guide/);
  await writeFile(join(root, 'index.html'), marker);
  const extra = join(root, 'assets', 'unrelated.js');
  await writeFile(extra, 'unexpected');
  await assert.rejects(start, /Unexpected/);
  await rm(extra);
  const other = join(folder, 'outside.js');
  await writeFile(other, 'outside');
  await symlink(other, join(root, 'assets', 'index-12345678.js'));
  await assert.rejects(start, /symlink/);
  const linked = join(folder, 'linked');
  await symlink(root, linked);
  await assert.rejects(startLivePreview({ root: linked, ask: async () => {} }), /real distribution/);
});

test('status is passive, and a missing key never dispatches the provider', async (t) => {
  const ask = t.mock.fn();
  const { origin, post } = await preview(t, ask, '');
  const status = await call(origin, '/_guide/status');
  assert.equal(status.status, 200);
  assert.deepEqual(JSON.parse(status.raw), { ready: false });
  const result = await post();
  assert.equal(result.status, 503);
  assert.deepEqual(lines(result), [{ type: 'error', code: 'unavailable' }]);
  assert.equal(ask.mock.callCount(), 0);
});

test('restricts host, forwarding, origin, custom header and allowed methods', async (t) => {
  const ask = t.mock.fn();
  const { origin, post } = await preview(t, ask);
  for (const headers of [
    { Host: 'localhost:' + new URL(origin).port },
    { Origin: 'null' },
    { Origin: 'http://127.0.0.1:123' },
    { 'X-Forwarded-Host': 'example.invalid' },
    { 'CF-Connecting-IP': '127.0.0.1' },
    { 'Sec-Fetch-Site': 'same-site' },
  ]) {
    assert.equal((await call(origin, '/_guide/status', { headers })).status, 403);
    assert.equal((await post(prompt, headers)).status, 403);
  }
  assert.equal((await post(prompt, { 'X-Pair-Guide': '0' })).status, 403);
  assert.equal((await call(origin, '/_guide/ask', { method: 'POST' })).status, 403);
  assert.equal((await call(origin, '/_guide/ask')).status, 405);
  assert.equal((await call(origin, '/_guide/status', { method: 'POST' })).status, 405);
  assert.equal((await call(origin, '/_guide/ask', { method: 'OPTIONS' })).status, 405);
  assert.equal(ask.mock.callCount(), 0);
});

test('validates the exact body, byte bound and Unicode text before any provider call', async (t) => {
  const ask = t.mock.fn();
  const { post } = await preview(t, ask);
  for (const bad of [
    [],
    null,
    '{',
    Buffer.from([255]),
    ' '.repeat(8193),
    { ...prompt, birth: 'not allowed' },
    { ...prompt, locale: 'fr' },
    { ...prompt, question: null },
    { ...prompt, context: '\ud800' },
    { ...prompt, question: '  ' },
    { ...prompt, context: '星'.repeat(901) },
    { ...prompt, question: 'x'.repeat(201) },
  ]) {
    const result = await post(bad);
    assert.equal(result.status, 400);
    assert.deepEqual(lines(result), [{ type: 'error', code: 'invalid' }]);
  }
  assert.equal((await post(prompt, { 'Content-Type': 'text/plain' })).status, 400);
  assert.equal(ask.mock.callCount(), 0);
});

test('streams only the selected fields and a single terminal event, with no automatic invocation', async (t) => {
  const ask = t.mock.fn(async (input) => {
    assert.deepEqual(Object.keys(input).sort(), [
      'apiKey',
      'context',
      'emit',
      'locale',
      'question',
      'signal',
    ]);
    assert.equal(input.apiKey, key);
    assert.equal(input.question, prompt.question);
    assert.equal(input.context, prompt.context);
    input.emit({ ...text, internal: key });
    input.emit(audio);
  });
  const { origin, post } = await preview(t, ask);
  assert.deepEqual(JSON.parse((await call(origin, '/_guide/status')).raw), { ready: true });
  assert.equal(ask.mock.callCount(), 0);
  for (const locale of ['zh-Hans', 'en', 'ms', 'ta']) {
    const result = await post({ ...prompt, locale }, { 'Content-Type': 'application/json; charset=UTF-8' });
    assert.equal(result.status, 200);
    assert.deepEqual(lines(result), [text, audio, { type: 'done' }]);
  }
  assert.equal(ask.mock.callCount(), 4);
});

test('only fixed errors escape, even after partial output', async (t) => {
  const { post } = await preview(t, async ({ locale, emit }) => {
    if (locale === 'ms') return emit({ type: 'text', text: key });
    if (locale === 'ta') emit(text);
    throw Object.assign(new Error(key), { code: { en: key, ta: 'timeout', 'zh-Hans': 'invalid' }[locale] });
  });
  assert.deepEqual(lines(await post({ ...prompt, locale: 'en' })), [{ type: 'error', code: 'provider' }]);
  assert.deepEqual(lines(await post({ ...prompt, locale: 'ta' })), [
    text,
    { type: 'error', code: 'timeout' },
  ]);
  assert.deepEqual(lines(await post({ ...prompt, locale: 'ms' })), [{ type: 'error', code: 'provider' }]);
  assert.equal((await post()).status, 400);
});

test('six starts per minute across all tabs and no automatic retry', async (t) => {
  const ask = t.mock.fn(async ({ emit }) => emit(text));
  const { post } = await preview(t, ask);
  for (let n = 0; n < 6; n++) assert.equal((await post()).status, 200);
  const blocked = await post();
  assert.equal(blocked.status, 429);
  assert.deepEqual(lines(blocked), [{ type: 'error', code: 'rate' }]);
  assert.equal(ask.mock.callCount(), 6);
});

test(
  'a second request is blocked and a disconnected client aborts the first stream',
  { timeout: 4000 },
  async (t) => {
    const stopped = Promise.withResolvers();
    const { origin, post } = await preview(t, async ({ emit, signal }) => {
      signal.addEventListener('abort', () => stopped.resolve(), { once: true });
      emit(text);
      await stopped.promise;
    });
    const first = await new Promise((resolve, reject) => {
      const req = request(
        origin,
        {
          method: 'POST',
          path: '/_guide/ask',
          headers: { Origin: origin, 'X-Pair-Guide': '1', 'Content-Type': 'application/json' },
        },
        (res) => res.once('data', () => resolve(res)),
      );
      req.on('error', reject);
      req.end(JSON.stringify(prompt));
    });
    const blocked = await post();
    assert.equal(blocked.status, 429);
    assert.deepEqual(lines(blocked), [{ type: 'error', code: 'busy' }]);
    first.destroy();
    await stopped.promise;
  },
);

test('a response larger than the client budget is stopped with one error line', async (t) => {
  let stopped = false;
  const { post } = await preview(t, async ({ emit, signal }) => {
    emit({ type: 'text', text: 'a'.repeat(2304 * 1024) });
    stopped = signal.aborted;
    emit(text);
  });
  const response = await post();
  assert.deepEqual(lines(response), [{ type: 'error', code: 'limit' }]);
  assert.ok(stopped);
});

test(
  'closing the loopback service cancels an in-flight request before any audio arrives',
  { timeout: 4000 },
  async (t) => {
    const started = Promise.withResolvers();
    const stopped = Promise.withResolvers();
    const { post, close } = await preview(t, async ({ signal }) => {
      signal.addEventListener('abort', () => stopped.resolve(), { once: true });
      started.resolve();
      await stopped.promise;
    });
    const response = post().catch((error) => error.code);
    await started.promise;
    await close();
    await stopped.promise;
    await response;
  },
);
