import { matchesIntegrity } from './precacheIntegrity';

export function mobileCachePrefix(scope: string) {
  return 'my-sg-calendar-mobile:' + encodeURIComponent(scope) + ':';
}

export function mobileCacheName(scope: string, build: string) {
  return mobileCachePrefix(scope) + build;
}

// Built workers live in assets/. A child worker may bypass the service worker
// or be controlled by a newer one, so pin both sources to this worker's bytes.
export async function mobileWasm(url: URL, build = __APP_BUILD__, hashes = __CHART_WASM_INTEGRITY__) {
  const scope = new URL('../', self.location.href).href;
  const file = url.pathname.split('/').at(-1)!;
  const integrity = hashes[file];
  if (
    url.href !== new URL('wasm/' + file, scope).href ||
    !build ||
    !integrity ||
    !/^sha384-[A-Za-z0-9+/]{64}$/.test(integrity)
  )
    throw new Error('Unexpected mobile engine');

  const cacheName = mobileCacheName(scope, build);
  try {
    if (typeof caches !== 'undefined' && (await caches.has(cacheName))) {
      const cache = await caches.open(cacheName);
      // Workbox adds a revision query to the cache key. Never choose between revisions.
      const matches = await cache.matchAll(url, { ignoreSearch: true });
      if (matches.length === 1 && (await matchesIntegrity(matches[0]!.clone(), integrity)))
        return matches[0]!;
    }
  } catch {
    // Storage can be unavailable or a cached body unreadable. Never relax the digest.
  }
  const response = await fetch(url, {
    integrity,
    mode: 'same-origin',
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    cache: 'reload',
  });
  if (!(await matchesIntegrity(response.clone(), integrity))) throw new Error('Invalid mobile engine');
  return response;
}
