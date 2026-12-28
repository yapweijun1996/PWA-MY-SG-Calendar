// @vitest-environment node
import { createHash } from 'node:crypto';
import { expect, test, vi } from 'vitest';
import { verifyMobilePrecache } from './precacheIntegrity';

const tag = '<meta name="chart-build" content="mobile-a">';
function entry(url: string, body: string) {
  return { url, integrity: 'sha384-' + createHash('sha384').update(body).digest('base64') };
}
const index = entry('index.html', tag);

test.each([
  tag.replace('mobile-a', 'mobile-b'),
  tag.replace('chart-build', 'pair-build'),
  tag + tag,
  tag + tag.replace('chart-build', 'pair-build'),
])('a valid digest cannot authorize the wrong or ambiguous document %s', async (html) => {
  const verify = verifyMobilePrecache([entry(index.url, html)], 'mobile-a', async () => new Response(html));
  await expect(verify).rejects.toThrow('Page build identity mismatch');
});

test.each(['THIRD-PARTY-NOTICES.txt', 'manifest.webmanifest', 'icons/calendar.svg', 'assets/sky.webp'])(
  'the reader checks %s even when the shell and scripts are intact',
  async (file) => {
    const asset = entry(file, 'expected');
    const contents = new Map([[index.url, tag]]);
    const read = async (url: string) => (contents.has(url) ? new Response(contents.get(url)) : undefined);
    const entries = [index, asset];
    const restore = vi.fn(async () => {});
    await expect(verifyMobilePrecache(entries, 'mobile-a', read)).rejects.toThrow(file);
    await expect(verifyMobilePrecache(entries, 'mobile-a', read, restore)).rejects.toThrow(file);
    expect(restore).toHaveBeenCalledExactlyOnceWith(file, asset.integrity);
    contents.set(file, 'wrong');
    await verifyMobilePrecache(entries, 'mobile-a', read, async (url) => {
      expect(url).toBe(file);
      contents.set(url, 'expected');
    });
    await verifyMobilePrecache(entries, 'mobile-a', read);
  },
);

test('unlisted digests and a missing document cannot be repaired', async () => {
  const restore = vi.fn(async () => {});
  const read = async () => new Response(tag);
  await expect(verifyMobilePrecache([index.url], 'mobile-a', read, restore)).rejects.toThrow(
    'Missing mobile integrity',
  );
  await expect(verifyMobilePrecache([], 'mobile-a', read, restore)).rejects.toThrow('Missing mobile index');
  expect(restore).not.toHaveBeenCalled();
});
