import { browserNotices } from './chart-distribution-notices.mjs';
import { readFile, writeFile } from 'node:fs/promises';
const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
const inventory = Object.entries(lock.packages)
  .filter(([path]) => path)
  .map(([path, p]) => ({
    name: p.name ?? path.slice(path.lastIndexOf('node_modules/') + 13),
    version: p.version,
    license: p.license ?? 'SEE PACKAGE NOTICE',
    development: Boolean(p.dev),
  }))
  .sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));
const notices = await browserNotices();
await writeFile('data/dependency-licenses.json', JSON.stringify(inventory, null, 2) + '\n');
await writeFile('app/public/THIRD-PARTY-NOTICES.txt', notices);
await writeFile('app/public/LICENSE.txt', await readFile('LICENSE'));
console.log(`Recorded ${inventory.length} locked dependency licenses and browser notices.`);
