// Birth details are kept in this browser only: one store module, no network, nothing in the address.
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
    expect(
      imports.filter((path) => /vault|history|report|\/pair|ziwei|order|live/i.test(path)),
      name,
    ).toEqual([]);
  }
});

it('stores birth details in one place and never sends them', () => {
  for (const name of files) {
    const source = read(name);
    if (name !== 'store.ts') expect(source, name).not.toMatch(/indexedDB/);
    expect(source, name).not.toMatch(
      /localStorage|sessionStorage|\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|history\.|location\.|https?:/,
    );
  }
  // Agent tools take birth details from the call and cannot reach the saved record.
  for (const name of ['agent.ts', 'tools.ts']) expect(read(name)).not.toMatch(/from '\.\/store'/);
  // Only voices on the device may read a personal text aloud.
  expect(read('speech.ts')).toContain('localService');
});
