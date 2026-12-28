/**
 * Walks the BaZi reading in a real Chrome against a running preview (`npm run preview:bazi`).
 * Usage: node scripts/test-bazi-life.mjs [address] [widths, for example 390,1360] [webkit]. Pictures go to test-results/bazi-life.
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

async function open({ width, language, dark = false, workers = 'block' }) {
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
          .map((n) => n.target.join(' '))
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
    assert.ok((await app.locator('.err').textContent()).trim());
    await app.locator('[name=name]').fill('Mei');
    await app.locator('[name=date]').fill('1992-04-17');
    await app.locator('[name=time]').fill('14:30');
    await app.locator('[name=sex]').first().click();
    await app.locator('select').last().selectOption('MY-14');
    await app.locator('button.go').click();
    await app.locator('.tabs').waitFor();
    await step('2-timeline');
    await readable(page, `${name} timeline`);
    // Another decade, a past year and its answer.
    await app.locator('.life button').nth(2).click();
    await app.locator('.years button').nth(3).click();
    await app.locator('#year .fit button').first().click();
    await step('3-past', false);

    // Ask for cards.
    if (width < 1000) await app.locator('.dock .go').click();
    const panel = app.locator(width < 1000 ? '.layer .panel' : 'aside .panel');
    await panel.waitFor();
    await step('4-ask');
    if (!safari) {
      await panel.locator('.copy .line').click();
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      assert.ok(copied.length > 1500 && !/1992|Mei/.test(copied), `${name} copied text`);
    }
    await panel.locator('.chips button').first().click();
    await app.locator('.asked .card').first().waitFor();
    for (let i = 0; i < 12; i++) {
      const chips = app.locator('aside .chips button');
      if (width < 1000) {
        await app.locator('.dock .go').click();
        const sheet = app.locator('.layer .chips button');
        if (!(await sheet.count())) {
          await app.locator('.layer > div > .text').click();
          break;
        }
        await sheet.first().click();
      } else if (await chips.count()) await chips.first().click();
      else break;
    }
    assert.ok((await app.locator('.asked .card').count()) >= 5, `${name} cards`);
    for (const why of await app.locator('.asked .acts .text:first-child').all()) await why.click();
    await step('5-cards');
    await app.locator('.asked').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${output}/${name}-5-cards.png` });

    // The story.
    await page.evaluate(() => (document.querySelector('dialog.pc').scrollTop = 0));
    await app.locator('.lead .play').click();
    const pages = await app.locator('.bars i').count();
    assert.ok(pages >= 4);
    for (let i = 0; i < pages; i++) {
      await step(`6-story${i}`, i < 2);
      await app.locator('.story .move .go').click();
    }
    await app.locator('.story').waitFor({ state: 'detached' });

    // The personal reading: every reason open, health opened, situations chosen.
    await app.locator('.tabs button').nth(1).click();
    await step('7-self');
    await app.locator('#me-health .line').click();
    await app.locator('#me-now .chips').nth(0).locator('button').nth(1).click();
    await app.locator('#me-now .chips').nth(1).locator('button').nth(0).click();
    await app.locator('.mini button').first().click();
    const shown = await app.locator('main').innerText();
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
    for (const id of ['me-help', 'me-work', 'me-health', 'me-luck', 'me-time']) {
      await page.evaluate((x) => document.getElementById(x).scrollIntoView(), id);
      if (width === 390 || width === 1360) await page.screenshot({ path: `${output}/${name}-8-${id}.png` });
    }
    await readable(page, `${name} self`);

    // Two people.
    await app.locator('.tabs button').nth(2).click();
    await step('9-pair-form', false);
    await app.locator('form > .text').click();
    await app.locator('#pair-top').waitFor();
    for (let kind = 0; kind < 5; kind++) {
      await app.locator('#pair-top .chips button').nth(kind).click();
      await step(`10-pair${kind}`, kind === 0);
    }
    await app.locator('#pair-advice').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${output}/${name}-11-pair-end.png` });
    await readable(page, `${name} pair`);

    // Looks, reload, full chart, clear.
    for (const look of [2, 1, 0]) {
      await app.locator('header > .text').click();
      await app.locator('.layer .seg button').nth(look).click();
      await app.locator('.layer .go').click();
      await readable(page, `${name} look ${look}`);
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
    await app.locator('.dock .go').click();
    assert.equal(await app.locator('.layer .chips button').count(), 6);
    await app.locator('.layer .text').last().click();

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
    assert.match(fullText, /两分钟以内/);
    await page.keyboard.press('Escape');

    await context.setOffline(true);
    await page.reload();
    await enter(page);
    await app.locator('.tabs button').nth(2).click();
    await app.locator('[name=date]').fill('1990-01-01');
    await app.locator('[name=sex]').first().click();
    await app.locator('.lab .chips button').nth(2).click();
    await app.locator('button.go').click();
    await app.locator('#pair-top').waitFor();
    assert.equal(await app.locator('#pair-top .chips button').nth(2).getAttribute('aria-pressed'), 'true');
    await app.locator('#pair-top .acts button').nth(1).click();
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

const widths = process.argv[3]?.split(',').map(Number) ?? [320, 390, 768, 1360];
const jobs = [
  { name: 'extras', run: extras },
  ...widths.flatMap((width) =>
    languages.map((language, i) => ({
      name: `${language.id}-${width}`,
      run: () => journey({ width, language, dark: width === 390 && i === 1 }),
    })),
  ),
];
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
