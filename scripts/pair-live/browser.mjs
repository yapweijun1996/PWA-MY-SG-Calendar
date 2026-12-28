import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium, expect, firefox, webkit } from '@playwright/test';
import { startLivePreview } from './local.mjs';

// This exercise always provides a local stub, even if a developer's shell has
// a real provider key. No capture permissions, network service or sound needed.
const root = fileURLToPath(new URL('../../target/guide-preview', import.meta.url));
const marker = 'local-browser-sentinel';
const silence = Buffer.alloc(4800).toString('base64');
const viewport = { width: 390, height: 844 };

async function exercise(browser, engine, enabled) {
  const calls = [],
    requests = [],
    errors = [];
  let cancelled = 0;
  const server = await startLivePreview({
    root,
    apiKey: enabled ? marker : undefined,
    async ask({ question, locale, context, emit, signal }) {
      calls.push({ question, locale, context });
      if (question === '失败') throw Error(marker);
      emit({ type: 'text', text: '本地测试' });
      emit({ type: 'audio', data: silence });
      if (question === '停止' || question === '关闭') {
        await new Promise((resolve) => {
          const abort = () => {
            cancelled++;
            resolve();
          };
          if (signal.aborted) abort();
          else signal.addEventListener('abort', abort, { once: true });
        });
        emit({ type: 'text', text: 'late-reply' });
        return;
      }
      emit({ type: 'text', text: '已完成。' });
    },
  });
  const context = await browser.newContext({
    locale: 'zh-CN',
    viewport,
    hasTouch: true,
    isMobile: engine !== firefox,
    reducedMotion: 'reduce',
  });
  try {
    await context.route('**/*', (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if (
        url.origin !== server.origin ||
        url.search ||
        /1990-05-15|1993-05-04|Asia\b/.test(req.url()) ||
        (req.method() !== 'GET' && url.pathname !== '/_guide/ask')
      ) {
        errors.push('Unexpected request');
        return route.abort();
      }
      const referer = req.headers().referer;
      if (
        url.pathname.startsWith('/_guide/') &&
        (req.headers().cookie || (referer && (req.method() !== 'POST' || referer !== server.origin + '/')))
      )
        errors.push('Unexpected referrer or credentials');
      if (url.pathname.startsWith('/_guide/'))
        requests.push({ path: url.pathname, method: req.method(), data: req.postData() });
      return route.continue();
    });
    await context.routeWebSocket('**/*', (socket) => {
      errors.push('Browser socket');
      return socket.close();
    });
    const p = await context.newPage();
    p.on('pageerror', () => errors.push('Browser error'));
    p.setDefaultTimeout(16000);
    const at = (selector) => p.locator(selector);
    const tap = (selector) => at(selector).tap();
    const action = (name) => '[data-guide-action="' + name + '"]';
    const tray = at('.pair-guide-tray'),
      box = at('.pair-live-body blockquote'),
      input = at('.pair-live-body input');
    const send = '[data-live-send]';
    await p.goto(server.origin + '/#pair');
    await tap('.pair-sample');
    await tap('.pair-go');
    await tap('.pair-guide-button');
    await tap(action('next'));
    const excerpt = await at('[data-guide-spot="finding"]').innerText();
    const explanation = await at('.pair-guide-line p').innerText();
    assert.deepEqual(requests, []);
    await tap(action('ask'));
    await expect(box).toHaveText(excerpt + '\n' + explanation);
    await expect(at('[data-live-title]')).toBeFocused();
    if (!enabled) {
      await expect(at('.pair-live-body')).toContainText('本机未连接');
      await expect(at(send)).toHaveCount(0);
      await expect(input).toHaveCount(0);
      assert.equal(requests.length, 1);
      assert.equal(requests[0].method, 'GET');
      assert.deepEqual(calls, []);
    } else {
      await expect(input).toBeEditable();
      await expect(at('.pair-live-body')).toContainText('Google');
      await expect(at('.pair-live-body')).toContainText('收费');
      await input.fill('   ');
      await expect(at(send)).toBeDisabled();
      assert.equal(requests.filter((r) => r.method === 'POST').length, 0);
      // Separate device audio startup (before the request) from the
      // response assertions. A successful tap alone proves neither.
      async function submit(value) {
        const before = calls.length;
        await input.fill(value);
        await tap(send);
        await expect.poll(() => calls.length, { timeout: 20000 }).toBe(before + 1);
        assert.equal(calls[before].question, value);
      }
      const question = '这组字表示什么？';
      await submit(question);
      await expect(at('[data-live-answer]')).toHaveText('本地测试已完成。', { timeout: 12000 });
      await expect(input).toBeEditable();
      const payload = { locale: 'zh-Hans', context: excerpt + '\n' + explanation, question };
      assert.deepEqual(calls, [payload]);
      const sent = requests.filter((r) => r.method === 'POST');
      assert.equal(sent.length, 1);
      assert.deepEqual(JSON.parse(sent[0].data), payload);
      assert.doesNotMatch(sent[0].data, /新加坡|吉隆坡|1990|1993|local-browser-sentinel/);
      for (const [i, q] of ['停止', '关闭'].entries()) {
        await submit(q);
        await expect(at('[data-live-answer]')).toHaveText('本地测试');
        if (i === 0) await tap('[data-live-stop]');
        else await p.keyboard.press('Escape');
        await expect.poll(() => cancelled, { timeout: 10000 }).toBe(i + 1);
        await expect(tray).not.toContainText('late-reply');
      }
      await expect(tray).toHaveAttribute('data-guide-step', '2');
      await expect(at(action('toggle'))).toHaveAttribute('data-paused', 'true');
      await tap(action('ask'));
      await submit('失败');
      await expect(tray.locator('[role=alert]')).toBeVisible();
      await expect(tray).not.toContainText(marker);
      await expect(input).toBeEditable();
    }
    await p.keyboard.press('Escape');
    await expect(at(action('toggle'))).toBeFocused();
    await tap(action('close'));
    await expect(tray).toHaveCount(0);
    assert.deepEqual(errors, []);
    const saved = await p.evaluate(async () => ({
      registrations: (await navigator.serviceWorker.getRegistrations()).length,
      caches: await caches.keys(),
      local: JSON.stringify(localStorage),
      session: JSON.stringify(sessionStorage),
    }));
    assert.equal(saved.registrations, 0);
    assert.deepEqual(saved.caches, []);
    assert.doesNotMatch(
      saved.local + saved.session,
      /local-browser-sentinel|这组字表示什么|本地测试|庚辰|乙酉|1990-05-15|1993-05-04/,
    );
    console.log(
      'PASS',
      engine.name(),
      enabled ? 'local stream, consent, payload, cancellation, failure, storage' : 'missing key stays local',
    );
  } finally {
    await context.close();
    await server.close();
  }
}
for (const engine of [chromium, webkit, firefox]) {
  const browser = await engine.launch(engine === chromium ? { channel: 'chrome' } : {});
  try {
    await exercise(browser, engine, false);
    await exercise(browser, engine, true);
  } finally {
    await browser.close();
  }
}
