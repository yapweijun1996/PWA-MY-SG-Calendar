import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { inspect } from 'node:util';

const themeIds = ['peers', 'expression', 'wealth', 'work', 'support'];
const hiddenStems = [
  [9], // Zi
  [5, 9, 7], // Chou
  [0, 2, 4], // Yin
  [1], // Mao
  [4, 1, 9], // Chen
  [2, 4, 6], // Si
  [3, 5], // Wu
  [5, 3, 1], // Wei
  [6, 8, 4], // Shen
  [7], // You
  [4, 7, 3], // Xu
  [8, 0], // Hai
];
const hiddenPoints = [[], [10], [7, 3], [6, 3, 1]];
const relationPairs = {
  combine: [
    [0, 1],
    [2, 11],
    [3, 10],
    [4, 9],
    [5, 8],
    [6, 7],
  ],
  clash: [
    [0, 6],
    [1, 7],
    [2, 8],
    [3, 9],
    [4, 10],
    [5, 11],
  ],
  punish: [
    [0, 3],
    [2, 5],
    [2, 8],
    [5, 8],
    [1, 10],
    [1, 7],
    [7, 10],
    [4, 4],
    [6, 6],
    [9, 9],
    [11, 11],
  ],
  harm: [
    [0, 7],
    [1, 6],
    [2, 5],
    [3, 4],
    [8, 11],
    [9, 10],
  ],
};
const relationsByBranch = Array.from({ length: 12 }, () => Array.from({ length: 12 }, () => []));
for (const [kind, pairs] of Object.entries(relationPairs)) {
  for (const [a, b] of pairs) {
    relationsByBranch[a][b].push(kind);
    if (a !== b) relationsByBranch[b][a].push(kind);
  }
}

const elementOf = (stem) => Math.floor(stem / 2);
const themeOf = (stem, dayElement) => (elementOf(stem) - dayElement + 5) % 5;
const hourStem = (dayStem, branch) => ((dayStem % 5) * 2 + branch) % 10;
const zeroPoints = () => [0, 0, 0, 0, 0];
const branchEvidence = Array.from({ length: 4 }, (_, pillar) =>
  hiddenStems.map((stems) =>
    stems.map((stem, i) => ({
      pillar,
      part: 'branch',
      stem,
      points: hiddenPoints[stems.length][i] * (pillar === 1 ? 2 : 1),
    })),
  ),
);
const stemEvidence = Array.from({ length: 4 }, (_, pillar) =>
  Array.from({ length: 10 }, (_, stem) => ({ pillar, part: 'stem', stem, points: 10 })),
);

function hourPoints(dayStem, branch, stem) {
  const dayElement = elementOf(dayStem);
  const points = zeroPoints();
  points[themeOf(stem, dayElement)] += 10;
  for (const row of branchEvidence[3][branch]) points[themeOf(row.stem, dayElement)] += row.points;
  return points;
}

const hourCandidates = Array.from({ length: 10 }, (_, dayStem) =>
  hiddenStems.map((_, branch) => hourPoints(dayStem, branch, hourStem(dayStem, branch))),
);
const lateZiCandidates = hourCandidates.map((hours, dayStem) => [
  ...hours,
  hourPoints(dayStem, 0, hourStem((dayStem + 1) % 10, 0)),
]);

// Double points and totals at each weight so every band comparison uses integers.
const weights = [2, 3, 4];
const doubledTotal = (weight) => 120 + 10 * weight; // Three visible stems and three non-month branches.
const mainTotal = doubledTotal(4);

function band(points, total) {
  if (100 * points < 13 * total) return 'low';
  if (100 * points > 25 * total) return 'high';
  return 'mid';
}

function uniqueLeader(base, month, weight) {
  let highest = -1;
  let leader = null;
  for (let i = 0; i < themeIds.length; i++) {
    const points = 2 * base[i] + weight * month[i];
    if (points > highest) {
      highest = points;
      leader = themeIds[i];
    } else if (points === highest) {
      leader = null;
    }
  }
  return leader;
}

function knownTheme(base, month) {
  const points = 2 * base + 4 * month;
  const share = (100 * points) / mainTotal;
  const state = points === 0 ? 'absent' : band(points, mainTotal);
  const borderline =
    points !== 0 &&
    (band(2 * base + 2 * month, doubledTotal(2)) !== state ||
      band(2 * base + 3 * month, doubledTotal(3)) !== state);
  return { state, borderline, share: [share, share] };
}

function unknownTheme(base, month, candidates, theme) {
  let minimum = Infinity;
  let maximum = 0;
  let state = null;
  for (const candidate of candidates) {
    const fixed = 2 * (base + candidate[theme]);
    const points = fixed + 4 * month;
    minimum = Math.min(minimum, points);
    maximum = Math.max(maximum, points);
    for (const weight of weights) {
      const next = band(fixed + weight * month, doubledTotal(weight));
      if (state === null) state = next;
      else if (state !== next) state = 'open';
    }
  }
  return {
    state: maximum === 0 ? 'absent' : state,
    borderline: false,
    share: [(100 * minimum) / mainTotal, (100 * maximum) / mainTotal],
  };
}

function referenceChart(result, policy) {
  const pillars = result.pillars.map((pillar) =>
    'unavailable' in pillar ? null : { stem: pillar.stem, branch: pillar.branch },
  );
  const [year, month, day, hour] = pillars;
  if (!year || !month || !day) return null;

  const dayElement = elementOf(day.stem);
  const evidence = themeIds.map(() => []);
  const base = zeroPoints();
  const monthBranch = zeroPoints();
  const relations = [];
  for (let a = 0; a < pillars.length; a++) {
    const pillar = pillars[a];
    if (!pillar) continue;
    if (a !== 2) {
      const theme = themeOf(pillar.stem, dayElement);
      const row = stemEvidence[a][pillar.stem];
      evidence[theme].push(row);
      base[theme] += row.points;
    }
    for (const row of branchEvidence[a][pillar.branch]) {
      const theme = themeOf(row.stem, dayElement);
      evidence[theme].push(row);
      if (a === 1) monthBranch[theme] += row.points / 2;
      else base[theme] += row.points;
    }
    for (let b = a + 1; b < pillars.length; b++) {
      const other = pillars[b];
      if (!other) continue;
      for (const kind of relationsByBranch[pillar.branch][other.branch]) relations.push({ kind, a, b });
    }
  }

  const hourKnown = hour !== null;
  const candidates = (policy === 1 ? lateZiCandidates : hourCandidates)[day.stem];
  const themes = themeIds.map((id, i) => ({
    id,
    element: (dayElement + i) % 5,
    ...(hourKnown
      ? knownTheme(base[i], monthBranch[i])
      : unknownTheme(base[i], monthBranch[i], candidates, i)),
    evidence: evidence[i],
  }));
  let leading = null;
  if (hourKnown) {
    const atMainWeight = uniqueLeader(base, monthBranch, 4);
    if (
      atMainWeight !== null &&
      uniqueLeader(base, monthBranch, 2) === atMainWeight &&
      uniqueLeader(base, monthBranch, 3) === atMainWeight
    )
      leading = atMainWeight;
  }
  return { pillars, hourKnown, themes, leading, relations };
}

const pillarFields = ['stem', 'branch'];
const evidenceFields = ['pillar', 'part', 'stem', 'points'];
const relationFields = ['kind', 'a', 'b'];
const themeFields = ['id', 'element', 'state', 'borderline'];
const chartFields = ['hourKnown', 'leading'];

function compareRows(path, expected, actual, fields) {
  if (!Array.isArray(actual)) return { path, expected, actual };
  if (expected.length !== actual.length) {
    return { path: `${path}.length`, expected: expected.length, actual: actual.length };
  }
  for (let i = 0; i < expected.length; i++) {
    const left = expected[i];
    const right = actual[i];
    if (left === null || right == null) {
      if (left !== right) return { path: `${path}[${i}]`, expected: left, actual: right };
      continue;
    }
    for (const field of fields) {
      if (left[field] !== right[field]) {
        return { path: `${path}[${i}].${field}`, expected: left[field], actual: right[field] };
      }
    }
  }
  return null;
}

function compareCharts(expected, actual) {
  if (expected === null || actual == null) {
    return expected === actual ? null : { path: 'chart', expected, actual };
  }
  for (const path of chartFields) {
    if (expected[path] !== actual[path]) return { path, expected: expected[path], actual: actual[path] };
  }
  const structureDifference =
    compareRows('pillars', expected.pillars, actual.pillars, pillarFields) ??
    compareRows('themes', expected.themes, actual.themes, themeFields) ??
    compareRows('relations', expected.relations, actual.relations, relationFields);
  if (structureDifference) return structureDifference;

  for (let i = 0; i < expected.themes.length; i++) {
    const { share, evidence } = expected.themes[i];
    const actualShare = actual.themes[i].share;
    if (!Array.isArray(actualShare) || actualShare.length !== 2) {
      return { path: `themes[${i}].share`, expected: share, actual: actualShare };
    }
    for (let end = 0; end < share.length; end++) {
      if (!Number.isFinite(actualShare[end]) || Math.abs(share[end] - actualShare[end]) > 1e-9) {
        return { path: `themes[${i}].share[${end}]`, expected: share[end], actual: actualShare[end] };
      }
    }
    const difference = compareRows(
      `themes[${i}].evidence`,
      evidence,
      actual.themes[i].evidence,
      evidenceFields,
    );
    if (difference) return difference;
  }
  return null;
}

function pillar(stem, branch, dayStem, isDay = false) {
  return {
    stem,
    branch,
    element: elementOf(stem),
    tenGod: isDay ? null : 2 * themeOf(stem, elementOf(dayStem)) + ((stem ^ dayStem) & 1),
    period: null,
  };
}

function selfTest() {
  const result = {
    pillars: [pillar(2, 0, 2), pillar(1, 7, 2), pillar(2, 6, 2, true), { unavailable: 'time' }],
    hourBasis: null,
  };
  const chart = referenceChart(result, 0);
  const points = chart.themes.map(({ evidence }) => evidence.reduce((sum, row) => sum + row.points, 0));
  assert.deepEqual(points, [23, 15, 0, 10, 12], 'Worked example theme points');
  assert.equal(
    points.reduce((a, b) => a + b, 0),
    60,
    'Worked example total',
  );
  console.log('Worked example passed (23, 15, 0, 10, 12; total 60).');
}

function stats(label) {
  return { label, checked: 0, noLeading: 0, anyOpen: 0, borderline: zeroPoints(), open: zeroPoints() };
}

function sweep(analyse) {
  const known = stats('Known hour, policy 0');
  const unknown = [stats('Unknown hour, policy 0'), stats('Unknown hour, policy 1')];
  let differences = 0;

  function check(result, policy, counts) {
    const expected = referenceChart(result, policy);
    counts.checked++;
    counts.noLeading += Number(expected.leading === null);
    let anyOpen = false;
    for (let i = 0; i < themeIds.length; i++) {
      if (expected.themes[i].borderline) counts.borderline[i]++;
      if (expected.themes[i].state === 'open') {
        counts.open[i]++;
        anyOpen = true;
      }
    }
    counts.anyOpen += Number(anyOpen);

    let difference;
    try {
      difference = compareCharts(expected, analyse(result, policy));
    } catch (error) {
      difference = { path: 'chart', expected, actual: String(error) };
    }
    if (!difference) return false;
    differences++;
    console.error(
      inspect({ difference: differences, policy, pillars: expected.pillars, ...difference }, { depth: null }),
    );
    return differences === 5;
  }

  charts: for (let year = 0; year < 60; year++) {
    const yearStem = year % 10;
    const yinStem = ((yearStem % 5) * 2 + 2) % 10;
    for (let month = 0; month < 12; month++) {
      const monthBranch = (month + 2) % 12;
      const monthStem = (yinStem + month) % 10;
      for (let day = 0; day < 60; day++) {
        const dayStem = day % 10;
        const firstThree = [
          pillar(yearStem, year % 12, dayStem),
          pillar(monthStem, monthBranch, dayStem),
          pillar(dayStem, day % 12, dayStem, true),
        ];
        for (let branch = 0; branch < 12; branch++) {
          const hour = pillar(hourStem(dayStem, branch), branch, dayStem);
          if (check({ pillars: [...firstThree, hour], hourBasis: dayStem }, 0, known)) break charts;
        }
        for (let policy = 0; policy < unknown.length; policy++) {
          const result = { pillars: [...firstThree, { unavailable: 'time' }], hourBasis: null };
          if (check(result, policy, unknown[policy])) break charts;
        }
      }
    }
  }

  console.log('Reference frequencies for charts checked');
  for (const { label, checked, noLeading, anyOpen, borderline, open } of [known, ...unknown]) {
    console.log(`${label}: ${checked} checked, ${noLeading} without a leader, ${anyOpen} with an open state`);
    console.log(`  Borderline: ${themeIds.map((id, i) => `${id}=${borderline[i]}`).join(', ')}`);
    console.log(`  Open: ${themeIds.map((id, i) => `${id}=${open[i]}`).join(', ')}`);
  }
  console.log(
    `${known.checked + unknown[0].checked + unknown[1].checked} total checked, ${differences} differences`,
  );
  return differences ? 1 : 0;
}

async function main() {
  selfTest();
  const entry = process.argv[2]
    ? resolve(process.argv[2])
    : resolve(import.meta.dirname, '../app/src/personal/learn/themes.ts');
  const entryStats = await stat(entry).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (!entryStats?.isFile()) {
    console.error(`Theme implementation file not found: ${entry}`);
    return 2;
  }

  const { rolldown } = await import('rolldown');
  const bundle = await rolldown({ input: entry, platform: 'node' });
  try {
    const { output } = await bundle.generate({ format: 'es', codeSplitting: false });
    const { code } = output.find((item) => item.type === 'chunk' && item.isEntry);
    const { analyse } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
    if (typeof analyse !== 'function') throw new Error(`${entry} must export analyse(result, policy)`);
    return sweep(analyse);
  } finally {
    await bundle.close();
  }
}

process.exitCode = await main();
