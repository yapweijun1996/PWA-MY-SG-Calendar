import { test, expect } from 'vitest';
import { locales } from '../data/repository';
import { codeFile, readCodeFile } from './orderCodeFile';
import { newCode } from './orderClient';

const file = (s: string) => ({ size: new TextEncoder().encode(s).byteLength, text: async () => s });

test.each(locales)('a saved %s code is accepted independently of the active language', async (locale) => {
  const code = newCode();
  const data = codeFile(locale, code);
  expect(await readCodeFile(file(data))).toBe(code);
  expect(await readCodeFile(file('\uFEFF' + data.replaceAll('\n', '\r\n') + '\r\n'))).toBe(code);
});

test('unrelated, malformed or oversized files cannot supply recovery data', async () => {
  const code = newCode();
  const data = codeFile('en', code);
  for (const text of [
    '',
    code,
    data + '\n' + code,
    data.replace(code, 'TEST-' + code),
    data.replace('Private', 'Unknown'),
    'x\nx\n' + code + '\ncredit',
  ]) {
    expect(await readCodeFile(file(text))).toBe('');
  }
  expect(
    await readCodeFile({
      size: 2049,
      text: async () => {
        throw Error('File too large to read');
      },
    }),
  ).toBe('');
});
