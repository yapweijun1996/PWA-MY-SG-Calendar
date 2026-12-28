// Optional server-side review. No workbook, order or customer data is added to the mobile application.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkLayout, collectFiles } from './chart-distribution.mjs';
import { workbook } from './pair-orders/workbook.mjs';

const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const locales = ['zh-Hans', 'en', 'ms', 'ta'];
const workbookFile = new URL('./pair-orders/workbook.mjs', import.meta.url);
const offerFile = new URL('../app/src/personal/pairOffer.json', import.meta.url);

export function workbookMarkers() {
  const markers = [];
  for (const locale of locales) {
    const weeks = workbook(locale);
    assert.equal(weeks.length, 4);
    for (const { intro, steps, say, reflection } of weeks) {
      assert.equal(steps.length, 3);
      for (const text of [intro, ...steps, say, reflection]) {
        assert(
          typeof text === 'string' && text.trim() && !/[<>]|https?:/i.test(text),
          'Invalid workbook text',
        );
        markers.push(text);
      }
    }
  }
  return markers;
}

export function checkSeparation(text, markers) {
  assert(
    !markers.some((marker) => text.includes(marker)),
    'Possible server workbook passage in free distribution',
  );
  assert(
    !/node:sqlite|CREATE TABLE IF NOT EXISTS orders/.test(text),
    'Possible server ledger in free distribution',
  );
}

async function review(dir) {
  const names = await collectFiles(dir);
  checkLayout(names);
  const markers = workbookMarkers();
  const source = await readFile(workbookFile);
  const descriptor = await readFile(offerFile);
  const { sku, terms } = JSON.parse(descriptor);
  assert.equal(sku, 'together-4-v1');
  assert.equal(terms, 'rehearsal-1');
  for (const file of names) checkSeparation((await readFile(join(dir, file))).toString(), markers);
  return {
    scope: 'server-rehearsal-sources',
    sku,
    terms,
    locales,
    weeks: 4,
    workbookSha256: digest(source),
    offerSha256: digest(descriptor),
    freeBundleLiteralScan: { files: names.length, passages: markers.length, exactMatches: 0 },
    commercialClearance: 'unconfirmed',
  };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  assert(process.argv.length <= 3, 'Usage: node scripts/chart-distribution-workbook.mjs [directory]');
  const dir = process.argv[2] ?? fileURLToPath(new URL('../target/mobile-preview/', import.meta.url));
  console.log(JSON.stringify(await review(dir), null, 2));
}
