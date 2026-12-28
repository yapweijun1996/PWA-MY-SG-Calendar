// Local-only preview. Serve the built files on a fresh origin for every run.
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { preview } from 'vite';

export async function chartBrowser(outDir, firstControl, engine = chromium) {
  const server = await preview({
    configFile: false,
    build: { outDir },
    preview: { host: '127.0.0.1', port: 0 },
  });
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
  const entry = origin + '/#charts';
  const browser = await engine
    .launch(engine === chromium ? { channel: 'chrome' } : {})
    .catch(async (error) => {
      await server.close();
      throw error;
    });
  const errors = [];
  const contexts = [];
  async function open(options = {}) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 960 },
      locale: 'zh-CN',
      ...options,
    });
    contexts.push(context);
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.on('pageerror', (e) => errors.push(e.message));
    context.on('request', (request) => {
      const url = new URL(request.url());
      if (
        url.origin !== origin ||
        request.method() !== 'GET' ||
        url.searchParams.has('date') ||
        /2024-02-10|1988-02-15|2023-04-05|1984-11-23|Asia%2F|Asia\//.test(request.url())
      )
        errors.push('Unexpected chart request');
    });
    await page.goto(entry);
    await page.locator(firstControl).waitFor();
    return page;
  }

  async function fits(page, label) {
    const overflow = await page.locator('dialog.pc').evaluate((node) => {
      const nodes = [
        node,
        ...node.querySelectorAll(
          'button,.pc-panel,.pc-layout,.pc-nav,.pc-width, .zw-chart,.bz-chart, .pc-rule,.pc-fields,.dy-layer,.zw-layers,.zw-cycle',
        ),
      ];
      return nodes
        .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
        .map((el) => [el.className, el.scrollWidth, el.clientWidth]);
    });
    if (overflow.length) {
      errors.push(label + ' overflow ' + JSON.stringify(overflow));
      console.error(errors.at(-1));
    }
  }
  async function audit(page) {
    const issues = (
      await new AxeBuilder({ page })
        .include('dialog.pc')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
    ).violations;
    assert.deepEqual(
      issues.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      [],
    );
  }

  // Ignore the calendar's independent download of the two public date packs.
  async function stored(page) {
    return page.evaluate(async () => {
      const read = (request) =>
        new Promise((resolve, reject) => {
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
      const db = await read(indexedDB.open('my-sg-calendar'));
      const state = db.transaction('state').objectStore('state');
      const [keys, values] = await Promise.all([read(state.getAllKeys()), read(state.getAll())]);
      db.close();
      const urls = await Promise.all(
        (await caches.keys()).map(async (key) =>
          (await (await caches.open(key)).keys()).map((req) => req.url),
        ),
      );
      return {
        local: { ...localStorage },
        session: { ...sessionStorage },
        caches: urls.flat().sort(),
        state: keys.flatMap((k, i) => (['chinese', 'holidays'].includes(k) ? [] : [[k, values[i]]])),
      };
    });
  }

  async function close() {
    for (const context of contexts) await context.close();
    await browser.close();
    await server.close();
  }

  return { origin, entry, browser, errors, open, fits, audit, stored, close };
}
