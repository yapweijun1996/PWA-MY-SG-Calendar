// @vitest-environment jsdom
import { Blob as NodeBlob } from 'node:buffer';
import { strFromU8, unzipSync } from 'fflate';
import { afterEach, expect, test, vi } from 'vitest';
import { pairEpub } from './pairEpub';

afterEach(() => {
  vi.unstubAllGlobals();
});

test('EPUB includes all selected chapters, no surrounding form or omitted details, and a readable contents page', async () => {
  vi.stubGlobal('Blob', NodeBlob);
  const report = document.createElement('div');
  report.innerHTML =
    '<input value="private-control" /><article><section data-chapter="A &amp; B"><h2>第一章</h2><p>one</p></section><section data-chapter="生活" class="pb-visible"><p>two</p></section></article>';
  const book = await pairEpub(report.querySelector('article')!, 'zh-Hans', 'A & B', '目录');
  expect(book.type).toBe('application/epub+zip');
  const bytes = new Uint8Array(await book.arrayBuffer());
  expect(bytes[8]).toBe(0);
  const zip = unzipSync(bytes);
  expect(Object.keys(zip)[0]).toBe('mimetype');
  expect(strFromU8(zip.mimetype!)).toBe(book.type);
  const read = (file: string) => strFromU8(zip[file]!);
  for (const path of ['META-INF/container.xml', 'book.opf', 'nav.xhtml', 'c1.xhtml', 'c2.xhtml']) {
    expect(
      new DOMParser().parseFromString(read(path), 'application/xml').querySelector('parsererror'),
    ).toBeNull();
    expect(read(path)).not.toContain('private-control');
  }
  expect(read('nav.xhtml')).toContain('A &amp; B');
  expect(read('nav.xhtml')).toContain('c2.xhtml');
  const nav = new DOMParser()
    .parseFromString(read('nav.xhtml'), 'application/xhtml+xml')
    .querySelector('nav');
  expect(nav?.id).toBe('toc');
  expect([...nav!.children].map((child) => child.localName)).toEqual(['h1', 'ol']);
  expect([...nav!.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
    'c1.xhtml',
    'c2.xhtml',
  ]);
  expect(read('c2.xhtml')).toContain('href="nav.xhtml#toc"');
  expect(read('c1.xhtml')).toContain('rel="next" href="c2.xhtml"');
  expect(read('c2.xhtml')).toContain('rel="prev" href="c1.xhtml"');
  expect(read('c1.xhtml')).not.toContain('rel="prev"');
  expect(read('c2.xhtml')).not.toContain('rel="next"');
  expect(read('c2.xhtml')).toContain('2 / 2');
  expect(read('c1.xhtml')).toContain('下一章');
  expect(zip['jacket.jpg']).toBeUndefined();
  expect(read('book.opf')).not.toContain('cover-image');
  expect(read('c1.xhtml')).toContain('第一章');
  expect(read('c2.xhtml')).toContain('two');
});

test('EPUB refuses empty or interactive reports', async () => {
  const article = document.createElement('article');
  await expect(pairEpub(article, 'en', 'Book', 'Chapters')).rejects.toThrow('Missing book');
  article.innerHTML = '<section data-chapter="Unexpected"><select></select></section>';
  await expect(pairEpub(article, 'en', 'Book', 'Chapters')).rejects.toThrow('Unexpected interactive content');
});
