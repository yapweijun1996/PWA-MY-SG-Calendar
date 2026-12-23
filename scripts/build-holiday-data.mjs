import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { normalizeMyHolidays } from './my-holidays.mjs';
const raw = new URL('../data/raw/sg-holidays/', import.meta.url);
const source = {
  ...JSON.parse(await readFile(new URL('provenance.json', raw), 'utf8')),
  country: 'SG',
  years: [2026, 2027],
  updatedAt: '2026-07-03',
  rightsKind: 'dataset-license',
};
const bytes = await readFile(new URL('source.json', raw));
if (createHash('sha256').update(bytes).digest('hex') !== source.sha256)
  throw new Error('Holiday source hash mismatch');
const names = {
  'New Year’s Day': 'new-year',
  'Chinese New Year': 'chinese-new-year',
  'Hari Raya Puasa': 'hari-raya-puasa',
  'Good Friday': 'good-friday',
  'Labour Day': 'labour-day',
  'Hari Raya Haji': 'hari-raya-haji',
  'Vesak Day': 'vesak',
  'National Day': 'sg-national-day',
  Deepavali: 'deepavali',
  'Christmas Day': 'christmas',
};
const rows = JSON.parse(bytes).result.records.filter((r) => r.date >= '2026-01-01' && r.date <= '2027-12-31');
const links = {
  '2026-06-01': '2026-05-31',
  '2026-08-10': '2026-08-09',
  '2026-11-09': '2026-11-08',
  '2027-02-08': '2027-02-07',
};
const records = rows.map((row) => {
  const observed = row.holiday.endsWith(' (Observed)');
  const name = row.holiday.replace(' (Observed)', '');
  const key = names[name];
  if (!key) throw new Error(`Unreviewed holiday label: ${row.holiday}`);
  if (observed && !links[row.date]) throw new Error(`Unreviewed observed linkage: ${row.date}`);
  const id = `sg-${key}-${row.date}`;
  return {
    id,
    eventId: key,
    date: row.date,
    country: 'SG',
    subdivisionIds: [],
    kind: observed ? 'observed-public-holiday' : 'public-holiday',
    ...(observed ? { observedFor: `sg-${key}-${links[row.date]}` } : {}),
    nameKey: key,
    status: 'verified',
    sourceRefs: [source.id],
  };
});
if (records.length !== 26) throw new Error('Annual coverage changed; review before generating');
const rulesBytes = await readFile(new URL('../data/curated/chinese-observances.json', import.meta.url));
const curation = JSON.parse(rulesBytes);
const lunarBytes = await readFile(new URL('../app/public/data/chinese-2026-2036.json', import.meta.url));
const lunar = JSON.parse(lunarBytes);
// Hashed with LF line ends, so a Windows checkout gives the same pack version.
const termText = (
  await readFile(new URL('../tests/fixtures/solar-terms-jpl-1900-2100.csv', import.meta.url), 'utf8')
).replaceAll('\r\n', '\n');
const digestOf = (data) => createHash('sha256').update(data).digest('hex');
// A source record names one country, so each country gets its own copy.
const suffix = (country) => (country === 'SG' ? '' : `-${country.toLowerCase()}`);
const culturalSources = curation.countries.flatMap((country) => {
  const common = {
    country,
    years: [2026, 2027],
    verifiedAt: curation.verifiedAt,
    reviewer: curation.reviewer,
  };
  return [
    ...curation.rules.map((rule) => ({
      ...common,
      id: `rule-${rule.id}${suffix(country)}`,
      publisher: 'Singapore Chinese Cultural Centre',
      title: `${rule.id} factual calendar rule`,
      updatedAt: curation.verifiedAt,
      retrievedAt: curation.verifiedAt,
      rightsKind: 'factual-reference',
      url: rule.url,
      license: rule.url,
      sha256: digestOf(rulesBytes),
      attribution:
        'Factual calendar rule referenced to Singapore Chinese Cultural Centre. No article text or artwork is reproduced. The fingerprint identifies the curated rule record, not the publisher page.' +
        (country === 'MY'
          ? ' Same Chinese calendar date in Malaysia; no Malaysian official page found.'
          : ''),
    })),
    {
      ...common,
      id: `hko-derived-observances${suffix(country)}`,
      publisher: 'Hong Kong Observatory',
      title: 'HKO normalized date mapping for selected observances',
      updatedAt: '2024-11-08',
      retrievedAt: lunar.sources[0].retrievedAt,
      url: 'https://www.hko.gov.hk/en/gts/time/conversion.htm',
      license: 'https://data.gov.hk/en/terms-and-conditions',
      rightsKind: 'dataset-license',
      sha256: digestOf(lunarBytes),
      attribution: lunar.sources[0].attribution,
    },
    {
      ...common,
      id: `jpl-derived-terms${suffix(country)}`,
      publisher: 'NASA Jet Propulsion Laboratory',
      title: 'Solar term instants computed from the DE440s ephemeris',
      updatedAt: curation.verifiedAt,
      retrievedAt: curation.verifiedAt,
      url: 'https://ssd.jpl.nasa.gov/planets/eph_export.html',
      license: 'https://ssd.jpl.nasa.gov/planets/eph_export.html',
      rightsKind: 'factual-reference',
      sha256: digestOf(termText),
      attribution: 'Computed from the NASA JPL DE440s ephemeris (public domain).',
    },
  ];
});
const DAY = 86400000;
const iso = (time) => new Date(time).toISOString().slice(0, 10);
const terms = termText
  .split('\n')
  .map((line) => line.split(','))
  .filter(([year]) => year === '2026' || year === '2027')
  // Julian Day in Universal Time to the civil date in UTC+8.
  .map(([, longitude, jd]) => ({
    longitude: Number(longitude),
    date: iso((Number(jd) - 2440587.5 + 8 / 24) * DAY),
  }));
const ruleDates = (rule) =>
  (rule.solarTerm === undefined
    ? lunar.records
        .filter((row) => row.month === rule.month && row.day === rule.day && !row.leapMonth)
        .map((row) => iso(Date.parse(row.date) - (rule.daysBefore ?? 0) * DAY))
    : terms.filter((term) => term.longitude === rule.solarTerm).map((term) => term.date)
  ).filter((date) => date >= '2026-01-01' && date <= '2027-12-31');
for (const country of curation.countries)
  for (const rule of curation.rules) {
    const dates = ruleDates(rule);
    if (dates.length !== 2) throw new Error(`Unexpected observance coverage: ${rule.id}`);
    const basis = rule.solarTerm === undefined ? 'hko-derived-observances' : 'jpl-derived-terms';
    for (const date of dates)
      records.push({
        id: `${country.toLowerCase()}-${rule.id}-${date}`,
        eventId: rule.id,
        date,
        country,
        subdivisionIds: [],
        kind: 'cultural-observance',
        nameKey: rule.id,
        status: 'verified',
        sourceRefs: [`rule-${rule.id}${suffix(country)}`, basis + suffix(country)],
      });
  }
const regions = ['SG', ...Array.from({ length: 16 }, (_, i) => `MY-${String(i + 1).padStart(2, '0')}`)];
const my = normalizeMyHolidays(
  JSON.parse(await readFile(new URL('../data/curated/my-holidays.json', import.meta.url), 'utf8')),
);
records.push(...my.records);
const coverage = regions.flatMap((region) =>
  [2026, 2027].flatMap((year) =>
    ['public-holiday', 'cultural-observance'].map((category) =>
      region !== 'SG' && category === 'public-holiday'
        ? my.coverage.find((row) => row.region === region && row.year === year)
        : {
            region,
            year,
            category,
            // Nine Chinese festivals are not the whole cultural calendar.
            status: category === 'public-holiday' ? 'verified' : 'incomplete',
            sourceRefs:
              category === 'public-holiday'
                ? [source.id]
                : culturalSources.filter((s) => s.country === region.slice(0, 2)).map((s) => s.id),
          },
    ),
  ),
);
const sources = [source, ...culturalSources, ...my.sources];
const digest = createHash('sha256')
  .update(JSON.stringify({ normalization: 'holidays-v1', sources, coverage, records }))
  .digest('hex');
const version = `holidays-2026-2027-${digest.slice(0, 12)}`;
const pack = {
  schemaVersion: 1,
  kind: 'holidays',
  version,
  verifiedAt: source.verifiedAt,
  sources,
  coverage,
  records: records.map((record) => ({ ...record, datasetVersion: version })),
};
const output = new URL('../app/public/data/', import.meta.url);
const json = JSON.stringify(pack) + '\n';
await writeFile(new URL('holidays-2026-2027.json', output), json);
const manifest = JSON.parse(await readFile(new URL('manifest.json', output), 'utf8'));
manifest.packs = manifest.packs.filter((p) => p.kind !== 'holidays' && !p.file.startsWith('holidays-'));
manifest.packs.push({
  kind: 'holidays',
  file: 'holidays-2026-2027.json',
  version,
  sha256: createHash('sha256').update(json).digest('hex'),
});
await writeFile(new URL('manifest.json', output), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Generated ${version}: ${records.length} records, explicit coverage for 17 jurisdictions.`);
