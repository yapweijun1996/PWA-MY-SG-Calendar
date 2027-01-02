// Runs the real engine inside Node for tests. The page uses the same file through a worker.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, URL as NodeURL } from 'node:url';
import { capitals } from '../../domain/capitals';
import type { PrivateBirth } from '../privateInput';
import { decodePrivate } from '../privateProtocol';
import type { Engine } from './facts';
import { decodeSigns } from './signs';

const file = fileURLToPath(
  new NodeURL('../../../../target/private-assets/wasm/private.wasm', import.meta.url),
);
/** The engine needs Rust to build, so a checkout without it skips these tests, like the other engine tests. */
export const built = existsSync(file);

export async function nodeEngine(): Promise<Engine> {
  const { instance } = await WebAssembly.instantiate(readFileSync(file));
  const call = instance.exports as Record<string, (...n: number[]) => number>;
  const region = { SG: 0, MY: 1, EAST: 2 };
  const raw = (b: PrivateBirth) => Number(b.date.replaceAll('-', ''));
  return {
    chart: async (b, policy) => {
      const count = call.private_calculate!(
        0,
        raw(b),
        b.minute ?? -1,
        region[b.region],
        policy,
        b.longitude ?? 0,
      );
      const reply = decodePrivate(
        { method: 'bazi', input: b, policy },
        Array.from({ length: count }, (_, i) => call.private_field!(i)),
      );
      if (!('pillars' in reply)) throw new Error('invalid-reply');
      return reply;
    },
    ziwei: async (b) => {
      const count = call.private_calculate!(1, raw(b), b.minute ?? -1, region[b.region], 0, 0);
      const reply = decodePrivate(
        { method: 'ziwei', input: b, policy: 0 },
        Array.from({ length: count }, (_, i) => call.private_field!(i)),
      );
      if ('pillars' in reply) throw new Error('invalid-reply');
      return reply;
    },
    signs: async (city, b) => {
      const { latitude, longitude } = capitals[city]!;
      const count = call.private_signs!(raw(b), b.minute ?? -1, region[b.region], latitude, longitude);
      return decodeSigns(
        Array.from({ length: count + 4 }, (_, i) => call.private_field!(i)),
        b.minute !== null,
      );
    },
    offset: async (_, b) => {
      const offset = call.private_offset_seconds!(raw(b), b.minute ?? -1, region[b.region]);
      if (offset <= 0) throw new Error('clock-change');
      return offset;
    },
  };
}
