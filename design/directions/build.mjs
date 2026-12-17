// Builds three static design-direction prototypes for December 2026 (design review only, not app code).
// Lunar dates come from the pinned HKO pack. Moon phases, solar terms, Saka and Hijri values for the
// month were copied from the running app (WASM engine) on 2026-12-18; no new calculation is made here.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const pack = JSON.parse(readFileSync(new URL('../../app/public/data/chinese-2026-2028.json', import.meta.url), 'utf8'));
const lunar = new Map(pack.records.map((r) => [r.date, r]));
const months = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const days = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];
const label = (d) => { const r = lunar.get(d); return r ? (r.day === 1 ? months[r.month - 1] + '月' : days[r.day - 1]) : ''; };
const moon = { '2026-12-01': '下弦月', '2026-12-09': '新月', '2026-12-17': '上弦月', '2026-12-24': '满月', '2026-12-31': '下弦月' };
const term = { '2026-12-07': '大雪', '2026-12-22': '冬至' };
const holiday = { '2026-12-25': '圣诞节', '2027-01-01': '元旦' };
const selected = '2026-12-31';
const today = '2026-12-17';
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const cells = Array.from({ length: 35 }, (_, i) => iso(Date.UTC(2026, 10, 30) + i * 86400000));
const dow = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

function grid(cls) {
  const head = dow.map((d) => `<div class="dow">${d}</div>`).join('');
  const body = cells.map((d) => {
    const dim = d.slice(0, 7) !== '2026-12' ? ' dim' : '';
    const tags = [
      holiday[d] ? `<span class="tag hol">${holiday[d]}</span>` : '',
      term[d] ? `<span class="tag term">${term[d]}</span>` : '',
      moon[d] ? `<span class="tag moon">${moon[d]}</span>` : '',
    ].join('');
    return `<div class="cell${dim}${d === today ? ' today' : ''}${d === selected ? ' sel' : ''}"><b>${Number(d.slice(8))}</b><i>${label(d)}</i>${tags}</div>`;
  }).join('');
  return `<div class="${cls}"><div class="dows">${head}</div><div class="cells">${body}</div></div>`;
}
const sel = lunar.get(selected);
const detail = `<h2>2026年12月31日</h2><p>星期四 · 新加坡</p><p class="lu">农历 · 十一月廿三 · ${sel.yearCycle} ${sel.zodiac.replace('馬', '马')}</p>
<p><b>新加坡</b> 已核实的假期表中没有当天的公共假期。</p><p><b>印度国家历 (Saka)</b> 1948年10月10日</p><p><b>回历 (算术估算)</b> 1448年7月21日</p><p><b>天文</b> 月相 下弦月 · UTC+8</p>`;
const nav = '<nav><b class="on">日历</b><b>假期</b><b>长周末规划</b><b>天文日历</b><b>设置</b></nav>';
const seg = '<div class="seg"><span class="on">月</span><span>周</span><span>年</span></div>';

const base = `*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;grid-template-columns:210px 1fr 320px}
nav{display:flex;flex-direction:column;gap:6px;padding:20px 14px}nav b{font-weight:600;padding:10px 12px;border-radius:10px}
main{padding:24px 28px}header{display:flex;justify-content:space-between;align-items:end;margin-bottom:14px}h1{margin:0}
.seg{display:flex;border-radius:10px;overflow:hidden}.seg span{padding:7px 16px}
.dows,.cells{display:grid;grid-template-columns:repeat(7,1fr)}.dow{padding:8px;text-align:center;font-size:13px}
.cell{min-height:104px;padding:8px;display:flex;flex-direction:column;gap:3px;position:relative}.cell b{font-size:20px}.cell i{font-style:normal;font-size:12px;position:absolute;top:10px;right:8px}
.tag{font-size:11px;padding:1px 6px;border-radius:6px;width:fit-content}aside{padding:28px 24px;line-height:1.7}aside h2{margin:0 0 4px}aside p{margin:6px 0}`;

const themes = {
  'a-paper-almanac': { title: 'Paper Almanac', css: `
body{background:#f4ecd8;color:#2b2118;font-family:'Songti SC','Noto Serif SC',Georgia,serif}
nav{background:#eadfc4;border-right:1px solid #cdbd98}nav .on{background:#7a1f1a;color:#f4ecd8}
h1{font-size:40px;letter-spacing:.02em}.seg{border:1px solid #7a1f1a}.seg .on{background:#7a1f1a;color:#f4ecd8}
.cells{border-top:2px solid #2b2118;border-left:1px solid #cdbd98}.dows{border-bottom:1px solid #2b2118}.cell{border-right:1px solid #cdbd98;border-bottom:1px solid #cdbd98;background:#fbf5e4}
.cell b{font-size:26px;font-weight:700}.cell i{font-size:15px;color:#7a1f1a;font-weight:600}.cell.dim{opacity:.45}
.cell.today b{border-bottom:3px solid #7a1f1a;width:fit-content}.cell.sel{outline:3px solid #2b2118;outline-offset:-3px}
.hol{background:#7a1f1a;color:#fbf5e4}.term{background:#c9a24a;color:#2b2118}.moon{background:transparent;border:1px solid #2b2118}
aside{background:#eadfc4;border-left:1px solid #cdbd98}.lu{font-size:22px;color:#7a1f1a;font-weight:700}` },
  'b-festival-night': { title: 'Festival Night', css: `
body{background:#0f1626;color:#e8ecf7;font-family:system-ui,'PingFang SC',sans-serif}
nav{background:#0b111e;border-right:1px solid #1d2842}nav .on{background:#1b2a4a;color:#fff;box-shadow:inset 3px 0 #f2b134}
h1{font-size:34px}.seg{background:#18233b}.seg .on{background:#2c7a5b;color:#fff}
.cells{gap:6px}.dow{color:#8ea0c4}.cell{background:#16203a;border-radius:12px;border:1px solid #223055}.cell i{color:#8ea0c4}.cell.dim{opacity:.4}
.cell.today b{background:#e63946;color:#fff;border-radius:50%;width:32px;height:32px;display:grid;place-items:center;font-size:17px}
.cell.sel{border-color:#2fbf8a;box-shadow:0 0 0 2px #2fbf8a66}
.hol{background:#e63946;color:#fff}.term{background:#f2b134;color:#1b1400}.moon{background:#6c5ce733;color:#b9b0ff;border:1px solid #6c5ce7}
aside{background:#0b111e;border-left:1px solid #1d2842}.lu{color:#2fbf8a;font-size:20px;font-weight:700}` },
  'c-clean-planner': { title: 'Clean Planner', css: `
body{background:#fafaf7;color:#1c2b24;font-family:system-ui,'PingFang SC',sans-serif;grid-template-columns:200px 1fr 340px}
nav{border-right:1px solid #e4e6e0}nav .on{background:#e8f3ec;color:#1f6b4a}h1{font-size:28px;font-weight:600}
.seg{background:#eef0ea}.seg .on{background:#fff;box-shadow:0 1px 2px #0002;border-radius:8px}
.cells{border-top:1px solid #e4e6e0}.dow{color:#7b8a82}.cell{border-bottom:1px solid #eef0ea;min-height:92px}.cell b{font-size:16px;font-weight:500}.cell i{color:#9aa7a0}.cell.dim{opacity:.4}
.cell.today b{color:#fff;background:#1f6b4a;border-radius:50%;width:26px;height:26px;display:grid;place-items:center;font-size:14px}
.cell.sel{background:#f0f7f2}.tag{background:none;padding:0;color:#4b5b53}.hol:before,.term:before,.moon:before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:5px;background:#c0392b}.term:before{background:#1f6b4a}.moon:before{background:#8e9aa4}
aside{border-left:1px solid #e4e6e0}.card{background:#fff;border:1px solid #e4e6e0;border-radius:14px;padding:14px 16px;margin-bottom:14px}.card h3{margin:0 0 8px;font-size:14px;color:#5a6a62}
.up{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f0f2ee}.lw{background:#e8f3ec;border-color:#cfe5d7}.lu{color:#1f6b4a;font-weight:600}` },
  'd-malaysia': { title: 'Malaysia Songket', css: `
body{background:#fffaf0;color:#14123a;font-family:system-ui,'PingFang SC',sans-serif;grid-template-columns:230px 1fr 330px}
.band{height:16px;background:linear-gradient(135deg,#ffcc00 25%,transparent 25%) -8px 0/16px 16px,linear-gradient(225deg,#ffcc00 25%,transparent 25%) -8px 0/16px 16px,linear-gradient(315deg,#ffcc00 25%,transparent 25%) 0 0/16px 16px,linear-gradient(45deg,#ffcc00 25%,transparent 25%) 0 0/16px 16px,#010066}
nav{background:#010066;color:#fff}nav b{display:flex;flex-direction:column;gap:0}nav b small{font-weight:400;font-size:12px;opacity:.8}nav .on{background:#ffcc00;color:#010066}nav .on small{opacity:.9}
.brand{color:#ffcc00;font-weight:800;padding:6px 12px 14px;font-size:18px;letter-spacing:.02em}
h1{font-size:34px;color:#010066}.seg{border:2px solid #010066}.seg .on{background:#010066;color:#ffcc00}
.cells{border-top:3px solid #cc0001}.dow{color:#010066;font-weight:700}.cell{border-bottom:1px solid #ecdfbd;border-right:1px solid #ecdfbd;background:#fffdf7}.cell i{color:#7a6a3a}.cell.dim{opacity:.45}
.cell.today b{background:#ffcc00;color:#010066;border-radius:50%;width:32px;height:32px;display:grid;place-items:center;font-size:17px;box-shadow:0 0 0 2px #010066}
.cell.sel{outline:3px solid #cc0001;outline-offset:-3px;background:#fff4d6}.cell:nth-child(7n),.cell:nth-child(7n-1){background:#fff7e3}
.hol{background:#cc0001;color:#fff}.term{background:#010066;color:#ffcc00}.moon{background:#fff;border:1px solid #010066;color:#010066}
aside{background:#fff4d6;border-left:3px solid #010066}.lu{color:#cc0001;font-size:20px;font-weight:700}.flag{height:6px;background:linear-gradient(90deg,#cc0001 33%,#fff 33% 66%,#010066 66%);margin:-28px -24px 20px}` },
};

const agenda = `<div class="card"><h3>即将到来的假期</h3><div class="up"><span>圣诞节</span><span>12月25日 周五</span></div><div class="up"><span>元旦</span><span>1月1日 周五</span></div></div>
<div class="card lw"><h3>长周末规划</h3><p>请 1 天假，12月24日至27日连休 4 天（不含推算的补假，请核对个人排班）。</p></div>`;

const myDetail = `<div class="flag"></div><h2>2026年12月31日</h2><p>星期四 · 马来西亚 · 柔佛</p><p class="lu">农历 · 十一月廿三 · ${sel.yearCycle} ${sel.zodiac.replace('馬', '马')}</p>
<p><b>马来西亚 · 柔佛</b> 未收录当天假期。假期数据不完整。</p><p><b>回历 Hijri (算术估算)</b> 1448年7月21日</p><p><b>印度国家历 Saka</b> 1948年10月10日</p><p><b>天文</b> 月相 下弦月 · UTC+8</p>`;
const myNav = '<nav><div class="brand">马新日历</div><b class="on">日历<small>Kalendar</small></b><b>假期<small>Cuti</small></b><b>长周末规划<small>Hujung minggu panjang</small></b><b>天文日历<small>Astronomi</small></b><b>设置<small>Tetapan</small></b></nav>';
for (const [file, t] of Object.entries(themes)) {
  const my = file.startsWith('d-');
  const side = my ? myDetail : file.startsWith('c-') ? agenda + `<div class="card">${detail}</div>` : detail;
  const html = `<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.title}</title><style>${base}${t.css}</style>
${my ? myNav : nav}<main>${my ? '<div class="band"></div><div style="height:16px"></div>' : ''}<header><div><small>${my ? '马来西亚 · 柔佛 / 新加坡' : '新加坡 / 柔佛'}</small><h1>${my ? '2026年12月 <small style="font-size:16px;color:#cc0001;font-weight:600">Disember 2026</small>' : '2026年12月'}</h1></div>${seg}</header>${grid('g')}</main><aside>${side}</aside></html>`;
  writeFileSync(fileURLToPath(new URL(`${file}.html`, import.meta.url)), html);
}
console.log('built', Object.keys(themes).length);
