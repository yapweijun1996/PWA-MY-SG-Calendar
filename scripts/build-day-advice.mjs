// Turns the transcribed monthly table into the compact pack the tear-off sheet reads.
// Usage: node scripts/build-day-advice.mjs
import { readFile, writeFile } from 'node:fs/promises';

const curated = new URL('../data/curated/', import.meta.url);
const names = JSON.parse(await readFile(new URL('xieji-month-names.json', curated), 'utf8'));
const lines = (await readFile(new URL('xieji-month-table.psv', curated), 'utf8'))
  .split(/\r?\n/)
  .filter((line) => line && !line.startsWith('#'));
const stems = [...'甲乙丙丁戊己庚辛壬癸'];
const branches = [...'子丑寅卯辰巳午未申酉戌亥'];
const officers = [...'建除滿平定執破危成收開閉'];
// Column order in the table; the pack keeps the reading order suitable, avoid, good, bad.
const columns = ['good', 'bad', 'suitable', 'avoid'];
const dictionaries = {
  good: Object.keys(names.good),
  bad: Object.keys(names.bad),
  suitable: Object.keys(names.activities),
  avoid: Object.keys(names.activities),
};
const nothing = dictionaries.avoid.indexOf('諸事不宜');
const open = new Set(names.misprints);

const rows = lines.map((line, index) => {
  // Solar months start at 寅; the officer 建 falls on the day with the month's branch.
  const month = (Math.floor(index / 60) + 2) % 12,
    day = index % 60;
  const [branch, position, pillar, officer, ...lists] = line.split('|');
  if (
    branch !== branches[month] ||
    Number(position) !== day + 1 ||
    pillar !== stems[day % 10] + branches[day % 12] ||
    officer !== officers[((day % 12) - month + 12) % 12] ||
    lists.length !== 4
  )
    throw new Error(`Row out of sequence: ${line}`);
  let text = lists.map((list) => ` ${list} `);
  for (const fix of names.misprints)
    if (fix.month === branch && fix.position === day + 1) {
      const hits = text.filter((list) => list.includes(` ${fix.printed} `)).length;
      if (hits !== 1) throw new Error(`Misprint not found once: ${JSON.stringify(fix)}`);
      text = text.map((list) => list.replace(` ${fix.printed} `, ` ${fix.read} `));
      open.delete(fix);
    }
  const row = Object.fromEntries(
    columns.map((column, i) => {
      const words = text[i].trim() === '-' ? [] : text[i].trim().split(' ');
      const ids = words.map((word) => dictionaries[column].indexOf(word));
      if (ids.includes(-1)) throw new Error(`Unknown name in: ${line}`);
      if (new Set(ids).size !== ids.length) throw new Error(`Repeated name in: ${line}`);
      return [column, ids];
    }),
  );
  if (row.suitable.some((id) => row.avoid.includes(id))) throw new Error(`Listed on both sides: ${line}`);
  // "Nothing is suitable" is printed in place of the first list; it reads as one entry to avoid.
  if (row.suitable.length === 1 && row.suitable[0] === nothing) [row.suitable, row.avoid] = [[], [nothing]];
  if (row.suitable.includes(nothing)) throw new Error(`Mixed entry: ${line}`);
  return [row.suitable, row.avoid, row.good, row.bad];
});
if (rows.length !== 720 || open.size) throw new Error('Incomplete table');
const pack = {
  schemaVersion: 1,
  id: 'xieji-month-table',
  activities: Object.values(names.activities),
  good: Object.values(names.good),
  bad: Object.values(names.bad),
  rows,
};
await writeFile(new URL('../app/src/data/day-advice.json', import.meta.url), JSON.stringify(pack) + '\n');
console.log(`Generated ${rows.length} rows, ${pack.activities.length} activities.`);
