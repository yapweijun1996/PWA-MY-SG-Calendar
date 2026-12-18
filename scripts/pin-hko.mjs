import { createHash } from 'node:crypto';
import { mkdir, writeFile, readFile } from 'node:fs/promises';

// Additive: years already pinned are never fetched or rewritten. A new source release
// for an existing year must be reviewed separately (delete/replace by hand with review).
const years = [2026, 2027, 2028];
const directory = new URL('../data/raw/hko/', import.meta.url);
await mkdir(directory, { recursive: true });
const register = new URL('sources.json', directory);
let sources = [];
try {
  sources = JSON.parse(await readFile(register, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const pinned = new Set(sources.map((source) => source.year));
const missing = years.filter((year) => !pinned.has(year));
if (missing.length === 0)
  throw new Error('All requested years are already pinned. Review a new source release separately.');
for (const year of missing) {
  const url = `https://data.weather.gov.hk/weatherAPI/hko_data/calendar/nongli_calendar_${year}.csv`;
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Source ${year}: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const retrievedAt = new Date().toISOString();
  await writeFile(new URL(`${year}.csv`, directory), bytes, { flag: 'wx' });
  sources.push({
    id: `hko-${year}`,
    year,
    file: `${year}.csv`,
    url,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    retrievedAt,
    terms: 'https://data.gov.hk/en/terms-and-conditions',
    attribution:
      'Source: Hong Kong Observatory, Government of the Hong Kong Special Administrative Region; DATA.GOV.HK.',
  });
}
sources.sort((a, b) => a.year - b.year);
await writeFile(register, JSON.stringify(sources, null, 2) + '\n');
console.log(`Pinned HKO source files for ${missing.join(', ')} and updated the SHA-256 register.`);
