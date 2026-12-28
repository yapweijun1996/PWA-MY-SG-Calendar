// Every order and chart here is synthetic. Never write bearer codes into evidence.
import { chromium, webkit, firefox, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { unzipSync } from 'fflate';
import { ledger } from './ledger.mjs';
import { readBuild, serve } from './server.mjs';
import { workbook } from './workbook.mjs';

const root = 'target/production-readiness/browser';
await mkdir(root, { recursive: true });
const errors = [];
const checks = [];
const db = ledger(':memory:');
const build = readBuild('target/order-preview');
const site = await serve({ db, build });
const origin = site.origin;
const api = '/order-lab/';
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const setup = async (browser, width = 390) => {
  const context = await browser.newContext({
    viewport: { width, height: 844 },
    locale: 'zh-CN',
    timezoneId: 'Asia/Singapore',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const at = (s) => page.locator(s),
    control = (key) => at('[data-order="' + key + '"]'),
    click = (key) => control(key).click();
  const requests = [];
  page.on('pageerror', (e) => errors.push(e.name));
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (url.protocol === 'blob:' || url.protocol === 'data:') return;
    if (url.origin !== origin) errors.push('Unexpected network origin');
    if (url.pathname.startsWith(api)) {
      if (r.method() !== 'POST' || url.search || url.hash) errors.push('Unexpected order URL or method');
      requests.push(url.pathname.slice(api.length));
      const body = r.postDataJSON();
      if (
        Object.keys(body).some(
          (k) =>
            ![
              'code',
              'currency',
              'amount',
              'sku',
              'terms',
              'agree',
              'outcome',
              'kind',
              'confirm',
              'locale',
            ].includes(k),
        ) ||
        /1990-05-15|1993-05-04|MY-14|09:30|16:00/.test(r.postData())
      )
        errors.push('Unexpected order fields');
    }
  });
  await page.goto(origin + '/#pair');
  await at('.pair-sample').waitFor();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 15000 });
  await at('.pair-privacy summary').click();
  await expect(at('.pair-privacy-body')).toBeVisible();
  await at('.pair-sample').click();
  await at('.pair-go').click();
  await at('.pair-day').waitFor();
  await at('[data-open=needs]').click();
  await at('.pn-choice').first().selectOption('listen');
  await at('.pn-choice').last().selectOption('space');
  await at('[data-open=report]').click();
  await click('open');
  const state = async (name) => expect(at('[data-order-state]')).toHaveAttribute('data-order-state', name);
  const start = async () => {
    await at('.ol-offer input[type=checkbox]').check();
    await click('start');
    await state('pending');
  };
  const pay = async () => {
    await control('backed').check();
    await click('pay');
    await state('paid');
  };
  const recover = async (code) => {
    await click('mode');
    await control('code').fill(code);
    await click('recover');
  };
  const capture = async (name, selector = '.ol-panel') => {
    await at(selector).evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await page.screenshot({ path: root + '/' + name + '.png' });
  };
  const layout = async () => {
    const wide = await at('dialog.pc').evaluate((el) =>
      [
        el,
        ...el.querySelectorAll(
          '.ol-body,.ol-panel,.ol-panel button,.ol-paper,.ol-actions,.ol-recover,.ol-details,.ol-details small',
        ),
      ]
        .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 2)
        .map((e) => [e.className, e.clientWidth, e.scrollWidth]),
    );
    assert.deepEqual(wide, []);
  };
  const audit = async () => {
    const results = await new AxeBuilder({ page })
      .include('.ol-panel')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    assert.deepEqual(
      results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      [],
    );
  };
  return { page, context, at, control, click, requests, state, start, pay, recover, capture, layout, audit };
};
async function session(browser) {
  const f = await setup(browser),
    { page, context, at, control, click, requests, start, state, capture, audit, layout } = f;
  assert.deepEqual(requests, []);
  await expect(control('start')).toBeDisabled();
  const agree = at('.ol-offer input[type=checkbox]');
  await agree.check();
  await at('.ol-body .pc-switch button').last().click();
  await expect(agree).not.toBeChecked();
  await expect(control('start')).toContainText('SGD 6.90');
  await layout();
  await audit();
  await capture('offer');
  await start();
  await expect(control('pay')).toBeDisabled();
  await expect(control('lost')).toBeDisabled();
  await audit();
  await click('cancel');
  await state('cancelled');
  await expect(control('claim')).toHaveCount(0);
  await click('reset');
  await at('.ol-body .pc-switch button').first().click();
  await expect(control('start')).toContainText('MYR 19.90');
  await start();
  await click('decline');
  await state('declined');
  await expect(control('pay')).toHaveCount(0);
  await click('reset');
  await start();
  const saved = page.waitForEvent('download');
  await click('save');
  const down = await saved;
  const savedCode = await readFile(await down.path());
  const code = savedCode.toString().split('\n')[2];
  await down.delete();
  assert.equal(/^[a-f0-9]{32}$/.test(code), true);
  await expect(at('.ol-secret code')).toHaveCount(0);
  await click('show');
  assert.equal((await at('.ol-secret code').textContent()) === code, true);
  await click('show');
  await expect(at('.ol-secret code')).toHaveCount(0);
  await click('reset');
  await f.recover(code);
  await state('pending');
  await expect(control('backed')).not.toBeChecked();
  await click('show');
  await at('.pc-home-link').click();
  await at('[data-route=pair]').click();
  await expect(at('.ol-secret code')).toHaveCount(0);
  await control('backed').check();
  await click('lost');
  await expect(at('.ol-panel [role=alert]')).toBeVisible();
  await expect(at('[data-order-state]')).toHaveCount(0);
  await expect(control('pay')).toHaveCount(0);
  assert.equal(db.admin.report().pending, 1);
  const count = requests.length;
  await page.waitForTimeout(300);
  assert.equal(requests.length, count);
  await click('status');
  await state('paid');
  const receipt = page.waitForEvent('download');
  await click('receipt');
  const file = await receipt;
  const content = await readFile(await file.path(), 'utf8');
  assert.ok(content.includes('MYR 19.90') && !content.includes(code) && !content.includes('1990-05-15'));
  await file.delete();
  await context.setOffline(true);
  await click('claim');
  await expect(at('.ol-panel [role=alert]')).toBeVisible();
  await expect(at('.ol-paper')).toHaveCount(0);
  await expect(at('.pb-download')).toBeEnabled();
  await context.setOffline(false);
  await click('status');
  await click('claim');
  await expect(at('.ol-paper section')).toHaveCount(4);
  await expect(at('.ol-voices')).toHaveCount(0);
  await control('voices').check();
  await expect(at('.ol-voices p')).toHaveCount(2);
  await at('.pb-download').click();
  await control('voices').uncheck();
  await expect(at('.pb-confirm')).toHaveCount(0);
  await expect(at('.ol-voices')).toHaveCount(0);
  const prior = requests.length;
  await page.evaluate(() => {
    const create = URL.createObjectURL;
    URL.createObjectURL = (object) => {
      if (object.type !== 'application/epub+zip') return create.call(URL, object);
      URL.createObjectURL = create;
      throw new Error('Simulated local export failure');
    };
  });
  await at('.pb-download').click();
  await at('.pb-confirm').click();
  await expect(at('.pb-export [role=alert]')).toContainText('请重试或保存为 PDF');
  await expect(at('.ol-paper section')).toHaveCount(4);
  assert.equal(requests.length, prior);
  await capture('export-retry', '.pb-export');
  await click('download');
  await expect(at('.ol-panel [role=status]').last()).toContainText('本机登记');
  assert.equal(db.admin.report().cases.length, 1);
  db.admin.resolve(db.admin.report().cases[0].ticket);
  await click('status');
  await expect(at('[data-order=download]')).toBeVisible();
  await audit();
  await layout();
  await capture('paid', '.ol-body');
  const safe = await page.evaluate(async (credential) => {
    const urls = (
      await Promise.all(
        (await caches.keys()).map(async (name) => (await (await caches.open(name)).keys()).map((r) => r.url)),
      )
    ).flat();
    return (
      !urls.some((url) => url.includes('/order-lab/')) &&
      !JSON.stringify([localStorage, sessionStorage, urls, location.href]).includes(credential)
    );
  }, code);
  assert.equal(safe, true);
  await context.close();
  assert.equal(db.admin.report().totals[0].captured, 1990);
  const second = await setup(browser, 768);
  await importCode(second, savedCode);
  await second.state('paid');
  const loseReply = async (route) => {
    const res = await route.fetch();
    assert.equal(res.status(), 200);
    await route.abort('failed');
  };
  await second.page.route('**/order-lab/received', loseReply, { times: 1 });
  await second.click('claim');
  await expect(second.at('.ol-panel [role=alert]')).toBeVisible();
  await expect(second.control('pay')).toHaveCount(0);
  await second.click('status');
  await second.state('paid');
  await second.click('claim');
  await expect(second.at('.ol-paper section')).toHaveCount(4);
  await second.at('.pb-download').click();
  const recovered = second.page.waitForEvent('download');
  await second.at('.pb-confirm').click();
  const savedAgain = await recovered;
  const book = unzipSync(await readFile(await savedAgain.path()));
  const chapters = Object.entries(book)
    .filter(([key]) => key.endsWith('.xhtml'))
    .map(([, bytes]) => new TextDecoder().decode(bytes))
    .join(' ');
  assert.ok(workbook('zh-Hans').every((week) => chapters.includes(week.title)));
  assert.equal(chapters.includes(code), false);
  assert.equal(db.admin.report().totals[0].captured, 1990);
  await savedAgain.delete();
  await second.click('refund');
  await second.click('back');
  await second.state('paid');
  await second.page.route('**/order-lab/refund', loseReply, { times: 1 });
  await second.click('refund');
  await second.click('confirm');
  await expect(second.at('.ol-panel [role=alert]')).toBeVisible();
  await expect(second.control('receipt')).toHaveCount(0);
  await expect(second.at('.ol-paper')).toHaveCount(0);
  await second.click('status');
  await second.state('refunded');
  await expect(second.at('.ol-paper')).toHaveCount(0);
  await expect(second.control('claim')).toHaveCount(0);
  assert.equal(db.admin.report().totals[0].net, 0);
  await second.context.close();
  return 'Denied, cancelled, lost response, retry by lookup, manual and file recovery, failed export, successful re-download in a clean profile, support, opt-in and refund';
}

async function importCode({ page, at, control, click, requests, audit, layout }, file) {
  await click('mode');
  const before = requests.length;
  await control('file').dispatchEvent('cancel', { bubbles: true, cancelable: false });
  await expect(control('file')).toBeAttached();
  await expect(at('.pc[open]')).toHaveCount(1);
  let opened = 0;
  const count = () => opened++;
  page.on('filechooser', count);
  const choose = async (buffer) => {
    const [picker] = await Promise.all([page.waitForEvent('filechooser'), click('file')]);
    await picker.setFiles({ name: 'recovery.txt', mimeType: 'text/plain', buffer });
  };
  await choose(Buffer.from('not a code file'));
  await expect(at('.ol-offer [role=alert]')).toBeVisible();
  await expect(control('recover')).toBeDisabled();
  await choose(file);
  await expect(at('.ol-offer [role=status]')).toBeVisible();
  await expect(control('code')).toHaveAttribute('type', 'password');
  await expect(control('recover')).toBeEnabled();
  await expect(control('file')).toHaveValue('');
  await audit();
  await layout();
  await click('open');
  await click('open');
  await expect(control('recover')).toBeDisabled();
  await choose(file);
  await expect(control('recover')).toBeEnabled();
  page.off('filechooser', count);
  assert.equal(opened, 3);
  assert.equal(requests.length, before);
  await Promise.all([page.waitForRequest('**/order-lab/status'), click('recover')]);
  assert.deepEqual(requests.slice(before), ['status']);
}
async function edition(browser, locale, width, dark) {
  const { context, page, at, control, click, capture, start, pay, audit, layout } = await setup(
    browser,
    width,
  );
  if (locale !== 'zh-Hans') {
    await at('.pc-locale select').selectOption(locale);
    await click('open');
  }
  if (dark) await at('.pc-tools button').first().click();
  await layout();
  await audit();
  await capture('preview-' + locale);
  await start();
  await layout();
  await pay();
  await click('claim');
  await expect(at('.ol-paper section')).toHaveCount(4);
  await layout();
  await context.setOffline(true);
  await control('voices').check();
  await at('.pair-options summary').click();
  for (const part of ['letterA', 'letterB', 'family']) await at('[data-include=' + part + ']').check();
  await at('[data-read=workbook-voices]').click();
  await expect(at('.ol-paper')).toBeVisible();
  await layout();
  await capture('chapter-' + locale, '.ol-paper');
  await at('.pb-download').click();
  const downloaded = page.waitForEvent('download');
  await at('.pb-confirm').click();
  const file = await downloaded;
  const prefix = root + '/four-weeks-' + locale;
  await file.saveAs(prefix + '.epub');
  const zip = unzipSync(await readFile(prefix + '.epub'));
  const text = Object.entries(zip)
    .filter(([k]) => k.endsWith('.xhtml'))
    .map(([, v]) => new TextDecoder().decode(v))
    .join(' ');
  assert.ok(!/TEST-[0-9a-f-]{36}|1990-05-15|1993-05-04|data-order=/.test(text));
  for (const w of workbook(locale)) assert.ok(text.includes(w.title));
  await page.evaluate(() => (window.print = () => {}));
  await at('.pair-report .pc-report-print').click();
  await at('.pc-report-confirm').click();
  await page.emulateMedia({ media: 'print' });
  await expect(at('.pc-report-copy .ol-paper section')).toHaveCount(4);
  await expect(at('.pc-report-copy [data-order]')).toHaveCount(0);
  const pdf = await page.pdf({ format: 'A4', path: prefix + '.pdf', printBackground: true });
  assert.ok(pdf.length > 10000);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await page.emulateMedia({ media: 'screen' });
  await expect(at('.pc-report-copy')).toHaveCount(0);
  await context.close();
  return (
    locale +
    ' ' +
    width +
    'px ' +
    (dark ? 'dark' : 'light') +
    ' · opt-in workbook, offline EPUB and PDF without order controls'
  );
}
async function cross(browser) {
  const f = await setup(browser);
  const { context, at, start, pay, click, layout, state, page } = f;
  await start();
  const saved = page.waitForEvent('download');
  await click('save');
  const download = await saved;
  const bytes = await readFile(await download.path());
  await download.delete();
  await click('reset');
  await importCode(f, bytes);
  await state('pending');
  await pay();
  await click('claim');
  await expect(at('.ol-paper section')).toHaveCount(4);
  await layout();
  await click('refund');
  await click('confirm');
  await state('refunded');
  await expect(at('.ol-paper')).toHaveCount(0);
  await context.close();
  return 'File recovery, order, claim, refund and layout';
}

try {
  for (const engine of [chromium, webkit, firefox]) {
    const b = await engine.launch(engine === chromium ? { channel: 'chrome' } : {});
    const info = engine.name() + ' ' + b.version();
    const pass = (message) => {
      checks.push([info, message]);
      console.log('PASS', info, message);
    };
    try {
      if (engine === chromium) {
        pass(await session(b));
        for (const row of [
          ['zh-Hans', 390, false],
          ['en', 1440, true],
          ['ms', 768, false],
          ['ta', 320, true],
        ])
          pass(await edition(b, ...row));
      } else pass(await cross(b));
    } finally {
      await b.close();
    }
  }
  assert.deepEqual(errors, []);
  await writeFile(
    root + '/evidence.json',
    JSON.stringify(
      {
        mode: 'local synthetic only',
        timestamp: new Date().toISOString(),
        entry: sha(build.get('/index.html')),
        worker: sha(build.get('/sw.js')),
        checks,
      },
      null,
      2,
    ) + '\n',
  );
} finally {
  await site.close();
  db.close();
}
