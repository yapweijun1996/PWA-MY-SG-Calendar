// Local review only. The linked reader styles own every displayed color.
const views = [...document.querySelectorAll('.panels dialog')];
const roles = { paper: '背景', text: '正文', muted: '辅文', ink: '主色', wash: '提示底' };
const checks = [
  ['h2', '标题'],
  ['.pair-question', '正文'],
  ['small', '辅文'],
  ['[data-toggle="takeaway"]', '主按钮'],
  ['.pair-answer', '提示框'],
];
const defaults = { palette: 'amber', density: 'roomy', mode: 'simple', takeaway: false };
let state = { ...defaults };

function luminance(color) {
  if (!/^rgb\(/.test(color)) return NaN;
  const [r, g, b] = color
    .match(/\d+(?:\.\d+)?/g)
    .map((channel) => Number(channel) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function updatePanel(panel) {
  panel.dataset.palette = state.palette;
  panel.dataset.density = state.density;
  for (const node of panel.querySelectorAll('[data-block]')) {
    const open = node.dataset.block === 'evidence' ? state.mode === 'advanced' : state.takeaway;
    node.hidden = !open;
    const button = panel.querySelector('[data-toggle="' + node.dataset.block + '"]');
    button.setAttribute('aria-expanded', String(open));
  }
  const css = getComputedStyle(panel);
  for (const key in roles) {
    const hex = css
      .getPropertyValue('--pc-' + key)
      .trim()
      .toUpperCase();
    const chip = panel.querySelector('[data-key="' + key + '"]');
    chip.querySelector('code').textContent = hex || '—';
    if (!/^#[0-9A-F]{6}$/.test(hex)) return null;
  }
  // Read the rendered pair so a later component override cannot hide low contrast.
  const readings = checks.map(([selector, label]) => {
    const text = panel.querySelector(selector);
    let surface = text;
    while (surface !== panel && getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)')
      surface = surface.parentElement;
    const a = luminance(getComputedStyle(text).color);
    const b = luminance(getComputedStyle(surface).backgroundColor);
    return { label, ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) };
  });
  if (readings.some((reading) => !Number.isFinite(reading.ratio))) return null;
  return {
    name: panel.dataset.theme === 'light' ? '浅色' : '深色',
    readings,
    min: Math.min(...readings.map((x) => x.ratio)),
  };
}

function render() {
  document.body.dataset.palette = state.palette;
  for (const key of ['palette', 'density', 'mode']) {
    for (const button of document.querySelectorAll('button[data-' + key + ']')) {
      button.setAttribute('aria-pressed', String(button.dataset[key] === state[key]));
    }
  }
  const results = views.map(updatePanel);
  const area = document.querySelector('.contrast');
  const missing = results.includes(null);
  const fail = missing || results.some((side) => side.min < 4.5);
  area.toggleAttribute('data-below', fail);
  const pairs = document.querySelector('#pairs');
  pairs.replaceChildren();
  const output = area.querySelector('output');
  if (missing) {
    output.textContent = '请检查配色变量，读不到完整色值。';
    return;
  }
  output.textContent =
    results.map((side) => side.name + ' ' + side.min.toFixed(2) + '∶1').join('　·　') +
    (fail ? '　需调整' : '');
  for (const side of results) {
    const line = document.createElement('div');
    line.textContent =
      side.name + '　' + side.readings.map((x) => x.label + ' ' + x.ratio.toFixed(2) + '∶1').join('　');
    pairs.append(line);
  }
}

for (const panel of views) {
  const contents = document.querySelector('#example').content.cloneNode(true);
  panel.querySelector('header').append(contents.querySelector('.pc-switch'));
  panel.append(contents);
  for (const [key, label] of Object.entries(roles)) {
    const chip = document.createElement('div');
    chip.dataset.key = key;
    chip.title = '--pc-' + key;
    const swatch = document.createElement('i');
    swatch.style.backgroundColor = 'var(--pc-' + key + ')';
    chip.append(swatch, label, document.createElement('code'));
    panel.querySelector('.chips').append(chip);
  }
  for (const node of panel.querySelectorAll('[data-block]')) {
    node.id = panel.dataset.theme + '-' + node.dataset.block;
    panel.querySelector('[data-toggle="' + node.dataset.block + '"]').setAttribute('aria-controls', node.id);
  }
}

document.querySelectorAll('button').forEach((button) =>
  button.addEventListener('click', () => {
    const { palette, density, mode, toggle } = button.dataset;
    if (button.id === 'reset') state = { ...defaults };
    if (palette) state.palette = palette;
    if (density) state.density = density;
    if (mode) state.mode = mode;
    if (toggle === 'evidence') state.mode = state.mode === 'simple' ? 'advanced' : 'simple';
    if (toggle === 'takeaway') state.takeaway = !state.takeaway;
    render();
  }),
);
render();
