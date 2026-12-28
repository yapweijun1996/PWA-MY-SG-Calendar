import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (name) => readFile(new URL(name, root), 'utf8');

export async function browserNotices() {
  const { packages } = JSON.parse(await read('package-lock.json'));
  const direct = Object.keys(packages).filter((key) => key && !packages[key].dev);
  const runtime = ['fflate', 'react', 'react-dom', 'scheduler'];
  assert.deepEqual(
    direct.sort(),
    runtime.map((name) => 'node_modules/' + name),
    'Review changed production dependencies',
  );
  // Some build dependencies emit browser code. Include their runtime helpers.
  const helpers = ['vite', 'rolldown'];
  const workbox = Object.keys(packages)
    .filter((key) => /^node_modules\/workbox-[\w-]+$/.test(key))
    .sort()
    .map((key) => key.slice(13));
  for (const name of ['workbox-core', 'workbox-precaching', 'workbox-routing', 'workbox-strategies'])
    assert(workbox.includes(name), 'Missing Workbox notice: ' + name);

  const sg = JSON.parse(await read('data/raw/sg-holidays/provenance.json'));
  const hko = JSON.parse(await read('data/raw/hko/sources.json'));
  assert.equal(sg.license, 'https://data.gov.sg/open-data-licence');
  assert(
    sg.attribution &&
      sg.url &&
      hko.length === 3 &&
      hko.every((x) => x.terms === 'https://data.gov.hk/en/terms-and-conditions' && x.url),
  );
  const mit = await read('LICENSE');
  assert(mit.startsWith('MIT License') && mit.includes('Permission is hereby granted'));
  const sections = [
    'Third-party notices for the calendar browser bundles\nGenerated from locked packages and the source register. Do not edit.',
    '=== Calendar data (separate terms) ===',
    'Gregorian and lunar calendar mappings for 2026–2028 and derived observances.\n' +
      'Source: Hong Kong Observatory, Government of the Hong Kong Special Administrative Region, via DATA.GOV.HK.\n' +
      'The Government and the Hong Kong Observatory retain intellectual property rights in these data and copies.\n' +
      hko.map((x) => x.url).join('\n') +
      '\n' +
      hko[0].terms,
    [sg.attribution, sg.url, sg.license].join('\n'),
    'Selected observance dates use calculations based on NASA JPL DE440s.\nhttps://ssd.jpl.nasa.gov/planets/eph_export.html',
    'Sources do not endorse this app. The software license does not replace the data terms.\nThe calendar packs identify additional factual references and links.',
    '=== Rust standard library (MIT option) ===\n\nCopyright (c) The Rust Project Contributors\n\n' +
      mit.slice(mit.indexOf('Permission is hereby granted')).trim(),
  ];
  for (const name of [...runtime, ...helpers, ...workbox]) {
    const dir = 'node_modules/' + name;
    const manifest = JSON.parse(await read(dir + '/package.json'));
    const { version, license } = packages[dir];
    assert.equal(manifest.name, name);
    assert.equal(manifest.version, version, 'Installed package differs from lock: ' + name);
    assert.equal(manifest.license, license);
    assert.equal(license, 'MIT', 'Review new license: ' + name);
    const file = (await readdir(new URL(dir + '/', root))).find((f) => /^license(?:\.|$)/i.test(f));
    assert(file, 'Missing license text: ' + name);
    let text = await read(dir + '/' + file);
    if (name === 'vite') {
      // Vite's license file also lists packages used to build Vite itself.
      const end = text.indexOf('# Licenses of bundled dependencies');
      assert(end > 0, 'Review the new Vite license format');
      text = text.slice(0, end);
    }
    assert(
      /copyright/i.test(text) &&
        /permission is hereby granted/i.test(text) &&
        /dealings in the software/i.test(text.replace(/\s+/g, ' ')),
      'Incomplete license: ' + name,
    );
    sections.push('=== ' + name + ' ' + version + ' (' + license + ') ===\n\n' + text.trim());
  }
  return sections.join('\n\n') + '\n';
}
