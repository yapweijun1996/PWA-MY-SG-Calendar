import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { expect } from '@playwright/test';

// Run only in a disposable test profile. Never inspect a user's vault.
export async function readTestVault(page) {
  const encrypted = await page.evaluate(async () => {
    const request = (r) =>
      new Promise((resolve, reject) => {
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(new Error('Vault read error'));
      });
    const db = await request(indexedDB.open('my-sg-calendar-chart-vault'));
    try {
      return await request(db.transaction('encrypted').objectStore('encrypted').get('profiles'));
    } finally {
      db.close();
    }
  });
  assert.equal(typeof encrypted, 'string');
  return encrypted;
}

export function mobileVault(page, origin, phrase) {
  assert.match(origin, /^https:\/\/127\.0\.0\.1:\d+$/);
  const at = (s) => page.locator(s);
  const fingerprint = async () =>
    createHash('sha256')
      .update(await readTestVault(page))
      .digest('hex');
  async function original() {
    await expect(at('.pc-vault li')).toHaveCount(1);
    await expect(at('.pc-vault li')).toContainText('Fixture A');
    await expect(at('.pc-vault-favorite')).toHaveAttribute('aria-pressed', 'true');
  }
  async function open(build, step) {
    await page.goto('about:blank');
    await page.goto(origin + (step === 'restore' ? '/#home' : '/#charts'));
    await expect(at('meta[name=chart-build]')).toHaveAttribute('content', build);
    await at('.pc-install [data-ready=true]').waitFor();
    if (step !== 'restore') {
      await at('#birth-city').selectOption('SG');
      await at('#birth-date').fill(step === 'create' ? '1998-02-12' : '2000-05-16');
      await at('[name=precision]').first().check();
      await at('#birth-time').fill('12:30');
      await at('.pc-go').click();
    }
    await at('.pc-vault-toggle').click();
    await at('#vault-passphrase').fill(phrase);
    if (step === 'create') await at('#vault-confirm').fill(phrase);
    await at('.pc-vault-unlock').click();
    await at('.pc-vault-lock').waitFor();
  }
  async function create(build) {
    await open(build, 'create');
    await at('#vault-nickname').fill('Fixture A');
    await at('.pc-vault-save').click();
    await at('.pc-vault-favorite').click();
    await original();
    return fingerprint();
  }
  async function restore(build, expected) {
    await open(build, 'restore');
    await original();
    await at('.pc-vault-load').click();
    await expect(at('.pc-review dl')).toContainText('1998年2月12日');
    await expect(at('.pc-review dl')).toContainText('12:30');
    await expect(at('.pc-review dl')).toContainText('Asia/Singapore');
    await at('.pc-go').click();
    await expect(at('.bz-chart')).toBeVisible();
    await expect(at('.bz-chart tbody td span[lang=zh-Hans]')).toHaveText([
      '戊',
      '甲',
      '庚',
      '壬',
      '寅',
      '寅',
      '寅',
      '午',
    ]);
    const digest = await fingerprint();
    assert.equal(digest, expected);
    return digest;
  }
  return { create, restore, open, original, fingerprint };
}
