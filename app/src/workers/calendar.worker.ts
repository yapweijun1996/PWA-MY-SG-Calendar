/// <reference lib="webworker" />
// Worker hosting the Rust calendar engine off the main thread.
import { loadEngine, EngineLoadError, MAX_DAYS, type Engine } from '../wasm/engine';
import type { WorkerRequest, WorkerResponse } from '../wasm/protocol';

declare const self: DedicatedWorkerGlobalScope;
let engine: Engine | null = null;
const reply = (message: WorkerResponse) => self.postMessage(message);

self.addEventListener('message', (event: MessageEvent<WorkerRequest>) => {
  const request = event.data;
  void (async () => {
    if (request.type === 'init') {
      try {
        const response = await fetch(request.wasmUrl);
        if (!response.ok) {
          reply({ type: 'error', id: request.id, reason: 'fetch-failed' });
          return;
        }
        engine = await loadEngine(await response.arrayBuffer());
        reply({ type: 'ready', id: request.id });
      } catch (error) {
        reply({
          type: 'error',
          id: request.id,
          reason: error instanceof EngineLoadError ? error.reason : 'fetch-failed',
        });
      }
    } else if (request.type === 'month') {
      if (!engine) {
        reply({ type: 'error', id: request.id, reason: 'not-ready' });
        return;
      }
      if (
        !Number.isInteger(request.startJdn) ||
        !Number.isInteger(request.days) ||
        request.days < 1 ||
        request.days > MAX_DAYS
      ) {
        reply({ type: 'error', id: request.id, reason: 'bad-request' });
        return;
      }
      reply({ type: 'month', id: request.id, cells: engine.month(request.startJdn, request.days) });
    } else if (request.type === 'astro') {
      if (!engine) {
        reply({ type: 'error', id: request.id, reason: 'not-ready' });
        return;
      }
      if (!Number.isInteger(request.jdn)) {
        reply({ type: 'error', id: request.id, reason: 'bad-request' });
        return;
      }
      reply({ type: 'astro', id: request.id, day: engine.astro(request.jdn) });
    } else if (request.type === 'astros') {
      if (!engine) {
        reply({ type: 'error', id: request.id, reason: 'not-ready' });
        return;
      }
      if (
        !Number.isInteger(request.startJdn) ||
        !Number.isInteger(request.days) ||
        request.days < 1 ||
        request.days > MAX_DAYS
      ) {
        reply({ type: 'error', id: request.id, reason: 'bad-request' });
        return;
      }
      const days = Array.from({ length: request.days }, (_, index) =>
        engine!.astro(request.startJdn + index),
      );
      reply({ type: 'astros', id: request.id, days });
    }
  })();
});
