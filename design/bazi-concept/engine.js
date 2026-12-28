// Concept only. A simplified calculation so that any birth date gives its own page.
// The real app uses the checked Rust engine instead.
const STEMS = '甲乙丙丁戊己庚辛壬癸';
const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
const HIDDEN = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 6, 4], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]];
const PARTS = { 1: [10], 2: [7, 3], 3: [6, 3, 1] };
const DAY = 86400000;
const mod = (a, n) => ((a % n) + n) % n;

function sunLongitude(ms) {
  const t = (ms / DAY + 2440587.5 - 2451545) / 36525;
  const rad = Math.PI / 180;
  const m = (357.52911 + 35999.05029 * t) * rad;
  const c = (1.914602 - 0.004817 * t) * Math.sin(m) + 0.019993 * Math.sin(2 * m) + 0.000289 * Math.sin(3 * m);
  return mod(280.46646 + 36000.76983 * t + c - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * t) * rad), 360);
}
/** Finds the nearest moment, before or after, when a new solar month starts. */
function monthEdge(ms, direction) {
  const part = mod(sunLongitude(ms) - 315, 30);
  let at = ms + (direction > 0 ? 30 - part : -part) * 1.0146 * DAY;
  const goal = mod(Math.round((sunLongitude(at) - 315) / 30) * 30 + 315, 360);
  for (let i = 0; i < 6; i++) at += (mod(goal - sunLongitude(at) + 180, 360) - 180) * 1.0146 * DAY;
  return at;
}
const theme = (me, stem) => mod(Math.floor(stem / 2) - Math.floor(me / 2), 5);

function readChart(p) {
  const [y, m, d] = p.date.split('-').map(Number);
  const minute = p.time ? Number(p.time.slice(0, 2)) * 60 + Number(p.time.slice(3)) : null;
  const offset = y < 1982 ? 7.5 : 8;
  const born = Date.UTC(y, m - 1, d) + ((minute ?? 720) - offset * 60) * 60000;
  const solar = Math.floor(mod(sunLongitude(born) - 315, 360) / 30);
  const solarYear = m <= 2 && solar >= 10 ? y - 1 : y;
  const yi = mod(solarYear - 4, 60);
  const monthStem = mod((yi % 10) * 2 + 2 + solar, 10);
  const di = mod(Math.floor(Date.UTC(y, m - 1, d) / DAY) + 17, 60);
  const pillars = [[yi % 10, yi % 12], [monthStem, mod(solar + 2, 12)], [di % 10, di % 12]];
  if (minute !== null) {
    const hb = Math.floor((minute + 60) / 120) % 12;
    pillars.push([mod((di % 10) * 2 + hb, 10), hb]);
  }
  const me = di % 10;
  const points = [0, 0, 0, 0, 0];
  pillars.forEach(([s, b], i) => {
    if (i !== 2) points[theme(me, s)] += 10;
    HIDDEN[b].forEach((h, k) => (points[theme(me, h)] += PARTS[HIDDEN[b].length][k] * (i === 1 ? 2 : 1)));
  });
  const total = points.reduce((a, b) => a + b);
  const shares = points.map((v) => Math.round((v / total) * 100));

  const direction = (yi % 2 === 0) === (p.sex === 'male') ? 1 : -1;
  const months = Math.round((Math.abs(monthEdge(born, direction) - born) / DAY) * 4);
  let base = 0;
  while (base % 10 !== pillars[1][0] || base % 12 !== pillars[1][1]) base++;
  const decades = Array.from({ length: 9 }, (_, i) => {
    const at = mod(base + direction * (i + 1), 60);
    const start = new Date(Date.UTC(y, m - 1 + months + i * 120, 1));
    const end = new Date(Date.UTC(y, m - 1 + months + (i + 1) * 120, 1));
    return { stem: at % 10, branch: at % 12, theme: theme(me, at % 10), start, end, age: Math.floor(months / 12) + i * 10 };
  });
  return { pillars, me, shares, top: shares.indexOf(Math.max(...shares)), decades, born: y };
}

/** Links one calendar year to the birth chart. The strongest link leads. */
function readYear(chart, year) {
  const i = mod(year - 4, 60);
  const links = [];
  chart.pillars.forEach(([, b], at) => {
    if (mod(i - b, 12) === 6) links.push({ kind: 'clash', at, with: b, weight: [1, 3, 4, 1][at] });
    if (mod((i % 12) + b, 12) === 1) links.push({ kind: 'join', at, with: b, weight: [0.5, 1.5, 2.5, 0.5][at] });
  });
  const decade = chart.decades.find((x) => x.start.getUTCFullYear() === year);
  if (decade) links.push({ kind: 'decade', decade, weight: 5 });
  links.sort((a, b) => b.weight - a.weight);
  return { year, stem: i % 10, branch: i % 12, theme: theme(chart.me, i % 10), links, weight: links[0]?.weight ?? 0 };
}
function keyYears(chart, from, to, count) {
  const all = [];
  for (let y = Math.max(from, chart.born + 1); y <= to; y++) all.push(readYear(chart, y));
  return all.filter((x) => x.weight >= 1).sort((a, b) => b.weight - a.weight || a.year - b.year).slice(0, count).sort((a, b) => a.year - b.year);
}
