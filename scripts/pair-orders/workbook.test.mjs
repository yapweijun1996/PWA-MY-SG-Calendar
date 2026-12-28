import assert from 'node:assert/strict';
import { test } from 'node:test';
import { workbook } from './workbook.mjs';

for (const locale of ['zh-Hans', 'en', 'ms', 'ta']) {
  test(locale + ' offers four short, original plain-text exercises', () => {
    const rows = workbook(locale);
    assert.equal(rows.length, 4);
    assert.equal(new Set(rows.map((row) => row.title)).size, 4);
    assert.equal(new Set(rows.flatMap((row) => row.steps)).size, 12);
    for (const row of rows) {
      assert.deepEqual(Object.keys(row).sort(), ['intro', 'reflection', 'say', 'steps', 'title']);
      assert.equal(row.steps.length, 3);
      const parts = [row.title, row.intro, ...row.steps, row.say, row.reflection];
      for (const part of parts) {
        assert.equal(typeof part, 'string');
        assert.ok(part.trim().length > 0);
        assert.doesNotMatch(part, /[<>]|https?:|\{\{/);
      }
      assert.match(row.reflection, /[?？]$/);
      const text = parts.join(' ');
      if (locale === 'zh-Hans') assert.ok(text.replace(/\s/g, '').length <= 140);
      if (locale === 'en') assert.ok(text.split(/\s+/).length <= 65);
    }
    rows[0].title = 'Edited';
    rows[0].steps[0] = 'Edited';
    const next = workbook(locale);
    assert.notEqual(next[0].title, 'Edited');
    assert.notEqual(next[0].steps[0], 'Edited');
  });
}

test('unsupported locales do not fall back or resolve inherited keys', () => {
  for (const value of [
    '',
    'zh',
    'en-US',
    'fr',
    'constructor',
    '__proto__',
    'toString',
    undefined,
    null,
    ['en'],
    42,
  ]) {
    assert.throws(() => workbook(value), RangeError);
  }
});
