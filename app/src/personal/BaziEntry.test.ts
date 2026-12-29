// Birth details are kept in this browser only: one store module, nothing in the address, and one way out for the AI.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

const root = resolve(__dirname, 'life');
const files = readdirSync(root).filter((name) => /\.tsx?$/.test(name) && !/\.(test|fixture)\./.test(name));
const read = (name: string) => readFileSync(resolve(root, name), 'utf8');

it('keeps the older vault, history, pair and order code out of the BaZi reading', () => {
  expect(files.length).toBeGreaterThan(15);
  for (const name of files) {
    const imports = [...read(name).matchAll(/from '(\.\.\/[^']+)'/g)].map((m) => m[1]!);
    // One exception: stars.ts reads the pure placement table. The Zi Wei pages and stores stay out.
    const allowed = name === 'stars.ts' ? ['../ziweiLayers'] : [];
    expect(
      imports.filter((path) => /vault|history|report|\/pair|ziwei|order|live/i.test(path)),
      name,
    ).toEqual(allowed);
  }
});

it('stores birth details in one place and never sends them', () => {
  for (const name of files) {
    const source = read(name);
    if (name !== 'store.ts') expect(source, name).not.toMatch(/indexedDB/);
    expect(source, name).not.toMatch(
      /localStorage|sessionStorage|XMLHttpRequest|sendBeacon|WebSocket|history\.|location\.(?!pathname)|https?:/,
    );
    if (name !== 'aiService.ts') expect(source, name).not.toMatch(/\bfetch\(/);
    if (name !== 'call.ts') expect(source, name).not.toMatch(/RTCPeerConnection\(/);
  }
  // The one way out goes to this site's own AI address. It and the call never see the saved record or a chart:
  // aiTools.ts prepares what the AI gets, and ai.test.ts checks that for birth details.
  const service = read('aiService.ts');
  expect(service).toContain("const base = '/api/calendar-ai/';");
  expect([...service.matchAll(/\bfetch\(([^,]+),/g)].map((m) => m[1])).toEqual([
    '`${base}state`',
    'base + action',
  ]);
  expect(service).not.toMatch(/^import/m);
  expect([...read('call.ts').matchAll(/from '([^']+)'/g)].map((m) => m[1])).toEqual(['./aiService']);
  // Agent tools take birth details from the call and cannot reach the saved record.
  for (const name of ['agent.ts', 'tools.ts']) expect(read(name)).not.toMatch(/from '\.\/store'/);
  // Only voices on the device may read a personal text aloud.
  expect(read('speech.ts')).toContain('localService');
});
