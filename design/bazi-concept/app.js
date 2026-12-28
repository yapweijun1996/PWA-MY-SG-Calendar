const now = new Date();
const thisYear = now.getFullYear();
const wide = matchMedia('(min-width: 1000px)');
const OPTIONS = {
  first: ['第一次打开，先看', [['line', '人生时间线'], ['story', '重点故事']]],
  look: ['风格', [['paper', '暖纸'], ['clean', '清爽'], ['night', '夜空']]],
};
// Icon shapes from Lucide (ISC licence).
const ICONS = {
  mic: '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  micOff: '<path d="M12 19v3"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M16.95 16.95A7 7 0 0 1 5 12v-2"/><path d="M18.89 13.23A7 7 0 0 0 19 12v-2"/><path d="m2 2 20 20"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/>',
  sound: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  soundOff: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  send: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  play: '<path d="M6 3v18l14-9z"/>',
};
const pick = { first: 'line', look: 'paper' };
const blank = () => ({ person: null, chart: null, tab: 'line', fit: {}, life: {}, form: null, cards: [], chat: [], ai: '', open: new Set(), decade: null, year: thisYear, layer: '', page: 0, edit: false, busy: '', draft: '', glow: '', partner: false, error: '' });
const view = { ...blank(), side: wide.matches };
const call = { id: 0, state: '', line: '', mic: true, sound: true };

function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) node[k] = v;
    else if (v !== false && v != null) node.setAttribute(k, v);
  }
  node.append(...kids.flat(Infinity).filter((x) => x != null && x !== false && x !== ''));
  return node;
}
function icon(name) {
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  return t.content.firstChild;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// One record in this browser. The first concept's record can still be read.
function store(mode, work) {
  return new Promise((done, fail) => {
    const ask = indexedDB.open('bazi-concept', 1);
    ask.onupgradeneeded = () => ask.result.createObjectStore('data');
    ask.onerror = () => fail(ask.error);
    ask.onsuccess = () => {
      const tx = ask.result.transaction('data', mode);
      const request = work(tx.objectStore('data'));
      tx.oncomplete = () => (ask.result.close(), done(request.result));
      tx.onerror = tx.onabort = () => (ask.result.close(), fail(tx.error));
    };
  });
}
let saved = true;
function save() {
  const { person, fit, life, cards, chat, ai } = view;
  return store('readwrite', (s) => s.put({ person, fit, life, cards, chat, ai, pick }, 'me')).then(() => (saved = true), () => (saved = false));
}

/* ---------- asking ---------- */
const questions = () => [
  { q: '未来三年，哪一年最重要？', tool: 'years', args: { years: [1, 2, 3].map((n) => thisYear + n) } },
  { q: '明年每个月怎么样？', tool: 'months', args: { year: thisYear + 1 } },
  { q: '我的心力放在哪里？', tool: 'shares', args: {} },
  { q: '我和另一半合得来吗？', tool: 'pair' },
];
const same = (card, x) => card.tool === x.tool && (x.args ? JSON.stringify(card.args) === JSON.stringify(x.args) : true);
function addCard(x) {
  const old = view.cards.find((c) => x.args && same(c, x));
  if (old) return old;
  const card = { id: `c${Date.now()}`, tool: x.tool, args: x.args, q: x.q };
  view.cards.unshift(card);
  return card;
}
function openAi() { view.side = true; draw(); }
async function ask(x) {
  if (view.busy) return;
  if (!allowed()) { view.side = true; view.pending = x; draw(); return; }
  const person = view.person;
  if (!call.state || !wide.matches) view.side = !call.state;
  if (x.tool === 'pair' && !x.args) { view.chat.push({ role: 'me', text: x.q }, { role: 'ai', text: '可以。告诉我对方的出生日期就行。' }); view.partner = true; view.side = true; draw(); toEnd(); return; }
  view.partner = false;
  view.chat.push({ role: 'me', text: x.q });
  view.busy = TOOLS[x.tool].label;
  draw(); toEnd();
  await wait(700);
  if (view.person !== person) return;
  view.busy = '';
  const card = addCard(x);
  const result = TOOLS[x.tool].run(view.chart, card.args);
  if (call.state) { show(card.id); await speak(result.say, card.id); listen(); }
  else { view.chat.push({ role: 'ai', text: result.say, card: card.id, tool: TOOLS[x.tool].label }); save(); show(card.id); }
}
/** Real AI needs its own yes, because the chart leaves the device. */
const allowed = () => (claudeAsk ? view.ai === 'claude' : !!view.ai);
function typed(given) {
  const text = (given ?? view.draft).trim();
  if (!text || view.busy) return;
  view.draft = '';
  if (!allowed()) { view.side = true; view.pending = { typed: text }; draw(); return; }
  if (claudeAsk) { view.chat.push({ role: 'me', text }); view.partner = false; askClaude(text); return; }
  view.chat.push({ role: 'me', text }, { role: 'ai', text: '这里还没接上真正的 AI，自己打的问题先答不了。你可以先点下面的问题。' });
  save(); draw(); toEnd();
}
function show(id) {
  view.glow = id;
  view.tab = id.startsWith('me-') ? 'me' : 'line';
  draw(); toEnd();
  document.getElementById(id)?.scrollIntoView({ block: 'start' });
}
const toEnd = () => { const log = document.querySelector('.log'); if (log) log.scrollTop = log.scrollHeight; };

/* ---------- voice, played from a script ---------- */
const say = async (text) => {
  if (claudeVoice && call.sound) {
    try { await claudeVoice.speak(text, { language: 'zh-CN' }); return; } catch { /* fall back to the device */ }
  }
  return localSay(text);
};
const localSay = (text) => new Promise((done) => {
  // Only a voice installed on this device, so nothing is sent out.
  const voice = globalThis.speechSynthesis?.getVoices().find((v) => v.localService && v.lang.startsWith('zh'));
  if (!voice || !call.sound) { setTimeout(done, Math.max(1500, text.length * 130)); return; }
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice; u.lang = voice.lang; u.onend = u.onerror = done;
  setTimeout(done, text.length * 450 + 3000);
  speechSynthesis.speak(u);
});
async function speak(text, card) {
  const id = call.id;
  call.state = 'speaking'; call.line = text;
  view.chat.push({ role: 'ai', voice: true, text, card });
  draw(); toEnd();
  await say(text);
  return id === call.id;
}
function listen() { if (!call.state) return; call.state = 'listening'; call.line = claudeAsk ? '现在还听不到你说话。打字问我，我会讲给你听。' : '概念版听不到你说话，点一个问题，我会讲给你听。'; save(); draw(); }
function hangUp() { call.id++; call.state = ''; claudeVoice?.stop(); globalThis.speechSynthesis?.cancel(); save(); draw(); }
async function startCall(kind = view.tab) {
  if (!allowed()) {
    view.side = true;
    view.pending = { voice: kind };
    draw();
    return;
  }
  if (call.state) return;
  const id = ++call.id;
  call.state = 'connecting';
  call.line = '正在接通';
  view.side = wide.matches;
  draw();
  await wait(700);
  if (id !== call.id) return;
  if (!(await (kind === 'me' ? tellSelf() : tellYears()))) return;
  if (await speak('想知道别的，可以继续问我。')) listen();
}
async function tellSelf() {
  if (!(await speak(`${view.person.name}，你好。我来讲讲你这个人。觉得不像的地方，可以点「不太像」。`))) return false;
  for (const [id, text] of selfScript(readSelf(view.chart, now))) {
    view.tab = 'me';
    show(id);
    if (!(await speak(text))) return false;
  }
  return true;
}
async function tellYears() {
  if (!(await speak(`${view.person.name}，你好。我先讲你接下来几年的重点。`))) return false;
  view.tab = 'line';
  const card = addCard(questions()[0]);
  const result = TOOLS.years.run(view.chart, card.args);
  show(card.id);
  if (!(await speak(result.say, card.id))) return false;
  if (!result.top) return true;
  view.year = result.top;
  view.decade = null;
  const y = yearCard(view.chart, readYear(view.chart, result.top));
  show('year');
  return speak(`${y.text}我的建议是，${y.tip}`);
}

/* ---------- pieces ---------- */
const layer = (name) => { view.layer = name; view.error = ''; view.page = 0; draw(); };
const toggle = (id) => { view.open.has(id) ? view.open.delete(id) : view.open.add(id); draw(); };
function whyPart(id, text) {
  const open = view.open.has(id);
  return [h('button', { class: 'text', 'aria-expanded': open, onclick: () => toggle(id) }, open ? '收起原因' : '为什么这样说'), open && h('p', { class: 'why' }, text)];
}
function fitPart(id) {
  return h('div', {}, h('p', { class: 'small soft' }, '回想一下，像不像？'), h('div', { class: 'fit' }, ['像', '不太像', '不记得'].map((x) =>
    h('button', { 'aria-pressed': view.fit[id] === x, onclick: () => { view.fit[id] = x; save(); draw(); } }, x))));
}
function goYear(year) { view.year = year; view.decade = null; show('year'); }

function formView() {
  const p = view.form ?? view.person ?? { name: '', date: '', time: '', sex: '', place: '吉隆坡' };
  let sex = p.sex;
  const error = h('p', { class: 'err', id: 'err', 'aria-live': 'polite' });
  const name = h('input', { value: p.name, autocomplete: 'off', placeholder: '例如：家明' });
  const date = h('input', { type: 'date', value: p.date, min: '1920-01-01', max: now.toISOString().slice(0, 10), 'aria-describedby': 'err' });
  const time = h('input', { type: 'time', value: p.time });
  const place = h('select', {}, ['吉隆坡', '新加坡', '槟城', '新山', '怡保', '古晋', '亚庇'].map((x) => h('option', x === p.place ? { selected: '' } : {}, x)));
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': '性别' }, [['male', '男'], ['female', '女']].map(([id, label]) =>
    h('button', { type: 'button', 'aria-pressed': sex === id, onclick: (e) => { sex = id; for (const b of seg.children) b.setAttribute('aria-pressed', b === e.currentTarget); error.textContent = ''; } }, label)));
  const enter = (person) => {
    // Cards are worked out again from the new chart; old answers would be wrong.
    Object.assign(view, { ...blank(), person, chart: readChart(person), cards: view.cards, ai: view.ai, layer: pick.first === 'story' ? 'story' : '' });
    save().then(() => { draw(); scrollTo(0, 0); });
  };
  const keep = () => { view.form = { name: name.value, date: date.value, time: time.value, sex, place: place.value }; };
  return h('form', { novalidate: '', oninput: keep, onclick: keep, onsubmit: (e) => {
    e.preventDefault();
    if (!date.value || !date.checkValidity()) { error.textContent = '请填正确的出生日期'; date.focus(); return; }
    if (!sex) { error.textContent = '请选男或女，十年运的走向要用到'; seg.firstChild.focus(); return; }
    enter({ name: name.value.trim() || '我', date: date.value, time: time.value, sex, place: place.value });
  } },
    h('div', {}, h('h1', {}, '看看你的过去、现在和未来'), h('p', { class: 'soft' }, '填一次就好，下次打开直接看。')),
    h('label', {}, '称呼', name), h('label', {}, '出生日期', date), h('label', {}, '出生时间（不知道就留空）', time),
    h('div', { class: 'lab' }, '性别', seg), h('label', {}, '出生地点', place), error,
    h('button', { class: 'go' }, '看我的八字'),
    view.edit ? h('button', { type: 'button', class: 'text', onclick: () => { view.edit = false; view.form = null; draw(); } }, '取消')
      : h('button', { type: 'button', class: 'text', onclick: () => enter({ name: '家明', date: '1992-04-17', time: '14:30', sex: 'male', place: '吉隆坡' }) }, '先看家明的例子'),
    h('p', { class: 'soft small' }, '全部结果免费，不用登录。资料存在这个浏览器里，随时可以清除。'));
}

function header() {
  const p = view.person;
  return h('header', {}, h('button', { class: 'who', 'aria-label': `${p.name}的资料`, onclick: () => layer('menu') },
    h('span', { class: 'seal' }, STEMS[view.chart.me]), h('span', {}, h('b', {}, p.name), h('small', {}, `${p.date.replaceAll('-', '.')} ${p.time || '时间未知'}`))),
    h('button', { class: 'text', onclick: () => layer('options') }, '换样子'));
}
function timeline() {
  const { chart } = view;
  const shown = view.decade ?? Math.max(0, chart.decades.findIndex((d) => view.year < d.end.getUTCFullYear()));
  const d = chart.decades[shown];
  const from = d.start.getUTCFullYear();
  const current = now >= d.start && now < d.end;
  const c = yearCard(chart, readYear(chart, view.year));
  const next = keyYears(chart, thisYear + 1, thisYear + 10, 1)[0];
  const nextCard = next && yearCard(chart, next);
  return [
    h('div', { class: 'lead' },
      nextCard && h('button', { class: 'next', onclick: () => goYear(next.year) }, h('small', {}, `下一个重点，${nextCard.when}`), h('b', {}, nextCard.title)),
      h('button', { class: 'play', onclick: () => layer('story') }, icon('play'), '播放重点')),
    h('div', { class: 'life', role: 'group', 'aria-label': '每十年' }, chart.decades.map((x, i) => {
      const here = now >= x.start && now < x.end;
      return h('button', { class: x.end < now ? 'past' : '', 'aria-pressed': i === shown, onclick: () => { view.decade = i; view.year = here ? thisYear : x.start.getUTCFullYear(); draw(); } }, h('span', {}, here ? '现在' : `${x.age}岁`), h('b', {}, SHORT[x.theme]), h('span', {}, String(x.start.getUTCFullYear())));
    })),
    h('div', { class: 'duo' },
      h('section', { class: 'card stage' }, h('p', { class: 'when' }, `${ym(d.start)} – ${ym(d.end)}`), h('h2', {}, DECADE[d.theme][0]), h('p', {}, DECADE[d.theme][1]),
        current && h('div', { class: 'left' }, h('i', { style: `width:${((now - d.start) / (d.end - d.start)) * 100}%` })), current && h('p', { class: 'small soft' }, `还有${Math.max(1, Math.round((d.end - now) / 2629800000))}个月，就换到下一个十年`),
        !view.person.time && h('p', { class: 'small soft' }, '没有出生时间，年月可能差几个月。')),
      h('div', {}, h('div', { class: 'years', role: 'group', 'aria-label': '这十年' }, Array.from({ length: 10 }, (_, i) => from + i).map((n) => {
        const key = readYear(chart, n).weight >= 2.5;
        return h('button', { class: n === thisYear ? 'now' : '', 'aria-pressed': n === view.year, 'aria-label': `${n}年${key ? '，重点' : ''}`, onclick: () => { view.year = n; view.decade = shown; draw(); } }, h('span', {}, key ? '●' : ''), String(n));
      })), h('p', { class: 'small soft' }, '有圆点的是重点年份'))),
    h('article', { class: `card${view.glow === 'year' ? ' glow' : ''}`, id: 'year' }, h('span', { class: 'tag' }, c.tag), h('p', { class: 'when' }, c.when), h('h2', {}, c.title), h('p', {}, c.text),
      view.year >= thisYear && h('p', { class: 'tip' }, c.tip),
      h('div', { class: 'acts' }, whyPart(c.id, c.why), h('button', { class: 'text', onclick: () => ask({ q: `${view.year}年每个月怎么样？`, tool: 'months', args: { year: view.year } }) }, '逐月细看')),
      view.year < thisYear && fitPart(c.id)),
  ];
}
const bar = (value, max) => h('span', { class: 'bar' }, h('i', { style: `width:${(value / max) * 100}%` }));
const DRAW = {
  years: (r) => h('div', { class: 'rows' }, r.rows.map((y) => h('button', { class: y.year === r.top ? 'top' : '', onclick: () => goYear(y.year) }, h('b', {}, String(y.year)), h('span', {}, y.title), h('small', {}, y.tag)))),
  months: (r) => h('div', { class: 'months' }, r.cells.map((c) => h('div', { class: c.kind }, h('b', {}, `${c.month}月`), h('span', {}, MONTH_WORD[c.kind] ?? SHORT[c.theme])))),
  shares: (r) => h('div', { class: 'shares' }, r.order.map((t) => h('div', {}, h('span', {}, THEMES[t]), bar(view.chart.shares[t], 50), h('b', {}, `${view.chart.shares[t]}%`)))),
  pair: (r) => [h('p', {}, r.text), h('div', { class: 'shares two' }, h('div', { class: 'key' }, h('span', {}, ''), h('span', {}, view.person.name), h('span', {}, r.name)),
    THEMES.map((name, t) => h('div', {}, h('span', {}, name), bar(view.chart.shares[t], 50), bar(r.other.shares[t], 50))))],
};
function askedPart() {
  if (!view.cards.length) return h('section', { class: 'empty' }, h('h2', {}, '你问出来的卡片'), h('p', { class: 'soft' }, '问 AI 一个问题，算出来的结果会放在这里。'), h('div', { class: 'chips' }, questions().map((x) => h('button', { onclick: () => ask(x) }, x.q))));
  return h('section', {}, h('h2', { class: 'head' }, '你问出来的卡片'), h('div', { class: 'asked' }, view.cards.map((c) => {
    const r = TOOLS[c.tool].run(view.chart, c.args);
    return h('article', { class: `card${view.glow === c.id ? ' glow' : ''}`, id: c.id }, h('p', { class: 'small soft q' }, c.q), h('h3', {}, r.title), DRAW[c.tool](r),
      h('div', { class: 'acts' }, whyPart(c.id, `算法：${TOOLS[c.tool].label}。${r.why}`), h('button', { class: 'text', 'aria-label': `移除卡片：${c.q}`, onclick: () => { view.cards = view.cards.filter((o) => o !== c); save(); draw(); } }, '移除')));
  })));
}
const WAVER = '记下来了。以后问 AI，会先从这里谈起。';
function verdict(p) {
  const mark = (x) => h('button', { 'aria-pressed': view.fit[p.id] === x, onclick: () => { view.fit[p.id] = x; save(); draw(); } }, x);
  return [h('div', { class: 'acts' }, whyPart(p.id, p.why), h('div', { class: 'mini', role: 'group', 'aria-label': '像不像你' }, mark('像'), mark('不太像'))), view.fit[p.id] === '不太像' && h('p', { class: 'small soft', 'aria-live': 'polite' }, WAVER)];
}
const AREA = ['me-work', 'me-money', 'me-love', 'me-home', 'me-kids', 'me-guide', 'me-help'];
const JUMPS = [['me-now', '现在的你'], ['me-type', '命格'], ['me-face', '性格'], ['me-work', '职业'], ['me-money', '钱'], ['me-love', '感情'], ['me-time', '时间']];
function selfPage() {
  const parts = readSelf(view.chart, now);
  const box = (p, ...kids) => h('article', { class: `card${view.glow === p.id ? ' glow' : ''}`, id: p.id }, kids);
  const body = {
    core: (p) => box(p, h('div', { class: 'core' }, h('span', { class: 'glyph', 'aria-hidden': 'true' }, STEMS[view.chart.me]), h('h2', {}, p.title)), h('p', { class: 'lines' }, p.text), h('p', { class: 'lines' }, p.more), verdict(p)),
    face: (p) => box(p, h('h2', {}, p.head), h('div', { class: 'faces' }, h('div', {}, h('small', {}, '别人看到'), h('p', {}, p.outer)), h('div', { class: 'in' }, h('small', {}, '私下'), h('p', {}, p.inner))), h('p', {}, p.text), verdict(p)),
    pull: (p) => box(p, h('p', { class: 'small soft' }, p.head), h('h2', {}, p.title), h('div', { class: 'tug', role: 'img', 'aria-label': p.sides.map((t) => `${THEMES[t]}${view.chart.shares[t]}%`).join('，') }, p.sides.map((t) => h('span', { style: `flex:${view.chart.shares[t]}` }, SHORT[t]))), h('p', {}, p.text), h('p', { class: 'tip' }, p.tip), verdict(p)),
    plain: (p) => box(p, h('p', { class: 'small soft' }, p.head), h('h2', {}, p.title), h('p', {}, p.text), h('p', { class: 'tip' }, p.tip), verdict(p)),
    time: (p) => box(p, h('h2', {}, p.head), h('ol', { class: 'turns' }, p.turns.map((x) => h('li', { class: x.now ? 'on' : '' }, h('p', { class: 'when' }, x.label), h('small', {}, x.when), h('p', {}, x.text)))), verdict(p)),
  };
  const life = readLife(view.chart, now, view.life);
  const extra = [life.type, life.help, life.guide, life.kids].filter(Boolean);
  const areas = [...parts.filter((p) => p.area), ...extra.filter((p) => p.area)].sort((a, b) => AREA.indexOf(a.id) - AREA.indexOf(b.id));
  const every = [...parts, ...extra];
  const said = every.filter((p) => view.fit[p.id] === '像').length;
  const choose = (key, list) => h('div', { class: 'chips', role: 'group', 'aria-label': key === 'job' ? '你现在主要在做什么' : '感情' }, list.map((x) => h('button', { 'aria-pressed': view.life[key] === x, onclick: () => { view.life[key] = view.life[key] === x ? '' : x; save(); draw(); } }, x)));
  const nowCard = box(life.now, h('h2', {}, '给现在的你'), h('p', { class: 'small soft' }, '选一下，建议会跟着变'), choose('job', SITUATIONS), choose('love', LOVE),
    (life.now.job || life.now.love) && [h('p', { class: 'lines gap' }, life.now.lead), life.now.job && h('p', { class: 'tip' }, h('b', {}, `${view.life.job}：`), life.now.job), life.now.love && h('p', { class: 'tip' }, h('b', {}, `${view.life.love}：`), life.now.love), verdict(life.now)]);
  const typeCard = box(life.type, h('p', { class: 'small soft' }, '你的命格'), h('h2', {}, life.type.title), h('p', { class: 'when' }, life.type.line), h('p', {}, life.type.text), h('p', { class: 'tip' }, life.type.tip), verdict(life.type));
  const jobs = h('div', { class: 'jobs' }, h('p', {}, `${life.work.mode}。`), h('p', { class: 'small soft' }, '可以考虑'), h('div', { class: 'tags' }, life.work.jobs.map((x) => h('span', {}, x))), h('p', { class: 'small soft' }, `对你有帮助的行业：${life.work.field.join('；')}`));
  return [
    !call.state && h('button', { class: 'play tell', onclick: () => startCall('me') }, icon('play'), '听 AI 讲我'),
    h('nav', { class: 'jump', 'aria-label': '跳到' }, JUMPS.map(([id, name]) => h('button', { onclick: () => show(id) }, name))),
    h('div', { class: 'me-grid top' }, body.core(parts[0]), nowCard, typeCard),
    h('div', { class: 'me-grid' }, parts.filter((p) => ['face', 'pull'].includes(p.kind)).map((p) => body[p.kind](p)), parts.filter((p) => p.kind === 'plain').map(body.plain)),
    h('h2', { class: 'head' }, '生活里的你'),
    h('div', { class: 'me-grid' }, areas.map((p) => box(p, h('p', { class: 'when' }, p.area), h('h3', {}, p.title), h('p', {}, p.text), p.id === 'me-work' && jobs, verdict(p)))),
    parts.filter((p) => p.kind === 'time').map(body.time),
    said > 0 && h('p', { class: 'foot' }, `${every.length}个地方里，你说有${said}个像你。`),
    pillarCard(),
    h('p', { class: 'foot soft small' }, '传统文化的看法，不是预测，也不代替专业意见。'),
  ];
}
function pillarCard() {
  const { chart } = view;
  const open = view.open.has('chart');
  return h('article', { class: 'card' }, h('div', { class: 'pillars' }, ['年', '月', '日', '时'].map((n, i) => { const p = chart.pillars[i]; return h('div', { class: i === 2 ? 'me' : '' }, h('small', {}, n), h('b', {}, p ? STEMS[p[0]] : '?'), h('b', {}, p ? BRANCHES[p[1]] : '?')); })),
    h('button', { class: 'text', 'aria-expanded': open, onclick: () => toggle('chart') }, open ? '收起说明' : '这八个字是什么'),
    open && h('p', { class: 'why' }, `出生的年、月、日、时，各写成两个字。日柱上面的「${STEMS[chart.me]}」代表你，传统上用${IMAGES[chart.me]}来比喻。上面的解读，都是拿它和其他字比较出来的。`));
}
/** A short look on the timeline page that leads to the full reading. */
function selfPart() {
  const [core, , pull] = readSelf(view.chart, now);
  return h('section', {}, h('h2', { class: 'head' }, '你是怎样的人'), h('article', { class: 'card' }, h('h3', {}, core.title), h('p', {}, `${core.more}你心里也常有一个拉扯：${pull.title}。`), h('button', { class: 'line deep', onclick: () => go('me') }, '深入看我')),
    h('p', { class: 'foot soft small' }, '传统文化的看法，不是预测，也不代替专业意见。'));
}
function go(tab) { view.tab = tab; view.glow = ''; draw(); scrollTo(0, 0); }
const tabs = () => h('div', { class: 'seg tabs', role: 'group', 'aria-label': '页面' }, [['line', '人生时间线'], ['me', '深入看我']].map(([id, name]) => h('button', { 'aria-pressed': view.tab === id, onclick: () => go(id) }, name)));

/* ---------- AI panel ---------- */
function connectPart() {
  const choose = (kind) => { view.ai = kind; const next = view.pending; view.pending = null; save(); draw(); if (next?.voice) startCall(next.voice); else if (next?.typed) typed(next.typed); else if (next) ask(next); };
  if (claudeAsk) return h('div', { class: 'connect' }, h('h3', {}, '用 Claude 回答你'), h('p', {}, '这个测试版接了真的 AI，会用你自己的 Claude 帐号额度。时间线和所有解读一直免费。'),
    h('button', { class: 'go', onclick: () => choose('claude') }, '同意，开始问'),
    h('p', { class: 'small soft' }, '会送出：你的四柱、解读内容、你选的处境，和你在这里打的字。不送名字和生日。不过，从四柱可以推回大概的出生时间。'));
  return h('div', { class: 'connect' }, h('h3', {}, '先选 AI 怎么付费'), h('p', {}, '时间线、重点和原因一直免费。只有问 AI 和语音会用到费用。'),
    h('button', { class: 'go', onclick: () => choose('pomelo') }, '用 Pomelo 点数'), h('button', { class: 'line', onclick: () => choose('own') }, '用自己的 AI 密钥'),
    h('p', { class: 'small soft' }, '问 AI 时，会把你的四柱和问题送给 AI 服务商，不送名字和生日。不过，从四柱可以推回大概的出生时间。'), h('p', { class: 'small soft' }, '概念版不会真的登录、扣点或送出资料。'));
}
function partnerForm() {
  const name = h('input', { placeholder: '对方的称呼', 'aria-label': '对方的称呼', autocomplete: 'off' });
  const date = h('input', { type: 'date', min: '1920-01-01', max: now.toISOString().slice(0, 10), 'aria-label': '对方的出生日期' });
  const err = h('p', { class: 'err', 'aria-live': 'polite' });
  const go = (n, d) => ask({ q: `我和${n}合得来吗？`, tool: 'pair', args: { name: n, date: d } });
  return h('form', { class: 'partner', novalidate: '', onsubmit: (e) => { e.preventDefault(); if (!date.value || !date.checkValidity()) { err.textContent = '请填正确的出生日期'; date.focus(); return; } go(name.value.trim() || '对方', date.value); } },
    name, date, err, h('button', { class: 'go' }, '开始合盘'), h('button', { type: 'button', class: 'text', onclick: () => go('美玲', '1994-08-12') }, '用例子：美玲'));
}
function voiceStrip() {
  const word = { connecting: '接通中', speaking: '正在讲解', listening: '在听' }[call.state];
  return h('div', { class: `voice ${call.state}` }, h('div', { class: 'vline' }, h('span', { class: 'wave', 'aria-hidden': 'true' }, [1, 2, 3, 4].map(() => h('i'))), h('b', {}, call.mic ? word : '麦克风已关'), h('small', {}, '示范'),
    h('button', { class: 'ic', 'aria-label': call.mic ? '关麦克风' : '开麦克风', onclick: () => { call.mic = !call.mic; draw(); } }, icon(call.mic ? 'mic' : 'micOff')),
    h('button', { class: 'ic', 'aria-label': call.sound ? '关声音' : '开声音', onclick: () => { call.sound = !call.sound; if (!call.sound) { globalThis.speechSynthesis?.cancel(); claudeVoice?.stop(); } draw(); } }, icon(call.sound ? 'sound' : 'soundOff')),
    h('button', { class: 'ic end', 'aria-label': '挂断', onclick: hangUp }, icon('close'))), h('p', { 'aria-live': 'polite' }, call.line));
}
function aiPanel() {
  const left = questions().filter((x) => !view.cards.some((c) => same(c, x)));
  const chips = () => h('div', { class: 'chips' }, (left.length ? left : questions()).map((x) => h('button', { onclick: () => ask(x) }, x.q)));
  return h('aside', { class: 'ai', 'aria-label': '问 AI' },
    h('div', { class: 'aihead' }, h('b', {}, '问 AI'), h('small', {}, claudeAsk ? 'Claude 回答' : '示范回答'), h('button', { class: 'ic', 'aria-label': '收起 AI', onclick: () => { view.side = false; view.pending = null; draw(); } }, icon('close'))),
    h('div', { class: 'log' }, !view.ai ? connectPart() : [
      !view.chat.length && h('p', {}, '我可以用你的八字算不同的东西，算好会变成一张卡片。'),
      view.chat.map((m) => h('div', { class: `msg from-${m.role}` }, m.tool && h('small', {}, `用了「${m.tool}」`), m.voice && h('small', {}, '语音'), h('p', {}, m.text), m.card && view.cards.some((c) => c.id === m.card) && h('button', { class: 'text', onclick: () => { if (!wide.matches) view.side = false; show(m.card); } }, '看卡片'))),
      view.busy ? h('p', { class: 'soft', 'aria-live': 'polite' }, view.busy === 'AI' ? '正在看你的盘，请等一下' : `正在用「${view.busy}」计算`) : view.partner ? partnerForm() : chips()]),
    view.ai && h('div', { class: 'compose' }, call.state && voiceStrip(),
      h('form', { onsubmit: (e) => { e.preventDefault(); typed(); } }, h('input', { 'aria-label': '输入问题', placeholder: '想问什么？', value: view.draft, enterkeyhint: 'send', oninput: (e) => (view.draft = e.target.value) }),
        !call.state && h('button', { type: 'button', class: 'ic', 'aria-label': '语音讲解', onclick: () => startCall() }, icon('mic')), h('button', { class: 'ic send', 'aria-label': '送出' }, icon('send')))));
}
const dock = () => h('div', { class: 'dock' }, call.state ? voiceStrip() : null, h('div', {}, h('button', { class: 'askbar', onclick: openAi }, '问 AI，算一张新卡片'), !call.state && h('button', { class: 'ic send', 'aria-label': '语音讲解', onclick: () => startCall() }, icon('mic'))));

/* ---------- layers ---------- */
function storyPages() {
  const { chart } = view;
  const d = chart.decades.find((x) => now >= x.start && now < x.end);
  const page = (label, c, past) => [h('p', { class: 'when' }, label), h('h2', {}, c.title), h('p', {}, c.text), !past && h('p', { class: 'tip' }, c.tip), whyPart(c.id, c.why), past && fitPart(c.id)];
  const [core] = readSelf(chart, now);
  const nowCard = d ? decadeCard(chart, d, now) : yearCard(chart, readYear(chart, thisYear));
  return [
    () => [h('p', { class: 'big' }, STEMS[chart.me]), h('h2', {}, core.title), h('p', {}, `${core.text}${core.more}`)],
    ...keyYears(chart, thisYear - 12, thisYear - 1, 1).map((y) => () => page(`过去，${y.year}年`, yearCard(chart, y), true)),
    () => page(`现在，${nowCard.when}`, nowCard),
    ...keyYears(chart, thisYear + 1, thisYear + 10, 2).map((y) => () => { const c = yearCard(chart, y); return page(`未来，${c.when}`, c); }),
  ];
}
function story() {
  const pages = storyPages();
  const at = Math.min(view.page, pages.length - 1);
  const last = at === pages.length - 1;
  const go = (n) => { view.page = n; draw(); };
  return h('div', { class: 'story', role: 'dialog', 'aria-modal': 'true', 'aria-label': '重点故事' },
    h('div', { class: 'bars', role: 'img', 'aria-label': `第${at + 1}页，共${pages.length}页` }, pages.map((_, i) => h('i', { class: i <= at ? 'on' : '' }))),
    h('button', { class: 'ic shut', 'aria-label': '关闭', onclick: () => layer('') }, icon('close')),
    h('div', { class: 'page' }, pages[at]()),
    h('div', { class: 'move' }, at > 0 ? h('button', { class: 'line', onclick: () => go(at - 1) }, '上一页') : h('span'), h('button', { class: 'go', onclick: () => (last ? layer('') : go(at + 1)) }, last ? '看完整时间线' : '下一页')));
}
function sheet() {
  const clear = () => store('readwrite', (s) => s.clear()).then(() => { if (call.state) hangUp(); Object.assign(view, blank()); draw(); scrollTo(0, 0); }, () => { view.error = '清除失败，请再试一次。'; draw(); });
  const body = {
    menu: () => [h('h2', {}, `${view.person.name}的资料`), h('p', { class: 'soft small' }, saved ? '已存在这个浏览器里。' : '这个浏览器不让保存，关掉就会消失。'), h('button', { class: 'line', onclick: () => { view.edit = true; layer(''); } }, '修改出生资料'), h('button', { class: 'line bad', onclick: () => layer('clear') }, '清除全部八字资料'), h('button', { class: 'text', onclick: () => layer('') }, '关闭')],
    clear: () => [h('h2', {}, '清除全部八字资料？'), h('p', {}, '生日、合盘对象、卡片和 AI 对话都会删除，不能恢复。'), h('p', { class: 'err', 'aria-live': 'polite' }, view.error), h('button', { class: 'go', onclick: clear }, '清除'), h('button', { class: 'text', onclick: () => layer('') }, '保留')],
    options: () => [h('h2', {}, '换样子'), Object.keys(OPTIONS).map((k) => h('div', { class: 'lab' }, OPTIONS[k][0], h('div', { class: 'seg', role: 'group', 'aria-label': OPTIONS[k][0] }, OPTIONS[k][1].map(([id, name]) => h('button', { 'aria-pressed': pick[k] === id, onclick: () => { pick[k] = id; save(); draw(); } }, name))))), h('button', { class: 'go', onclick: () => layer('') }, '好了')],
  }[view.layer]();
  return h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' }, body);
}

/* ---------- drawing ---------- */
const label = (n) => n.getAttribute('aria-label') || n.placeholder || n.textContent;
function draw() {
  document.body.dataset.look = pick.look;
  const app = document.getElementById('app');
  const active = app.contains(document.activeElement) ? document.activeElement : null;
  const name = active && label(active);
  const keep = ['.life', '.log', '.page'].map((s) => [s, app.querySelector(s)?.scrollTop, app.querySelector(s)?.scrollLeft]);
  const y = scrollY, hadLayer = app.querySelector('.shade');
  const ready = view.person && !view.edit;
  app.className = ready ? `ready${view.side ? ' side' : ''}` : '';
  const base = ready ? [h('main', {}, header(), tabs(), view.tab === 'me' ? selfPage() : [timeline(), askedPart(), selfPart()]), view.side ? aiPanel() : dock()] : [h('main', { class: 'entry' }, formView())];
  if (view.layer) for (const n of base) n.inert = true;
  app.replaceChildren(...base, ...(view.layer ? [h('div', { class: 'shade', onclick: (e) => e.target === e.currentTarget && layer('') }, view.layer === 'story' ? story() : sheet())] : []));
  scrollTo(0, y);
  for (const [s, top, left] of keep) { const n = app.querySelector(s); if (n && top != null) { n.scrollTop = top; n.scrollLeft = left; } }
  const on = app.querySelector('.life [aria-pressed=true]');
  if (on && (on.offsetLeft < on.parentNode.scrollLeft || on.offsetLeft + on.offsetWidth > on.parentNode.scrollLeft + on.parentNode.clientWidth)) on.parentNode.scrollLeft = on.offsetLeft - 110;
  if (view.layer && !hadLayer) app.querySelector('.shade button').focus({ preventScroll: true });
  else if (name) [...app.querySelectorAll('button, input')].find((n) => !n.closest('[inert]') && label(n) === name)?.focus({ preventScroll: true });
}
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (view.layer) layer(''); else if (view.side && !wide.matches) { view.side = false; draw(); } });
visualViewport?.addEventListener('resize', () => document.body.style.setProperty('--kb', `${Math.max(0, innerHeight - visualViewport.height)}px`));

store('readonly', (s) => s.get('me')).then((r) => {
  if (!r?.person) return;
  const { person, fit = {}, life = {}, cards = [], chat = [], ai = '' } = r;
  Object.assign(pick, r.pick);
  Object.assign(view, { person, fit, life, cards, chat, ai, chart: readChart(person) });
}, () => (saved = false)).then(draw);
// A new version reloads the page; keep what was typed but not yet saved.
globalThis.claude?.hot?.snapshot?.(() => ({ form: view.form, draft: view.draft }));
globalThis.claude?.hot?.ready?.((old) => { if (old?.form || old?.draft) { view.form = old.form ?? null; view.draft = old.draft ?? ''; draw(); } });
// Started last, so the page is ready even if the answer comes at once.
useClaude('sample').then((s) => { if (s) { claudeAsk = s; draw(); } });
useClaude('tts').then((t) => { claudeVoice = t; });
