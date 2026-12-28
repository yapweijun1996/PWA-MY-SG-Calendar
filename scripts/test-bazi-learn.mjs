/**
 * Walks the beginner BaZi lesson in a real Chrome against a running preview (`npm run preview:bazi`).
 * Usage: node scripts/test-bazi-learn.mjs [case name, for example own]. Pictures go to test-results/bazi-learn.
 */
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const origin = 'http://127.0.0.1:4192';
const output = resolve('test-results/bazi-learn');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const learnLanguages = ['中文', 'English', 'BM'];
const births = [
  { city: 'MY-14', date: '2016-05-21', time: '16:20' },
  { city: 'MY-14', date: '1992-04-17', time: '14:30' },
  { city: 'SG', date: '1955-10-20', time: '09:30' },
];

async function open({ width = 390, height = 844, dark = false, workers = 'block' } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: dark ? 'dark' : 'light',
    locale: 'zh-CN',
    reducedMotion: 'reduce',
    serviceWorkers: workers,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('request', (r) => {
    if (!r.url().startsWith(origin) && !/^(blob|data):/.test(r.url())) problems.push(`outside: ${r.url()}`);
  });
  await page.goto(origin);
  await enter(page);
  return { context, page, problems };
}
async function enter(page) {
  await page.locator('button:has-text("历书")').first().click();
  await page.locator('.pc-entry').click();
  await page.waitForSelector('.bazi-learn');
}
const stored = (page) =>
  page.evaluate(async () => {
    const rows = {};
    for (const { name } of await indexedDB.databases()) {
      const db = await new Promise((done) => {
        indexedDB.open(name).onsuccess = (e) => done(e.target.result);
      });
      for (const table of db.objectStoreNames) {
        rows[`${name}/${table}`] = await new Promise((done) => {
          db.transaction(table).objectStore(table).getAll().onsuccess = (e) =>
            done(JSON.stringify(e.target.result));
        });
      }
      db.close();
    }
    return JSON.stringify([{ ...localStorage }, { ...sessionStorage }, rows, document.cookie, location.href]);
  });

/** Every visible control and word must fit the screen. */
async function fits(page, name) {
  const wrong = await page.evaluate(() => {
    const dialog = document.querySelector('dialog.pc');
    const out = [];
    if (dialog.scrollWidth > dialog.clientWidth) out.push('page scrolls sideways');
    for (const node of dialog.querySelectorAll('.bazi-learn *')) {
      const box = node.getBoundingClientRect();
      if (!box.width || node.closest('svg, .sr-only')) continue;
      if (box.right > innerWidth + 1 || box.left < -1)
        out.push(`off screen: ${node.className || node.tagName}`);
      if (node.matches('button') && node.scrollWidth > node.clientWidth + 1)
        out.push(`cut text: ${node.textContent}`);
      if (node.matches('button') && box.height < 40) out.push(`small button: ${node.textContent}`);
    }
    return out;
  });
  assert.deepEqual(wrong, [], name);
}

async function walk(page, { person = 0, topic = 0, name, shots = false }) {
  const next = page.locator('.bl-actions .pc-go');
  const titles = [];
  const look = async () => {
    const title = await page.locator('.bazi-learn h2').first().textContent();
    titles.push(title);
    await fits(page, `${name}: ${title}`);
    if (shots) await page.screenshot({ path: `${output}/${name}-${titles.length}.png` });
  };
  await look();
  if (await page.locator('.bl-person').count()) {
    await page.locator('.bl-person').nth(person).click();
    await look();
  }
  while (!(await page.locator('.bl-quiz').count())) {
    if (await page.locator('.bl-topic').count()) await page.locator('.bl-topic').nth(topic).click();
    if (await page.locator('.bl-ring').count()) {
      await page.locator('.bl-element[data-me="true"]').click();
      await page.locator('.bl-element[data-target="true"]').click();
    }
    if (await next.isDisabled()) {
      const showMe = page.locator('.bl-scene > .pc-text');
      await ((await showMe.count()) ? showMe : page.locator('.bl-pillar')).first().click();
    }
    await next.click();
    await look();
    assert.ok(titles.length < 14, `${name}: the lesson does not end`);
  }
  await page.locator('.bl-quiz button').first().click();
  await look();
  return titles;
}
const pillars = (page) =>
  page
    .locator('.bl-pillar')
    .evaluateAll((all) => all.map((one) => one.querySelector('.bl-stack')?.textContent));

const cases = {
  async screens(language, width, height, dark) {
    const { page, problems, context } = await open({ width, height, dark });
    await page.locator('.bl-header button').nth(learnLanguages.indexOf(language)).click();
    const name = `${language}-${width}${dark ? '-dark' : ''}`;
    await walk(page, { person: 1, topic: 3, name, shots: true });
    assert.deepEqual(problems, []);
    await context.close();
  },
  async topics(person) {
    const { page, problems, context } = await open({ width: 320, height: 640 });
    for (let topic = 0; topic < 6; topic++) {
      await page
        .locator('.bl-header button')
        .nth(topic % 3)
        .click();
      await walk(page, { person, topic, name: `person ${person} topic ${topic}` });
      await page.locator('.bl-scene .bl-row .pc-text').first().click();
    }
    assert.deepEqual(problems, []);
    await context.close();
  },
  async own() {
    const { page, problems, context } = await open();
    const before = await stored(page);
    for (const [index, birth] of births.entries()) {
      await page.locator('.bl-person').nth(index).click();
      const demo = await pillars(page);
      await page.locator('.bl-actions .pc-text').first().click();
      await page.locator('.bl-people ~ .pc-text').last().click();
      await page.locator('#birth-city').selectOption(birth.city);
      await page.locator('#birth-date').fill(birth.date);
      await page.locator('input[name="precision"]').first().check();
      await page.locator('#birth-time').fill(birth.time);
      await page.locator('.pc-fields .pc-go').click();
      await page.locator('.bl-pillar').first().waitFor();
      assert.deepEqual(await pillars(page), demo, `demo ${index} matches the engine`);
      await page.locator('.bl-actions .pc-text').first().click();
    }
    await page.locator('.bl-people ~ .pc-text').last().click();
    await page.locator('input[name="precision"]').nth(1).check();
    await page.locator('.pc-fields .pc-go').click();
    await page.locator('.bl-question-mark').waitFor();
    await page.locator('.bl-pillar').first().click();
    await page.locator('.bl-actions .pc-go').click();
    await page.locator('.bl-actions .pc-go').click();
    await page.locator('.bl-stages button').nth(1).click();
    await walk(page, { topic: 0, name: 'own-unknown', shots: true });
    await page.locator('.bl-scene .bl-row .pc-text').last().click();
    await page.locator('.pc-result-head').waitFor();
    await page.screenshot({ path: `${output}/own-report.png` });
    assert.equal(await stored(page), before, 'nothing is saved');
    await page.reload();
    await enter(page);
    assert.equal(await page.locator('.bl-people ~ .pc-go').count(), 0, 'the chart is gone after a reload');
    assert.deepEqual(problems, []);
    await context.close();
  },
  async keyboard() {
    const { page, problems, context } = await open();
    const press = async (selector) => {
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press('Tab');
        if (await page.evaluate((s) => document.activeElement?.matches(s), selector)) {
          await page.keyboard.press('Enter');
          return;
        }
      }
      assert.fail(`keyboard cannot reach ${selector}`);
    };
    await press('.bl-person');
    await press('.bl-pillar');
    await press('.bl-actions .pc-go');
    await press('.bl-actions .pc-go');
    await press('.bl-topic');
    await press('.bl-actions .pc-go');
    await press('.bl-element[data-me="true"]');
    assert.match(await page.evaluate(() => document.activeElement.className), /bl-element/, 'focus stays');
    await press('.bl-element[data-target="true"], .bl-actions .pc-go:not(:disabled)');
    assert.deepEqual(problems, []);
    await context.close();
  },
  async offline() {
    const { page, context } = await open({ workers: 'allow' });
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await context.setOffline(true);
    await page.reload();
    await enter(page);
    await walk(page, { person: 2, topic: 4, name: 'offline' });
    await context.close();
  },
};
const jobs = [
  ['screens', '中文', 390, 844, false],
  ['screens', 'English', 390, 844, true],
  ['screens', 'BM', 320, 640, false],
  ['screens', 'BM', 768, 1024, false],
  ['screens', 'English', 1440, 900, false],
  ['screens', '中文', 1440, 900, true],
  ['topics', 0],
  ['topics', 1],
  ['topics', 2],
  ['own'],
  ['keyboard'],
  ['offline'],
].filter(([name]) => !process.argv[2] || name === process.argv[2]);
let failed = 0;
const run = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [name, ...args] = job;
    try {
      await cases[name](...args);
      console.log('pass', ...job);
    } catch (error) {
      failed++;
      console.log('FAIL', ...job, '\n', error.message.slice(0, 900));
    }
  }
};
await Promise.all([run(), run(), run()]);
await browser.close();
process.exit(failed ? 1 : 0);
