// Experimental measurement of the calendar-wasm module in Node (V8). Not a browser or
// device result. Usage: node crates/calendar-wasm/bench.mjs [path/to/calendar_wasm.wasm]
import fs from 'node:fs';
import zlib from 'node:zlib';

const wasmPath = process.argv[2] ?? 'target/wasm32-unknown-unknown/release/calendar_wasm.wasm';
const bytes = fs.readFileSync(wasmPath);
const ms = (t0) => (performance.now() - t0).toFixed(3) + ' ms';
console.log('wasm bytes', bytes.length, 'gzip', zlib.gzipSync(bytes, { level: 9 }).length, 'brotli', zlib.brotliCompressSync(bytes).length);

let t = performance.now();
const module = await WebAssembly.compile(bytes);
console.log('compile', ms(t));
t = performance.now();
const { exports: x } = await WebAssembly.instantiate(module, {}).then((i) => i);
console.log('instantiate', ms(t), 'abi', x.abi_version());
t = performance.now();
const days = x.lunar_build(2026, 2029);
console.log('lunar_build(2026,2029) days', days, ms(t), '(one-off, includes 4 sensitivity passes)');

const jdn = (s) => { const [y, m, d] = s.split('-').map(Number); const a = Math.floor((14 - m) / 12); const y2 = y + 4800 - a; const m2 = m + 12 * a - 3;
  return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045; };

// correctness against the committed fixtures
let checked = 0, bad = 0;
for (const l of fs.readFileSync('tests/fixtures/chinese-hko-2026-2027.csv', 'utf8').split('\n').filter((l) => l && !l.startsWith('#'))) {
  const [d, m, dd, lp] = l.split(','); const v = x.lunar_get(jdn(d)); checked++;
  if (v < 0 || (v & 255) !== +m || ((v >> 8) & 255) !== +dd || ((v >> 16) & 1) !== +lp) bad++;
}
for (const l of fs.readFileSync('tests/fixtures/saka-hijri-parity.csv', 'utf8').split('\n').filter((l) => l && !l.startsWith('#'))) {
  const [d, sy, sm, sd, hy, hm, hd] = l.split(','); const j = jdn(d); checked++;
  if (x.saka_get(j) !== +sy * 10000 + +sm * 100 + +sd || x.hijri_get(j) !== +hy * 10000 + +hm * 100 + +hd) bad++;
}
console.log('fixture rows checked', checked, 'mismatches', bad);

// month view: 42 days x (lunar, saka, hijri) in one batch call
const ptr = x.buffer_alloc(42 * 3);
const start = jdn('2026-12-28');
for (let i = 0; i < 200; i++) x.month_batch(start + (i % 300), 42, ptr); // warm-up
const times = [];
for (let i = 0; i < 500; i++) { const s = performance.now(); x.month_batch(start + (i % 300), 42, ptr); times.push(performance.now() - s); }
times.sort((a, b) => a - b);
console.log('month_batch(42 days) p50', times[250].toFixed(4), 'ms p95', times[475].toFixed(4), 'ms (no holiday lookup, no worker round trip)');
process.exit(bad ? 1 : 0);
