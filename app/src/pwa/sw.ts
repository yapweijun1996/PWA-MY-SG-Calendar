/// <reference lib="webworker" />
import { setCacheNameDetails, clientsClaim } from 'workbox-core';
import {
  precacheAndRoute,
  createHandlerBoundToURL,
  PrecacheController,
  PrecacheRoute,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';

import { serveMobileCharts } from './chartWorker';
import { mobileCacheName } from './chartCache';
import { verifyMobilePrecache, verifyPrecache } from './precacheIntegrity';

declare const self: ServiceWorkerGlobalScope;
// Scope isolates this app from other applications on the same host.
setCacheNameDetails({ prefix: 'my-sg-calendar', suffix: self.registration.scope });
const manifest = self.__WB_MANIFEST;
if (__PAIR_REHEARSAL__ || __MOBILE_CHARTS__) {
  const scope = self.registration.scope;
  const cacheName = __MOBILE_CHARTS__
    ? mobileCacheName(scope, __APP_BUILD__)
    : 'my-sg-calendar-rehearsal:' + scope + ':' + __APP_BUILD__;
  const candidate = new PrecacheController({ cacheName, fallbackToNetwork: false });
  candidate.addToCacheList(manifest);
  const lookup = (url: string) => candidate.matchPrecache(url);
  const verify = __MOBILE_CHARTS__ ? verifyMobilePrecache : verifyPrecache;
  self.addEventListener('install', (event) => {
    event.waitUntil(
      (async () => {
        const existed = await self.caches.has(cacheName);
        try {
          await candidate.install(event);
          await verify(manifest, __APP_BUILD__, lookup);
        } catch (error) {
          // A pre-existing cache may belong to the active worker or a rollback.
          if (!existed) await self.caches.delete(cacheName);
          throw error;
        }
      })(),
    );
  });
  self.addEventListener('activate', candidate.activate);
  if (__MOBILE_CHARTS__) serveMobileCharts(candidate, manifest, cacheName);
  else {
    registerRoute(new PrecacheRoute(candidate));
    registerRoute(new NavigationRoute(candidate.createHandlerBoundToURL('index.html')));
  }
} else {
  precacheAndRoute(manifest);
  registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));
}
if (!__MOBILE_CHARTS__) clientsClaim();
// Installation never skips waiting. A page asks for it: when every page is free, or after a click.
self.addEventListener('message', (event) => {
  if (!__MOBILE_CHARTS__ && event.data?.type === 'SKIP_WAITING') void self.skipWaiting();
  if (event.data?.type === 'BUILD_ID') event.ports[0]?.postMessage(__APP_BUILD__);
});
