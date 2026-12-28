import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { injectManifest } from 'workbox-build';
import { verifyPrecache } from '../../app/src/pwa/precacheIntegrity.ts';
import { rehearsalIntegrity, rehearsalOutput } from './integrity.mjs';

test('a build can only clear its own preview or a fresh, empty release directory', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'pair-output-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  assert.equal(rehearsalOutput(root, 'order-preview'), join(root, 'order-preview'));
  for (const name of ['order-state', 'mobile-preview', '../order-preview', 'order-release-XyZ789'])
    assert.throws(() => rehearsalOutput(root, name));
  const draft = await mkdtemp(join(root, 'order-release-'));
  const name = draft.slice(root.length + 1);
  assert.equal(rehearsalOutput(root, name), draft);
  await writeFile(join(draft, 'test.sqlite'), 'sentinel');
  await symlink(draft, join(root, 'order-preview'), 'dir');
  assert.throws(() => rehearsalOutput(root, 'order-preview'));
  assert.throws(() => rehearsalOutput(root, name));
  assert.equal(await readFile(join(draft, 'test.sqlite'), 'utf8'), 'sentinel');
});

const tag = '<meta name="pair-build" content="preview-b">';
const files = {
  'index.html': '<!doctype html><html><head>' + tag + '</head></html>',
  'assets/app.js': 'export const build = "preview-b";',
  'assets/lazy.js': 'export default 7;',
  'assets/app.css': 'body{color:teal}',
  'wasm/calendar_wasm.wasm': new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]),
  'wasm/personal.wasm': new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]),
  'wasm/private.wasm': new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]),
  'notice.txt': 'Notice',
};
const protectedURLs = Object.keys(files).filter((url) => url !== 'notice.txt');
const records = Object.keys(files).map((url) => ({ url, revision: 'rev-' + url, size: files[url].length }));
const read = async (url) => new Response(files[url]);

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'pair-integrity-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'assets'));
  await mkdir(join(root, 'wasm'));
  for (const [name, bytes] of Object.entries(files)) await writeFile(join(root, name), bytes);
  return root;
}

test('Workbox injects the file digests into a synthetic candidate and all cached shell assets verify', async (t) => {
  const root = await fixture(t);
  const worker = join(root, 'sw.js');
  await writeFile(worker, 'self.entries=self.__WB_MANIFEST;');
  const result = await injectManifest({
    swSrc: worker,
    swDest: worker,
    globDirectory: root,
    globPatterns: ['**/*.{html,js,css,txt,wasm}'],
    manifestTransforms: [rehearsalIntegrity(root)],
  });
  assert.deepEqual(result.warnings, []);
  const entries = JSON.parse((await readFile(worker, 'utf8')).slice('self.entries='.length, -1));
  assert.equal(entries.length, records.length);
  assert.equal(entries.find((e) => e.url === 'notice.txt').integrity, undefined);
  const checked = [];
  await verifyPrecache(entries, 'preview-b', (url) => {
    checked.push(url);
    return read(url);
  });
  assert.deepEqual(checked.sort(), protectedURLs.slice().sort());
});

test('rejects missing, blank or untracked build output before injection', async (t) => {
  const root = await fixture(t);
  const transform = rehearsalIntegrity(root);
  assert.throws(() => rehearsalIntegrity('./output'), /absolute/);
  for (const url of protectedURLs)
    await assert.rejects(
      transform(records.filter((entry) => entry.url !== url)),
      /Missing rehearsal precache entry/,
    );
  await assert.rejects(transform([...records, { url: '../other.js' }]), /Unexpected rehearsal asset/);
  await writeFile(join(root, 'assets/lazy.js'), '');
  await assert.rejects(transform(records), /Empty rehearsal asset/);
});

test('a missing, stale or duplicate identity cannot pass even with a matching page digest', async () => {
  for (const html of [
    '<html></html>',
    tag + tag,
    tag.replace('preview-b', 'preview-a'),
    tag.replace('content=', 'bogus='),
  ]) {
    const integrity = 'sha384-' + createHash('sha384').update(html).digest('base64');
    await assert.rejects(
      verifyPrecache([{ url: 'index.html', integrity }], 'preview-b', async () => new Response(html)),
      /identity mismatch/,
    );
  }
  await assert.rejects(verifyPrecache([], 'preview-b', read), /Missing rehearsal index/);
});

test('pre-existing bytes must pass the same check as freshly fetched bytes for every protected URL', async (t) => {
  const root = await fixture(t);
  const { manifest } = await rehearsalIntegrity(root)(records);
  for (const url of protectedURLs) {
    for (const failure of [
      undefined,
      new Response(files[url], { status: 404 }),
      new Response('wrong version'),
      new Response(''),
    ])
      await assert.rejects(
        verifyPrecache(manifest, 'preview-b', async (key) => (key === url ? failure : read(key))),
        (error) => error.message.endsWith(url),
      );
    const noDigest = manifest.map((entry) => (entry.url === url ? { ...entry, integrity: '' } : entry));
    await assert.rejects(verifyPrecache(noDigest, 'preview-b', read), /Missing rehearsal integrity/);
  }
  await assert.rejects(
    verifyPrecache(manifest, 'preview-b', async () => {
      throw new Error('unreadable cache');
    }),
    /unreadable cache/,
  );
});
