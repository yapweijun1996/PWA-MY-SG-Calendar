// @vitest-environment node
import { expect, test, vi } from 'vitest';
import type { Engine } from '../wasm/engine';
import type { WorkerResponse } from '../wasm/protocol';

const { loadEngine, EngineLoadError } = vi.hoisted(() => {
  class EngineLoadError extends Error {
    constructor(readonly reason: string) {
      super(reason);
    }
  }
  return { loadEngine: vi.fn(), EngineLoadError };
});
vi.mock('../wasm/engine', () => ({ loadEngine, EngineLoadError }));

test('worker accepts a new init after a failed initialization', async () => {
  const listeners: ((event: MessageEvent<unknown>) => void)[] = [];
  const replies: WorkerResponse[] = [];
  vi.stubGlobal('self', {
    addEventListener: (type: string, listener: (event: MessageEvent<unknown>) => void) => {
      if (type === 'message') listeners.push(listener);
    },
    postMessage: (message: WorkerResponse) => replies.push(message),
  });
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(new Response(new Uint8Array([0]))),
  );
  const engine: Engine = {
    abi: 5,
    dayPosition: () => 1,
    factFields: () => [],
    deityFields: () => [1],
    month: () => [],
    astro: () => null,
  };
  loadEngine.mockResolvedValueOnce(engine);

  try {
    // Static import would attach the worker listener before the fake self is installed.
    await import('./calendar.worker');
    const send = (message: unknown) =>
      listeners.forEach((listener) => listener({ data: message } as MessageEvent<unknown>));

    send({ type: 'init', id: 1, wasmUrl: 'wasm/calendar_wasm.wasm' });
    await vi.waitFor(() => expect(replies).toHaveLength(1));
    expect(replies[0]).toEqual({ type: 'error', id: 1, reason: 'fetch-failed' });

    send({ type: 'init', id: 2, wasmUrl: 'wasm/calendar_wasm.wasm' });
    await vi.waitFor(() => expect(replies).toHaveLength(2));
    expect(replies[1]).toMatchObject({
      type: 'ready',
      id: 2,
      abi: 5,
      capabilities: ['day-position-v1', 'research-a2-a4-v1', 'daily-deity-a5-v1'],
    });

    send({ type: 'deity', id: 3, method: 'jie-date-v1', value: 2461076 });
    await vi.waitFor(() => expect(replies).toHaveLength(3));
    expect(replies[2]).toMatchObject({
      type: 'deity',
      id: 3,
      method: 'jie-date-v1',
      value: 2461076,
      fields: [1],
    });

    send({ type: 'init', id: 4, wasmUrl: 'wasm/calendar_wasm.wasm' });
    await vi.waitFor(() => expect(replies).toHaveLength(4));
    expect(replies[3]).toEqual({ type: 'error', id: 4, reason: 'bad-request' });
  } finally {
    vi.unstubAllGlobals();
  }
});
