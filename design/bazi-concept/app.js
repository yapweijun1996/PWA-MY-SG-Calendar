const now = new Date();
const thisYear = now.getFullYear();
const choices = {
  layout: ['版面', [['cards', 'A 重点卡片', '往下滑，重点一张一张看'], ['line', 'B 人生时间线', '点任何一年，看那年的重点'], ['story', 'C 一页一重点', '像看故事，按下一页']]],
  look: ['风格', [['paper', '暖纸', '跟现在的日历一致'], ['clean', '清爽', '白底绿字，像一般工具'], ['night', '夜空', '深色，安静一点']]],
  first: ['先看', [['now', '现在', ''], ['next', '未来', ''], ['past', '过去', '']]],
};
const pick = { layout: 'cards', look: 'paper', first: 'now' };
const view = { person: null, chart: null, open: new Set(), fit: {}, page: 0, decade: null, year: thisYear, sheet: '', edit: false };

function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) node[k] = v;
    else if (v !== false && v != null) node.setAttribute(k, v);
  }
  node.append(...kids.flat(Infinity).filter((x) => x != null && x !== false));
  return node;
}
const $ = (id) => document.getElementById(id);

// One small record in this browser. Nothing leaves the device.
function store(mode, work) {
  return new Promise((done, fail) => {
    const ask = indexedDB.open('bazi-concept', 1);
    ask.onupgradeneeded = () => ask.result.createObjectStore('data');
    ask.onerror = () => fail(ask.error);
    ask.onsuccess = () => {
      const tx = ask.result.transaction('data', mode);
      const request = work(tx.objectStore('data'));
      tx.oncomplete = () => (ask.result.close(), done(request.result));
      tx.onerror = () => (ask.result.close(), fail(tx.error));
    };
  });
}
let saved = true;
const save = () => store('readwrite', (s) => s.put({ person: view.person, fit: view.fit }, 'me')).then(() => (saved = true), () => (saved = false));

function panel() {
  const group = (key) => h('fieldset', {}, h('legend', {}, choices[key][0]), choices[key][1].map(([id, name, note]) =>
    h('button', { type: 'button', 'aria-pressed': pick[key] === id, onclick: () => { pick[key] = id; view.page = 0; draw(true); } }, name, note && h('small', {}, note))));
  $('panel').replaceChildren(h('h1', {}, '你来选'), ...Object.keys(choices).map(group),
    h('p', { class: 'small long' }, '选好后告诉我，例如「A、暖纸、先看现在」。文字是示例，计算是简化版。'));
}

function formView() {
  const p = view.person ?? { name: '', date: '', time: '', sex: '', place: '吉隆坡' };
  let sex = p.sex;
  const error = h('p', { class: 'err', id: 'err', 'aria-live': 'polite' });
  const name = h('input', { value: p.name, autocomplete: 'off', placeholder: '例如：家明' });
  const date = h('input', { type: 'date', value: p.date, min: '1920-01-01', max: now.toISOString().slice(0, 10), 'aria-describedby': 'err' });
  const time = h('input', { type: 'time', value: p.time });
  const place = h('select', {}, ['吉隆坡', '新加坡', '槟城', '新山', '怡保', '古晋', '亚庇'].map((x) => h('option', x === p.place ? { selected: '' } : {}, x)));
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': '性别' }, [['male', '男'], ['female', '女']].map(([id, label]) =>
    h('button', { type: 'button', 'aria-pressed': sex === id, onclick: (e) => { sex = id; for (const b of seg.children) b.setAttribute('aria-pressed', b === e.currentTarget); error.textContent = ''; } }, label)));
  const enter = (person) => { Object.assign(view, { person, chart: readChart(person), edit: false, page: 0, decade: null, year: thisYear, fit: {}, open: new Set() }); save().then(() => draw(true)); };
  return h('div', { class: 'scroll in' }, h('form', { novalidate: '', onsubmit: (e) => {
    e.preventDefault();
    if (!date.value || !date.checkValidity()) { error.textContent = '请填正确的出生日期'; date.focus(); return; }
    if (!sex) { error.textContent = '请选男或女，十年运的走向要用到'; seg.firstChild.focus(); return; }
    enter({ name: name.value.trim() || '我', date: date.value, time: time.value, sex, place: place.value });
  } },
    h('div', {}, h('h2', {}, '看看你的过去、现在和未来'), h('p', { class: 'soft' }, '填一次就好，下次打开直接看。')),
    h('label', {}, '称呼', name), h('label', {}, '出生日期', date), h('label', {}, '出生时间（不知道就留空）', time),
    h('div', { class: 'lab' }, '性别', seg), h('label', {}, '出生地点', place), error,
    h('button', { class: 'go' }, '看我的八字'),
    h('button', { type: 'button', class: 'quiet', onclick: () => enter({ name: '家明（例子）', date: '1992-04-17', time: '14:30', sex: 'male', place: '吉隆坡' }) }, '先看家明的例子'),
    h('p', { class: 'soft small' }, '资料只存在这个浏览器里，随时可以清除。')));
}

function topBar() {
  const p = view.person;
  return h('button', { class: 'top', 'aria-label': `${p.name}的资料`, onclick: () => { view.sheet = 'menu'; draw(); } },
    h('span', { class: 'seal' }, STEMS[view.chart.me]), h('span', {}, h('b', {}, p.name), h('small', {}, `${p.date.replaceAll('-', '.')} ${p.time || '时间未知'} · ${p.place}`)), h('i', {}, '资料'));
}
const toggle = (id) => { view.open.has(id) ? view.open.delete(id) : view.open.add(id); draw(); };
function whyPart(card) {
  const open = view.open.has(card.id);
  return [h('button', { class: 'quiet', 'aria-expanded': open, onclick: () => toggle(card.id) }, open ? '收起原因' : '为什么这样说'), open && h('p', { class: 'why' }, card.why)];
}
function fitPart(card) {
  return h('div', {}, h('p', { class: 'small soft' }, '回想一下，像不像？'), h('div', { class: 'fit' }, ['像', '不太像', '不记得'].map((x) =>
    h('button', { 'aria-pressed': view.fit[card.id] === x, onclick: () => { view.fit[card.id] = x; save(); draw(); } }, x))));
}
function ring({ part, left }) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 76 76'); svg.setAttribute('class', 'ring'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `还剩${left}个月`);
  const size = 2 * Math.PI * 34, big = left >= 24;
  svg.innerHTML = `<circle cx="38" cy="38" r="34"/><circle cx="38" cy="38" r="34" stroke-dasharray="${part * size} ${size}" transform="rotate(-90 38 38)"/><text x="38" y="40">${big ? Math.round(left / 12) : left}</text><text x="38" y="55">${big ? '年' : '个月'}后结束</text>`;
  return svg;
}
const card = (c, past) => h('article', { class: 'card' }, h('span', { class: 'tag' }, c.tag), h('p', { class: 'when' }, c.when), h('h3', {}, c.title), h('p', {}, c.text), !past && h('p', { class: 'tip' }, c.tip), whyPart(c), past && fitPart(c));

function pieces() {
  const { chart } = view;
  const current = chart.decades.find((d) => now >= d.start && now < d.end);
  const year = yearCard(chart, readYear(chart, thisYear));
  const next = keyYears(chart, thisYear + 1, thisYear + 10, 3).map((y) => yearCard(chart, y));
  const past = keyYears(chart, thisYear - 12, thisYear - 1, 3).map((y) => yearCard(chart, y));
  return { now: current ? decadeCard(chart, current, now) : null, year, next, past };
}
function selfPart() {
  const { chart } = view;
  const level = (v) => (v < 13 ? 0 : v <= 25 ? 1 : 2);
  return [h('h2', { class: 'head' }, '你是怎样的人'),
    h('article', { class: 'card' }, h('h3', {}, SELF[chart.top][0]), h('p', {}, SELF[chart.top][1])),
    h('div', { class: 'card care' }, [3, 2, 0, 4, 1].map((t) => {
      const id = `t${t}`, open = view.open.has(id);
      return h('button', { 'aria-expanded': open, onclick: () => toggle(id) }, h('b', {}, THEMES[t]), h('span', {}, CARE[t][level(chart.shares[t])]), h('em', {}, open ? '收起' : '细看'),
        open && h('span', {}, `你盘里和「${THEMES[t]}」有关的字，占${chart.shares[t]}%。${['比较少', '份量中等', '比较多'][level(chart.shares[t])]}。`));
    }))];
}
function chartPart() {
  const open = view.open.has('chart');
  return [h('h2', { class: 'head' }, '你的八字'), h('article', { class: 'card' },
    h('div', { class: 'pillars' }, ['年', '月', '日', '时'].map((n, i) => { const p = view.chart.pillars[i]; return h('div', { class: i === 2 ? 'me' : '' }, h('small', {}, n), h('b', {}, p ? STEMS[p[0]] : '?'), h('b', {}, p ? BRANCHES[p[1]] : '?')); })),
    h('button', { class: 'quiet', 'aria-expanded': open, onclick: () => toggle('chart') }, open ? '收起说明' : '这八个字是什么'),
    open && h('p', { class: 'why' }, `出生的年、月、日、时，各写成两个字。日柱上面的「${STEMS[view.chart.me]}」代表你，传统上用${IMAGES[view.chart.me]}来比喻。上面的重点，都是拿它和其他字比较出来的。`))];
}
const foot = () => h('p', { class: 'foot soft small' }, '传统文化的看法，不是预测，也不代替专业意见。');

function heroPart(c, year) {
  return h('section', { class: 'hero' }, h('p', {}, '你现在的阶段'), h('h2', {}, c.title), h('p', {}, c.text),
    h('div', { class: 'row' }, ring(c.ring), h('div', {}, h('b', {}, c.when), h('p', {}, `今年：${year.title}`))), whyPart(c));
}
function cardsView() {
  const p = pieces();
  const parts = {
    now: p.now ? [heroPart(p.now, p.year)] : [h('h2', { class: 'head' }, '今年'), card(p.year)],
    next: [h('h2', { class: 'head' }, '接下来的重点'), p.next.map((c) => card(c))],
    past: p.past.length ? [h('h2', { class: 'head' }, '过去这些年'), p.past.map((c) => card(c, true))] : [],
  };
  const order = { now: ['now', 'next', 'past'], next: ['next', 'now', 'past'], past: ['past', 'now', 'next'] }[pick.first];
  return h('div', { class: 'scroll' }, topBar(), order.map((k) => parts[k]), selfPart(), chartPart(), foot());
}
function lineView() {
  const { chart } = view;
  const shown = view.decade ?? Math.max(0, chart.decades.findIndex((d) => view.year < d.end.getUTCFullYear()));
  const d = chart.decades[shown];
  const from = d.start.getUTCFullYear();
  const y = readYear(chart, view.year);
  const c = yearCard(chart, y);
  const life = h('div', { class: 'life' }, chart.decades.map((x, i) => h('button', { class: x.end < now ? 'past' : '', 'aria-pressed': i === shown, onclick: () => { view.decade = i; view.year = now >= x.start && now < x.end ? thisYear : x.start.getUTCFullYear(); draw(); } }, `${x.age}–${x.age + 9}岁`, h('b', {}, SHORT[x.theme]), String(x.start.getUTCFullYear()))));
  queueMicrotask(() => { const on = life.querySelector('[aria-pressed=true]'); life.scrollLeft = on.offsetLeft - life.offsetLeft - 120; });
  return h('div', { class: 'scroll' }, topBar(), h('h2', { class: 'head' }, '你的人生时间线'), life,
    h('article', { class: 'card' }, h('p', { class: 'when' }, `${ym(d.start)} – ${ym(d.end)}`), h('h3', {}, DECADE[d.theme][0]), h('p', {}, DECADE[d.theme][1])),
    h('p', { class: 'small soft', style: 'margin-top:14px' }, '有圆点的年份比较重要，点一下看看。'),
    h('div', { class: 'years' }, Array.from({ length: 10 }, (_, i) => from + i).map((n) => { const key = readYear(chart, n).weight >= 2.5; return h('button', { class: n === thisYear ? 'now' : '', 'aria-pressed': n === view.year, 'aria-label': `${n}年${key ? '，重点' : ''}`, onclick: () => { view.year = n; view.decade = shown; draw(); } }, h('span', {}, key ? '●' : ''), String(n)); })),
    card(c, view.year < thisYear), selfPart(), chartPart(), foot());
}
function storyView() {
  const p = pieces();
  const turn = [p.now ?? p.year];
  const page = (label, c, past) => [h('p', { class: 'when' }, label), h('h2', {}, c.title), h('p', {}, c.text), !past && h('p', { class: 'tip' }, c.tip), whyPart(c), past && fitPart(c)];
  const blocks = {
    now: turn.map((c) => () => page(`现在 · ${c.when}`, c)),
    next: p.next.map((c) => () => page(`未来 · ${c.when}`, c)),
    past: p.past.slice(-2).map((c) => () => page(`过去 · ${c.when}`, c, true)),
  };
  const order = { now: ['now', 'next', 'past'], next: ['next', 'now', 'past'], past: ['past', 'now', 'next'] }[pick.first];
  const pages = [
    () => [h('p', { class: 'big' }, STEMS[view.chart.me]), h('h2', {}, SELF[view.chart.top][0]), h('p', {}, SELF[view.chart.top][1])],
    ...order.flatMap((k) => blocks[k]), () => [selfPart(), chartPart(), foot()]];
  const at = Math.min(view.page, pages.length - 1);
  const go = (n) => { view.page = n; draw(true); };
  return h('div', { class: 'story' }, topBar(), h('div', { class: 'bars', role: 'img', 'aria-label': `第${at + 1}页，共${pages.length}页` }, pages.map((_, i) => h('i', { class: i <= at ? 'on' : '' }))),
    h('div', { class: 'page in' }, pages[at]()), h('div', { class: 'move' }, h('button', { onclick: () => go(Math.max(0, at - 1)) }, '上一页'), h('button', { class: 'go', onclick: () => go(at === pages.length - 1 ? 0 : at + 1) }, at === pages.length - 1 ? '从头再看' : '下一页')));
}
function sheet() {
  const close = () => { view.sheet = ''; draw(); };
  const clear = () => store('readwrite', (s) => s.clear()).catch(() => {}).then(() => { Object.assign(view, { person: null, chart: null, fit: {}, sheet: '', open: new Set(), page: 0 }); draw(true); });
  const body = view.sheet === 'menu'
    ? [h('b', {}, `${view.person.name}的资料`), h('p', { class: 'soft small' }, saved ? '已存在这个浏览器里。' : '这个浏览器不让保存，关掉就会消失。'), h('button', { onclick: () => { view.sheet = ''; view.edit = true; draw(true); } }, '修改出生资料'), h('button', { class: 'bad', onclick: () => { view.sheet = 'clear'; draw(); } }, '清除全部八字资料'), h('button', { onclick: close }, '关闭')]
    : [h('b', {}, '清除全部八字资料？'), h('p', { class: 'soft' }, '生日和你选过的「像不像」都会删除，不能恢复。日历的其他设置不受影响。'), h('button', { class: 'go', onclick: clear }, '清除'), h('button', { onclick: close }, '保留')];
  return h('div', { class: 'shade', onclick: (e) => e.target === e.currentTarget && close(), onkeydown: (e) => e.key === 'Escape' && close() }, h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': '资料' }, body));
}
function draw(fresh) {
  document.body.dataset.look = pick.look;
  const old = $('phone').querySelector('.scroll, .page');
  const top = fresh || !old ? 0 : old.scrollTop, page = window.scrollY;
  const mark = document.activeElement && $('phone').contains(document.activeElement) ? [...$('phone').querySelectorAll('button')].indexOf(document.activeElement) : -1;
  panel();
  const main = !view.person || view.edit ? formView() : { cards: cardsView, line: lineView, story: storyView }[pick.layout]();
  $('phone').replaceChildren(main, ...(view.sheet ? [sheet()] : []));
  const area = $('phone').querySelector('.scroll, .page');
  if (area) area.scrollTop = top;
  if (!fresh) window.scrollTo(0, page);
  if (view.sheet) $('phone').querySelector('.sheet button').focus();
  else if (!fresh && mark >= 0) $('phone').querySelectorAll('button')[mark]?.focus({ preventScroll: true });
}
store('readonly', (s) => s.get('me')).then((r) => { if (r?.person) Object.assign(view, { person: r.person, fit: r.fit ?? {}, chart: readChart(r.person) }); }, () => (saved = false)).then(() => draw(true));
