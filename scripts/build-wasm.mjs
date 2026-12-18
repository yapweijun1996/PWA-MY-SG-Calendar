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
await mkdir(directory, { recursive: true });
await copyFile(source, new URL('calendar_wasm.wasm', directory));
const bytes = await readFile(source);
console.log(
  `Copied calendar_wasm.wasm: ${bytes.length} bytes, sha256 ${createHash('sha256').update(bytes).digest('hex')}`,
);
