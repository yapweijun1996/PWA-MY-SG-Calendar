import { pairPanels } from './pair-panel-flows.mjs';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { expect } from '@playwright/test';
import { readTestVault } from './chart-vault-fixture.mjs';

export async function extensions(page, { audit, fit, shot, pdf }) {
  const at = (s) => page.locator(s);
  const press = (selector) => at(selector).click();
  const go = () => press('.pc-go');
  const edit = () => press('.pc-edit');
  const choose = async (year, month, day) => {
    await at('#birth-year').fill(year);
    await at('#birth-year').press('Enter');
    await at('#birth-month').selectOption(month);
    await at('#birth-day').selectOption(day);
  };
  const vault = () => press('.pc-vault-toggle');
  const secret = randomUUID();
  const unlock = async (initial = false) => {
    await at('#vault-passphrase').fill(secret);
    if (initial) await at('#vault-confirm').fill(secret);
    await press('.pc-vault-unlock');
    await at('.pc-vault-lock').waitFor();
  };
  const save = async (name) => {
    await at('#vault-nickname').fill(name);
    await press('.pc-vault-save');
    await expect(at('.pc-vault li').filter({ hasText: name })).toHaveCount(1);
  };
  await page.setViewportSize({ width: 390, height: 844 });
  await at('.pc-locale select').selectOption('zh-Hans');
  await expect(at('#birth-year')).toHaveAttribute('role', 'combobox');
  await press('#birth-year-toggle');
  const years = at('#birth-year-listbox [role=option]');
  await expect(years).toHaveCount(201);
  await expect(years.first()).toHaveAttribute('data-year', '1900');
  await expect(years.last()).toHaveAttribute('data-year', '2100');
  await at('#birth-year').fill('199');
  await expect(years).toHaveCount(10);
  await press('#birth-year-listbox [data-year="1994"]');
  await expect(at('#birth-year')).toHaveValue('1994');
  await expect(at('#birth-year-listbox')).toHaveCount(0);
  await press('#birth-year-clear');
  await expect(at('#birth-year')).toHaveValue('');
  await at('#birth-city').selectOption('SG');
  await at('[name=precision]').first().check();
  await at('#birth-time').fill('23:45');
  await at('#birth-date').fill('1981-12-31');
  await go();
  await expect(at('.pc-private [role=alert]')).toContainText('不存在');
  await at('#birth-date').fill('1945-09-11');
  await go();
  await expect(at('.pc-private [role=alert]')).toContainText('两次');
  await at('#birth-time').fill('12:00');
  for (const [date, offset] of [
    ['1900-01-01', 'UTC+06:55:25'],
    ['2100-12-31', 'UTC+08:00'],
    ['1944-04-20', 'UTC+09:00'],
    ['1970-01-08', 'UTC+07:30'],
  ]) {
    await at('#birth-date').fill(date);
    await go();
    await expect(at('.pc-review dl')).toContainText(offset);
    if (date.startsWith('1970')) await shot('historical', '.pc-review');
    await edit();
  }
  await press('[data-calendar=lunar]');
  await choose('2023', '02', '15');
  await at('#birth-leap').check();
  await fit('leap birth');
  await shot('lunar', '.pc-birth-date');
  await audit();
  await go();
  await expect(at('.pc-review dl')).toContainText('2023年4月5日');
  await expect(at('.pc-review dl')).toContainText('闰月');
  await vault();
  await unlock(true);
  await save('Fixture ALPHA');
  await press('.pc-vault-favorite');
  await expect(at('.pc-vault-favorite')).toHaveAttribute('aria-pressed', 'true');
  await audit();
  await press('.pc-vault-lock');
  await edit();
  await at('#birth-date').fill('1970-01-08');
  await go();
  await expect(at('.pc-review dl')).toContainText('UTC+07:30');
  await vault();
  await unlock();
  await save('Fixture BETA');
  await at('.pc-vault-partner').last().click();
  await expect(at('.pc-vault-partner').last()).toHaveAttribute('aria-pressed', 'true');
  await shot('profiles', '.pc-vault-panel');
  await fit('profiles');
  await press('.pc-vault-lock');
  await press('.pc-end');
  const entry = new URL('/#charts', page.url()).href;
  await page.goto('about:blank');
  await page.goto(entry);
  await expect(at('#birth-date')).toHaveValue('');
  await at('.pc-locale select').selectOption('zh-Hans');
  const encrypted = await readTestVault(page);
  for (const value of [secret, 'Fixture', '2023-04-05', '1970-01-08']) assert.ok(!encrypted.includes(value));
  await vault();
  await at('#vault-passphrase').fill(randomUUID());
  await press('.pc-vault-unlock');
  await expect(at('.pc-vault [role=alert]')).toBeVisible();
  await expect(at('.pc-vault-load')).toHaveCount(0);
  await unlock();
  await expect(at('.pc-vault-load')).toHaveCount(2);
  for (const [filter, name] of [
    ['partner', 'Fixture BETA'],
    ['favorite', 'Fixture ALPHA'],
  ]) {
    await at('.pc-vault-filter').selectOption(filter);
    await expect(at('.pc-vault li')).toHaveCount(1);
    await expect(at('.pc-vault li')).toContainText(name);
  }
  await at('.pc-vault-filter').selectOption('all');
  await at('.pc-vault li').filter({ hasText: 'Fixture ALPHA' }).locator('.pc-vault-load').click();
  await expect(at('.pc-review dl')).toContainText('2023年4月5日');
  await expect(at('.pc-review dl')).toContainText('闰月');
  await vault();
  await unlock();
  await at('.pc-vault li').filter({ hasText: 'Fixture BETA' }).locator('.pc-vault-load').click();
  await expect(at('.pc-review dl')).toContainText('1970年1月8日');
  await expect(at('.pc-vault-panel')).toHaveCount(0);
  await go();
  await at('.bz-chart').waitFor();
  await press('.bd-toggle');
  await expect(at('.bs-table li')).toHaveCount(5);
  await expect(at('.br-groups section')).toHaveCount(3);
  await expect(at('.bs-element')).toHaveCount(5);
  await at('.bs-element').last().click();
  await expect(at('.bs-element[aria-pressed=true]')).toContainText('水');
  await expect(at('.bs-evidence')).toContainText('水');
  await shot('strength', '.bs-month');
  await at('.dy-directions button').first().click();
  await press('.bs-toggle');
  const steps = at('.bs-steps button');
  await expect(steps).toHaveCount(8);
  await steps.nth(3).click();
  await expect(steps.nth(3)).toHaveAttribute('aria-pressed', 'true');
  await expect(at('.bs-comparison select option')).toHaveCount(7);
  await at('.bs-comparison select').selectOption('7');
  for (const [i, step] of [3, 7].entries()) {
    const name = await steps.nth(step).locator('strong').innerText();
    await expect(at('.bs-pair h4').nth(i)).toContainText(name);
  }
  await shot('decades', '.bs-comparison');
  await fit('decades');
  await audit();
  await at('.dy-directions button').last().click();
  await expect(at('.bs-comparison')).toHaveCount(0);
  await press('#tab-ziwei');
  await go();
  await at('.zw-map').waitFor();
  await press('.zw-launch');
  await expect(at('.zw-flight .zw-trace')).toHaveCount(4);
  const path = at('.zw-flight-map');
  const route = at('.zw-flight .zw-depth-row')
    .filter({ has: at('.zw-jump') })
    .first();
  await route.locator('.zw-trace').click();
  const from = await path.getAttribute('data-from');
  const to = await path.getAttribute('data-to');
  assert.ok(from && to && from !== to);
  await expect(at('.zw-map [data-kind=flight]')).toHaveCount(2);
  await shot('flight', '.zw-route');
  await press('.zw-continue');
  await expect(at('.zw-trail')).toBeVisible();
  await press('.zw-back');
  await expect(path).toHaveAttribute('data-from', from);
  await route.locator('.zw-trace').click();
  await route.locator('.zw-jump').click();
  await expect(at('[data-flow=in]')).toHaveAttribute('aria-pressed', 'true');
  await expect(path).toHaveAttribute('data-from', from);
  await expect(path).toHaveAttribute('data-to', to);
  await shot('incoming', '.zw-flight');
  await audit();
  await press('.zw-jump-opposite');
  await expect(path).toHaveAttribute('data-from', String((Number(to) + 6) % 12));
  await press('[data-flow=self]');
  await expect(at('[data-flow=self]')).toHaveAttribute('aria-pressed', 'true');
  await press('[data-flow=out]');
  await press('.zw-layers summary');
  for (const layer of ['decade', 'annual']) await press('[data-layer=' + layer + ']');
  await at('.zw-direction select').selectOption('forward');
  await at('.zw-year select').selectOption('2039');
  await press('.zw-compare [data-anchor=decade]');
  await press('.zw-compare [data-scope=all]');
  await expect(at('.zw-compare tr[data-palace]')).toHaveCount(12);
  await expect(at('.zw-compare td[data-column=annual]')).toHaveCount(12);
  await shot('overlay', '.zw-compare');
  await fit('flights');
  console.log('PASS Five seasonal states, independent decade comparison and linked flight directions');
  await press('.tl-toggle');
  const clock = at('.tl-controls input[type=date]');
  await clock.fill('2026-02-17');
  await expect(at('.tl-day')).toHaveCount(28);
  await expect(at('.tl-day[aria-pressed=true]')).toHaveAttribute('data-date', '2026-02-17');
  await press('.tl-next-month');
  await expect(clock).toHaveValue('2026-03-17');
  await press('.tl-prev-month');
  await press('.tl-day[data-date="2026-02-16"]');
  await page.keyboard.press('ArrowRight');
  await expect(clock).toHaveValue('2026-02-17');
  await expect(at('.tl-reading [data-source=bazi]')).toHaveCount(3);
  await expect(at('.tl-reading [data-source=ziwei]')).toHaveCount(3);
  await shot('reading-calendar', '.tl-calendar');
  await expect(at('.tl-context')).toContainText('2026-02-17');
  await expect(at('.tl-cards [data-pillar]')).toHaveCount(3);
  await expect(at('.tl-cards [data-palace]')).toHaveCount(3);
  const units = at('.tl-controls .pc-switch button');
  for (const [i, date] of ['2027-02-17', '2027-03-17', '2027-03-18'].entries()) {
    await units.nth(i).click();
    await at('.tl-strip button').nth(3).click();
    await expect(at('.tl-context')).toContainText(date);
  }
  await shot('timeline', '.pc-timeline');
  await audit();
  for (const [width, locale] of [
    [320, 'ta'],
    [390, 'ms'],
    [768, 'en'],
    [1280, 'zh-Hans'],
  ]) {
    await page.setViewportSize({ width, height: 844 });
    await at('.pc-locale select').selectOption(locale);
    await fit('timeline ' + locale);
  }
  await at('.tl-cards [data-pillar]').nth(1).click();
  await expect(at('#tab-bazi')).toHaveAttribute('aria-selected', 'true');
  await at('.tl-cards [data-palace]').nth(1).click();
  await expect(at('#tab-ziwei')).toHaveAttribute('aria-selected', 'true');
  await press('#tab-pair');
  await press('.pc-pair-vault-toggle');
  await at('#pair-vault-passphrase').fill(secret);
  await press('.pc-pair-vault-unlock');
  await expect(at('.pc-pair-vault-select')).toHaveCount(2);
  await press('.pc-pair-vault-swap');
  await press('.pc-pair-vault-load');
  await expect(at('.pair-member').first()).toContainText('1970-01-08');
  await expect(at('.pair-member').last()).toContainText('2023-04-05');
  await expect(at('.pc-pair-vault-lock')).toHaveCount(0);
  await press('#tab-ziwei');
  await press('#tab-pair');
  await expect(at('.pair-member').first()).toContainText('1970-01-08');
  await expect(at('.pair-member').last()).toContainText('2023-04-05');
  await expect(at('.pair-day')).toHaveCount(0);
  await press('.pair-clear');
  for (const [i, name] of ['Fixture ALPHA', 'Fixture BETA'].entries()) {
    await at('.pair-member').nth(i).click();
    await vault();
    await unlock();
    await expect(at('.pc-vault-delete,.pc-vault-save')).toHaveCount(0);
    await at('.pc-vault li').filter({ hasText: name }).locator('.pc-vault-load').click();
    await expect(at('.pair-member').nth(i)).toContainText(i ? '1970-01-08' : '2023-04-05');
    await expect(at('#vault-passphrase')).toHaveCount(0);
  }
  await press('.pair-go');
  await expect(at('.pair-day')).toBeVisible();
  const saveHistory = async (count) => {
    await press('.pc-history-toggle');
    await at('#history-passphrase').fill(secret);
    await press('.pc-history-unlock');
    await expect(at('.pc-history-save')).toBeDisabled();
    await at('.pc-history-consent').check();
    await press('.pc-history-save');
    await expect(at('.pc-history-open')).toHaveCount(count);
    await at('.pc-history-open').first().click();
    await expect(at('.pc-history-text')).toBeVisible();
  };
  await press('[data-open=report]');
  await press('.pair-options summary');
  await at('[data-include=relationship]').check();
  await press('[data-read=cover]');
  await saveHistory(1);
  await expect(at('.pc-history-text')).toContainText('表达关心、协调时间与尊重界限');
  await expect(at('.pc-history-text')).not.toContainText('1970-01-08');
  await press('.pc-home-link');
  await press('.pc-resume');
  await expect(at('.pc-history-text')).toHaveCount(0);
  await press('#tab-ziwei');
  await press('.pc-report-toggle');
  await at('.pc-report-content [data-path]').check();
  await saveHistory(2);
  await expect(at('.pc-history-text')).toContainText('事业、财富');
  await shot('history', '.pc-history-entries');
  await fit('history');
  await audit();
  await press('.pc-history-lock');
  await press('.pc-end');
  await page.goto('about:blank');
  await page.goto(new URL('/#home', entry).href);
  await vault();
  await unlock();
  await expect(at('.pc-history-open')).toHaveCount(2);
  await at('.pc-history-open').last().click();
  await expect(at('.pc-history-text')).toContainText('表达关心、协调时间与尊重界限');
  await press('.pc-backup-toggle');
  const download = page.waitForEvent('download');
  await press('.pc-backup-download');
  const stream = await (await download).createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const backup = Buffer.concat(chunks);
  for (const field of ['1970-01-08', 'Fixture', '磨合', '表达关心、协调时间与尊重界限', secret])
    assert.ok(!backup.toString().includes(field));
  await at('.pc-history-delete').first().click();
  await press('.pc-history-cancel');
  await expect(at('.pc-history-open')).toHaveCount(2);
  for (const n of [1, 0]) {
    await at('.pc-history-delete').first().click();
    await press('.pc-history-confirm');
    await expect(at('.pc-history-open')).toHaveCount(n);
  }
  console.log('PASS Encrypted favorites, partner filter, private history opt-in, reload, hiding, deletion');
  await at('.pc-vault-delete').first().click();
  await press('.pc-vault-cancel');
  await expect(at('.pc-vault-load')).toHaveCount(2);
  for (let remaining = 1; remaining >= 0; remaining--) {
    await at('.pc-vault-delete').first().click();
    await press('.pc-vault-confirm');
    await expect(at('.pc-vault li')).toHaveCount(remaining);
  }
  await press('.pc-backup-toggle');
  const pendingPhrase = randomUUID();
  await at('.pc-backup-phrase').fill(pendingPhrase);
  await at('.pc-backup-file').dispatchEvent('cancel', { bubbles: true, cancelable: false });
  await expect(at('.pc-backup-file')).toBeVisible();
  await expect(at('.pc-backup-toggle')).toHaveAttribute('aria-expanded', 'true');
  assert.equal((await at('.pc-backup-phrase').inputValue()) === pendingPhrase, true);
  const validate = async (phrase) => {
    await at('.pc-backup-file').setInputFiles({
      name: 'backup.json',
      mimeType: 'application/json',
      buffer: backup,
    });
    await at('.pc-backup-phrase').fill(phrase);
    await press('.pc-backup-check');
  };
  await validate(randomUUID());
  await expect(at('.pc-backup [role=alert]')).toBeVisible();
  await validate(secret);
  await expect(at('.pc-backup-review')).toContainText('档案 2');
  await press('.pc-backup-cancel');
  await expect(at('.pc-vault-load')).toHaveCount(0);
  await validate(secret);
  await shot('restore', '.pc-backup');
  await press('.pc-backup-confirm');
  await expect(at('.pc-vault-load')).toHaveCount(2);
  await expect(at('.pc-history-open')).toHaveCount(2);
  await press('.pc-vault-lock');
  await vault();
  await unlock();
  await expect(at('.pc-vault-favorite[aria-pressed=true]')).toHaveCount(1);
  await expect(at('.pc-vault-partner[aria-pressed=true]')).toHaveCount(1);
  await press('.pc-backup-toggle');
  await validate(secret);
  await expect(at('.pc-backup [role=status]')).toContainText('无需恢复');
  for (const n of [1, 0]) {
    await at('.pc-history-delete').first().click();
    await press('.pc-history-confirm');
    await expect(at('.pc-history-open')).toHaveCount(n);
    await at('.pc-vault-delete').first().click();
    await press('.pc-vault-confirm');
    await expect(at('.pc-vault li')).toHaveCount(n);
  }
  console.log('PASS Encrypted download, rejected phrase, cancelled preview, restore and duplicate check');
  await press('.pc-end');
  const link = new URL('/#pair', entry).href;
  await page.goto('about:blank');
  await page.goto(link);
  await expect(at('#tab-pair')).toHaveAttribute('aria-selected', 'true');
  await expect(at('.pair-go')).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('couple');
  await press('.pair-sample');
  await press('.pair-go');
  const day = at('.pair-day');
  await expect(day).toHaveAttribute('data-summary', 'union');
  await expect(day.locator('.pair-start')).toBeInViewport({ ratio: 1 });
  await expect(day.locator('.pair-reason')).not.toHaveAttribute('open', '');
  const context = day.locator('.pair-intent select');
  const depth = day.locator('.pair-intent .pc-switch button');
  const gridText = await at('.pair-cross table').innerText();
  const openingText = await day.locator('.pair-opening-ask').innerText();
  await expect(context).toHaveValue('open');
  await expect(depth.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(day.locator('h2')).toHaveText('两个人配不配？');
  for (const scenario of ['introduce', 'unattached', 'consider', 'together']) {
    await context.selectOption(scenario);
    await expect(day.locator('.pair-opening-ask')).not.toHaveText(openingText);
    await expect(day.locator('.pair-opening-ask')).not.toContainText(/婚宴|预算|先订日子|改签|各自想办/);
    assert.equal(await at('.pair-cross table').innerText(), gridText);
  }
  await context.selectOption('open');
  assert.equal(await day.locator('.pair-opening-ask').innerText(), openingText);
  await depth.last().click();
  await expect(day.locator('.pair-reason')).toHaveAttribute('open', '');
  await expect(day.locator('.pair-glyphs strong').first()).toBeVisible();
  await depth.first().click();
  await expect(day.locator('.pair-reason')).not.toHaveAttribute('open', '');
  await press('.pair-reason summary');
  await expect(day.locator('.pair-exchange')).toContainText('正财');
  await expect(day).toContainText('天干五合');
  await expect(day).toContainText('地支六合');
  await press('.pair-reason summary');
  await press('.pair-start');
  await expect(at('.pair-layer-overview .pair-section-title')).toBeFocused();
  await press('.pair-section-bar button');
  await expect(at('.pair-shortcuts [data-open=overview]')).toBeFocused();
  await expect(at('.pair-shortcuts [data-topic-group]')).toHaveCount(4);
  const cells = at('.pair-cross table button');
  await expect(cells).toHaveCount(16);
  await at('.pair-cross [data-links="0"][data-missing=false]').first().click();
  await expect(at('.pair-detail')).toContainText('不能说两个人不合');
  await press('.pair-to-start');
  await expect(day.locator('h2')).toBeFocused();
  await cells.nth(7).click();
  await expect(at('.pair-detail')).toContainText('相刑线索');
  await expect(at('.pair-detail')).toContainText('地支六合');
  await shot('couple-day', '.pair-day');
  await shot('couple-cross', '.pair-cross');
  await pairPanels(page, { audit, fit, shot, pdf });
  await audit();
  await press('.pc-tools button.pc-text');
  await audit();
  for (const [width, lang] of [
    [320, 'ta'],
    [390, 'en'],
    [768, 'ms'],
    [1280, 'zh-Hans'],
  ]) {
    await page.setViewportSize({ width, height: 844 });
    await at('.pc-locale select').selectOption(lang);
    await fit('couple ' + lang);
  }
  await press('.pair-swap');
  await expect(day).toHaveCount(0);
  await press('.pair-go');
  await expect(day).toHaveAttribute('data-summary', 'union');
  await expect(at('.pair-glyphs strong').first()).toHaveText('乙酉');
  await page.setViewportSize({ width: 320, height: 740 });
  await at('.pair-member').first().click();
  await fit('couple editor');
  await audit();
  await at('input[name=precision]').last().check();
  await go();
  await expect(at('.pair-rule')).not.toHaveAttribute('open', '');
  await expect(at('.pair-rule summary')).toContainText('日柱、时干均用当日');
  await press('.pair-rule summary');
  await expect(at('.pair-rule p')).toContainText('23:59');
  await at('.pair-rule .pc-rule select').selectOption('2');
  await press('.pair-go');
  await expect(day).toHaveAttribute('data-summary', 'missing');
  await expect(at('.pair-cross .pc-note')).toContainText('只比较已知部分');
  await cells.last().click();
  await expect(at('.pair-detail')).toContainText('时辰未知');
  await press('[data-open=reading]');
  await expect(at('.pr-partial')).toBeVisible();
  await press('[data-open=stars]');
  await press('.pair-zw-go');
  await expect(at('.pair-zw-missing[data-reason=time]')).toHaveCount(1);
  await press('[data-open=timing]');
  await expect(at('.pt-date')).toHaveValue('');
  await expect(at('.pt-direction').first()).toBeDisabled();
  await press('.pair-clear');
  await expect(at('.pair-sample')).toBeVisible();
  await press('.pair-sample');
  await expect(at('.pair-go')).toBeVisible();
  await press('#tab-bazi');
  await expect(at('#birth-date')).toHaveValue('');
  await press('#tab-pair');
  await expect(at('.pair-sample')).toBeVisible();
  await at('.pair-member').nth(1).click();
  await at('#birth-city').selectOption('MY-14');
  await press('[data-calendar=lunar]');
  await at('#birth-year').fill('199');
  await press('#tab-bazi');
  await expect(at('#birth-year')).toHaveValue('');
  await press('#tab-pair');
  await expect(at('.pair-edit #birth-year')).toHaveValue('199');
  await expect(at('#birth-city')).toHaveValue('MY-14');
  await expect(at('[data-calendar=lunar]')).toHaveAttribute('aria-pressed', 'true');
  await choose('1993', '03', '13');
  await at('#birth-leap').check();
  await at('[name=precision]').first().check();
  await at('#birth-time').fill('16:00');
  await go();
  await expect(at('.pair-member').nth(1)).toContainText('1993-05-04');
  await at('.pair-member').first().click();
  await at('#birth-city').selectOption('SG');
  await choose('1990', '05', '15');
  await at('[name=precision]').first().check();
  await at('#birth-time').fill('09:30');
  await at('.pc-clock input').check();
  await go();
  await press('.pair-go');
  await expect(at('.pair .pc-solar')).toHaveCount(1);
  await expect(day).toHaveAttribute('data-summary', 'union');
  await press('.pc-pair-vault-toggle');
  await at('#pair-vault-passphrase').fill(secret);
  if (await at('#pair-vault-confirm').count()) await at('#pair-vault-confirm').fill(secret);
  await press('.pc-pair-vault-unlock');
  await expect(at('.pc-pair-vault-name')).toHaveCount(2);
  await press('.pc-pair-vault-save');
  await expect(at('.pc-pair-vault-select')).toHaveCount(2);
  await expect(at('.pc-pair-vault-save')).toHaveCount(0);
  await press('.pc-pair-vault-lock');
  const contents = await readTestVault(page);
  for (const value of [secret, '1990-05-15', '1993-05-04', '09:30', '16:00'])
    assert.ok(!contents.includes(value));
  await press('#tab-bazi');
  await expect(at('.pc-reuse button')).toHaveCount(2);
  await at('#birth-year').fill('196');
  const discard = page.waitForEvent('dialog', { timeout: 4500 });
  const load = at('.pc-reuse [data-load-member="0"]').click();
  const prompt = await discard;
  assert.equal(prompt.type(), 'confirm');
  await prompt.dismiss();
  await load;
  await expect(at('#birth-year')).toHaveValue('196');
  await at('#birth-year').fill('');
  await at('.pc-reuse button').first().click();
  await expect(at('.pc-review dl')).toContainText('1990');
  await press('#tab-pair');
  await expect(at('.pair-member').last()).toContainText('1993-05-04');
  await at('.pc-locale select').selectOption('ms');
  await expect(at('dialog.pc')).toHaveAttribute('lang', 'ms');
  await press('.pc-palette');
  await press('[data-appearance-theme="dark"]');
  await press('[data-appearance-palette="rose"]');
  await press('[data-appearance-density="tight"]');
  await press('[data-appearance-close]');
  await page.goto('about:blank');
  await page.goto(link);
  await expect(at('.pc-locale select')).toHaveValue('ms');
  await expect(at('dialog.pc')).toHaveAttribute('data-palette', 'rose');
  await expect(at('dialog.pc')).toHaveAttribute('data-theme', 'dark');
  await expect(at('dialog.pc')).toHaveAttribute('data-density', 'tight');
  await expect(at('.pair-go')).toHaveCount(0);
  await expect(at('.pc-pair-vault-select')).toHaveCount(0);
  await at('.pc-locale select').selectOption('zh-Hans');
  await press('.pc-pair-vault-toggle');
  await at('#pair-vault-passphrase').fill(secret);
  await press('.pc-pair-vault-unlock');
  await expect(at('.pc-pair-vault-select')).toHaveCount(2);
  await press('.pc-pair-vault-load');
  await expect(at('.pair-member').first()).toContainText('1990-05-15');
  await expect(at('.pair-member').last()).toContainText('1993-05-04');
  await expect(at('.pc-pair-vault-select')).toHaveCount(0);
  await press('.pair-go');
  await expect(day).toHaveAttribute('data-summary', 'union');
  await expect(at('.pair .pc-solar')).toHaveCount(1);
  await press('.pc-end');
  console.log(
    'PASS A single opt-in encrypted save and unlock restores two profiles offline. Only language and appearance preferences resume before unlock.',
  );
  console.log(
    'PASS Offline couple preview, two profiles, direct entry, day links, cell detail, four locales, swap, unknown time and clear',
  );
  console.log(
    'PASS Gregorian endpoints, historical transitions, leap month, two encrypted profiles, wrong phrase, timeline navigation and confirmed deletion',
  );
}
