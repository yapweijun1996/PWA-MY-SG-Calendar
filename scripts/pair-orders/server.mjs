import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { OrderError } from './ledger.mjs';
import { workbook } from './workbook.mjs';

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
export function readBuild(root) {
  // Take a single in-memory snapshot. Nothing else in target or the repository can be served.
  const files = new Map();
  function walk(dir) {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      const name = dir + entry.name;
      if (entry.isDirectory() && ['assets', 'data', 'wasm', 'icons'].includes(name)) walk(name + '/');
      else if (
        entry.isFile() &&
        mime[extname(name)] &&
        !name.includes('.local.') &&
        (dir ||
          ['index.html', 'sw.js', 'manifest.webmanifest', 'LICENSE.txt', 'THIRD-PARTY-NOTICES.txt'].includes(
            name,
          ))
      ) {
        files.set('/' + name, readFileSync(join(root, name)));
      } else throw Error('Unexpected file in rehearsal build');
    }
  }
  walk('');
  if (!files.get('/index.html')?.includes('<meta name="pair-build"') || !files.has('/sw.js'))
    throw Error('Requires the isolated order build');
  return files;
}

function fields(body, ...allowed) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).length !== allowed.length + 1 ||
    !['code', ...allowed].every((k) => Object.hasOwn(body, k))
  )
    throw new OrderError('invalid');
}
function request(db, path, body) {
  switch (path) {
    case 'start':
      fields(body, 'sku', 'currency', 'amount', 'terms', 'agree');
      return db.create(body);
    case 'status':
      fields(body);
      return db.status(body.code);
    case 'simulate': {
      fields(body, 'outcome');
      const { code, outcome } = body;
      if (outcome === 'lost') {
        db.simulate(code, 'paid', true);
        throw new OrderError('uncertain');
      }
      if (!['paid', 'cancelled', 'declined'].includes(outcome)) throw new OrderError('invalid');
      return db.simulate(code, outcome);
    }
    case 'refund':
      fields(body, 'confirm');
      if (body.confirm !== true) throw new OrderError('invalid');
      return db.simulate(body.code, 'refunded');
    case 'issue':
      fields(body, 'kind');
      return db.issue(body.code, body.kind);
    case 'claim': {
      fields(body, 'locale');
      if (!['zh-Hans', 'en', 'ms', 'ta'].includes(body.locale)) throw new OrderError('invalid');
      return { receipt: db.claim(body.code), weeks: workbook(body.locale) };
    }
    case 'received':
      fields(body);
      return db.claim(body.code, true);
    default:
      throw new OrderError('invalid');
  }
}
const response = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
};
export async function serve({ db, build, port = 0 }) {
  db.admin.prune();
  const server = createServer({ requestTimeout: 10000, headersTimeout: 5000 }, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
    const host = '127.0.0.1:' + req.socket.localPort;
    if (
      req.headers.host !== host ||
      req.headers.forwarded ||
      req.headers['x-forwarded-for'] ||
      req.headers['x-forwarded-host'] ||
      req.headers['cf-connecting-ip']
    )
      return response(res, 403, { error: 'forbidden' });
    if (req.url.startsWith('/order-lab/')) {
      if (
        req.headers.origin !== 'http://' + host ||
        req.method !== 'POST' ||
        req.headers['content-type'] !== 'application/json'
      )
        return response(res, 403, { error: 'forbidden' });
      try {
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 512) return response(res, 413, { error: 'invalid' });
          chunks.push(chunk);
        }
        let body;
        try {
          body = JSON.parse(Buffer.concat(chunks).toString());
        } catch {
          throw new OrderError('invalid');
        }
        return response(res, 200, request(db, req.url.slice('/order-lab/'.length), body));
      } catch (e) {
        if (e instanceof OrderError)
          return response(res, e.message === 'uncertain' ? 503 : 400, { error: e.message });
        return response(res, 500, { error: 'unavailable' });
      }
    }
    if (!['GET', 'HEAD'].includes(req.method)) return response(res, 405, { error: 'method' });
    const file = req.url.split('?')[0] || '/';
    const name = file === '/' ? '/index.html' : file;
    const data = build.get(name);
    if (!data) return response(res, 404, { error: 'missing' });
    res.setHeader('Content-Type', mime[extname(name)]);
    res.setHeader('Cache-Control', 'no-cache');
    res.end(data);
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  let current = build;
  // Bound only to this process. A switch cannot be triggered by an HTTP request.
  const prune = setInterval(() => db.admin.prune(), 3600000);
  prune.unref();
  return {
    origin: 'http://127.0.0.1:' + server.address().port,
    switchBuild(next) {
      const old = current;
      build = next;
      current = next;
      return old;
    },
    close() {
      clearInterval(prune);
      return new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      });
    },
  };
}
