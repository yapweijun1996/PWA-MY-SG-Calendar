import { isUtf8 } from 'node:buffer';
import { constants } from 'node:fs';
import { lstat, open, realpath } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectFiles } from '../chart-distribution.mjs';
import { askGemini, isLiveKey } from './gemini.mjs';

const marker = '<meta name="pair-live" content="local">';
const fixed = new Set([
  'index.html',
  'manifest.webmanifest',
  'LICENSE.txt',
  'THIRD-PARTY-NOTICES.txt',
  'data/chinese-2026-2036.json',
  'data/holidays-2026-2027.json',
  'data/manifest.json',
  'icons/calendar.svg',
  'icons/calendar-192.png',
  'icons/calendar-512.png',
  'icons/calendar-maskable-512.png',
  'wasm/calendar_wasm.wasm',
  'wasm/private.wasm',
  'wasm/personal.wasm',
]);
const asset =
  /^assets\/(?:(?:index|PrivateEntry)-[\w-]{8}\.(?:js|css)|(?:day-advice|(?:calendar|personal|private)\.worker)-[\w-]{8}\.js|(?:cranes|guide-portrait|moonrise|pine)-[\w-]{8}\.webp)$/;
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

// Serve an immutable snapshot. No URL is ever decoded into a filesystem path.
async function snapshot(root) {
  const files = new Map();
  const directory = await realpath(root);
  for (const name of await collectFiles(root)) {
    if (name === 'sw.js') continue; // The optional online build never registers a worker.
    if (!fixed.has(name) && !asset.test(name)) throw Error('Unexpected guide asset');
    const path = join(directory, name);
    if ((await realpath(path)) !== path) throw Error('Linked guide asset');
    const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
    try {
      const stat = await handle.stat();
      if (!stat.isFile() || stat.nlink !== 1) throw Error('Unexpected guide asset');
      files.set('/' + name, await handle.readFile());
    } finally {
      await handle.close();
    }
  }
  if (!files.get('/index.html')?.includes(marker)) throw Error('Requires the isolated guide build');
  return files;
}

const headers = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Robots-Tag': 'noindex, nofollow',
  'Permissions-Policy': 'geolocation=(), camera=(), microphone=(), display-capture=()',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; worker-src 'self'; frame-ancestors 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'",
};

function local(req) {
  const host = '127.0.0.1:' + req.socket.localPort;
  const h = req.headers;
  return (
    req.socket.remoteAddress === '127.0.0.1' &&
    req.headersDistinct.host?.length === 1 &&
    h.host === host &&
    (!h.origin || h.origin === 'http://' + host) &&
    (!h['sec-fetch-site'] || ['none', 'same-origin'].includes(h['sec-fetch-site'])) &&
    !Object.keys(h).some((k) => /^(?:forwarded|x-forwarded-|x-real-ip|cf-|service-worker)/.test(k))
  );
}

function text(value, length) {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.isWellFormed() &&
    [...value].length <= length
  );
}

async function parse(req) {
  if (
    !/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type'] ?? '') ||
    req.headersDistinct['content-type']?.length !== 1 ||
    req.headers['content-encoding'] ||
    Number(req.headers['content-length']) > 8192
  )
    return;
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > 8192) return;
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks);
  if (!isUtf8(raw)) return;
  const body = JSON.parse(raw.toString());
  if (
    !body ||
    typeof body !== 'object' ||
    Object.keys(body).length !== 3 ||
    !['locale', 'context', 'question'].every((key) => Object.hasOwn(body, key))
  )
    return;
  const { locale, context, question } = body;
  if (!['zh-Hans', 'en', 'ms', 'ta'].includes(locale) || !text(question, 200) || !text(context, 900)) return;
  return { locale, context, question };
}

function end(res, code, status = 200) {
  if (res.destroyed || res.writableEnded) return;
  if (!res.headersSent) res.statusCode = status;
  res.end(JSON.stringify(code ? { type: 'error', code } : { type: 'done' }) + '\n');
}

export async function startLivePreview({ root, port = 0, apiKey, ask = askGemini }) {
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw Error('Invalid port');
  const files = await snapshot(root);
  const ready = isLiveKey(apiKey);
  const calls = [];
  let active;

  async function stream(req, res) {
    if (req.headers.origin !== 'http://' + req.headers.host || req.headers['x-pair-guide'] !== '1')
      return end(res, 'forbidden', 403);
    const input = await parse(req).catch(() => null);
    if (res.destroyed) return;
    if (!input) return end(res, 'invalid', 400);
    if (!ready) return end(res, 'unavailable', 503);
    if (active) return end(res, 'busy', 429);
    const time = performance.now();
    while (calls.length && calls[0] <= time - 60000) calls.shift();
    if (calls.length >= 6) return end(res, 'rate', 429);
    calls.push(time);
    const controller = new AbortController();
    active = controller;
    const abort = () => controller.abort();
    res.once('close', abort);
    let lines = 0;
    let bytes = 0;
    const emit = (event) => {
      if (controller.signal.aborted || res.destroyed || res.writableEnded) return;
      const key = event?.type === 'audio' ? 'data' : event?.type === 'text' ? 'text' : null;
      const value = key && event[key];
      if (!key || typeof value !== 'string' || value.includes(apiKey)) throw Error('Invalid event');
      const line = JSON.stringify({ type: event.type, [key]: value }) + '\n';
      bytes += Buffer.byteLength(line);
      // Keep space for the terminal line under the browser's wire budget.
      if (++lines >= 4096 || bytes > 2304 * 1024 - 64) {
        end(res, 'limit');
        abort();
        return;
      }
      res.write(line);
    };
    try {
      await ask({ ...input, apiKey, signal: controller.signal, emit });
      end(res);
    } catch (error) {
      const code = ['invalid', 'timeout', 'limit'].includes(error?.code) ? error.code : 'provider';
      end(res, code, code === 'invalid' ? 400 : 200);
    } finally {
      active = undefined;
      res.off('close', abort);
    }
  }

  const server = createServer({ requestTimeout: 10000, headersTimeout: 5000 }, (req, res) => {
    for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    if (!local(req)) return end(res, 'forbidden', 403);
    if (req.url === '/_guide/ask') {
      if (req.method !== 'POST') return end(res, 'method', 405);
      void stream(req, res).catch(() => end(res, 'provider', 500));
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return end(res, 'method', 405);
    if (req.url === '/_guide/status') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify({ ready }));
    }
    const name = req.url === '/' ? '/index.html' : req.url;
    const data = files.get(name);
    if (!data) return end(res, 'missing', 404);
    res.setHeader('Content-Type', mime[extname(name)]);
    res.end(data);
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return {
    origin: 'http://127.0.0.1:' + server.address().port,
    async close() {
      active?.abort();
      await new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      });
    },
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const target = fileURLToPath(new URL('../../target/', import.meta.url));
    if (!(await lstat(target)).isDirectory()) throw Error('Invalid target');
    const preview = await startLivePreview({
      root: join(target, 'guide-preview'),
      port: Number(process.env.PAIR_LIVE_PORT ?? 4177),
      apiKey: process.env.GEMINI_API_KEY,
    });
    console.log('Local guide ' + preview.origin + '/#pair');
    process.once('SIGINT', preview.close);
    process.once('SIGTERM', preview.close);
  } catch {
    console.error('Unable to open local guide. Check the isolated build and local port.');
    process.exitCode = 1;
  }
}
