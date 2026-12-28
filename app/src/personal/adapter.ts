import { decode, isSelection, type Method, type BaziResult, type ZiweiResult } from './protocol';

const failures = ['bad-request', 'fetch-failed', 'abi-mismatch', 'engine-failed'];

// One request per worker. No chart state or callbacks survive an ended session.
export async function calculate(
  method: Method,
  example: number,
  policy: number,
  signal: AbortSignal,
): Promise<BaziResult | ZiweiResult> {
  const selection = { method, example, policy };
  if (!isSelection(selection)) throw new Error('bad-request');
  if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
  let worker: Worker;
  try {
    worker = new Worker(new URL('./personal.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    throw new Error('worker-failed');
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  let abort: () => void;
  try {
    const data = await new Promise<unknown>((resolve, reject) => {
      abort = () => reject(new DOMException('Cancelled', 'AbortError'));
      signal.addEventListener('abort', abort, { once: true });
      timer = setTimeout(() => reject(new Error('timeout')), 10000);
      worker.onmessage = (event: MessageEvent<unknown>) => resolve(event.data);
      worker.onmessageerror = worker.onerror = () => reject(new Error('worker-failed'));
      try {
        worker.postMessage(selection);
      } catch {
        reject(new Error('worker-failed'));
      }
    });
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
    if (typeof data === 'string' && failures.includes(data)) throw new Error(data);
    return decode(method, data);
  } finally {
    signal.removeEventListener('abort', abort!);
    clearTimeout(timer);
    worker.terminate();
  }
}
