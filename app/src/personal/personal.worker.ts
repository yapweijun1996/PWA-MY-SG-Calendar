/// <reference lib="webworker" />
import { chartAsset } from './chartAsset';
import { isSelection } from './protocol';

declare const self: DedicatedWorkerGlobalScope;

async function run(data: unknown) {
  if (!isSelection(data)) return 'bad-request';
  // Built preview workers live under assets/. Never take a URL from the caller.
  const url = new URL('../wasm/personal.wasm', self.location.href);
  const response = await chartAsset(url);
  if (!response.ok) return 'fetch-failed';
  const bytes = await response.arrayBuffer();
  try {
    const { instance } = await WebAssembly.instantiate(bytes);
    const { personal_abi, personal_calculate, personal_field } = instance.exports;
    if (
      typeof personal_abi !== 'function' ||
      personal_abi() !== 1 ||
      typeof personal_calculate !== 'function' ||
      typeof personal_field !== 'function'
    )
      return 'abi-mismatch';
    const count = personal_calculate(data.method === 'bazi' ? 0 : 1, data.example, data.policy);
    if (count !== 1 && count !== 29 && count !== 46) return 'engine-failed';
    return Array.from({ length: count }, (_, i) => personal_field(i));
  } catch {
    return 'engine-failed';
  }
}

self.addEventListener(
  'message',
  (event: MessageEvent<unknown>) => {
    void run(event.data).then(
      (result) => self.postMessage(result),
      () => self.postMessage('fetch-failed'),
    );
  },
  { once: true },
);
