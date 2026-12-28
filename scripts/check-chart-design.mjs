import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const base = new URL('../app/src/personal/', import.meta.url);
const source = async (file) => readFile(new URL(file, base), 'utf8');
const colors = await source('../tokens.css');
const aliases = await source('chartTokens.css');
const [light, dark] = colors.split("[data-theme='dark']");
const roles = ['ink', 'paper', 'muted', 'control', 'seal', 'line', 'wash', 'bg', 'gold'];
function luminance(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((c) => parseInt(c, 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
let checks = 0;
function tokens(css) {
  return Object.fromEntries(
    Array.from(css.matchAll(/--([a-z-]+):\s*([^;]+);/gi), (m) => [m[1], m[2].trim()]),
  );
}
function value(table, role, chain = []) {
  assert.ok(!chain.includes(role), 'Circular color reference ' + role);
  const color = table[role];
  assert.ok(color, 'Missing color ' + role);
  const alias = /^var\(--([a-z-]+)\)$/.exec(color);
  if (alias) return value(table, alias[1], [...chain, role]);
  assert.match(color, /^#[a-f0-9]{6}$/i, 'Unsupported screen color: ' + role);
  return luminance(color);
}
function compare(name, table, a, b, threshold) {
  const x = value(table, a),
    y = value(table, b);
  const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  assert.ok(ratio >= threshold, name + ' ' + a + '/' + b + ' contrast ' + ratio);
  checks++;
}
function block(selector) {
  const declarations = aliases.split(selector + ' {')[1]?.split('}')[0];
  assert.ok(declarations, 'Missing palette selector ' + selector);
  return tokens(declarations);
}
const semantic = block('dialog.pc');
for (const [mode, css] of [
  ['light', light],
  ['dark', dark],
]) {
  const calendar = tokens(css);
  // Guard the original calendar separately from the chart portal overrides.
  for (const background of ['surface', 'bg', 'mint']) {
    for (const foreground of ['accent', 'muted', 'control', 'seal'])
      compare('calendar ' + mode, calendar, foreground, background, foreground === 'control' ? 3 : 4.5);
  }
  const selector = ":is(dialog.pc, .pc-swatch)[data-theme='" + mode + "']";
  const baseColors = block(selector);
  for (const scheme of ['amber', 'iris', 'rose']) {
    const name = scheme + ' ' + mode;
    const table = {
      ...baseColors,
      ...(scheme === 'amber' ? {} : block(selector + "[data-palette='" + scheme + "']")),
      ...semantic,
    };
    for (const role of roles) value(table, 'pc-' + role);
    for (const background of ['pc-paper', 'pc-bg', 'pc-wash']) {
      for (const foreground of [
        'pc-text',
        'pc-ink',
        'pc-muted',
        'pc-seal',
        'pc-gold',
        'pc-control',
        'focus',
      ]) {
        compare(name, table, foreground, background, ['pc-control', 'focus'].includes(foreground) ? 3 : 4.5);
      }
    }
    for (const label of ['pc-ivory', 'pc-moon']) compare(name, table, label, 'pc-night', 4.5);
  }
}
for (const file of await readdir(base)) {
  if (!file.endsWith('.css') || file === 'chartTokens.css') continue;
  // The printer has its own white paper palette. Alpha masks are not surface colors.
  const css = (await source(file)).split('@media print')[0].replaceAll(/mask-image:[^;]+;/g, '');
  assert.doesNotMatch(
    css,
    /#[a-f0-9]{3,8}\b|(?:rgb|hsl)a?\(|--pc-[a-z-]+\s*:/i,
    file + ' must use chartTokens.css',
  );
  if (file !== 'chartControls.css')
    assert.doesNotMatch(
      css,
      /\.(?:bz-modes|zw-modes|pc-switch|dy-directions|zw-switches) button\[aria-pressed=['"]true/,
      file + ' must share the active choice style',
    );
}
console.log(
  'PASS Six chart palettes, calendar defaults, ' + checks + ' contrast checks and screen color ownership',
);
