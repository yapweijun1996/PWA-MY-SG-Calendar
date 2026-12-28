import { locales, type Locale } from '../data/repository';
import { orderLabels } from './orderLabels';
import { validCode } from './orderClient';

export function codeFile(locale: Locale, code: string) {
  const l = orderLabels(locale);
  return [l.test, l.code, code, l.protect].join('\n');
}

export async function readCodeFile(file: Pick<File, 'size' | 'text'>) {
  if (!file.size || file.size > 2048) return '';
  const content = (await file.text())
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .trimEnd();
  const lines = content.split('\n');
  if (lines.length !== 4 || !validCode(lines[2]!)) return '';
  // An unrelated text file must never be mistaken for a bearer credential.
  const known = locales.some((locale) => {
    const l = orderLabels(locale);
    return l.test === lines[0] && l.code === lines[1];
  });
  return known && lines[3] ? lines[2]! : '';
}
