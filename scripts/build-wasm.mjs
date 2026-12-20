// EXPERIMENTAL: builds crates/calendar-wasm and copies it to app/public/wasm/ (git-ignored).
// Requires Rust with the wasm32-unknown-unknown target. The app does not need it to build.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

const cargo =
  process.env.CARGO ?? join(homedir(), '.cargo', 'bin', process.platform === 'win32' ? 'cargo.exe' : 'cargo');
const build = spawnSync(
  process.env.CARGO ? cargo : spawnSync('cargo', ['--version']).status === 0 ? 'cargo' : cargo,
  ['build', '--release', '--target', 'wasm32-unknown-unknown', '-p', 'calendar-wasm'],
  { stdio: 'inherit' },
);
if (build.status !== 0) throw new Error('cargo build failed (is Rust and the wasm32 target installed?)');
const source = new URL('../target/wasm32-unknown-unknown/release/calendar_wasm.wasm', import.meta.url);
const directory = new URL('../app/public/wasm/', import.meta.url);
const bytes = await readFile(source);
const { instance } = await WebAssembly.instantiate(bytes);
const engine = instance.exports;
if (
  engine.abi_version() !== 5 ||
  engine.ts_day_position(2451551) !== 1 ||
  engine.ts_day_position(0) !== -1 ||
  engine.ts_facts(0, 2461076) !== 26 ||
  engine.ts_fact(5) !== 7 ||
  engine.ts_fact(17) !== 2 ||
  engine.ts_facts(1, 2461075.334815) !== 26 ||
  engine.ts_fact(5) !== -3 ||
  engine.ts_fact(2) !== 3 ||
  engine.ts_facts(0, 0) !== -1 ||
  !Number.isNaN(engine.ts_fact(0)) ||
  engine.ts_deity_facts(0, 2461076) !== 15 ||
  engine.ts_deity_fact(12) !== 0 ||
  engine.ts_deity_fact(13) !== 9 ||
  engine.ts_deity_fact(14) !== 1 ||
  engine.ts_deity_facts(1, 2461075.334815) !== 15 ||
  engine.ts_deity_fact(2) !== -3 ||
  engine.ts_deity_fact(12) !== -3 ||
  engine.ts_deity_facts(0, 0) !== -1 ||
  !Number.isNaN(engine.ts_deity_fact(0))
)
  throw new Error('Invalid calendar ABI 5, D60 or research records');
await mkdir(directory, { recursive: true });
await copyFile(source, new URL('calendar_wasm.wasm', directory));
console.log(
  `Copied calendar_wasm.wasm: ${bytes.length} bytes, sha256 ${createHash('sha256').update(bytes).digest('hex')}`,
);
