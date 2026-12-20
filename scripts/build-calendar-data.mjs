import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { normalizeHko } from './hko-normalize.mjs';

const hkoDirectory = new URL('../data/raw/hko/', import.meta.url);
const computedDirectory = new URL('../data/raw/computed/', import.meta.url);
const hkoSources = JSON.parse(await readFile(new URL('sources.json', hkoDirectory), 'utf8'));
const computedSources = JSON.parse(await readFile(new URL('sources.json', computedDirectory), 'utf8'));
const sources = [...hkoSources, ...computedSources].sort((a, b) => a.year - b.year);

function normalizeComputed(csv, year, sourceId) {
  if (!Number.isInteger(year) || year < 2006 || year > 2049) throw new Error('Unsupported computed year');
  const lines = csv
    .replace(/^\uFEFF/, '')
    .trim()
    .split(/\r?\n/);
  if (lines.shift() !== 'Date,Month,Day,LeapMonth,Uncertain,YearCycle,Zodiac')
    throw new Error('Unexpected computed lunar CSV header');
  const rows = lines.map((line, index) => {
    const fields = line.split(',');
    if (fields.length !== 7) throw new Error(`Invalid computed field count on row ${index + 2}`);
    const [date, monthLabel, dayLabel, leapLabel, uncertainLabel, yearCycle, zodiac] = fields;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number(date.slice(0, 4)) !== year)
      throw new Error('Invalid computed Gregorian date');
    const [y, m, d] = date.split('-').map(Number);
    const instant = new Date(Date.UTC(y, m - 1, d));
    if (instant.getUTCFullYear() !== y || instant.getUTCMonth() + 1 !== m || instant.getUTCDate() !== d)
      throw new Error('Invalid civil date');
    const month = Number(monthLabel),
      day = Number(dayLabel);
    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !Number.isInteger(day) ||
      day < 1 ||
      day > 30 ||
      !['true', 'false'].includes(leapLabel) ||
      !['true', 'false'].includes(uncertainLabel) ||
      uncertainLabel !== 'false' ||
      !/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]年$/.test(yearCycle) ||
      !/^[鼠牛虎兔龍蛇馬羊猴雞狗豬]$/.test(zodiac)
    )
      throw new Error('Unknown computed lunar label');
    return {
      date,
      month,
      day,
      leapMonth: leapLabel === 'true',
      yearCycle,
      zodiac,
      sourceId,
    };
  });
  const expected = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000;
  if (rows.length !== expected) throw new Error('Incomplete computed annual coverage');
  rows.forEach((row, index) => {
    if (row.date !== new Date(Date.UTC(year, 0, index + 1)).toISOString().slice(0, 10))
      throw new Error('Duplicate, unordered or missing computed date');
  });
  return rows;
}

const records = [];
for (const source of sources) {
  const directory = source.kind === 'hko-csv' ? hkoDirectory : computedDirectory;
  const bytes = await readFile(new URL(source.file, directory));
  if (createHash('sha256').update(bytes).digest('hex') !== source.sha256)
    throw new Error(`Source hash mismatch: ${source.id}`);
  const rows =
    source.kind === 'hko-csv'
      ? normalizeHko(bytes.toString('utf8'), source.year)
      : normalizeComputed(bytes.toString('utf8'), source.year, source.id);
  records.push(...rows);
}
const verifiedAt = '2026-12-20';
const digest = createHash('sha256')
  .update(JSON.stringify({ normalization: 'hko+meeus-v1', verifiedAt, sources, records }))
  .digest('hex');
const first = sources[0].year;
const last = sources[sources.length - 1].year;
const range = `${first}-${last}`;
const pack = {
  schemaVersion: 1,
  kind: 'chinese-calendar',
  method: 'hko-table+meeus-computed',
  version: `lunar-${range}-${digest.slice(0, 12)}`,
  start: `${first}-01-01`,
  end: `${last}-12-31`,
  verifiedAt,
  sources,
  records,
};
const output = new URL('../app/public/data/', import.meta.url);
await mkdir(output, { recursive: true });
const json = JSON.stringify(pack) + '\n';
await writeFile(new URL(`chinese-${range}.json`, output), json);
await writeFile(
  new URL('manifest.json', output),
  JSON.stringify(
    {
      schemaVersion: 1,
      packs: [
        {
          kind: 'chinese-calendar',
          file: `chinese-${range}.json`,
          version: pack.version,
          sha256: createHash('sha256').update(json).digest('hex'),
        },
      ],
    },
    null,
    2,
  ) + '\n',
);
console.log(
  `Generated ${pack.version}: ${records.length} dates from pinned HKO CSVs and computed Meeus rows.`,
);
