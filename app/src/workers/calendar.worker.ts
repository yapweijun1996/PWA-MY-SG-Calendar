/// <reference lib="webworker" />
// Worker hosting the Rust calendar engine off the main thread.
import { mobileWasm } from '../pwa/chartCache';
import { loadEngine, EngineLoadError, type Engine } from '../wasm/engine';
import { capabilities, WORKER_PROTOCOL, isWorkerRequest, type WorkerResponse } from '../wasm/protocol';

declare const self: DedicatedWorkerGlobalScope;
let engine: Engine | null = null;
let state: 'idle' | 'initializing' | 'ready' = 'idle';
const reply = (message: WorkerResponse) => self.postMessage(message);

async function initialize(id: number, wasmUrl: string) {
  try {
    let response: Response;
    if (__MOBILE_CHARTS__) {
      const url = new URL('../wasm/calendar_wasm.wasm', self.location.href);
      if (wasmUrl !== url.href) throw new Error('Unexpected calendar engine');
      response = await mobileWasm(url);
    } else {
      response = await fetch(wasmUrl);
    }
    if (!response.ok) {
      state = 'idle';
      return reply({ type: 'error', id, reason: 'fetch-failed' });
    }
    const loaded = await loadEngine(await response.arrayBuffer());
    engine = loaded;
    state = 'ready';
    reply({
      type: 'ready',
      id,
      protocol: WORKER_PROTOCOL,
      abi: loaded.abi,
      capabilities: capabilities(loaded.abi),
    });
  } catch (error) {
    engine = null;
    state = 'idle';
    reply({ type: 'error', id, reason: error instanceof EngineLoadError ? error.reason : 'fetch-failed' });
  }
}

self.addEventListener('message', (event: MessageEvent<unknown>) => {
  const request = event.data;
  if (!isWorkerRequest(request)) {
    const id = (request as { id?: unknown } | null)?.id;
    return reply({
      type: 'error',
      id: typeof id === 'number' && Number.isSafeInteger(id) && id > 0 ? id : 0,
      reason: 'bad-request',
    });
  }
  const { id } = request;
  if (request.type === 'init') {
    if (state !== 'idle') return reply({ type: 'error', id, reason: 'bad-request' });
    state = 'initializing';
    void initialize(id, request.wasmUrl);
    return;
  }
  const current = engine;
  if (!current) return reply({ type: 'error', id, reason: 'not-ready' });
  try {
    switch (request.type) {
      case 'research':
        return reply({ ...request, fields: current.factFields(request) });
      case 'deity':
        return reply({ ...request, fields: current.deityFields(request) });
      case 'day-position':
        return reply({
          type: 'day-position',
          id,
          jdn: request.jdn,
          position: current.dayPosition(request.jdn),
        });
      case 'astro':
        return reply({ type: 'astro', id, day: current.astro(request.jdn) });
      case 'month':
        return reply({ type: 'month', id, cells: current.month(request.startJdn, request.days) });
      case 'astros': {
        const days = Array.from({ length: request.days }, (_, index) =>
          current.astro(request.startJdn + index),
        );
        return reply({ type: 'astros', id, days });
      }
    }
  } catch (error) {
    reply({ type: 'error', id, reason: error instanceof EngineLoadError ? error.reason : 'engine-failed' });
  }
});
