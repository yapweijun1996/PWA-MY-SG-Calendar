import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readdir, readFile, realpath } from 'node:fs/promises';
import { isAbsolute, join, relative, sep } from 'node:path';

// The service worker is the trust root and cannot be part of its own manifest.
const wasm = {
  'calendar_wasm.wasm': '../app/public/wasm/calendar_wasm.wasm',
  'personal.wasm': '../target/personal-assets/wasm/personal.wasm',
  'private.wasm': '../target/private-assets/wasm/private.wasm',
};
const required = ['index.html', ...Object.keys(wasm).map((name) => 'wasm/' + name)];
const sri = (bytes) => 'sha384-' + createHash('sha384').update(bytes).digest('base64');

export function wasmIntegrity() {
  return Object.fromEntries(
    Object.entries(wasm).map(([name, file]) => [name, sri(readFileSync(new URL(file, import.meta.url)))]),
  );
}

/**
 * @param {string} outputDirectory
 * @param {'mobile' | 'rehearsal'} variant
 * @returns {import('workbox-build').ManifestTransform}
 */
export function chartIntegrity(outputDirectory, variant) {
  if (!isAbsolute(outputDirectory)) throw new Error('Expected an absolute chart output directory');
  return async (entries) => {
    const root = await realpath(outputDirectory);
    const assets = (await readdir(root, { recursive: true }))
      .map((file) => file.split(sep).join('/'))
      .filter((file) => file !== 'sw.js' && !file.startsWith('data/') && /\.(js|css|wasm)$/.test(file));
    const urls = new Set(entries.map((entry) => entry.url));
    if (!assets.some((file) => file.endsWith('.js')) || !assets.some((file) => file.endsWith('.css')))
      throw new Error('Missing chart JavaScript or CSS output');
    const protectedFiles = new Set([...required, ...assets]);
    for (const name of protectedFiles)
      if (!urls.has(name)) throw new Error('Missing ' + variant + ' precache entry ' + name);
    if (urls.size !== entries.length) throw new Error('Duplicate chart precache entry');
    const manifest = [];
    for (const entry of entries) {
      const { url } = entry;
      if (url === 'sw.js' || url.startsWith('data/') || url.includes('..') || url.startsWith('/'))
        throw new Error('Unexpected ' + variant + ' asset ' + url);
      if (variant !== 'mobile' && !protectedFiles.has(url)) {
        if (/\.(js|css|wasm)$/.test(url)) throw new Error('Unexpected ' + variant + ' asset ' + url);
        manifest.push(entry);
        continue;
      }
      const file = await realpath(join(root, url));
      if (relative(root, file).split(sep).join('/') !== url) throw new Error('Unexpected chart output path');
      const bytes = await readFile(file);
      if (!bytes.length) throw new Error('Empty ' + variant + ' asset ' + url);
      manifest.push({ ...entry, integrity: sri(bytes) });
    }
    return { manifest };
  };
}
