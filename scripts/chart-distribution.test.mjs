import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, writeFile, readFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { browserNotices } from './chart-distribution-notices.mjs';
import {
  checkLayout,
  checkNotices,
  checkPrecache,
  checkText,
  collectFiles,
  inventory,
} from './chart-distribution.mjs';

const names = [
  'LICENSE.txt',
  'THIRD-PARTY-NOTICES.txt',
  'index.html',
  'sw.js',
  'manifest.webmanifest',
  'icons/calendar.svg',
  'icons/calendar-192.png',
  'icons/calendar-512.png',
  'icons/calendar-maskable-512.png',
  'data/manifest.json',
  'data/holidays-2026-2027.json',
  'data/chinese-2026-2036.json',
  'wasm/calendar_wasm.wasm',
  'wasm/personal.wasm',
  'wasm/private.wasm',
  ...[
    'index.js',
    'index.css',
    'PrivateEntry.js',
    'PrivateEntry.css',
    'calendar.worker.js',
    'private.worker.js',
    'personal.worker.js',
    'day-advice.js',
    'pine.webp',
    'cranes.webp',
    'guide-portrait.webp',
    'moonrise.webp',
  ].map((name) => 'assets/' + name.replace(/\.(\w+)$/, '-a-e4_6Yr.$1')),
];

test('the mobile distribution contains exactly the reviewed roles', () => {
  assert.equal(checkLayout(names).size, 27);
  for (const missing of names)
    assert.throws(() => checkLayout(names.filter((x) => x !== missing)), /Missing distribution asset/);
  for (const extra of [
    'assets/index-A12BcDe_.js',
    'assets/unknown-a1b2c3d4.js',
    'assets/index.js.map',
    'assets/app.MAP.gz',
    'tests/fixtures/table.csv',
    'font.woff2',
    'data/records.json',
    '.env',
    'licenses/terms.pdf',
    'index.js',
  ]) {
    assert.throws(() => checkLayout([...names, extra]), /Duplicate|Unexpected|Source map/);
  }
});

test('directories, links and empty assets fail without reading arbitrary files', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'chart-distribution-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(join(dir, 'assets'));
  await symlink(join(dir, 'nonexistent'), join(dir, 'assets/index-a-e4_6Yr.js'));
  await assert.rejects(collectFiles(dir), /symlink/);
  await rm(join(dir, 'assets'), { recursive: true });
  await mkdir(join(dir, 'fixtures'));
  await assert.rejects(collectFiles(dir), /Unexpected directory/);
  await rm(join(dir, 'fixtures'), { recursive: true });
  for (const folder of ['assets', 'icons', 'data', 'wasm']) await mkdir(join(dir, folder));
  await Promise.all(names.map((name) => writeFile(join(dir, name), '')));
  await assert.rejects(inventory(dir), /Empty asset/);
});

test('inline and linked source maps, font sources and unknown CSS assets fail', () => {
  for (const text of [
    '//# sourceMappingURL=hidden.map',
    '/*# sourceMappingURL=data:application/json;base64,e30= */',
    '@font-face{src:url(x)}',
    '@import "a.css"',
    'url(https://example.invalid/new.webp)',
    'url(./missing.webp)',
    'tests/fixtures/table.csv',
    'data:font/woff2;base64,AA',
    '/order-lab/claim',
    'together-4-v1',
    'rehearsal-1',
    '<meta name="pair-build" content="test">',
    'const marker = "pair-build"',
    'node:sqlite',
  ]) {
    assert.throws(() => checkText('styles.css', text, names));
  }
  checkText('styles.css', 'background:url("./pine-a-e4_6Yr.webp")', names);
});

test('lock-matched notices include credits and full licenses and reject individual omissions', async () => {
  const notices = await browserNotices();
  const license = await readFile(new URL('../LICENSE', import.meta.url));
  await checkNotices(license, Buffer.from(notices));
  await assert.rejects(checkNotices(Buffer.from('MIT'), Buffer.from(notices)), /project license/);
  for (const part of [
    'intellectual property rights',
    'https://data.gov.sg/open-data-licence',
    'The Rust Project Contributors',
    '=== fflate ',
    '=== react-dom ',
    '=== scheduler ',
    '=== workbox-core ',
    '=== vite ',
    '=== rolldown ',
    'Permission is hereby granted',
  ]) {
    assert(notices.includes(part));
    await assert.rejects(
      checkNotices(license, Buffer.from(notices.replace(part, ''))),
      /third-party notices/,
    );
  }
});

test('offline notice registration must include current notice bytes and exclude fixture URLs', () => {
  const files = new Map([
    ['LICENSE.txt', 'test license'],
    ['THIRD-PARTY-NOTICES.txt', 'test notices'],
    ['sw.js', ''],
    ['data/manifest.json', ''],
  ]);
  const records = [...files.keys()].slice(0, 2).map((url) => ({
    revision: createHash('md5').update(files.get(url)).digest('hex'),
    url,
    integrity: 'sha384-' + createHash('sha384').update(files.get(url)).digest('base64'),
  }));
  const cache = (items) => checkPrecache('precache(' + JSON.stringify(items) + ')', files);
  cache(records);
  assert.throws(() => cache([...records, records[1]]), /Duplicate/);
  assert.throws(() => cache([{ ...records[0], integrity: '' }, records[1]]), /Unverified/);
  assert.throws(() => cache(records.slice(0, 1)), /Missing precache/);
  assert.throws(
    () => cache([...records, { revision: null, url: 'data/manifest.json' }]),
    /Unexpected precache/,
  );
  assert.throws(
    () => cache([...records, { revision: null, url: 'fixtures/holidays.csv' }]),
    /Unexpected precache/,
  );
  files.set('THIRD-PARTY-NOTICES.txt', 'changed');
  assert.throws(() => cache(records), /Stale notice/);
});
