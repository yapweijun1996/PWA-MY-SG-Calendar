import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chartIntegrity } from '../chart-integrity.mjs';

// Vite empties its output directory. Never let a build target the SQLite store or retained evidence.
export function rehearsalOutput(root, name) {
  const preview = name === 'order-preview';
  if (!preview && !/^order-release-[a-zA-Z0-9]{6}$/.test(name))
    throw new Error('Invalid order rehearsal output name');
  const path = join(root, name);
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (stat && !stat.isDirectory()) throw new Error('Expected a dedicated rehearsal directory');
  if (!preview && (!stat || readdirSync(path).length !== 0))
    throw new Error('Expected an empty release directory');
  return path;
}

export const rehearsalIntegrity = (outputDirectory) => chartIntegrity(outputDirectory, 'rehearsal');
