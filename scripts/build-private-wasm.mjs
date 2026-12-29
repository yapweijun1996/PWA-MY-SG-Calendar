// Independent of both the ordinary and example engines.
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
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
    'private',
    '--features',
    'private-research',
  ],
  { cwd: root, stdio: 'inherit' },
);
const bytes = await readFile(new URL('target/wasm32-unknown-unknown/release/examples/private.wasm', root));
const { instance } = await WebAssembly.instantiate(bytes);
const x = instance.exports;
if (
  x.private_abi() !== 2 ||
  x.private_lunar(20240210) !== 20240101 ||
  x.private_gregorian(20240101, 0) !== 20240210 ||
  x.private_offset_seconds(19700101, 720, 0) !== 27000 ||
  x.private_offset_seconds(19811231, 1410, 0) !== -4 ||
  'abi_version' in x ||
  'personal_abi' in x ||
  x.private_signs(20240210, 30, 0, 1.29, 103.85) !== 6 ||
  x.private_field(0) !== 10 ||
  x.private_calculate(0, 20240210, 30, 0, 0, 0) !== 32 ||
  x.private_field(29) !== -1 ||
  x.private_calculate(0, 20240210, 30, 0, 0, 103.8) !== 32 ||
  x.private_field(29) !== 1391 ||
  x.private_field(30) !== -1 ||
  x.private_calculate(1, 20240210, 30, 0, 0, 0) !== 46 ||
  x.private_field(32) !== 9 ||
  x.private_calculate(1, 20240210, 30, 0, 0, 103.8) !== 0 ||
  !Number.isNaN(x.private_field(0))
) {
  throw new Error('Invalid local chart ABI or synthetic checks');
}
const destination = new URL('target/private-assets/wasm/', root);
await mkdir(destination, { recursive: true });
await writeFile(new URL('private.wasm', destination), bytes);
console.log(`Built isolated private.wasm (${bytes.length} bytes, ABI 2)`);
