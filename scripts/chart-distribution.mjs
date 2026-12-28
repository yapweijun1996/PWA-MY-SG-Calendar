import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { browserNotices } from './chart-distribution-notices.mjs';

const repo = fileURLToPath(new URL('../', import.meta.url));
const digest = (bytes, algorithm = 'sha256') => createHash(algorithm).update(bytes).digest('hex');
const wasm = {
  'wasm/calendar_wasm.wasm': 'app/public',
  'wasm/private.wasm': 'target/private-assets',
  'wasm/personal.wasm': 'target/personal-assets',
};
const icons = [
  'icons/calendar.svg',
  'icons/calendar-192.png',
  'icons/calendar-512.png',
  'icons/calendar-maskable-512.png',
];
const packs = ['data/chinese-2026-2036.json', 'data/holidays-2026-2027.json'];
// Revisit the source register whenever illustrations, data or the almanac compilation change.
const pinned = {
  'pine.webp': '17bc415b8ab8050272f129a1125013481e7cd023d055e02e5a8eb5030e21c43e',
  'guide-portrait.webp': 'cd8da5d8833738a15edcf7e1fc73c548aa4fc58b4731cf92d1e2b211fdbf1fa0',
  'cranes.webp': '9647078630af5d4e3268ab9fc92e0065ecfa5a07d65601ce54856a150a2a8ee1',
  'moonrise.webp': '789a4c4acf68fbcd82e6436c39bcaaf89330f7d402057a6765fb56d4461f8584',
  'day-advice.js': 'c430c9ec75edc8b11862d9de266c946151b7c351fd1a897afcf386c460378015',
  'data/manifest.json': '0f22df101505a9a51e8058682e9432aa635616c559d0fdeb6499be8ebcaf736f',
};
const fixed = [
  'LICENSE.txt',
  'THIRD-PARTY-NOTICES.txt',
  'sw.js',
  'index.html',
  'manifest.webmanifest',
  ...icons,
  ...packs,
  'data/manifest.json',
  ...Object.keys(wasm),
];
const assets = [
  'index.js',
  'index.css',
  'PrivateEntry.js',
  'PrivateEntry.css',
  'day-advice.js',
  'calendar.worker.js',
  'personal.worker.js',
  'private.worker.js',
  'pine.webp',
  'moonrise.webp',
  'cranes.webp',
  'guide-portrait.webp',
];

export async function collectFiles(dir) {
  const names = [];
  assert((await lstat(dir)).isDirectory(), 'Expected a real distribution directory');
  for (const item of await readdir(dir, { withFileTypes: true })) {
    if (item.isDirectory() && ['assets', 'icons', 'data', 'wasm'].includes(item.name)) {
      for (const child of await readdir(join(dir, item.name), { withFileTypes: true })) {
        assert(child.isFile(), 'Unexpected directory, symlink or device in ' + item.name);
        names.push(item.name + '/' + child.name);
      }
    } else {
      assert(item.isFile(), 'Unexpected directory, symlink or device in distribution');
      names.push(item.name);
    }
  }
  return names.sort();
}

export function checkLayout(names) {
  const byRole = new Map();
  for (const name of names) {
    assert(!/\.map(?:\.|$)/i.test(name), 'Source map in distribution');
    const role = name.replace(/^assets\/([\w.-]+)-[\w-]{8}(\.(?:webp|js|css))$/, '$1$2');
    assert(name === role ? fixed.includes(name) : assets.includes(role), 'Unexpected distribution file');
    assert(!byRole.has(role), 'Duplicate asset role ' + role);
    byRole.set(role, name);
  }
  for (const name of [...fixed, ...assets]) assert(byRole.has(name), 'Missing distribution asset ' + name);
  return byRole;
}

export function checkText(name, text, names) {
  assert(
    !/\/order-lab\/|together-4-v1|rehearsal-1|pair-build|node:sqlite|CREATE TABLE IF NOT EXISTS orders/.test(
      text,
    ),
    'Order rehearsal content in free distribution ' + name,
  );
  assert(
    !/sourceMappingURL|sourceURL\s*=|@font-face|data:(?:font|application\/(?:x-font|font))|tests\/fixtures\//i.test(
      text,
    ),
    'Source, fixture or embedded font in ' + name,
  );
  if (name.endsWith('.css')) {
    assert(!/@import\b/i.test(text), 'Unreviewed CSS import');
    for (const [, url] of text.matchAll(/url\(([^)]*)\)/gi)) {
      const value = url.trim().replace(/^["']|["']$/g, '');
      assert(
        value.startsWith('./') && value.endsWith('.webp') && names.includes('assets/' + value.slice(2)),
        'Unreviewed CSS asset',
      );
    }
  }
}

export async function checkNotices(license, notices) {
  assert(license.equals(await readFile(join(repo, 'LICENSE'))), 'Missing or altered project license');
  const expected = await browserNotices();
  assert(
    notices.toString() === expected,
    'Missing, stale or altered third-party notices. Regenerate and rebuild.',
  );
  assert(
    notices.equals(await readFile(join(repo, 'app/public/THIRD-PARTY-NOTICES.txt'))),
    'Stale source notices',
  );
}

export function checkPrecache(text, files) {
  // Inspect the Workbox manifest as JSON without executing a bundle under review.
  const entries = text.match(/\[\{"(?:integrity|revision|url)":.*?\}\]/g);
  assert(entries?.length === 1, 'Expected one Workbox precache manifest');
  const cache = JSON.parse(entries[0]);
  const wanted = [...files.keys()].filter((name) => name !== 'sw.js' && !name.startsWith('data/'));
  assert.equal(new Set(cache.map((entry) => entry.url)).size, cache.length, 'Duplicate precache entry');
  for (const { url, revision, integrity } of cache) {
    assert(wanted.includes(url), 'Unexpected precache URL');
    // Workbox revisions for unhashed notices use MD5 as cache keys only.
    if (url.endsWith('.txt')) assert(revision === digest(files.get(url), 'md5'), 'Stale notice in precache');
    const expected = 'sha384-' + createHash('sha384').update(files.get(url)).digest('base64');
    assert.equal(integrity, expected, 'Unverified precache bytes for ' + url);
  }
  for (const name of wanted)
    assert(
      cache.some((x) => x.url === name),
      'Missing precache entry ' + name,
    );
}

export async function inventory(dir) {
  const names = await collectFiles(dir);
  const roles = checkLayout(names);
  const files = new Map();
  const entries = [];
  for (const name of names) {
    const bytes = await readFile(join(dir, name));
    assert(bytes.length > 0, 'Empty asset ' + name);
    files.set(name, bytes);
    entries.push({ file: name, bytes: bytes.length, sha256: digest(bytes) });
    if (/\.(?:js|css|html|svg|wasm|webmanifest)$/.test(name)) checkText(name, bytes.toString(), names);
  }
  await checkNotices(files.get('LICENSE.txt'), files.get('THIRD-PARTY-NOTICES.txt'));
  for (const [role, hash] of Object.entries(pinned)) {
    assert(digest(files.get(roles.get(role))) === hash, 'Unreviewed asset revision ' + role);
  }
  for (const name of [...icons, ...packs, 'data/manifest.json', ...Object.keys(wasm)]) {
    const source = join(repo, wasm[name] ?? 'app/public', name);
    assert(files.get(name).equals(await readFile(source)), 'Distribution differs from local input ' + name);
  }
  const manifest = JSON.parse(files.get('data/manifest.json'));
  assert.deepEqual(manifest.packs.map((item) => 'data/' + item.file).sort(), packs);
  for (const item of manifest.packs) {
    const data = files.get('data/' + item.file);
    assert(digest(data) === item.sha256, 'Calendar pack digest mismatch');
    const pack = JSON.parse(data);
    assert(pack.version === item.version && pack.kind === item.kind, 'Calendar pack identity mismatch');
  }
  const app = JSON.parse(files.get('manifest.webmanifest'));
  assert(
    app.start_url === './#home' && app.scope === './' && app.short_name === '个人命盘',
    'Expected mobile chart manifest',
  );
  assert.deepEqual(app.icons.map((icon) => icon.src).sort(), icons.slice(1));
  const html = files.get('index.html').toString();
  const ids = [...html.matchAll(/<meta name="chart-build" content="([a-zA-Z0-9_.:-]{1,100})">/g)];
  const identity = ids[0]?.[1];
  assert(ids.length === 1 && files.get('sw.js').includes(identity), 'Missing or conflicting chart build');
  const bytes = entries.reduce((n, entry) => n + entry.bytes, 0);
  assert(bytes <= 4 * 1024 * 1024, 'Mobile distribution exceeds 4 MiB');
  for (const role of ['index.js', 'index.css'])
    assert(html.includes('./' + roles.get(role)), 'Missing entrypoint ' + role);
  checkPrecache(files.get('sw.js').toString(), files);
  return {
    scope: 'mobile-preview',
    build: identity,
    bytes,
    technicalInventory: 'pass',
    commercialClearance: 'unconfirmed',
    count: entries.length,
    entries,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  assert(process.argv.length <= 3, 'Usage: node scripts/chart-distribution.mjs [directory]');
  console.log(
    JSON.stringify(await inventory(process.argv[2] ?? join(repo, 'target/mobile-preview')), null, 2),
  );
}
