import assert from 'node:assert/strict';
import { expect } from '@playwright/test';

// Disposable example records only. The worker and the print sheet both run offline.
export async function pairPanels(page, { audit, fit, shot, pdf }) {
  const at = (s) => page.locator(s),
    click = (s) => at(s).click();
  const open = async (view) => {
    await click('[data-open=' + view + ']');
    if (view === 'report' && (await at('.pair-options').count())) {
      await expect(at('.pair-layer-report .pair-section-title')).toBeFocused();
      await expect(at('.pair-reading-brief')).toBeInViewport();
      await expect(at('.pair-options')).not.toHaveAttribute('open', '');
      await click('.pair-options summary');
    }
  };
  const sheet = at('.pair-sheet');
  const option = (name) => at('[data-include=' + name + ']');
  const layout = async (view) => {
    await fit(view);
    await shot('pair-' + view, '.pair-layer:not([hidden]) .pair-section-title');
    await audit();
    await page.setViewportSize({ width: 320, height: 740 });
    await at('.pc-locale select').selectOption('ta');
    await fit(view + ' ta');
    if (view === 'report') {
      await expect(sheet.locator('.pair-example-tag').first()).toBeVisible();
      await expect(sheet.locator('.pradar-key').first()).toBeVisible();
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await at('.pc-locale select').selectOption('zh-Hans');
  };
  await expect(at('.pair-dial')).toHaveAttribute('open', '');
  await expect(at('.pdl-side button')).toHaveCount(8);
  await expect(at('.pdl-side').first().locator('[data-pillar="2"] strong')).toHaveText('互动方式');
  for (const selected of await at('.pdl-side [aria-pressed=true]').all()) {
    const [base, topic, caption] = await selected.evaluate((button) =>
      [button, button.querySelector('strong'), button.querySelector('small')].map(
        (node) => getComputedStyle(node).color,
      ),
    );
    assert.equal(topic, base);
    assert.equal(caption, base);
  }
  await expect(at('.pdl-match')).toContainText('相刑线索');
  for (const side of [0, 1]) await at('.pdl-side').nth(side).locator('[data-pillar="2"]').click();
  await expect(at('.pdl-match')).toContainText('天干五合');
  await expect(at('.pdl-match')).toContainText('地支六合');
  const learn = at('.pair-dial .pc-lesson');
  await expect(learn.locator('.pc-lesson-open')).toHaveAttribute('aria-expanded', 'false');
  await learn.locator('.pc-lesson-open').click();
  await expect(learn.locator('.pc-lesson-answer')).toContainText('庚辰');
  await learn.locator('[data-lesson="1"]').click();
  await expect(learn.locator('.pc-lesson-answer')).toContainText('庚配乙');
  await learn.locator('[data-lesson="2"]').click();
  await expect(learn.locator('.pc-lesson-answer')).toContainText('辰 × 酉');
  await shot('two-charts', '.pair-dial');
  await learn.locator('[data-lesson=quiz]').click();
  const answers = learn.locator('.pc-lesson-answer button');
  await answers.first().click();
  await expect(learn.locator('[data-correct=false]')).toContainText('地支');
  await answers.last().click();
  await expect(learn.locator('[data-correct=true]')).toContainText('酉');
  await at('.pdl-side').last().locator('[data-pillar="0"]').click();
  await expect(learn.locator('[data-correct]')).toHaveCount(0);
  await at('.pdl-side').last().locator('[data-pillar="2"]').click();
  await learn.locator('[data-lesson="0"]').click();
  await click('.pdl-find');
  await expect(at('.pair-cross [data-position="2-2"]')).toBeFocused();
  await expect(at('.pair-cross [data-position="2-2"]')).toHaveAttribute('aria-pressed', 'true');
  await audit();
  await click('.pair-dial summary');
  const radar = at('.pair-overview .pair-radar');
  await expect(radar.locator('.pradar-series')).toHaveCount(2);
  await expect(radar.locator('.pradar-axis button')).toHaveCount(5);
  await radar.locator('.pradar-modes button').last().click();
  await radar.locator('.pradar-axis button').last().click();
  await expect(radar.locator('.pradar-detail')).toContainText('水 · 藏干');
  await expect(radar.locator('.pradar-detail')).toHaveAttribute('data-element', '4');
  await expect(radar.locator('.pradar-rule[data-mode=hidden]')).toBeVisible();
  await expect(radar.locator('.pradar-coverage').first()).toContainText(/4\s*\/\s*4/);
  await expect(radar.locator('.pradar-limit')).toBeVisible();
  await shot('pair-radar', '.pair-overview .pair-radar');
  for (const mode of ['visible', 'hidden']) {
    await radar
      .locator('.pradar-modes button')
      .nth(mode === 'visible' ? 0 : 1)
      .click();
    await expect(radar.locator('.pradar-detail')).toHaveAttribute('data-element', '4');
    await expect(radar.locator('.pradar-detail')).toHaveAttribute('data-mode', mode);
  }
  const highlights = at('.pair-overview .pair-highlights');
  await expect(highlights.locator('.ph-find')).toHaveCount(2);
  await expect(highlights.locator('[data-kind=bond] .ph-reference')).toContainText('庚辰');
  await shot('highlights', '.pair-overview .pair-highlights');
  const friction = highlights.locator('[data-kind=friction] .ph-find');
  const position = await friction.getAttribute('data-cell');
  await friction.click();
  await expect(at('.pair-cross [aria-pressed=true]')).toHaveAttribute('data-position', position);
  await expect(at('.pair-cross [aria-pressed=true]')).toBeFocused();
  await highlights.locator('.ph-next').first().click();
  await fit('pair highlights');
  await radar.locator('.pradar-modes button').first().click();
  await expect(at('.pair-result > .pair-advice .pa-action')).toBeVisible();
  await shot('pair-advice', '.pair-result > .pair-advice');
  for (const [i, day] of ['庚辰', '乙酉'].entries()) {
    const card = at('.pair-bazi-reading details').nth(i);
    await card.locator('summary').click();
    await expect(card.locator('.bz-reading')).toContainText(day);
    await expect(card.locator('[data-pillar-index]')).toHaveCount(3);
    if (!i) await shot('pair-bazi', '.pair-bazi-reading');
    await card.locator('summary').click();
  }
  await click('.pair-jump');
  await expect(at('.pair-tools')).toBeFocused();
  await open('report');
  await expect(sheet.locator('.pair-sheet-day h3')).toHaveText(await at('.pair-day .pair-focus').innerText());
  await expect(sheet.locator('.pair-sheet-day h4').first()).toContainText('两处相合');
  await expect(sheet.locator('.pair-sheet-day')).toContainText('传统上怎么理解');
  await expect(sheet.locator('.pair-sheet-day')).toContainText('生活中可以这样看');
  await expect(sheet.locator('.pair-sheet-day')).toContainText('天干五合');
  await expect(sheet.locator('.pair-sheet-day')).toContainText('地支六合');
  await expect(sheet.locator('.pair-sheet-day')).toContainText('辛巳');
  await expect(sheet.locator('.pair-sheet-day')).toContainText('甲申');
  await expect(sheet.locator('.pair-sheet-day')).toContainText('相刑');
  await expect(sheet.locator('.pair-sheet-insight')).toContainText('夫妻宫辰');
  await expect(sheet.locator('.pair-sheet-insight')).toContainText('夫妻宫酉');
  await expect(sheet).not.toContainText(/晚饭|面包店|汤还没好|我排十分钟|风扇照开/);
  await expect(sheet.locator('.pair-sheet-day strong')).toContainText('庚辰');
  await expect(sheet.locator('.pair-sheet-day strong')).toContainText('乙酉');
  await expect(sheet.locator('.pair-sheet-day strong')).toContainText('天干五合');
  await expect(option('stars')).toBeDisabled();
  await expect(option('spouse')).toBeDisabled();
  await expect(option('relationship')).not.toBeChecked();
  await expect(option('trends')).toBeDisabled();
  await expect(option('overview')).not.toBeChecked();
  await expect(option('timing')).toBeDisabled();
  await expect(option('decade')).toBeDisabled();
  await expect(option('cover')).toBeChecked();
  await expect(option('weddings')).toBeDisabled();
  await expect(option('needs')).not.toBeChecked();
  await expect(option('life')).not.toBeChecked();
  await expect(option('dynamics')).not.toBeChecked();
  await expect(sheet.locator('.pair-dynamics')).toHaveCount(0);
  await sheet.locator('.pair-cover img').evaluate((img) => img.decode());
  await expect(sheet.locator('.pair-cover .pa-action')).toBeVisible();
  await option('cover').uncheck();
  await expect(sheet.locator('.pair-cover')).toHaveCount(0);
  await expect(sheet.locator('.pair-advice')).toHaveCount(1);
  await expect(at('.pair-sheet-private')).toHaveCount(0);
  await open('overview');
  await expect(at('.po-plan')).toHaveAttribute('data-summary', 'empty');
  await click('[data-answer=reading]');
  await expect(at('.pd-person select').first()).toBeFocused();
  const style = at('.pd-person select');
  const reflection = at('.pd-result');
  await expect(reflection).toContainText('两人都选好');
  await expect(reflection.locator('.pd-try')).toHaveCount(0);
  await shot('pair-dynamics', '.pair-dynamics');
  await expect(style.first()).toHaveValue('');
  await style.first().selectOption('time');
  await expect(at('.pd-person small').first()).toHaveText('自己选的');
  await style.first().selectOption('listen');
  await style.last().selectOption('listen');
  await expect(reflection.locator('h4')).toHaveText([
    '做法一样时可以怎么配合',
    '哪里可能有分歧',
    '可以这样问',
  ]);
  await expect(reflection).toContainText('两人都选择先听');
  await expect(reflection).toContainText('谁愿意先说');
  await open('report');
  await expect(sheet.locator('.pair-dynamics')).toHaveCount(0);
  await option('dynamics').check();
  await expect(sheet.locator('.pd-result')).toContainText('谁愿意先说');
  await expect(sheet.locator('.pd-person select')).toHaveCount(0);
  await open('reading');
  await expect(style.first()).toHaveValue('listen');
  await click('.pd-reset');
  await expect(reflection).toContainText('两人都选好');
  await expect(reflection.locator('.pd-try')).toHaveCount(0);
  const topics = at('.pair-topics button[data-topic]');
  await expect(topics).toHaveCount(4);
  const exercises = new Set();
  for (const topic of await topics.all()) {
    await topic.click();
    await expect(topic).toHaveAttribute('aria-pressed', 'true');
    exercises.add(await at('.pair-topic-detail').innerText());
  }
  assert.equal(exercises.size, 4);
  await shot('pair-topics', '.pair-topics');
  await expect(at('.pr-portraits > section')).toHaveCount(2);
  await expect(at('.pr-elements')).toBeVisible();
  await expect(at('.pr-palace')).toBeVisible();
  await layout('reading');
  await open('overview');
  await click('[data-answer=needs]');
  await at('.pn-choice').first().selectOption('space');
  await at('.pn-choice').last().selectOption('time');
  await expect(at('.pn-plan')).toContainText('什么时候想独处，什么时候希望有人陪');
  await shot('needs', '.pair-needs');
  await layout('needs');
  await open('overview');
  await expect(at('.po-side')).toHaveCount(2);
  await expect(at('.po-plan')).toHaveAttribute('data-summary', 'needs');
  await expect(at('.po-response[data-source=unknown]')).toHaveCount(2);
  await expect(at('.po-week')).toBeVisible();
  await shot('overview', '.pair-overview-note');
  await expect(at('.prel-person')).toHaveCount(2);
  for (const scene of ['change', 'repair']) {
    await click('.prel-switch button[data-scene=' + scene + ']');
    await expect(at('.prel-scene')).toHaveAttribute('data-scene', scene);
  }
  await shot('relationship', '.pair-relationship');
  await layout('overview');
  await click('.pair-path-list > summary');
  await click('[data-explore=portrait]');
  await expect(at('.ppor-topic[data-topic]')).toHaveCount(3);
  await expect(at('.ppor-two [data-viewpoint]')).toHaveCount(2);
  await expect(at('.ppor-line[data-source=picked]')).toHaveCount(2);
  await expect(at('.ppor-line[data-source=open]')).toHaveCount(2);
  await shot('portrait', '.pair-portrait');
  await layout('portrait');
  await click('[data-explore=letters]');
  await expect(at('.plet-letter')).toHaveAttribute('data-side', '0');
  await expect(at('.plet-evidence')).toContainText('庚辰');
  const firstLetter = await at('.plet-letter').innerText();
  await click('.plet-switch [data-side="1"]');
  await expect(at('.plet-letter')).toHaveAttribute('data-side', '1');
  await expect(at('.plet-letter')).not.toHaveText(firstLetter);
  await shot('letter', '.pair-letters');
  await layout('letters');
  await click('[data-explore=family]');
  await expect(at('.pfm-survey')).toHaveAttribute('data-ready', 'false');
  await click('[data-explore=survey]');
  await expect(at('.psv-finish')).toBeDisabled();
  for (const side of [0, 1]) {
    if (side === 1) {
      await expect(at('.psv-question')).toHaveCount(0);
      await click('.psv-start');
      await expect(at('.psv-question input:checked')).toHaveCount(0);
    }
    for (let i = 0; i < 6; i++)
      await at('.psv-question[data-index="' + i + '"] input')
        .nth(side ? i % 2 : 0)
        .check();
    await click('.psv-finish');
  }
  await at('.psv-consent').first().check();
  await expect(at('.psv-reveal')).toBeDisabled();
  await open('report');
  await expect(option('survey')).toBeDisabled();
  await expect(sheet.locator('.pair-survey')).toHaveCount(0);
  await open('survey');
  await at('.psv-consent').last().check();
  await click('.psv-reveal');
  await expect(at('.psv-result[data-match="true"]')).toHaveCount(3);
  await expect(at('.psv-result[data-match="false"]')).toHaveCount(3);
  await shot('survey', '.pair-survey');
  await layout('survey');
  await click('[data-explore=family]');
  for (const key of ['couple', 'none', 'unsure', 'children']) {
    await click('[data-family=' + key + ']');
    await expect(at('.pfm-detail')).toHaveAttribute('data-scene', key);
    await expect(at('.pfm-answer')).toHaveCount(2);
  }
  await shot('family', '.pair-family');
  await layout('family');
  await click('[data-explore=months]');
  await expect(at('.pm-shortcuts button')).toHaveCount(12);
  await at('.pm-shortcuts button').last().click();
  await at('.pm-year').selectOption('2028');
  await at('.pm-month').selectOption('2');
  await click('.pm-grid [data-date="2028-02-29"]');
  await expect(at('.pm-reading')).toHaveAttribute('data-date', '2028-02-29');
  await expect(at('.pm-advice')).toHaveCount(2);
  await expect(at('.pair-link')).toHaveCount(0);
  await shot('months', '.pair-months');
  await layout('months');
  await click('.pm-apply');
  await expect(at('.pair-link time')).toHaveAttribute('datetime', '2028-02-29');
  await open('timing');
  await expect(at('.pt-date')).toHaveValue('2028-02-29');
  await click('.pt-clear');
  await expect(at('.pair-link')).toHaveCount(0);
  await open('life');
  for (const key of ['home', 'money', 'education']) {
    await click('[data-life=' + key + ']');
    const line = await at('.pair-life-agreement').innerText();
    await click('[data-plan="1"]');
    await expect(at('.pair-life-agreement')).not.toHaveText(line);
  }
  await shot('life', '.pair-life');
  for (const scene of ['goal', 'family', 'daily']) {
    await click('.pf-switch button[data-scene=' + scene + ']');
    await expect(at('.pf-scene')).toHaveAttribute('data-scene', scene);
    const original = await at('.pf-agreement').innerText();
    await click('.pf-options button[data-choice="1"]');
    await expect(at('.pf-agreement')).not.toHaveText(original);
  }
  await shot('finance', '.pair-finance');
  await layout('life');
  await open('stars');
  await click('.pair-zw-go');
  await expect(at('.pair-zw-focus [data-person="0"]')).toContainText('破军');
  await expect(at('.pair-zw-focus [data-person="1"]')).toContainText('天机');
  await expect(at('.pair-zw-picker button')).toHaveCount(12);
  await click('.pair-zw-picker [data-palace="2"]');
  await expect(at('.pair-zw-related [data-offset]')).toHaveCount(4);
  await click('.ps-jump');
  await expect(at('.ps-destination')).toBeFocused();
  await expect(at('.ps-trace[data-star="3"][data-target="5"]').first()).toBeVisible();
  await at('.ps-related button[data-offset="8"]').first().click();
  await expect(at('.ps-discuss')).toContainText('迁移');
  await shot('spouse', '.pair-spouse');
  await layout('stars');
  const leap = at('.pair-layer-stars > .pc-rule select');
  await leap.selectOption('2');
  await expect(at('.pair-zw')).toHaveCount(0);
  await open('report');
  await expect(option('stars')).toBeDisabled();
  await open('stars');
  await leap.selectOption('0');
  await click('.pair-zw-go');
  await at('.pair-zw').waitFor();
  await click('[data-jump=timing]');
  await expect(at('.pt-date')).toHaveValue('');
  await at('.pw-year').selectOption('2026');
  await at('.pw-month').selectOption('2');
  await click('.pw-search > summary');
  await at('.pw-filter').selectOption('weekend');
  await expect(at('.pw-total')).toContainText('8');
  await at('.pw-family[data-side="0"]').selectOption('6');
  await expect(at('.pw-total')).toContainText('4');
  await expect(at('.pw-hit')).toHaveCount(4);
  await shot('wedding-search', '.pw-search');
  await audit();
  await fit('search');
  await at('.pw-tradition').selectOption('both');
  await expect(at('.pw-candidate')).toHaveCount(0);
  await at('.pw-tradition').selectOption('all');
  await click('.pw-search > summary');
  await click('.pw-day[data-date="2026-02-17"]');
  await click('.pw-day[data-date="2026-02-28"]');
  await expect(at('.pw-candidate .pw-conflict').first()).toBeVisible();
  await click('.pw-next');
  await click('.pw-day[data-date="2026-03-07"]');
  await expect(at('.pw-day[data-date="2026-03-08"]')).toBeDisabled();
  await expect(at('.pw-candidate [data-person]')).toHaveCount(6);
  await expect(at('.pt-date')).toHaveValue('');
  await shot('weddings', '.pair-weddings');
  await click('.pw-context > summary');
  await at('.pw-time').fill('23:15');
  await at('.pw-parent[data-slot="0"]').selectOption('0');
  await at('.pw-parent[data-slot="3"]').selectOption('11');
  await expect(at('.pw-candidate .pw-clock')).toHaveCount(3);
  await expect(at('.pw-candidate .pw-relative')).toHaveCount(6);
  await shot('ceremony', '.pw-context');
  await fit('wedding hour and relatives');
  await click('.pw-clear-context');
  await expect(at('.pw-candidate .pw-relative')).toHaveCount(0);
  await at('.pw-time').fill('10:30');
  await at('.pw-parent[data-slot="2"]').selectOption('4');
  await at('.pw-inspect').first().click();
  await expect(at('.pt-date')).toHaveValue('2026-02-17');
  await at('.pw-remove').first().click();
  await expect(at('.pt-date')).toHaveValue('2026-02-17');
  await click('.pw-day[data-date="2026-02-17"]');
  await expect(at('.pw-candidate')).toHaveCount(3);
  await expect(at('.py-month')).toHaveCount(12);
  await at('.py-year').selectOption('2026');
  await click('.py-month[data-month="2"]');
  await expect(at('.py-day')).toHaveCount(28);
  await click('.py-day[data-date="2026-02-16"]');
  await expect(at('.pt-date')).toHaveValue('2026-02-16');
  await expect(at('.pt-wedding > div')).toHaveCount(2);
  await open('stars');
  const annual = at('.pair-zw-annual');
  await expect(annual).toHaveAttribute('data-year', '2025');
  await expect(annual.locator('[data-person]')).toHaveCount(2);
  await at('.pair-zw-year select').selectOption('2028');
  await expect(annual).toHaveAttribute('data-year', '2028');
  await expect(at('.pt-date')).toHaveValue('2026-02-16');
  await click('.pair-relink');
  await expect(annual).toHaveAttribute('data-year', '2025');
  await click('.pair-zw-year-clear');
  await expect(annual).toHaveCount(0);
  await open('timing');
  await click('.py-day[data-date="2026-02-17"]');
  await expect(at('.pt-date')).toHaveValue('2026-02-17');
  await expect(annual).toHaveAttribute('data-year', '2026');
  await open('stars');
  await shot('pair-annual', '.pair-zw-year');
  await click('[data-explore=stars]');
  await expect(at('.ptr-rail button')).toHaveCount(10);
  await click('.ptr-steps [data-step="1"]');
  await expect(at('.ptr-talk')).toHaveAttribute('data-year', '2027');
  await expect(at('.ptr-talk [data-slot]')).toHaveCount(2);
  await shot('love-timeline', '.ptr-timeline');
  await click('.ptr-rail [data-year="2031"]');
  await expect(at('.ptr-focus')).toHaveAttribute('data-year', '2031');
  await layout('timeline');

  const list = at('.pair-range .pair-decade button[data-year]');
  const start = at('.pair-range-start');
  await expect(start).toHaveValue('2026');
  await expect(at('.ptr-years button')).toHaveCount(10);
  await click('.ptr-years button[data-year="2032"]');
  await expect(at('.ptr-focus')).toHaveAttribute('data-year', '2032');
  await expect(at('.ptr-focus [data-role="career"]')).toHaveCount(2);
  await expect(at('.ptr-focus [data-role="spouse"]')).toHaveCount(2);
  await expect(at('.ptr-focus [data-role="home"]')).toHaveCount(2);
  for (const topic of ['spouse', 'career', 'home']) {
    await click('.ptr-topics button[data-topic=' + topic + ']');
    await expect(at('.ptr-chart')).toHaveAttribute('data-topic', topic);
    await expect(at('.ptr-chart .ptr-point')).toHaveCount(20);
  }
  await click('.ptr-chart button[data-year="2033"]');
  await expect(at('.ptr-focus')).toHaveAttribute('data-year', '2033');
  await expect(at('.ptr-years button[data-year="2033"]')).toHaveAttribute('aria-pressed', 'true');
  await shot('ten-years', '.ptr-chart');
  await click('.ptr-years button[data-year="2032"]');
  await shot('trends', '.pair-trends');
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const sizes = await at('.ptr-years button').evaluateAll((nodes) =>
      nodes.map((node) => [node.offsetWidth, node.offsetHeight]),
    );
    assert.ok(
      sizes.every(([w, h]) => w >= 44 && h >= 44),
      'Ten-year touch targets ' + width + ' ' + JSON.stringify(sizes),
    );
    await fit('trends ' + width);
  }
  await expect(list).toHaveCount(10);
  await expect(list.last()).toHaveAttribute('data-year', '2035');
  await shot('pair-decade', '.pair-range');
  await list.nth(4).click();
  await expect(annual).toHaveAttribute('data-year', '2030');
  await expect(start).toHaveValue('2026');
  await expect(list.nth(4)).toHaveAttribute('aria-pressed', 'true');
  await expect(at('.pt-date')).toHaveValue('2026-02-17');
  await start.selectOption('2028');
  await expect(at('.ptr-focus')).toHaveAttribute('data-year', '2028');
  await expect(list.last()).toHaveAttribute('data-year', '2037');
  await click('.pair-range-reset');
  await expect(start).toHaveValue('2030');
  await click('.pair-relink');
  await expect(start).toHaveValue('2026');
  await expect(annual).toHaveAttribute('data-year', '2026');
  await fit('decade');
  await audit();
  await open('report');
  await option('spouse').check();
  await expect(sheet.locator('.ps-basis')).toContainText('婚期对应农历年 · 2026');
  await option('spouse').uncheck();
  await expect(sheet.locator('.pair-spouse')).toHaveCount(0);
  await option('stars').check();
  await expect(sheet).toContainText('婚期对应农历年 · 2026');
  await expect(sheet).not.toContainText('2026-02-17');
  await open('timing');
  await at('.pt-date').fill('2027-02-28');
  await expect(at('.pt-transit')).toHaveCount(3);
  await click('.pt-next');
  await expect(at('.pt-date')).toHaveValue('2027-03-01');
  await at('.pt-direction').first().selectOption('forward');
  await at('.pt-direction').last().selectOption('reverse');
  await expect(at('.pt-steps li')).toHaveCount(16);
  await expect(at('.pt-wedding > div')).toHaveCount(2);
  await layout('timing');
  await click('[data-jump=report]');
  await expect(at('.pair-layer-report .pair-section-title')).toBeFocused();
  await expect(at('[data-jump=report]')).toHaveAttribute('aria-current', 'location');
  await click('.pair-options summary');
  await expect(option('weddingDetails')).toBeDisabled();
  await expect(option('dynamics')).not.toBeChecked();
  await expect(sheet.locator('.pn-plan,.pw-candidate,.pair-life')).toHaveCount(0);
  for (const name of [
    'overview',
    'relationship',
    'trends',
    'spouse',
    'dynamics',
    'needs',
    'life',
    'finance',
    'weddings',
    'reading',
    'stars',
    'timing',
    'topics',
    'decade',
  ])
    await option(name).check();
  await expect(sheet.locator('.pn-plan')).toContainText('什么时候想独处，什么时候希望有人陪');
  await expect(sheet.locator('.pair-life-item')).toHaveCount(3);
  await expect(sheet.locator('.pw-candidate')).toHaveCount(3);
  await expect(at('.pb-index [data-read]')).toHaveCount(14);
  await expect(option('survey')).not.toBeChecked();
  await expect(option('portrait')).not.toBeChecked();
  await expect(sheet.locator('.psv-result,.pair-portrait')).toHaveCount(0);
  await option('survey').check();
  await option('portrait').check();
  await expect(sheet.locator('.psv-result')).toHaveCount(6);
  await expect(sheet.locator('.ppor-topic[data-topic]')).toHaveCount(3);
  await expect(sheet.locator('.ppor-two [data-viewpoint]')).toHaveCount(2);
  await expect(at('.pb-index [data-read]')).toHaveCount(16);
  await expect(sheet.locator('.pair-letters,.pair-family')).toHaveCount(0);
  await option('letterB').check();
  await expect(sheet.locator('.plet-letter')).toHaveCount(1);
  await expect(sheet.locator('.plet-letter')).toHaveAttribute('data-side', '1');
  await option('letterA').check();
  await option('family').check();
  await expect(sheet.locator('.pfm-detail')).toHaveCount(4);
  await expect(sheet.locator('.pfm-answer')).toHaveCount(2);
  await option('survey').uncheck();
  await expect(sheet.locator('.pfm-answer,.psv-result')).toHaveCount(0);
  await option('survey').check();
  await expect(at('.pb-index [data-read]')).toHaveCount(19);
  await click('.pair-art [data-art=pine]');
  await expect(sheet.locator('.pair-cover')).toHaveAttribute('data-art', 'pine');

  await expect(sheet.locator('.pw-clock,.pw-relative')).toHaveCount(0);
  await option('weddingDetails').check();
  await expect(sheet.locator('.pw-clock')).toHaveCount(3);
  await expect(sheet.locator('.pw-relative')).toHaveCount(3);
  await option('weddings').uncheck();
  await expect(option('weddingDetails')).not.toBeChecked();
  await option('weddings').check();
  await expect(sheet.locator('.pw-clock,.pw-relative')).toHaveCount(0);
  await expect(sheet.locator('.pair-finance.is-print .pf-scene')).toHaveCount(3);
  await expect(sheet.locator('.pair-relationship .prel-scene')).toHaveCount(3);
  await expect(sheet.locator('.ptr-row[data-year]')).toHaveCount(10);
  await expect(sheet.locator('.pair-overview-note .po-side')).toHaveCount(2);
  await expect(sheet.locator('.pair-highlights .ph-reference')).toHaveCount(2);
  await expect(sheet.locator('.pair-spouse .ps-annual').first()).toHaveAttribute('data-year', '2027');
  await shot('book', '.pb-index');
  await click('[data-read=needs]');
  await expect(sheet.locator('.pn-plan')).toBeVisible();
  await at('.pb-reader .pc-reading-size button').last().click();
  await expect(sheet).toHaveCSS('font-size', '20.8px');
  await expect(at('.pb-progress')).toContainText('11 / 19');
  await expect(at('.pb-visible .pb-number')).toHaveCSS('white-space', 'nowrap');
  await shot('reader', '.pb-reader');
  await at('.pb-reader .pc-reading-size button').first().click();
  await expect(sheet.locator('.pair-life')).toBeHidden();
  await at('.pb-next').first().click();
  await expect(sheet.locator('.pair-life')).toBeVisible();
  await at('.pb-prev').last().click();
  await expect(sheet.locator('.pn-plan')).toBeVisible();
  await at('.pb-toc').first().click();
  await expect(sheet.locator('.pair-cover')).toBeVisible();
  await click('.pb-download');
  await click('.pb-consent .pc-text');
  await expect(at('.pb-confirm')).toHaveCount(0);
  await expect(sheet.locator('.pair-cover')).toHaveCount(1);
  await expect(sheet.locator('.pair-topic-item')).toHaveCount(4);
  await expect(sheet.locator('.pair-decade [data-year]')).toHaveCount(10);
  await expect(sheet.locator('.pair-decade [data-year]').last()).toHaveAttribute('data-year', '2036');
  await shot('pair-cover', '.pair-cover');
  await expect(sheet).toContainText('2027-03-01');
  await expect(sheet).toContainText('婚期对应农历年 · 2027');
  await expect(sheet.locator('.pair-radar.is-print .pradar-series')).toHaveCount(2);
  await expect(sheet).toContainText('武曲');
  await expect(sheet).toContainText('天机');
  await expect(sheet).not.toContainText('1990-05-15');
  await expect(sheet).not.toContainText('1993-05-04');
  await expect(sheet).not.toContainText('吉隆坡');
  await option('include').check();
  await expect(sheet).toContainText('1993-05-04');
  await option('include').uncheck();
  await layout('report');
  await page.evaluate(() => {
    window.print = () => {
      window.pairPrinted = true;
    };
  });
  await click('.pair-report .pc-report-print');
  await click('.pair-report .pc-report-consent button.pc-text');
  await expect(at('.pc-report-copy')).toHaveCount(0);
  await click('.pair-report .pc-report-print');
  await click('.pair-report .pc-report-confirm');
  assert.ok(await page.evaluate(() => window.pairPrinted));
  await expect(at('.pc-report-copy .pair-sheet')).toHaveCount(1);
  await expect(at('.pc-report-copy .pb-print-index a')).toHaveCount(19);
  await expect(at('.pc-report-copy #book-trends .ptr-row')).toHaveCount(10);
  await expect(at('.pc-report-copy')).not.toContainText('1990-05-15');
  await expect(at('.pc-report-copy input, .pc-report-copy button')).toHaveCount(0);
  await page.emulateMedia({ media: 'print' });
  await expect(at('dialog.pc')).toBeHidden();
  await expect(at('.pc-report-copy')).toBeVisible();
  await expect(at('.pc-report-copy .pair-example-tag')).toHaveCount(2);
  await expect(at('.pc-report-copy .pair-example-tag').last()).toBeVisible();
  await at('.pc-report-copy .pair-cover img').evaluate((img) => img.decode());
  await expect(at('.pc-report-copy .pair-decade [data-year]')).toHaveCount(10);
  await expect(at('.pc-report-copy .pair-overview-note .po-side')).toHaveCount(2);
  await expect(at('.pc-report-copy .ps-annual')).toHaveCount(2);
  await expect(at('.pc-report-copy .pd-result')).toContainText('两人都选好');
  await expect(at('.pc-report-copy .pd-try')).toHaveCount(0);
  if (pdf) await pdf('couple');
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await page.emulateMedia({ media: 'screen' });
  await expect(at('.pc-report-copy')).toHaveCount(0);
  await open('timing');
  await expect(at('.pt-date')).toHaveValue('2027-03-01');
  await click('.pt-clear');
  await expect(at('.pt-wedding')).toHaveCount(0);
  await expect(annual).toHaveCount(0);
  await expect(at('.pair-link')).toHaveCount(0);
  await open('survey');
  await click('.psv-clear');
  await expect(at('.psv-question input:checked')).toHaveCount(0);
  await open('report');
  await expect(option('survey')).toBeDisabled();
  await expect(sheet.locator('.psv-result')).toHaveCount(0);
  await open('report');
  console.log(
    'PASS Pair readings, Zi Wei policy reset, both cycles, date rollover, redacted print and cleanup',
  );
}
