// Exercise a real quota failure on a disposable loopback origin. Never change
// storage limits or inspect a database in a user's browser profile.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, expect } from '@playwright/test';
import { mobileVault } from './chart-vault-fixture.mjs';

export async function verifyVaultQuota({ args, dir, origin, output, build }) {
  assert.match(origin, /^https:\/\/127\.0\.0\.1:\d+$/);
  const profile = await mkdtemp(join(dir, 'quota-'));
  const phrase = randomUUID();
  const evidence = { date: new Date().toISOString(), build };
  const errors = [];
  async function visit(step) {
    // Reopening avoids a still-valid write reservation from the previous save.
    const context = await chromium.launchPersistentContext(profile, {
      channel: 'chrome',
      args,
      locale: 'zh-CN',
      viewport: { width: 390, height: 844 },
    });
    try {
      const page = context.pages()[0] ?? (await context.newPage());
      page.on('pageerror', (e) => errors.push(e.name));
      const at = (s) => page.locator(s);
      const vault = mobileVault(page, origin, phrase);
      const { fingerprint, original } = vault;
      if (step === 'limited') {
        const cdp = await context.newCDPSession(page);
        await cdp.send('Storage.overrideQuotaForOrigin', { origin, quotaSize: 1 });
        const { usage, quota, overrideActive } = await cdp.send('Storage.getUsageAndQuota', { origin });
        assert.ok(overrideActive && quota === 1 && usage > quota);
        evidence.limit = { usage, quota, overrideActive };
      }
      if (step === 'create') {
        evidence.before = await vault.create(build);
        return;
      }
      await vault.open(build, 'second');
      await original();
      assert.equal(await fingerprint(), evidence.before);
      await at('#vault-nickname').fill('Fixture B');
      await at('.pc-vault-save').click();
      if (step === 'limited') {
        const alert = at('.pc-vault [role=alert]');
        await expect(alert).toContainText('未保存更改');
        await original();
        await alert.scrollIntoViewIfNeeded();
        await page.screenshot({ path: join(output, 'quota.png') });
        evidence.afterFailure = await fingerprint();
        assert.equal(evidence.afterFailure, evidence.before);
        await vault.open(build, 'second');
        await original();
        evidence.afterReopen = await fingerprint();
        assert.equal(evidence.afterReopen, evidence.before);
      } else {
        await expect(at('.pc-vault li')).toHaveCount(2);
        await expect(at('.pc-vault li').last()).toContainText('Fixture B');
        evidence.afterRetry = await fingerprint();
        assert.notEqual(evidence.afterRetry, evidence.before);
      }
    } finally {
      await context.close();
    }
  }
  try {
    await visit('create');
    await visit('limited');
    await visit('retry');
    assert.deepEqual(errors, []);
    await writeFile(join(output, 'mobile-quota.json'), JSON.stringify(evidence, null, 2) + '\n');
    console.log('PASS A real quota error leaves the encrypted favorite unchanged until explicit retry.');
  } finally {
    await rm(profile, { recursive: true, force: true });
  }
}
