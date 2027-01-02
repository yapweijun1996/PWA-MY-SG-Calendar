/**
 * Walks the BaZi reading in a real Chrome against a running preview (`npm run preview:bazi`).
 * The AI service is always a stand-in here.
 * Usage: node scripts/test-bazi-life.mjs [address] [widths, for example 390,1360] [webkit or chrome] [one job, for example zh-Hans-390]. Pictures go to test-results/bazi-life.
 */
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import AxeBuilder from '@axe-core/playwright';
import { chromium, webkit } from '@playwright/test';

const start = process.argv[2] ?? 'http://127.0.0.1:4192/';
const origin = new URL(start).origin;
// WebKit is the engine of every iPhone browser.
const safari = process.argv[4] === 'webkit';
const output = resolve(safari ? 'test-results/bazi-life-webkit' : 'test-results/bazi-life');
await mkdir(output, { recursive: true });
const browser = await (safari ? webkit.launch() : chromium.launch({ channel: 'chrome' }));
const languages = [
  { id: 'zh-Hans', browser: 'zh-CN', lang: 'zh-Hans' },
  { id: 'en', browser: 'en-SG', lang: 'en' },
  { id: 'ms', browser: 'ms-MY', lang: 'ms' },
];
const agentBirth = { date: '1992-04-17', time: '14:30', sex: 'male', place: 'MY-14' };

/** Stands in for the AI service, so the walk never needs an account and never spends credit. */
async function serve(page, replies = {}, seen = []) {
  await page.route('**/api/calendar-ai/**', (route) => {
    const request = route.request();
    const action = new URL(request.url()).pathname.split('/').pop();
    const body = request.postDataJSON();
    if (action !== 'state') seen.push({ action, body, csrf: request.headers()['x-csrf-token'] });
    const reply = replies[action]?.(body) ?? (action === 'state' ? { access: 'unavailable' } : { ok: true });
    return route.fulfill({
      status: reply.status ?? 200,
      json: reply.status ? { error: reply.error } : reply,
    });
  });
}
async function open({ width, language, dark = false, workers = 'block', replies, seen, before }) {
  const context = await browser.newContext({
    viewport: { width, height: width < 700 ? 844 : 900 },
    colorScheme: dark ? 'dark' : 'light',
    locale: language.browser,
    reducedMotion: 'reduce',
    serviceWorkers: workers,
  });
  if (!safari) await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => {
    // Playwright adds a style for each WebKit screenshot, and a strict site policy refuses it.
    const ownStyle = safari && m.text().startsWith('Refused to apply a stylesheet because its hash');
    if (m.type() === 'error' && !ownStyle) problems.push(m.text());
  });
  page.on('request', (r) => {
    if (!r.url().startsWith(origin) && !/^(blob|data):/.test(r.url())) problems.push(`outside: ${r.url()}`);
    if (/1992|1994|14%3A30/.test(r.url())) problems.push(`birth in address: ${r.url()}`);
  });
  await serve(page, replies, seen);
  if (before) await page.addInitScript(before);
  await page.goto(start);
  await enter(page);
  return { context, page, problems };
}
async function enter(page) {
  await page.locator('nav .nav-sky').first().click();
  const entry = page.locator('.pc-entry');
  await entry.click();
  await page.waitForSelector('.life-app form, .life-app .tabs');
}

/** Every visible control and word must fit the screen and be large enough to touch. */
async function fits(page, name) {
  await page.waitForTimeout(60);
  const wrong = await page.evaluate(() => {
    const layers = document.querySelectorAll('.life-app .layer');
    const root = layers[layers.length - 1] ?? document.querySelector('.life-app');
    const dialog = document.querySelector('dialog.pc');
    const out = [];
    if (dialog.scrollWidth > dialog.clientWidth) out.push('page scrolls sideways');
    for (const node of root.querySelectorAll('*')) {
      const box = node.getBoundingClientRect();
      if (!box.width || node.closest('svg, option, optgroup, .life, .jump')) continue;
      const what = `${node.tagName}.${node.className} "${(node.textContent ?? '').slice(0, 30)}"`;
      if (box.right > innerWidth + 1 || box.left < -1) out.push(`off screen: ${what}`);
      if (
        node.matches('button, span, b, h2, h3') &&
        node.scrollWidth > node.clientWidth + 1 &&
        node.clientWidth
      )
        out.push(`cut text: ${what}`);
      if (node.matches('button, select, input:not([type=checkbox])') && box.height < 43.5)
        out.push(`small control: ${what} ${box.height}`);
      const size = parseFloat(getComputedStyle(node).fontSize);
      if (
        node.childNodes.length &&
        [...node.childNodes].some((c) => c.nodeType === 3 && c.data.trim()) &&
        size < 12
      )
        out.push(`small text: ${what} ${size}`);
    }
    if (/undefined|NaN|\[object/.test(root.textContent)) out.push('broken words');
    return [...new Set(out)].slice(0, 12);
  });
  assert.deepEqual(wrong, [], name);
}
async function readable(page, name) {
  const { violations } = await new AxeBuilder({ page }).include('.life-app').analyze();
  assert.deepEqual(
    violations.map(
      (v) =>
        `${v.id}: ${v.nodes
          .slice(0, 3)
          .map((n) => `${n.target.join(' ')} ${process.env.WHY ? n.any.map((x) => x.message) : ''}`.trim())
          .join(', ')}`,
    ),
    [],
    `${name} accessibility`,
  );
}
const records = (page) =>
  page.evaluate(
    () =>
      new Promise((done, fail) => {
        const request = indexedDB.open('my-sg-calendar-bazi');
        request.onerror = fail;
        request.onsuccess = () => {
          const count = request.result.transaction('state').objectStore('state').count();
          count.onsuccess = () => (request.result.close(), done(count.result));
        };
      }),
  );

/** Several people: readings of each, and every kind of relationship. Only in a build that has the rules. All people are invented. */
async function circle(page, app, name, step) {
  const invented = [
    ['秀兰', '1962-09-03', '06:20', 1, 2],
    ['小雨', '2019-06-15', '10:10', 1, 1],
    ['志伟', '1990-11-23', '21:40', 0, 3],
    ['Alexandra Tan', '1993-02-14', '', 1, 3],
    ['小杰', '2011-05-05', '08:00', 0, 3],
    ['佩珊', '1988-12-30', '16:00', 1, 4],
    ['大伟', '1987-07-07', '12:30', 0, 5],
  ];
  const kinds = app.locator('main > .kinds button');
  for (const [who, date, time, sex, kin] of invented) {
    await app.locator('main .chips button').last().click();
    await app.locator('form.entry [name=name]').fill(who);
    await app.locator('.lab .chips button').nth(kin).click();
    await app.locator('[name=date]').fill(date);
    if (time) await app.locator('[name=time]').fill(time);
    await app.locator('[name=sex]').nth(sex).click();
    await app.locator('button.go').click();
    await kinds.first().waitFor();
  }
  const sheet = app.locator('.layer');
  // The names and the close button stay in view at the end of a long sheet.
  const shut = async () => {
    await sheet.evaluate((d) => (d.scrollTop = d.scrollHeight));
    const close = sheet.locator('.top .ic');
    const [box, frame] = [await close.boundingBox(), await sheet.boundingBox()];
    assert.ok(box.y >= frame.y && box.y < frame.y + 60 && box.width >= 44, `${name} close button`);
    await close.click();
    await sheet.waitFor({ state: 'detached' });
  };
  for (let kind = 0; kind < 4; kind++) {
    await kinds.nth(kind).click();
    const people = app.locator('main .chips').first().locator('button');
    const pool = (await people.allTextContents()).slice(0, -1);
    if (kind === 1) assert.ok(!pool.some((x) => /小雨|小杰|秀兰|大伟/.test(x)), `couple pool ${pool}`);
    if (kind === 2) assert.ok(!pool.some((x) => /小雨|秀兰|大伟/.test(x)), `friend pool ${pool}`);
    // Everybody who fits joins, up to the limit.
    for (let i = 0; i < pool.length; i++)
      if ((await people.nth(i).getAttribute('aria-pressed')) === 'false') await people.nth(i).click();
    await app.locator('#circle').waitFor();
    // A full group says so instead of quietly dropping somebody.
    const chosen = () => app.locator('main .chips [aria-pressed=true]').allTextContents();
    const free = app.locator('main .chips [aria-pressed=false]').first();
    if (await free.count()) {
      const group = await chosen();
      await free.click();
      assert.deepEqual(await chosen(), group);
      assert.match(await app.locator('main .chips + [role=status]').innerText(), /先点掉一个/);
    }
    await step(`10-circle${kind}`, false);
    await page.locator('dialog.pc').evaluate((d) => (d.scrollTop = 0));
    await page.screenshot({ path: `${output}/${name}-10-circle${kind}.png` });
    await app.locator('.found').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${output}/${name}-10-circle${kind}-facts.png` });
    await readable(page, `${name} circle ${kind}`);
    // Every pair opens, in every way it can be read.
    const rows = app.locator('.every button');
    for (let i = 0; i < (await rows.count()); i++) {
      const pair = await rows.nth(i).locator('b').innerText();
      await rows.nth(i).click();
      const views = sheet.locator('.kinds button');
      for (let v = 0; v < Math.max(1, await views.count()); v++) {
        if (await views.count()) await views.nth(v).click();
        await fits(page, `${name} ${pair} ${v}`);
        const text = await sheet.innerText();
        // One answer only: no second method beside it.
        assert.doesNotMatch(text, /星座|紫微|两套/, `${pair} second opinion`);
        if (/小雨|小杰|秀兰|大伟/.test(pair)) assert.doesNotMatch(text, /当情侣看|变成情侣/, pair);
      }
      if (!i) await page.screenshot({ path: `${output}/${name}-10-circle${kind}-pair.png` });
      await shut();
    }
  }
  // Two taps on the map open the two people.
  await app.locator('.map .node').nth(0).click();
  await app.locator('.map .node').nth(1).click();
  await sheet.locator('.answer').waitFor();
  await shut();
  await app.locator('.marks button').first().click();

  // Another reading: its own cards and details, and the owner stays as they were.
  const line = app.locator('.who small');
  const mine = await line.innerText();
  await app.locator('header > .text').click();
  await step('11-people');
  await readable(page, `${name} people`);
  await sheet.locator('.persons button').nth(4).click();
  assert.equal(await app.locator('.who b').innerText(), '志伟');
  await step('11-other');
  await app.locator('.tabs button').nth(1).click();
  await step('11-other-self', false);
  await app.locator('.who').click();
  await sheet.locator('.line').first().click();
  await app.locator('[name=date]').fill('1990-11-24');
  await app.locator('button.go').click();
  await page.waitForFunction(() => /1990\.11\.24/.test(document.querySelector('.who small')?.textContent));
  await page.reload();
  await enter(page);
  await app.locator('.tabs').waitFor();
  assert.equal(await line.innerText(), mine, 'the owner changed');
  await app.locator('.who').click();
  assert.equal(await sheet.locator('.persons button').count(), 10);
  await sheet.locator('.persons button').nth(4).click();
  assert.match(await line.innerText(), /1990\.11\.24/);
  await app.locator('.who').click();
  await sheet.locator('.line:not(.bad)').nth(2).click();
  await fits(page, `${name} remove`);
  await sheet.locator('.go').click();
  await page.waitForFunction(() => document.querySelector('.who b')?.textContent === 'Mei');
  await app.locator('.who').click();
  assert.equal(await sheet.locator('.persons button').count(), 9);
  await shut();
}

/** Choosing a day: every event, a day of the reader's own, and the same answer for agents. Follows circle(), whose people are saved. */
async function days(page, app, name, step) {
  await app.locator('.tabs button').nth(3).click();
  const kinds = app.locator('main > .kinds button');
  await app.locator('#days').waitFor();
  assert.equal(await kinds.count(), 5);
  const title = app.locator('#days .verdict');
  const seen = new Set();
  for (let i = 0; i < 5; i++) {
    await kinds.nth(i).click();
    seen.add(await title.innerText());
    const pool = await app.locator('main .chips').first().locator('button').allTextContents();
    if (!i) assert.ok(!pool.some((x) => /小雨|小杰|秀兰|大伟/.test(x)), `wedding pool ${pool}`);
    assert.equal(await app.locator('.picked .ruling').count(), 3, `${name} best days ${i}`);
    await step(`12-days${i}`, false);
    await page.screenshot({ path: `${output}/${name}-12-days${i}.png` });
  }
  assert.ok(seen.size > 3, [...seen].join());
  await kinds.nth(3).click();
  const best = await app.locator('.picked .when').allTextContents();
  const agent = await page.evaluate(
    (birth) => window.baziTools.call('bazi_pick_days', { birth, event: 'sign', lang: 'zh-Hans' }),
    agentBirth,
  );
  assert.deepEqual(
    agent.result.best.map((d) => d.when),
    best,
    `${name} page and tool`,
  );
  await readable(page, `${name} days`);
  await app.locator('.ruling .acts .text').first().click();
  await app.locator('.ruling').first().scrollIntoViewIfNeeded();
  await app
    .locator('.ruling')
    .first()
    .evaluate((d) => d.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: `${output}/${name}-12-days-best.png` });
  // A listed day opens at the top, and a day by hand gets its own verdict.
  const other = app.locator('.chips').last().locator('button').first();
  await other.click();
  await app.locator('#day-asked').waitFor();
  await step('12-days-asked', false);
  await page.screenshot({ path: `${output}/${name}-12-days-asked.png` });
  // Everybody at once: at most six, and it says so.
  await kinds.nth(1).click();
  const people = app.locator('main .chips').first().locator('button[aria-pressed]');
  for (let i = 0; i < (await people.count()); i++)
    if ((await people.nth(i).getAttribute('aria-pressed')) === 'false') await people.nth(i).click();
  assert.equal(await app.locator('main .chips').first().locator('[aria-pressed=true]').count(), 6);
  assert.match(await app.locator('main .chips + [role=status]').first().innerText(), /先点掉一个/);
  // Weekends within a month: a list or a plain no, never a broken page.
  await app.locator('.lens').nth(1).locator('button').first().click();
  await app.locator('.check input').check();
  assert.match(await title.innerText(), /选|没有一天/);
  await step('12-days-few', false);
  await page.screenshot({ path: `${output}/${name}-12-days-few.png` });
}

/** One question about now: every matter, the board, another city, and the same answer for agents. */
async function ask(page, app, name, step) {
  await app.locator('.tabs button').nth(4).click();
  const matters = app.locator('main .chips').first().locator('button');
  assert.equal(await matters.count(), 7);
  assert.equal(await app.locator('#ask-answer').count(), 0);
  await step('13-ask', false);
  const ids = ['money', 'job', 'love', 'exam', 'trip', 'lost', 'fight'];
  for (let i = 0; i < 7; i++) {
    await matters.nth(i).click();
    await app.locator('#ask-answer').waitFor();
    const agent = await page.evaluate(
      ([birth, topic]) => window.baziTools.call('bazi_ask_now', { birth, topic, lang: 'zh-Hans' }),
      [agentBirth, ids[i]],
    );
    assert.equal(
      await app.locator('#ask-answer h3').innerText(),
      agent.result.title,
      `${name} ask ${ids[i]}`,
    );
    await step(`13-ask${i}`, false);
  }
  await page.screenshot({ path: `${output}/${name}-13-ask.png` });
  await app.locator('#ask-answer .acts .text').click();
  assert.equal(await app.locator('.plate').count(), 0, 'no board beside the answer');
  await app.locator('[name=where]').selectOption('MY-12');
  await app.locator('#ask-answer').waitFor();
  await readable(page, `${name} ask`);
  await step('13-ask-place', false);
}

async function journey({ width, language, dark }) {
  const name = `${language.id}-${width}${dark ? '-dark' : ''}`;
  const { context, page, problems } = await open({ width, language, dark });
  const app = page.locator('.life-app');
  const step = async (label, shot = true) => {
    await fits(page, `${name} ${label}`);
    if (shot) await page.screenshot({ path: `${output}/${name}-${label}.png` });
  };
  try {
    assert.equal(await page.locator('dialog.pc').getAttribute('lang'), language.lang);
    await step('1-form');
    await readable(page, `${name} form`);
    // An empty form explains itself, then a real entry works.
    await app.locator('button.go').click();
    assert.equal(
      await app.locator('.err').textContent(),
      { 'zh-Hans': '请填出生日期。', en: 'Enter a date of birth.', ms: 'Sila isi tarikh lahir.' }[
        language.id
      ],
    );
    assert.ok(await app.locator('[name=date]').evaluate((el) => el === document.activeElement));
    await app.locator('[name=name]').fill('Mei');
    await app.locator('[name=date]').fill('1992-04-17');
    await app.locator('[name=time]').fill('14:30');
    await app.locator('[name=sex]').first().click();
    await app.locator('select').last().selectOption('MY-14');
    await app.locator('button.go').click();
    await app.locator('.tabs').waitFor();
    await step('2-timeline');
    await readable(page, `${name} timeline`);
    // Working ages read the direct first screen in Chinese. Its verdicts, a chosen year and the check of the past.
    const direct = language.id === 'zh-Hans';
    if (direct) {
      const situation = app.locator('.situation');
      const topics = app.locator('.topics button');
      const selected = app.locator('.topics [aria-pressed=true]');
      const press = async (button) => {
        await button.focus();
        await page.keyboard.press('Enter');
        assert.ok(await button.evaluate((node) => node === document.activeElement));
      };
      assert.equal(await situation.textContent(), '我现在：还没选选一下');
      assert.equal(await situation.getAttribute('aria-expanded'), 'false');
      assert.deepEqual(await topics.allTextContents(), ['工作', '钱', '感情']);
      assert.equal(await selected.innerText(), '工作');
      assert.match(await app.locator('#now summary').innerText(), /累/);
      assert.equal(await app.locator('main .fold details[open]').count(), 0);
      assert.equal(await app.locator('main [id^="q-"]').count(), 6);
      assert.equal(await app.locator('article.fold[id^="q-"]').count(), 3);
      await page.screenshot({ path: `${output}/${name}-2-front.png` });
      await press(topics.nth(1));
      await press(situation);
      assert.equal(await situation.getAttribute('aria-expanded'), 'true');
      const business = app.locator('main .chips button', { hasText: '创业' });
      const single = app.locator('main .chips button', { hasText: '单身' });
      await press(business);
      assert.equal(await situation.textContent(), '我现在：创业收起');
      assert.deepEqual(await topics.allTextContents(), ['钱', '生意', '感情']);
      await press(topics.last());
      await press(single);
      assert.equal(await selected.innerText(), '钱');
      await press(business);
      assert.equal(await selected.innerText(), '感情');
      await press(single);
      await press(situation);
      assert.equal(await selected.innerText(), '工作');
      await step('2-front-reset', false);

      // The four distinct readings now live on three topics and the overall row.
      for (const summary of await app.locator('main .fold summary').all()) await summary.click();
      await app.locator('#year .areas > div').nth(2).waitFor();
      assert.equal(await app.locator('#year .areas > div').count(), 3);
      const shut = app.locator('main .acts > .text[aria-expanded=false]');
      while (await shut.count()) await shut.first().click();
      await step('2-front-open');
      await page.screenshot({ path: `${output}/${name}-2-front-full.png` });
      const seen = new Set([await app.locator('#ten p').innerText()]);
      assert.equal(await app.locator('#ten .ten button').count(), 10);
      const squares = app.locator('.first .ten button');
      const tags = [];
      for (const topic of await topics.all()) {
        await press(topic);
        assert.equal(await squares.count(), 10);
        seen.add(await app.locator('.first > p').innerText());
        tags.push(await app.locator('.first .ten button', { hasText: '2028' }).locator('b').innerText());
      }
      assert.equal(seen.size, 4);
      assert.deepEqual(tags.slice(0, 2), ['难', '平']);
      await press(topics.nth(1));
      await press(squares.nth(4));
      await app.locator('#focus').waitFor();
      assert.match(await app.locator('.chosen-year').innerText(), /2031/);
      const preview = await app.locator('.chosen-year p').last().innerText();
      await app.getByRole('button', { name: '看这一年全部' }).click();
      await app.locator('#year .areas > div').nth(2).waitFor();
      assert.match(await app.locator('#year summary').innerText(), /2031/);
      assert.ok((await app.locator('#year .areas').innerText()).includes(preview));
      // What belongs to none of the three matters stands apart as a last row.
      assert.match((await app.locator('#year .areas dt').allTextContents()).join(), /^工作,钱,感情(,另外)?$/);
      await app.locator('#year').getByRole('button', { name: '逐月细看' }).click();
      await app.locator('.asked .months').first().waitFor();
      assert.equal(await app.locator('.asked .months > div').count(), 12);
      await app.locator('.asked .card').first().locator('.acts button').last().click();
      for (const row of await app.locator('.recall').all()) await row.locator('button').first().click();
      assert.match(await app.locator('#past [role=status]').innerText(), /对得上/);
      await step('2-front-past');
      await press(squares.first());
      assert.equal(await app.locator('#focus').count(), 0);
      await app.getByRole('button', { name: '看一生每个十年' }).click();
      // Choosing a year of the ten inside the life view keeps the view and the pressed button.
      for (const y of [2025, 2027]) {
        const inside = app.locator('.years button', { hasText: String(y) });
        await inside.focus();
        await page.keyboard.press('Enter');
        assert.ok(await inside.evaluate((node) => node === document.activeElement), `${y} keeps the focus`);
      }
    }
    // Another decade, a past year and its answer.
    await app.locator('.life button').nth(2).click();
    await app.locator('.years button').nth(3).click();
    await app.locator('#year .fit button').first().click();
    await step('3-past', false);

    // Ask for cards.
    if (width < 1000) await app.locator('.dock .line').click();
    const panel = app.locator(width < 1000 ? '.layer .chat' : 'aside .chat');
    await panel.waitFor();
    // The AI is away in this walk. The ready questions still answer, right in the conversation.
    await panel.locator('footer > .soft').first().waitFor();
    await step('4-ask');
    for (let i = 0; i < 12 && (await panel.locator('.chips button').count()); i++) {
      await panel.locator('.chips button').first().click();
      await panel.locator('.made').nth(i).waitFor();
    }
    await page.screenshot({ path: `${output}/${name}-4-answers.png` });
    if (width < 1000) await panel.locator('header .ic').click();
    if (!safari) {
      await app.locator('.who').click();
      await app.locator('.layer .line').nth(1).click();
      await app.locator('.layer [role=status]:not(:empty)').waitFor();
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      assert.ok(
        copied.length > 1200 && copied.split('\n- ').length > 10 && !/1992|Mei/.test(copied),
        `${name} copied text`,
      );
      await app.locator('.layer .top .ic').click();
    }
    assert.ok((await app.locator('.asked .card').count()) >= 5, `${name} cards`);
    for (const why of await app.locator('.asked .acts .text:first-child').all()) await why.click();
    await step('5-cards');
    await app.locator('.asked').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${output}/${name}-5-cards.png` });

    // The story.
    await page.evaluate(() => (document.querySelector('dialog.pc').scrollTop = 0));
    if (!direct) await app.locator('.lead .play').click();
    const pages = direct ? 0 : await app.locator('.bars i').count();
    assert.ok(direct || pages >= 4);
    for (let i = 0; i < pages; i++) {
      await step(`6-story${i}`, i < 2);
      await app.locator('.story .move .go').click();
    }
    await app.locator('.story').waitFor({ state: 'detached' });

    // The personal reading: every reason open, health opened, situations chosen.
    await app.locator('.tabs button').nth(1).click();
    await step('7-self');
    await app.locator('#me-health .line').click();
    // Before the reader says single or with a partner, a build with the personal reading shows both, like the tool.
    const open = await app.locator('main').innerText();
    await app.locator('#me-now .chips').nth(0).locator('button').nth(1).click();
    await app.locator('#me-now .chips').nth(1).locator('button').nth(0).click();
    await app.locator('.mini button').first().click();
    let shown = open + (await app.locator('main').innerText());
    // The map of the home shows one side at a time: tap all eight.
    const sides = app.locator('#me-house .house button');
    assert.ok([0, 8].includes(await sides.count()), `${name} sides of the home`);
    for (const side of await sides.all()) {
      await side.click();
      assert.equal(await app.locator('#me-house [aria-pressed=true]').count(), 1);
      for (const line of await app.locator('#me-house .lines').allInnerTexts())
        shown += `\n${await side.locator('b').innerText()} · ${line}`;
    }
    const said = await page.evaluate(
      async ([birth, lang]) => ({
        reading: await window.baziTools.call('bazi_reading', { birth, lang }),
        advice: await window.baziTools.call('bazi_advice_now', {
          birth,
          lang,
          situation: 'business',
          relationship: 'single',
        }),
      }),
      [agentBirth, language.lang],
    );
    const flat = (s) => s.replace(/\s+/g, ' ');
    for (const part of said.reading.result.parts)
      for (const text of [part.title, ...part.text])
        assert.ok(flat(shown).includes(flat(text)), `${name} ${part.id}: page and tool differ: ${text}`);
    assert.ok(flat(shown).includes(flat(said.advice.result.job.text)), `${name} advice`);
    const closed = app.locator('.acts > .text[aria-expanded=false]');
    while (await closed.count()) await closed.first().click();
    await step('8-self-open', false);
    await page.screenshot({ path: `${output}/${name}-8-now.png` });
    // Star signs: two rows in Chinese, nothing in a language without wording.
    // The Sun and the Moon, and Venus and Mars where no other card says the same or the opposite.
    const signs = await app.locator('#me-sky .habit').count();
    assert.ok(direct ? signs >= 2 && signs <= 4 : signs === 0, `${name} star signs: ${signs}`);
    for (const id of [
      ...(direct ? ['me-sky'] : []),
      'me-help',
      'me-work',
      'me-health',
      'me-luck',
      // The complete Chinese wording says this inside its other cards.
      ...(direct ? [] : ['me-time']),
    ]) {
      await page.evaluate((x) => document.getElementById(x).scrollIntoView(), id);
      if (width === 390 || width === 1360) await page.screenshot({ path: `${output}/${name}-8-${id}.png` });
    }
    await readable(page, `${name} self`);

    // Two people.
    await app.locator('.tabs button').nth(2).click();
    await step('9-pair-form', false);
    await app.locator('form > .text').click();
    await app.locator('#pair-top, #pair-answer').waitFor();
    if (await app.locator('#pair-answer').count()) {
      await circle(page, app, name, step);
      await days(page, app, name, step);
      await ask(page, app, name, step);
    } else {
      assert.equal(await app.locator('.tabs button').count(), 3);
      for (let kind = 0; kind < 6; kind++) {
        await app.locator('#pair-top .chips button').nth(kind).click();
        await step(`10-pair${kind}`, kind === 0);
      }
      await app.locator('#pair-advice').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${output}/${name}-11-pair-end.png` });
      await readable(page, `${name} pair`);
    }

    // Looks, reload, full chart, clear.
    const previousTab = await app.locator('.tabs [aria-pressed=true]').innerText();
    for (const look of [2, 1, 0]) {
      await app.locator('header > .text').click();
      await app.locator('.layer .line:not(.bad)').last().click();
      await app.locator('.layer .seg button').nth(look).click();
      await app.locator('.layer .go').click();
      await readable(page, `${name} look ${look}`);
      if (direct) {
        await app.locator('.tabs button').first().click();
        await step('front-look-' + look);
        await readable(page, `${name} front look ${look}`);
        await app.locator('.tabs').getByRole('button', { name: previousTab, exact: true }).click();
      }
    }
    assert.equal(await records(page), 1, `${name} saved`);
    await page.reload();
    await enter(page);
    await app.locator('.tabs').waitFor();
    assert.equal(await app.locator('.who b').textContent(), 'Mei');
    assert.ok((await app.locator('.asked .card').count()) >= 5);
    await app.locator('.tabs button').nth(1).click();
    await app.locator('.pillars').scrollIntoViewIfNeeded();
    await app.locator('.pillars + .acts .text').nth(1).click();
    await page.locator('.pc-return').waitFor();
    await page.waitForTimeout(500);
    assert.ok((await page.locator('dialog.pc').innerText()).length > 500);
    await page.screenshot({ path: `${output}/${name}-12-full.png` });
    await page.keyboard.press('Escape');
    await app.locator('.who').click();
    await app.locator('.layer .line.bad').click();
    await app.locator('.layer .go').click();
    await app.locator('form.entry').waitFor();
    assert.equal(await records(page), 0, `${name} data left after clearing`);
    await page.keyboard.press('Escape');
    await page.locator('dialog.pc').waitFor({ state: 'detached' });
    assert.deepEqual(problems, [], `${name} problems`);
    return `ok ${name}`;
  } catch (e) {
    await page.screenshot({ path: `${output}/FAILED-${name}.png` });
    return `FAILED ${name}: ${e.message.slice(0, 900)}\n${problems.join('\n')}`;
  } finally {
    await context.close();
  }
}

/** Lunar birthday, unknown time, a child, a second person by hand, and use without a network. */
async function extras() {
  const language = languages[0];
  const { context, page, problems } = await open({ width: 390, language, workers: 'allow' });
  const app = page.locator('.life-app');
  try {
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    await app.locator('.check input').first().check();
    await app.locator('[name=lunar-year]').fill('2020');
    await app.locator('.three select').first().selectOption('5');
    await app.locator('.three + .check input').check();
    await app.locator('[name=sex]').nth(1).click();
    await app.locator('button.go').click();
    await app.locator('.err:not(:empty)').waitFor();
    assert.equal(await app.locator('.err').textContent(), '日历上没有这一天，请核对。');
    assert.ok(await app.locator('[name=lunar-year]').evaluate((el) => el === document.activeElement));
    await fits(page, 'lunar error');
    // 2020 had a leap fourth month: its first day was 23 May.
    await app.locator('.three select').first().selectOption('4');
    await app.locator('button.go').click();
    await app.locator('.tabs').waitFor();
    assert.match(await app.locator('.who small').textContent(), /2020\.05\.23/);
    await fits(page, 'child timeline');
    await app.locator('.tabs button').nth(1).click();
    assert.equal(await app.locator('#me-now').count(), 0);
    assert.equal(await app.locator('#me-kids').count(), 0);
    await fits(page, 'child reading');
    await page.screenshot({ path: `${output}/extra-child.png` });
    // The same child with a known time still gets no love, own children or partner.
    await app.locator('.who').click();
    await app.locator('.layer .line').first().click();
    await app.locator('[name=time]').fill('10:00');
    await app.locator('button.go').click();
    await app.locator('.tabs button').nth(1).click();
    for (const id of ['me-now', 'me-kids', 'me-love'])
      assert.equal(await app.locator(`#${id}`).count(), 0, id);
    await app.locator('.dock .line').click();
    assert.equal(await app.locator('.layer .chips button').count(), 3);
    await app.locator('.layer header .ic').click();

    // Solar time beside a change of hour: the reading and the full chart name the same four pillars.
    await app.locator('.who').click();
    await app.locator('.layer .line').first().click();
    await app.locator('[name=date]').fill('1992-04-17');
    await app.locator('[name=time]').fill('14:12');
    await app.locator('button.go').click();
    await app.locator('.tabs button').nth(1).click();
    const named = (await app.locator('.pillars b').allTextContents()).join('');
    assert.match(named, /^[^?]{8}$/);
    await app.locator('.pillars + .acts .text').nth(1).click();
    await page.locator('.bz-reading').waitFor();
    const fullText = await page.locator('dialog.pc').innerText();
    for (let i = 0; i < 8; i += 2) assert.ok(fullText.includes(named.slice(i, i + 2)), `full chart ${named}`);
    assert.match(fullText, /差几分钟，结果就可能不同。最好核对出生纸。/);
    await page.keyboard.press('Escape');

    await context.setOffline(true);
    await page.reload();
    await enter(page);
    await app.locator('.tabs button').nth(2).click();
    await app.locator('[name=date]').fill('1990-01-01');
    await app.locator('[name=sex]').first().click();
    await app.locator('.lab .chips button').nth(2).click();
    await app.locator('button.go').click();
    await app.locator('#pair-top, #pair-answer').waitFor();
    if (await app.locator('#pair-answer').count()) await app.locator('#pair-answer .line').click();
    assert.equal(await app.locator('#pair-top .chips button').nth(2).getAttribute('aria-pressed'), 'true');
    await app.locator('#pair-top .acts .text').nth(1).click();
    await app.locator('.layer .go').click();
    await app.locator('form.entry').waitFor();

    // Escape closes one layer at a time and gives the focus back.
    await app.locator('.who').click();
    await page.keyboard.press('Escape');
    assert.equal(await app.locator('.layer').count(), 0);
    assert.equal(await app.count(), 1);
    await page.keyboard.press('Escape');
    await page.locator('dialog.pc').waitFor({ state: 'detached' });
    await page.waitForTimeout(150);
    assert.ok(await page.evaluate(() => document.activeElement.classList.contains('pc-entry')));
    assert.deepEqual(
      problems.filter((p) => !/ERR_INTERNET_DISCONNECTED/.test(p)),
      [],
    );
    return 'ok extras';
  } catch (e) {
    await page.screenshot({ path: `${output}/FAILED-extras.png` });
    return `FAILED extras: ${e.message.slice(0, 900)}\n${problems.join('\n')}`;
  } finally {
    await context.close();
  }
}

/** A microphone and a call without a network: the test plays the voice provider through window.voice. */
function fakeVoice() {
  window.voice = { sent: [], open: 0, refuse: false };
  Object.defineProperty(navigator, 'mediaDevices', {
    value: {
      getUserMedia: () =>
        window.voice.refuse
          ? Promise.reject(new DOMException('no', 'NotAllowedError'))
          : Promise.resolve(new MediaStream()),
    },
  });
  window.RTCPeerConnection = class {
    connectionState = 'new';
    constructor() {
      window.voice.open++;
    }
    createDataChannel() {
      const channel = { readyState: 'open', send: (text) => window.voice.sent.push(JSON.parse(text)) };
      window.voice.say = (message) => channel.onmessage({ data: JSON.stringify(message) });
      return channel;
    }
    addTrack() {}
    createOffer = async () => ({ type: 'offer', sdp: 'v=0' });
    setLocalDescription = async (d) => void (this.localDescription = d);
    setRemoteDescription = async () => {};
    close() {
      window.voice.open--;
    }
  };
}
const toolCall = (id, args) => ({
  id,
  type: 'function',
  function: { name: 'make_card', arguments: JSON.stringify(args) },
});

/** Typed questions and a voice call, with a scripted AI. */
async function conversation({ width, language }) {
  const name = `ai-${language.id}-${width}`;
  const seen = [];
  const chat = [
    {
      content: null,
      tool_calls: [
        toolCall('a', { card: 'months', year: 2027 }),
        toolCall('b', { card: 'compare_years', years: [2027, 2030] }),
      ],
    },
    { content: 'ANSWER ONE', tool_calls: [], left: 97 },
    { status: 503, error: 'UNAVAILABLE' },
  ];
  let seconds = 170;
  const { context, page, problems } = await open({
    width,
    language,
    seen,
    before: fakeVoice,
    replies: {
      state: () => ({ access: 'open', voice: true, credit: true, csrf: 'page-token', left: 100, of: 100 }),
      chat: () => chat.shift(),
      'live-start': () => ({ callId: 'call-1', sdp: 'v=0', maxSeconds: seconds, heartbeatSeconds: 1 }),
      'live-heartbeat': () => ({ ok: true, remainingSeconds: seconds - 10 }),
      'live-end': () => ({ ended: true, left: 61 }),
    },
  });
  const app = page.locator('.life-app');
  const phone = width < 1000;
  const panel = app.locator(phone ? '.layer .chat' : 'aside .chat');
  const openPanel = async () => {
    if (phone) await app.locator('.dock .line').click();
    await panel.waitFor();
  };
  const step = async (label) => {
    await fits(page, `${name} ${label}`);
    await page.screenshot({ path: `${output}/${name}-${label}.png` });
  };
  const said = (action) => seen.filter((x) => x.action === action);
  try {
    await app.locator('[name=name]').fill('Qistina');
    await app.locator('[name=date]').fill('1992-04-17');
    await app.locator('[name=time]').fill('14:30');
    await app.locator('[name=sex]').first().click();
    await app.locator('button.go').click();
    await app.locator('.tabs').waitFor();
    await openPanel();
    await panel.getByText('100').first().waitFor();
    await step('1-chat');
    await readable(page, `${name} chat`);
    assert.equal(seen.length, 0, 'opening the chat sends nothing');
    // A ready question is answered on this device.
    await panel.locator('.chips button').first().click();
    await panel.locator('.made').waitFor();
    assert.equal(seen.length, 0, 'a ready question sends nothing');

    const box = panel.locator('textarea');
    const go = panel.locator('form .round');
    await box.fill('QUESTION ONE');
    await step('2-box');
    await go.click();
    await panel.getByText('ANSWER ONE').waitFor();
    // The AI asked for two cards; one answer keeps the first.
    assert.equal(await panel.locator('.made').count(), 2);
    await panel.getByText('97').first().waitFor();
    assert.equal(await app.locator('.asked .card').count(), 2, 'one card for each answer');
    await step('3-answer');
    await readable(page, `${name} answer`);
    assert.equal(said('chat')[0].csrf, 'page-token');
    assert.deepEqual(
      said('chat')[1].body.messages.map((m) => m.role),
      ['user', 'assistant', 'user', 'assistant', 'tool', 'tool'],
    );
    assert.deepEqual(
      said('chat')[1]
        .body.messages.slice(-2)
        .map((m) => JSON.parse(m.content).saved),
      [true, false],
    );
    // A refused question is not lost.
    await box.fill('QUESTION TWO');
    await go.click();
    await panel.locator('[role=alert]:not(:empty)').waitFor();
    assert.equal(await box.inputValue(), 'QUESTION TWO');
    await step('5-refused');

    // The call: spoken words, a tool that moves the page, a heartbeat, and hanging up.
    await box.fill('');
    await go.click();
    const bar = panel.locator('.callbar');
    await bar.waitFor();
    await page.waitForFunction(() => window.voice.say);
    const say = (message) => page.evaluate((m) => window.voice.say(m), message);
    await say({ type: 'session.output_transcript.delta', delta: 'HELLO ' });
    await say({ type: 'session.output_transcript.delta', delta: 'THERE' });
    await say({ type: 'session.input_transcript.delta', delta: 'WORK PLEASE' });
    await page.waitForFunction(() => /0:0[1-9]/.test(document.querySelector('.callbar').textContent));
    await say({
      type: 'response.event',
      event: {
        type: 'response.output_item.done',
        item: { type: 'function_call', name: 'read_person', arguments: '{"part":"work"}', call_id: 'c1' },
      },
    });
    if (!phone) await app.locator('#me-work.glow').waitFor();
    await page.waitForFunction(() => window.voice.sent.some((m) => m.type === 'response.create'));
    await step('6-call');
    await readable(page, `${name} call`);
    const sent = await page.evaluate(() => window.voice.sent);
    assert.deepEqual(
      sent.map((m) => m.type),
      ['response.item.create', 'response.create'],
    );
    assert.equal(sent[0].item.call_id, 'c1');
    assert.ok(JSON.parse(sent[0].item.output).title);
    assert.deepEqual(said('live-tool')[0].body, { callId: 'call-1', name: 'read_person' });
    await page.waitForTimeout(1200);
    assert.ok(said('live-heartbeat').length > 0);
    await bar.getByText('2:').waitFor();
    await bar.locator('.quiet').click();
    assert.equal(await bar.locator('.quiet').getAttribute('aria-pressed'), 'true');
    const askDay = async () => {
      if (language.id !== 'zh-Hans') return;
      // A question about a day opens the page of days, with the same answer. An open chat would cover it.
      const args = JSON.stringify({ event: 'sign', date: '2027-03-01', weekend: true });
      await say({
        type: 'response.event',
        event: {
          type: 'response.output_item.done',
          item: { type: 'function_call', name: 'pick_days', arguments: args, call_id: 'c2' },
        },
      });
      await page.waitForFunction(() => window.voice.sent.some((m) => m.item?.call_id === 'c2'));
      const told = JSON.parse(
        (await page.evaluate(() => window.voice.sent.find((m) => m.item?.call_id === 'c2'))).item.output,
      );
      await app.locator('#day-asked').waitFor({ state: 'attached' });
      assert.equal(await app.locator('#day-asked h3').textContent(), told.asked.title);
      assert.equal(await app.locator('#days .verdict').textContent(), told.title);
      assert.equal(await app.locator('main .check input').isChecked(), true);
      assert.equal(await app.locator('main .chips').first().locator('[aria-pressed=true]').count(), 1);
      await page.waitForTimeout(300);
      const top = await app.locator('#day-asked').evaluate((d) => d.getBoundingClientRect().top);
      assert.ok(top > -5 && top < 500, `the day is at ${top}`);
      await step('6-call-days');
      await say({
        type: 'response.event',
        event: {
          type: 'response.output_item.done',
          item: { type: 'function_call', name: 'ask_now', arguments: '{"topic":"trip"}', call_id: 'c3' },
        },
      });
      await page.waitForFunction(() => window.voice.sent.some((m) => m.item?.call_id === 'c3'));
      const now = JSON.parse(
        (await page.evaluate(() => window.voice.sent.find((m) => m.item?.call_id === 'c3'))).item.output,
      );
      await app.locator('#ask-answer').waitFor();
      assert.equal(await app.locator('#ask-answer h3').innerText(), now.title);
      await step('6-call-ask');
    };
    if (phone) {
      // The call goes on, with its own bar, when the chat is closed.
      await panel.locator('header .ic').click();
      await step('6-call-page');
      await askDay();
      await app.locator('.callbar.fixed .end').click();
      await openPanel();
    } else {
      await askDay();
      await bar.locator('.end').click();
    }
    await bar.waitFor({ state: 'detached' });
    await panel.getByText('61').first().waitFor();
    await page.waitForFunction(() => window.voice.open === 0);
    assert.equal(said('live-end').length, 1);
    assert.equal(await page.locator('body > audio').count(), 0);
    assert.deepEqual((await panel.locator('.log p').allTextContents()).slice(-2), [
      'HELLO THERE',
      'WORK PLEASE',
    ]);

    // No permission for the microphone: the reason is on screen, and typing still works.
    await page.evaluate(() => (window.voice.refuse = true));
    await go.click();
    await panel.locator('[role=alert]:not(:empty)').waitFor();
    await step('7-no-mic');
    assert.equal(said('live-start').length, 1);

    // The time runs out: the call ends by itself, and the page says that typing still works.
    await page.evaluate(() => (window.voice.refuse = false));
    seconds = 3;
    await go.click();
    await bar.waitFor();
    await bar.waitFor({ state: 'detached' });
    await panel.locator('[role=alert]:not(:empty)').waitFor();
    assert.equal(said('live-end').length, 2);
    assert.ok(await box.isEnabled());
    seconds = 170;

    // Leaving the page ends a call, and clearing removes the conversation.
    await page.evaluate(() => (window.voice.refuse = false));
    await go.click();
    await page.waitForFunction(() => /0:0[1-9]/.test(document.querySelector('.callbar')?.textContent));
    if (phone) await panel.locator('header .ic').click();
    await app.locator('.who').click();
    await app.locator('.layer .line.bad').click();
    await app.locator('.layer .go').click();
    await app.locator('form.entry').waitFor();
    await page.waitForTimeout(400);
    assert.equal(said('live-end').length, 3);
    assert.equal(await records(page), 0, `${name} data left after clearing`);
    assert.doesNotMatch(JSON.stringify(seen), /1992|14:30|Qistina|MY-14/, 'birth details sent');
    // The browser reports the refused question by itself.
    assert.deepEqual(
      problems.filter((p) => !/503/.test(p)),
      [],
    );
    return `ok ${name}`;
  } catch (e) {
    await page.screenshot({ path: `${output}/FAILED-${name}.png` });
    return `FAILED ${name}: ${e.message.slice(0, 900)}\n${problems.join('\n')}`;
  } finally {
    await context.close();
  }
}

const widths = process.argv[3]?.split(',').map(Number) ?? [320, 390, 768, 1360];
async function menu() {
  const page = await browser.newPage({ viewport: { width: 320, height: 720 } });
  try {
    await page.goto(start);
    const entry = page.locator('nav .nav-sky .mobile');
    for (const [locale, label] of Object.entries({
      'zh-Hans': '历书·八字',
      en: 'Almanac · BaZi',
      ms: 'Almanak · BaZi',
      ta: 'பஞ்சாங்கம் · பா ஸி',
    })) {
      await page.locator('.language-label select').selectOption(locale);
      await page.locator('html[lang="' + locale + '"]').waitFor();
      assert.equal(await entry.textContent(), label);
      const fits = await entry.evaluate((el) => {
        const nav = el.closest('nav'),
          button = el.closest('button');
        const range = document.createRange();
        range.selectNodeContents(el);
        const bounds = button.getBoundingClientRect();
        const lines = [...range.getClientRects()];
        const count = Math.round(el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight));
        const height = nav.offsetHeight;
        const label = el.textContent;
        el.textContent = label.split('·')[0].trim();
        el.classList.remove('bazi-menu');
        const oldHeight = nav.offsetHeight;
        el.classList.add('bazi-menu');
        el.textContent = label;
        return (
          oldHeight === height &&
          count >= 1 &&
          count <= 2 &&
          lines.length > 0 &&
          lines.every(
            (line) =>
              line.left >= bounds.left - 1 &&
              line.right <= bounds.right + 1 &&
              line.bottom <= bounds.bottom + 1,
          )
        );
      });
      assert.ok(fits, locale + ' menu at 320px');
    }
    return 'ok menu';
  } finally {
    await page.close();
  }
}
const jobs = [
  { name: 'menu', run: menu },
  { name: 'extras', run: extras },
  ...languages.map((language, i) => ({
    name: `ai-${language.id}`,
    run: () => conversation({ width: [390, 1360, 320][i], language }),
  })),
  ...widths.flatMap((width) =>
    languages.map((language, i) => ({
      name: `${language.id}-${width}`,
      run: () => journey({ width, language, dark: width === 390 && i === 1 }),
    })),
  ),
];
if (process.argv[5]) jobs.splice(0, jobs.length, ...jobs.filter((job) => job.name === process.argv[5]));
const results = [];
// Four at a time keeps the computer responsive.
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift())
      results.push(await job.run().catch((e) => `FAILED ${job.name}: ${e.message}`));
  }),
);
await browser.close();
console.log(results.join('\n'));
if (results.some((r) => r.startsWith('FAILED'))) process.exitCode = 1;
