import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
});

const site = (origin: string) => {
  const url = new URL(origin);
  return { protocol: url.protocol, hostname: url.hostname, origin: url.origin };
};

it.each([
  [false, 'https://app.example.test', false],
  [true, 'https://app.example.test', true],
  [true, 'https://other.example.test', false],
  [true, 'http://app.example.test', false],
])('BaZi build %s allows %s: %s', async (bazi, origin, allowed) => {
  vi.stubGlobal('__BAZI__', bazi);
  vi.stubEnv('VITE_BAZI_ORIGIN', 'https://app.example.test');
  const { allowsChartOrigin } = await import('./privateProtocol');
  expect(allowsChartOrigin(site(origin))).toBe(allowed);
});
