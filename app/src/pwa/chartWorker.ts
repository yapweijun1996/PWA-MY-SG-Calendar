/// <reference lib="webworker" />
import type { PrecacheController } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { mobileCachePrefix } from './chartCache';
import { matchesIntegrity, verifyMobilePrecache, type Entry } from './precacheIntegrity';

declare const self: ServiceWorkerGlobalScope;

// Only manifest entries from this exact build are eligible for repair. Incoming
// messages cannot specify a URL, fetch options, a cache name or a digest.
export function serveMobileCharts(
  controller: PrecacheController,
  entries: readonly Entry[],
  cacheName: string,
) {
  const scope = self.registration.scope;
  const prefix = mobileCachePrefix(scope);
  const read = (url: string) => controller.matchPrecache(url);
  let repair: Promise<void> | undefined;

  async function restore(url: string, integrity: string, signal = AbortSignal.timeout(8500)) {
    const key = controller.getCacheKeyForURL(url);
    if (!key || controller.getIntegrityForCacheKey(key) !== integrity)
      throw new Error('Unlisted chart asset');
    // The host may redirect /index.html to /. Ask for the canonical document.
    const response = await fetch(new URL(url === 'index.html' ? './' : url, scope), {
      integrity,
      mode: 'same-origin',
      credentials: 'omit',
      redirect: 'error',
      cache: 'reload',
      referrerPolicy: 'no-referrer',
      signal,
    });
    if (!(await matchesIntegrity(response.clone(), integrity))) throw new Error('Unverified chart file');
    await (await self.caches.open(cacheName)).put(key, response);
  }

  function check(repairMissing: boolean) {
    if (repair) return repair;
    if (!repairMissing) return verifyMobilePrecache(entries, __APP_BUILD__, read);
    const signal = AbortSignal.timeout(11000);
    repair = verifyMobilePrecache(entries, __APP_BUILD__, read, (url, integrity) =>
      restore(url, integrity, signal),
    ).finally(() => {
      repair = undefined;
    });
    return repair;
  }

  // An evicted shell cannot display a repair button. Restore only the exact
  // requested build file. A stale or damaged response is never served.
  async function asset(url: string): Promise<Response> {
    const key = controller.getCacheKeyForURL(url);
    const integrity = key && controller.getIntegrityForCacheKey(key);
    if (!integrity) return Response.error();
    const verified = async () => {
      const response = await read(url);
      return response && (await matchesIntegrity(response.clone(), integrity)) ? response : null;
    };
    const stored = await verified().catch(() => null);
    if (stored) return stored;
    await restore(url, integrity);
    return (await verified()) ?? Response.error();
  }
  const urls = controller.getURLsToCacheKeys();
  registerRoute(
    ({ url }) => urls.has(url.href),
    ({ url }) => asset(url.href),
  );
  registerRoute(new NavigationRoute(() => asset('index.html')));

  async function otherWindows(source: Client) {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    return windows.some((client) => client.id !== source.id && client.url.startsWith(scope));
  }

  self.addEventListener('message', (event) => {
    const reply = event.ports[0];
    const source = event.source;
    if (!source || !('id' in source) || !source.url.startsWith(scope)) return;
    if (event.data?.type === 'CHECK_CHARTS' && reply) {
      if (event.data.build !== __APP_BUILD__) {
        reply.postMessage('changed');
        return;
      }
      event.waitUntil(
        check(event.data.repair === true).then(
          () => reply.postMessage(true),
          () => reply.postMessage(false),
        ),
      );
    }
    if (event.data?.type === 'SKIP_WAITING') {
      event.waitUntil(
        (async () => {
          // Drafts live only in their own windows. Never claim another open
          // chart window on the strength of one person's update click.
          if (await otherWindows(source)) return reply?.postMessage('blocked');
          const deadline = Date.now() + 12000;
          await check(true);
          if (await otherWindows(source)) return reply?.postMessage('blocked');
          if (Date.now() > deadline || !(await self.clients.get(source.id)))
            return reply?.postMessage('failed');
          await self.skipWaiting();
        })().catch(() => reply?.postMessage('failed')),
      );
    }
  });

  self.addEventListener('activate', (event) => {
    event.waitUntil(
      (async () => {
        // A browser can activate a waiting worker once all windows close. Never
        // discard the old cache if the replacement disappeared in the meantime.
        await check(false);
        await self.clients.claim();
        const obsolete = (await self.caches.keys()).filter(
          (key) => key.startsWith(prefix) && key !== cacheName,
        );
        await Promise.all(obsolete.map((key) => self.caches.delete(key)));
      })(),
    );
  });
}
