// Native chart research is opt-in. Never replace the general calendar's public WASM.
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { examples } from '../app/src/personal/examples.js';

const root = new URL('../', import.meta.url);
execFileSync(
  process.env.CARGO || 'cargo',
  [
    'build',
    '--release',
    '--target',
    'wasm32-unknown-unknown',
    '--target-dir',
    'target',
    '-p',
    'calendar-wasm',
    '--example',
    'personal',
    '--features',
    'personal-research',
  ],
  { cwd: root, stdio: 'inherit' },
);
const bytes = await readFile(new URL('target/wasm32-unknown-unknown/release/examples/personal.wasm', root));
const { instance } = await WebAssembly.instantiate(bytes);
const x = instance.exports;
if (
  x.personal_abi() !== 1 ||
  'abi_version' in x ||
  x.personal_calculate(0, 0, 0) !== 29 ||
  x.personal_field(2) !== 4 ||
  x.personal_calculate(1, 0, 0) !== 46 ||
  x.personal_field(32) !== 9 ||
  x.personal_calculate(1, 4, 0) !== 1 ||
  x.personal_field(0) !== 2 ||
  x.personal_calculate(1, 6, 0) !== 0 ||
  !Number.isNaN(x.personal_field(0))
) {
  throw new Error('Invalid synthetic chart ABI or fixtures');
}
const pad = (number) => String(number).padStart(2, '0');
if (examples.length !== 6 || x.personal_example(examples.length, 0) !== -2)
  throw new Error('Unexpected synthetic chart count');
for (const [id, label] of examples.entries()) {
  const date = String(x.personal_example(id, 0)).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3');
  const minute = x.personal_example(id, 1);
  const clock = minute === -1 ? null : `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;
  const region = ['SG', 'MY', 'EAST'][x.personal_example(id, 2)];
  if (!region || region !== label.region || clock !== label.clock || date !== label.date)
    throw new Error(`Synthetic chart label mismatch for example ${id}`);
}
const destination = new URL('target/personal-assets/wasm/', root);
await mkdir(destination, { recursive: true });
await writeFile(new URL('personal.wasm', destination), bytes);
console.log(`Built isolated personal.wasm (${bytes.length} bytes, ABI 1)`);
