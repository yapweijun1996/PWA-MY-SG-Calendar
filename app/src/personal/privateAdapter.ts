import type { PrivateBirth } from './privateInput';
import { decodePrivate, isPrivateRequest, allowsChartOrigin } from './privateProtocol';
import type { BaziResult, Method, ZiweiResult } from './protocol';

export type PrivateBazi = BaziResult & {
  solarMinute: number | null;
  solarDayShift: number;
  correction: number | null;
};

export async function calculatePrivate(
  method: Method,
  input: PrivateBirth,
  policy: number,
  signal: AbortSignal,
): Promise<PrivateBazi | ZiweiResult> {
  const request = { method, input, policy };
  if (!isPrivateRequest(request)) throw new Error('bad-request');
  return decodePrivate(request, await requestPrivate(request, signal));
}

export async function requestPrivate(request: unknown, signal: AbortSignal): Promise<unknown> {
  if (!allowsChartOrigin(location)) throw new Error('bad-request');
  if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
  let worker: Worker;
  try {
    worker = new Worker(new URL('./private.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    throw new Error('worker-failed');
  }
  let abort: (() => void) | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const reply = await new Promise<unknown>((resolve, reject) => {
      abort = () => reject(new DOMException('Cancelled', 'AbortError'));
      signal.addEventListener('abort', abort, { once: true });
      timer = setTimeout(() => reject(new Error('timeout')), 10000);
      worker.onmessage = (event: MessageEvent<unknown>) => resolve(event.data);
      worker.onerror = worker.onmessageerror = () => reject(new Error('worker-failed'));
      try {
        worker.postMessage(request);
      } catch {
        reject(new Error('worker-failed'));
      }
    });
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
    if (typeof reply === 'string') throw new Error(reply);
    return reply;
  } finally {
    if (abort) signal.removeEventListener('abort', abort);
    clearTimeout(timer);
    worker.terminate();
  }
}
