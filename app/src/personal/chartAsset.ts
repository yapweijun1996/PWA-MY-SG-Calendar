import { mobileWasm } from '../pwa/chartCache';

// Some engines control the page but bypass its service worker for a child
// worker's fetch. Only use this app's one unambiguous precached revision.
export async function chartAsset(url: URL) {
  if (__MOBILE_CHARTS__) return mobileWasm(url);
  try {
    return await fetch(url, {
      mode: 'same-origin',
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
    });
  } catch (error) {
    const scope = new URL('../', url).href;
    if (typeof caches === 'undefined' || url.origin !== self.location.origin) throw error;
    const names = (await caches.keys()).filter(
      (name) => name.startsWith('my-sg-calendar-precache-') && name.endsWith(scope),
    );
    if (names.length !== 1) throw error;
    const cache = await caches.open(names[0]!);
    const matches = await cache.matchAll(url, { ignoreSearch: true });
    if (matches.length !== 1) throw error;
    return matches[0]!;
  }
}
